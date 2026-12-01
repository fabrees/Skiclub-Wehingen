// Antwort-Mail an den Antragsteller beim Bestätigen oder Ablehnen einer
// Anfrage im Admin-Kalender (nur Server)

import { render } from "@react-email/components";
import nodemailer from "nodemailer";
import { z } from "zod";
import { AnfrageAntwort } from "@/components/emails/AnfrageAntwort";
import { buchungsLink } from "@/lib/buchungslink";
import { formatZeitraum, tagAusDate } from "@/lib/datum";
import { smtpKonfiguration } from "@/lib/mail";

// "keineEmail": nichts gesendet, weil keine gültige Adresse hinterlegt ist
export type MailErgebnis = "gesendet" | "keineEmail" | "fehler";

export async function sendeAnfrageAntwort(
  art: "zusage" | "absage",
  buchung: { von: Date; bis: Date; name: string | null; email: string | null },
  basisUrl: string
): Promise<MailErgebnis> {
  const email = z.string().trim().email().safeParse(buchung.email);
  if (!email.success) return "keineEmail";

  const konfig = smtpKonfiguration();
  if (!konfig) {
    console.error("Anfrage-Antwort: SMTP_* bzw. MIETANFRAGE_* Umgebungsvariablen fehlen");
    return "fehler";
  }

  const von = tagAusDate(buchung.von);
  const bis = tagAusDate(buchung.bis);
  const zeitraum = formatZeitraum(von, bis);
  const name = buchung.name?.trim() || undefined;
  const link =
    art === "zusage"
      ? buchungsLink(basisUrl, { von, bis, name, email: email.data })
      : new URL("/mieten#anfrage", basisUrl).toString();

  const anrede = name ? `Hallo ${name},` : "Hallo,";
  const text =
    art === "zusage"
      ? `${anrede}\n\nvielen Dank für Ihre Anfrage. Gerne können Sie unsere Skihütte im Zeitraum ${zeitraum} mieten – der Termin ist für Sie vorgemerkt.\n\nBitte buchen Sie die Hütte über den folgenden Link verbindlich. Ihre Angaben sind bereits eingetragen, und Sie sehen dort sofort Ihren vorläufigen Preis.\n\n${link}\n\nMit Eingang der Kaution ist Ihre Reservierung bestätigt.\nBei Fragen antworten Sie einfach auf diese E-Mail.\n\nSkiclub Wehingen e.V.`
      : `${anrede}\n\nvielen Dank für Ihre Anfrage. Leider können wir Ihnen die Skihütte im Zeitraum ${zeitraum} nicht vermieten.\n\nGerne können Sie einen anderen Termin anfragen: ${link}\n\nBei Fragen antworten Sie einfach auf diese E-Mail.\n\nSkiclub Wehingen e.V.`;

  try {
    await nodemailer.createTransport(konfig.transport).sendMail({
      from: konfig.from,
      to: name ? { name, address: email.data } : email.data,
      replyTo: konfig.to[0],
      subject: `Ihre Mietanfrage für die Skihütte (${zeitraum})`.replace(/[\r\n]+/g, " "),
      html: await render(AnfrageAntwort({ d: { art, name, zeitraum, link } })),
      text,
    });
    return "gesendet";
  } catch (err) {
    console.error("Anfrage-Antwort: Versand fehlgeschlagen", err);
    return "fehler";
  }
}
