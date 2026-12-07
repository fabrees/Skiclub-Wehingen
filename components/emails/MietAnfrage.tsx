import { Text } from "@react-email/components";
import * as React from "react";
import { Feld, MailLayout, stil } from "@/components/emails/MailLayout";

export type MietAnfrageDaten = {
    vorname: string;
    nachname: string;
    email: string;
    nachricht: string;
    zeitraum: string;
};

// Unverbindliche Mietanfrage über die Website, geht an den Verein
export const MietAnfrage = ({ d }: { d: MietAnfrageDaten }) => (
    <MailLayout vorschau={`Mietanfrage Skihütte ${d.zeitraum}`} titel="Neue Mietanfrage für die Skihütte">
        <Text style={stil.text}>
            Du hast eine neue Mietanfrage über die Skiclub-Website bekommen. Mit „Antworten“ geht deine Antwort direkt
            an die anfragende Person. Der Zeitraum ist vorläufig im Buchungskalender geblockt – bitte dort bestätigen.
        </Text>

        <Feld titel="Zeitraum">{d.zeitraum}</Feld>
        <Feld titel="Name">{d.vorname} {d.nachname}</Feld>
        <Feld titel="E-Mail">{d.email}</Feld>
        <Feld titel="Nachricht" vorformatiert>{d.nachricht}</Feld>
    </MailLayout>
);

export default MietAnfrage;
