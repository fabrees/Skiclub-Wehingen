import { Button, Link, Text } from "@react-email/components";
import * as React from "react";
import { Feld, MailLayout, stil } from "@/components/emails/MailLayout";

export type BuchungsLinkDaten = {
    name?: string;
    zeitraum: string;
    link: string;
};

// Einladung zur verbindlichen Buchung, vom Hüttenwart aus dem Admin-Bereich versendet
export const BuchungsLink = ({ d }: { d: BuchungsLinkDaten }) => (
    <MailLayout vorschau={`Skihütte ${d.zeitraum} – jetzt verbindlich buchen`} titel="Skihütte verbindlich buchen">
        <Text style={stil.text}>{d.name ? `Hallo ${d.name},` : "Hallo,"}</Text>
        <Text style={stil.text}>
            vielen Dank für Ihr Interesse an unserer Skihütte. Über den folgenden Link können Sie die Hütte jetzt
            verbindlich buchen. Ihre bisherigen Angaben sind bereits eingetragen, und Sie sehen dort sofort Ihren
            vorläufigen Preis.
        </Text>

        <Feld titel="Zeitraum">{d.zeitraum}</Feld>

        <Button href={d.link} style={knopf}>
            Jetzt verbindlich buchen
        </Button>

        <Text style={stil.text}>Mit Eingang der Kaution ist Ihre Reservierung bestätigt.</Text>
        <Text style={stil.klein}>
            Falls der Knopf nicht funktioniert, kopieren Sie diesen Link in Ihren Browser:
            <br />
            <Link href={d.link} style={{ color: "#1279BF", wordBreak: "break-all" }}>{d.link}</Link>
        </Text>
        <Text style={stil.text}>Bei Fragen antworten Sie einfach auf diese E-Mail.</Text>
    </MailLayout>
);

export default BuchungsLink;

const knopf = {
    display: "inline-block",
    margin: "20px 0 8px",
    padding: "12px 24px",
    borderRadius: "999px",
    backgroundColor: "#1279BF",
    color: "#ffffff",
    fontSize: "15px",
    fontWeight: "700",
    textDecoration: "none",
};
