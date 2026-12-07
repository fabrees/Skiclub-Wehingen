import { Text } from "@react-email/components";
import * as React from "react";
import { BetragZeile, Feld, MailLayout, stil, Trenner } from "@/components/emails/MailLayout";
import { euro, MIETBEDINGUNGEN, MietPreis, PREISLISTE_STAND } from "@/lib/mietpreise";
import { MIETVERTRAG_PUNKTE, MIETVERTRAG_TITEL, MIETVERTRAG_ZUSTIMMUNG } from "@/lib/mietvertrag";

export type MietBuchungDaten = {
    referenz: string;
    zeitraum: string;
    tage: number;
    naechte: number;
    anlass: string;
    personen: number;
    name: string;
    anschrift: string;
    telefon: string;
    email: string;
    nachricht?: string;
    preis: MietPreis;
    bank: { kontoinhaber: string; iban: string; bank?: string } | null;
    zugestimmtAm: string; // Datum und Uhrzeit der Zustimmung zum Mietvertrag
};

// Verbindliche Buchung der Skihütte: an den Verein und als Bestätigung an den Mieter
export const MietBuchung = ({ fuer, d }: { fuer: "verein" | "mieter"; d: MietBuchungDaten }) => (
    <MailLayout
        vorschau={`Skihütte ${d.zeitraum} – Buchung ${d.referenz}`}
        titel={fuer === "mieter" ? "Ihre Buchung der Skihütte" : "Neue Buchung der Skihütte"}
    >
        {fuer === "mieter" ? (
            <>
                <Text style={stil.text}>Hallo {d.name},</Text>
                <Text style={stil.text}>
                    vielen Dank für Ihre Buchung der Skihütte des Skiclubs Wehingen. Hier finden Sie alle Angaben noch
                    einmal zur Bestätigung.
                </Text>
                <Text style={stil.box}>
                    <strong>Bitte überweisen Sie jetzt die Kaution von {euro(d.preis.kaution)}.</strong>
                    <br />
                    Mit Eingang der Kaution ist Ihre Reservierung bestätigt.
                    <br />
                    <br />
                    {d.bank ? (
                        <>
                            Kontoinhaber: {d.bank.kontoinhaber}
                            <br />
                            IBAN: {d.bank.iban}
                            <br />
                            {d.bank.bank && (<>Bank: {d.bank.bank}<br /></>)}
                        </>
                    ) : (
                        <>Die Bankverbindung teilt Ihnen der Hüttenwart mit.<br /></>
                    )}
                    Verwendungszweck: Kaution {d.referenz}
                </Text>
                <Text style={stil.text}>
                    Den Restbetrag von {euro(d.preis.rest)} stellen wir Ihnen nach der Vermietung in Rechnung. Bei
                    Fragen antworten Sie einfach auf diese E-Mail.
                </Text>
            </>
        ) : (
            <Text style={stil.text}>
                Über die Website ist eine verbindliche Buchung eingegangen. Mit „Antworten“ geht deine Antwort direkt
                an den Mieter. Die Reservierung gilt mit Eingang der Kaution ({euro(d.preis.kaution)}, Verwendungszweck
                „Kaution {d.referenz}“) als bestätigt – bitte dann im Buchungskalender bestätigen. Der Kalender wird
                durch dieses Formular nicht geändert.
            </Text>
        )}

        <Feld titel="Buchungsnummer">{d.referenz}</Feld>
        <Feld titel="Zeitraum">
            {d.zeitraum} ({d.tage} {d.tage === 1 ? "Tag" : "Tage"}
            {d.naechte > 0 ? `, ${d.naechte} ${d.naechte === 1 ? "Nacht" : "Nächte"}` : ""})
        </Feld>
        <Feld titel="Anlass / Personen">{d.anlass}, ca. {d.personen} Personen</Feld>
        <Feld titel="Mieter">
            {d.name}<br />{d.anschrift}<br />{d.telefon}<br />{d.email}
        </Feld>
        {d.nachricht && <Feld titel="Anmerkungen" vorformatiert>{d.nachricht}</Feld>}

        <Trenner />
        <Text style={{ ...stil.label, margin: "0 0 8px" }}>Vorläufige Kosten (Preisliste Stand {PREISLISTE_STAND})</Text>
        {d.preis.posten.map((p, i) => (
            <BetragZeile key={i} text={p.text} detail={p.detail} betrag={euro(p.betrag)} />
        ))}
        <Trenner />
        <BetragZeile text="Vorläufige Gesamtsumme" betrag={euro(d.preis.summe)} fett />
        <BetragZeile text="davon Kaution – sofort fällig" betrag={euro(d.preis.kaution)} />
        <BetragZeile text="Restbetrag – nach der Vermietung per Rechnung" betrag={euro(d.preis.rest)} />

        <Trenner />
        <Feld titel={MIETVERTRAG_TITEL}>Buchung von {d.zeitraum}</Feld>
        {MIETVERTRAG_PUNKTE.map((p, i) => (
            <Text key={p} style={{ ...stil.text, margin: "6px 0" }}>{i + 1}. {p}</Text>
        ))}
        <Text style={stil.box}>
            <strong>{MIETVERTRAG_ZUSTIMMUNG}</strong>
            <br />
            Name: {d.name}
            <br />
            Anschrift: {d.anschrift}
            <br />
            Telefon: {d.telefon}
            <br />
            Zugestimmt über das Buchungsformular der Website am {d.zugestimmtAm}
        </Text>

        <Text style={stil.label}>Weitere Hinweise laut Preisliste</Text>
        {MIETBEDINGUNGEN.map((b) => (
            <Text key={b} style={stil.klein}>• {b}</Text>
        ))}
    </MailLayout>
);

export default MietBuchung;
