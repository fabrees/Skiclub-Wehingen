import { render } from "@react-email/components";
import nodemailer from "nodemailer";
import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import prisma from "@/prisma/lib/client";
import isAuthorized from "@/app/api/auth/[...nextauth]/auth-helpers";
import { BuchungsLink } from "@/components/emails/BuchungsLink";
import { buchungsLink } from "@/lib/buchungslink";
import { formatZeitraum, tagAusDate } from "@/lib/datum";
import { smtpKonfiguration } from "@/lib/mail";

export const runtime = "nodejs";

type Kontext = { params: Promise<{ id: string }> };

// Schickt dem Mieter den Link auf die Buchungsseite, vorausgefüllt mit den
// gespeicherten Angaben der Buchung (Zeitraum, Name, E-Mail)
export async function POST(req: NextRequest, { params }: Kontext) {
  if (!(await isAuthorized())) return NextResponse.json("not Authorized", { status: 401 });

  const id = Number((await params).id);
  const buchung = Number.isInteger(id) ? await prisma.buchung.findUnique({ where: { id } }) : null;
  if (!buchung) return NextResponse.json({ error: "Buchung nicht gefunden" }, { status: 404 });

  const email = z.string().trim().email().safeParse(buchung.email);
  if (!email.success) {
    return NextResponse.json({ error: "Bei dieser Buchung ist keine gültige E-Mail gespeichert." }, { status: 400 });
  }

  const konfig = smtpKonfiguration();
  if (!konfig) {
    return NextResponse.json({ error: "Der Mailversand ist nicht eingerichtet (SMTP_*)." }, { status: 503 });
  }

  // Öffentliche Adresse der Seite: NEXTAUTH_URL ist je Umgebung gesetzt (live/test)
  const basisUrl = process.env.NEXTAUTH_URL || req.nextUrl.origin;
  const von = tagAusDate(buchung.von);
  const bis = tagAusDate(buchung.bis);
  const link = buchungsLink(basisUrl, { von, bis, name: buchung.name, email: email.data });
  const zeitraum = formatZeitraum(von, bis);
  const name = buchung.name?.trim() || undefined;

  try {
    await nodemailer.createTransport(konfig.transport).sendMail({
      from: konfig.from,
      to: name ? { name, address: email.data } : email.data,
      replyTo: konfig.to[0],
      subject: `Skihütte ${zeitraum}: jetzt verbindlich buchen`.replace(/[\r\n]+/g, " "),
      html: await render(BuchungsLink({ d: { name, zeitraum, link } })),
      text: `${name ? `Hallo ${name}` : "Hallo"},\n\nüber den folgenden Link können Sie die Skihütte für den Zeitraum ${zeitraum} verbindlich buchen. Ihre Angaben sind bereits eingetragen, und Sie sehen dort sofort Ihren vorläufigen Preis.\n\n${link}\n\nMit Eingang der Kaution ist Ihre Reservierung bestätigt.\nBei Fragen antworten Sie einfach auf diese E-Mail.\n\nSkiclub Wehingen e.V.`,
    });
  } catch (err) {
    console.error("Buchungslink: Versand fehlgeschlagen", err);
    return NextResponse.json({ error: "Der Versand ist fehlgeschlagen." }, { status: 502 });
  }

  return NextResponse.json({ ok: true, email: email.data, link });
}
