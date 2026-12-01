import { render } from "@react-email/components";
import nodemailer from "nodemailer";
import { randomBytes } from "crypto";
import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { MietBuchung, MietBuchungDaten } from "@/components/emails/MietBuchung";
import { formatZeitraum, heute, istGueltigerTag } from "@/lib/datum";
import { rateLimiter, smtpKonfiguration } from "@/lib/mail";
import { MIETVERTRAG_PUNKTE, MIETVERTRAG_TITEL, MIETVERTRAG_ZUSTIMMUNG } from "@/lib/mietvertrag";
import {
    berechneMietpreis,
    euro,
    GASTGRUPPEN,
    HEIZPILZ,
    MAX_UEBERNACHTUNG,
    MIETBEDINGUNGEN,
    PERGOLA,
    pruefeMietEingabe,
} from "@/lib/mietpreise";

export const runtime = "nodejs";

const anzahl = z.coerce.number().int().min(0).max(MAX_UEBERNACHTUNG).catch(0);

const buchungSchema = z.object({
    von: z.string().refine(istGueltigerTag, "Bitte geben Sie den Anreisetag an"),
    bis: z.string().refine(istGueltigerTag, "Bitte geben Sie den Abreisetag an"),
    personen: z.coerce.number().int().min(1).max(1000),
    uebernachtung: z.boolean(),
    gaeste: z.object(Object.fromEntries(GASTGRUPPEN.map((g) => [g, anzahl])) as Record<(typeof GASTGRUPPEN)[number], typeof anzahl>),
    pergola: z.enum(Object.keys(PERGOLA) as [keyof typeof PERGOLA]),
    heizpilz: z.enum(Object.keys(HEIZPILZ) as [keyof typeof HEIZPILZ]),
    anlass: z.string().trim().min(2, "Bitte geben Sie den Anlass an").max(200),
    firstName: z.string().trim().min(2).max(100),
    lastName: z.string().trim().min(2).max(100),
    strasse: z.string().trim().min(3).max(200),
    plz: z.string().trim().regex(/^\d{4,5}$/),
    ort: z.string().trim().min(2).max(100),
    telefon: z.string().trim().min(5).max(50),
    email: z.string().trim().email().max(200),
    nachricht: z.string().trim().max(5000).optional(),
    bedingungen: z.literal(true),
    // Honeypot: für Menschen unsichtbar, Bots füllen es aus
    website: z.string().optional(),
});

const zuVieleBuchungen = rateLimiter(5, 10 * 60 * 1000);

// Bankverbindung für die Kaution, optional per Umgebungsvariablen
function bankverbindung() {
    const { MIETBUCHUNG_KONTOINHABER, MIETBUCHUNG_IBAN, MIETBUCHUNG_BANK } = process.env;
    if (!MIETBUCHUNG_KONTOINHABER || !MIETBUCHUNG_IBAN) return null;
    return { kontoinhaber: MIETBUCHUNG_KONTOINHABER, iban: MIETBUCHUNG_IBAN, bank: MIETBUCHUNG_BANK || undefined };
}

// Kurze Buchungsnummer für den Verwendungszweck, z. B. SCW-260314-K7QF
function buchungsnummer(von: string) {
    const zeichen = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
    const zufall = Array.from(randomBytes(4), (b) => zeichen[b % zeichen.length]).join("");
    return `SCW-${von.slice(2).replace(/-/g, "")}-${zufall}`;
}

const einzeilig = (s: string) => s.replace(/[\r\n]+/g, " ");

export async function POST(req: NextRequest) {
    let body: unknown;
    try {
        body = await req.json();
    } catch {
        return NextResponse.json({ error: "Ungültige Anfrage." }, { status: 400 });
    }

    const parsed = buchungSchema.safeParse(body);
    if (!parsed.success) {
        return NextResponse.json(
            { error: "Bitte prüfen Sie Ihre Eingaben.", fields: parsed.error.flatten().fieldErrors },
            { status: 400 }
        );
    }
    const e = parsed.data;

    const ip = req.headers.get("x-forwarded-for")?.split(",")[0].trim() || "unbekannt";
    if (zuVieleBuchungen(ip)) {
        return NextResponse.json({ error: "Zu viele Anfragen. Bitte versuchen Sie es später erneut." }, { status: 429 });
    }

    if (e.von < heute()) {
        return NextResponse.json({ error: "Der Anreisetag liegt in der Vergangenheit." }, { status: 400 });
    }
    const fehler = pruefeMietEingabe(e);
    if (fehler) return NextResponse.json({ error: fehler }, { status: 400 });

    // Bot erkannt: so tun, als wäre alles gut gegangen
    if (e.website) {
        return NextResponse.json({ ok: true, referenz: buchungsnummer(e.von), preis: berechneMietpreis(e), bestaetigungVersendet: true, bank: null });
    }

    const konfig = smtpKonfiguration();
    if (!konfig) {
        console.error("Mietbuchung: SMTP_* bzw. MIETANFRAGE_* Umgebungsvariablen fehlen");
        return NextResponse.json(
            { error: "Der Versand ist derzeit nicht möglich. Bitte versuchen Sie es später erneut." },
            { status: 503 }
        );
    }

    // Preis immer auf dem Server neu berechnen, nie dem Browser vertrauen
    const preis = berechneMietpreis(e);
    const referenz = buchungsnummer(e.von);
    const zeitraum = formatZeitraum(e.von, e.bis);
    const name = `${e.firstName} ${e.lastName}`;
    const bank = bankverbindung();

    const zugestimmtAm = new Date().toLocaleString("de-DE", {
        timeZone: "Europe/Berlin",
        dateStyle: "medium",
        timeStyle: "short",
    }) + " Uhr";

    const daten: MietBuchungDaten = {
        referenz,
        zeitraum,
        tage: preis.tage,
        naechte: preis.naechte,
        anlass: e.anlass,
        personen: e.personen,
        name,
        anschrift: `${e.strasse}, ${e.plz} ${e.ort}`,
        telefon: e.telefon,
        email: e.email,
        nachricht: e.nachricht || undefined,
        preis,
        bank,
        zugestimmtAm,
    };

    const text = [
        `Buchung Skihütte ${referenz}`,
        `Zeitraum: ${zeitraum} (${preis.tage} Tage, ${preis.naechte} Nächte)`,
        `Anlass: ${e.anlass}, ca. ${e.personen} Personen`,
        `Mieter: ${name}, ${daten.anschrift}, ${e.telefon}, ${e.email}`,
        e.nachricht ? `Anmerkungen: ${e.nachricht}` : "",
        "",
        ...preis.posten.map((p) => `${p.text}${p.detail ? ` (${p.detail})` : ""}: ${euro(p.betrag)}`),
        `Vorläufige Gesamtsumme: ${euro(preis.summe)}`,
        `davon Kaution – sofort fällig: ${euro(preis.kaution)} (Verwendungszweck: Kaution ${referenz})`,
        `Restbetrag – nach der Vermietung per Rechnung: ${euro(preis.rest)}`,
        "",
        "Mit Eingang der Kaution ist die Reservierung bestätigt.",
        "",
        MIETVERTRAG_TITEL,
        `Buchung von ${zeitraum}`,
        ...MIETVERTRAG_PUNKTE.map((p, i) => `${i + 1}. ${p}`),
        "",
        MIETVERTRAG_ZUSTIMMUNG,
        `Name: ${name}`,
        `Anschrift: ${daten.anschrift}`,
        `Telefon: ${e.telefon}`,
        `Zugestimmt über das Buchungsformular der Website am ${zugestimmtAm}`,
        "",
        "Weitere Hinweise laut Preisliste:",
        ...MIETBEDINGUNGEN.map((b) => `- ${b}`),
    ].join("\n");

    const transport = nodemailer.createTransport(konfig.transport);
    const betreff = einzeilig(`Buchung Skihütte ${zeitraum} – ${referenz}`);

    // Zuerst an den Verein: schlägt das fehl, gilt die Buchung als nicht eingegangen
    try {
        await transport.sendMail({
            from: konfig.from,
            to: konfig.to,
            replyTo: { name, address: e.email },
            subject: einzeilig(`${betreff}: ${name}`),
            html: await render(MietBuchung({ fuer: "verein", d: daten })),
            text,
        });
    } catch (err) {
        console.error("Mietbuchung: Versand an den Verein fehlgeschlagen", err);
        return NextResponse.json(
            { error: "Der Versand ist fehlgeschlagen. Bitte versuchen Sie es später erneut." },
            { status: 502 }
        );
    }

    // Bestätigung an den Mieter; Antworten gehen an den Verein
    let bestaetigungVersendet = true;
    try {
        await transport.sendMail({
            from: konfig.from,
            to: { name, address: e.email },
            replyTo: konfig.to[0],
            subject: betreff,
            html: await render(MietBuchung({ fuer: "mieter", d: daten })),
            text: `Hallo ${name},\n\nvielen Dank für Ihre Buchung. Bitte überweisen Sie jetzt die Kaution.\n\n${text}`,
        });
    } catch (err) {
        console.error("Mietbuchung: Bestätigung an den Mieter fehlgeschlagen", err);
        bestaetigungVersendet = false;
    }

    return NextResponse.json({ ok: true, referenz, preis, bestaetigungVersendet, bank });
}
