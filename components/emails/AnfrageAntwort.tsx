import { Text } from "@react-email/components";
import * as React from "react";
import { Feld, Knopf, LinkZumKopieren, MailLayout, stil, TextLink } from "@/components/emails/MailLayout";

export type AnfrageAntwortDaten = {
    art: "zusage" | "absage";
    name?: string;
    zeitraum: string;
    // Zusage: vorausgefüllter Link zur Buchungsseite, Absage: Link zur Mietanfrage
    link: string;
};

// Antwort auf eine Mietanfrage, verschickt beim Bestätigen oder Ablehnen im Admin-Kalender
export const AnfrageAntwort = ({ d }: { d: AnfrageAntwortDaten }) => (
    <MailLayout
        vorschau={`Ihre Mietanfrage für die Skihütte (${d.zeitraum})`}
        titel={d.art === "zusage" ? "Ihre Anfrage ist angenommen" : "Ihre Mietanfrage"}
    >
        <Text style={stil.text}>{d.name ? `Hallo ${d.name},` : "Hallo,"}</Text>

        {d.art === "zusage" ? (
            <>
                <Text style={stil.text}>
                    vielen Dank für Ihre Anfrage. Gerne können Sie unsere Skihütte im gewünschten Zeitraum mieten – der
                    Termin ist für Sie vorgemerkt.
                </Text>
                <Feld titel="Zeitraum">{d.zeitraum}</Feld>
                <Text style={stil.text}>
                    Bitte buchen Sie die Hütte über den folgenden Link verbindlich. Ihre Angaben sind bereits
                    eingetragen, und Sie sehen dort sofort Ihren vorläufigen Preis.
                </Text>
                <Knopf href={d.link}>Jetzt verbindlich buchen</Knopf>
                <Text style={stil.text}>Mit Eingang der Kaution ist Ihre Reservierung bestätigt.</Text>
                <LinkZumKopieren href={d.link} />
            </>
        ) : (
            <>
                <Text style={stil.text}>
                    vielen Dank für Ihre Anfrage. Leider können wir Ihnen die Skihütte im gewünschten Zeitraum nicht
                    vermieten.
                </Text>
                <Feld titel="Zeitraum">{d.zeitraum}</Feld>
                <Text style={stil.text}>
                    Gerne können Sie einen anderen Termin anfragen – den aktuellen Belegungskalender finden Sie auf
                    unserer{" "}
                    <TextLink href={d.link}>Website</TextLink>.
                </Text>
            </>
        )}

        <Text style={stil.text}>Bei Fragen antworten Sie einfach auf diese E-Mail.</Text>
    </MailLayout>
);

export default AnfrageAntwort;

