import { Text } from "@react-email/components";
import * as React from "react";
import { Feld, Knopf, LinkZumKopieren, MailLayout, stil } from "@/components/emails/MailLayout";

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

        <Knopf href={d.link}>Jetzt verbindlich buchen</Knopf>

        <Text style={stil.text}>Mit Eingang der Kaution ist Ihre Reservierung bestätigt.</Text>
        <LinkZumKopieren href={d.link} />
        <Text style={stil.text}>Bei Fragen antworten Sie einfach auf diese E-Mail.</Text>
    </MailLayout>
);

export default BuchungsLink;

