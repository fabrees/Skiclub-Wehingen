import { Body, Column, Container, Head, Heading, Hr, Html, Preview, Row, Section, Text } from "@react-email/components";
import * as React from "react";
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

export const MietBuchung = ({ fuer, d }: { fuer: "verein" | "mieter"; d: MietBuchungDaten }) => (
    <Html>
        <Head />
        <Preview>{`Skihütte ${d.zeitraum} – Buchung ${d.referenz}`}</Preview>
        <Body style={main}>
            <Container style={container}>
                <Section style={content}>
                    <Heading style={{ ...paragraph, fontSize: "20px", fontWeight: "bold", marginTop: "24px" }}>
                        {fuer === "mieter" ? "Ihre Buchung der Skihütte" : "Neue Buchung der Skihütte"}
                    </Heading>
                    <Hr style={hr} />

                    {fuer === "mieter" ? (
                        <>
                            <Text style={paragraph}>Hallo {d.name},</Text>
                            <Text style={paragraph}>
                                vielen Dank für Ihre Buchung der Skihütte des Skiclubs Wehingen. Hier finden Sie alle
                                Angaben noch einmal zur Bestätigung.
                            </Text>
                            <Text style={{ ...paragraph, ...box }}>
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
                            <Text style={paragraph}>
                                Den Restbetrag von {euro(d.preis.rest)} stellen wir Ihnen nach der Vermietung in Rechnung.
                                Bei Fragen antworten Sie einfach auf diese E-Mail.
                            </Text>
                        </>
                    ) : (
                        <Text style={paragraph}>
                            Über die Website ist eine verbindliche Buchung eingegangen. Mit „Antworten“ geht deine
                            Antwort direkt an den Mieter. Die Reservierung gilt mit Eingang der Kaution
                            ({euro(d.preis.kaution)}, Verwendungszweck „Kaution {d.referenz}“) als bestätigt – bitte
                            dann im Buchungskalender bestätigen. Der Kalender wird durch dieses Formular nicht geändert.
                        </Text>
                    )}

                    <Text style={label}>Buchungsnummer</Text>
                    <Text style={paragraph}>{d.referenz}</Text>
                    <Text style={label}>Zeitraum</Text>
                    <Text style={paragraph}>
                        {d.zeitraum} ({d.tage} Tag{d.tage === 1 ? "" : "e"}
                        {d.naechte > 0 ? `, ${d.naechte} ${d.naechte === 1 ? "Nacht" : "Nächte"}` : ""})
                    </Text>
                    <Text style={label}>Anlass / Personen</Text>
                    <Text style={paragraph}>{d.anlass}, ca. {d.personen} Personen</Text>
                    <Text style={label}>Mieter</Text>
                    <Text style={paragraph}>
                        {d.name}<br />{d.anschrift}<br />{d.telefon}<br />{d.email}
                    </Text>
                    {d.nachricht && (
                        <>
                            <Text style={label}>Anmerkungen</Text>
                            <Text style={{ ...paragraph, whiteSpace: "pre-wrap" }}>{d.nachricht}</Text>
                        </>
                    )}

                    <Hr style={hr} />
                    <Text style={label}>Vorläufige Kosten (Preisliste Stand {PREISLISTE_STAND})</Text>
                    {d.preis.posten.map((p, i) => (
                        <Row key={i}>
                            <Column style={{ ...paragraph, padding: "4px 0" }}>
                                {p.text}
                                {p.detail && <span style={{ color: "#6b7280" }}><br />{p.detail}</span>}
                            </Column>
                            <Column style={{ ...paragraph, textAlign: "right", verticalAlign: "top", padding: "4px 0", whiteSpace: "nowrap" }}>
                                {euro(p.betrag)}
                            </Column>
                        </Row>
                    ))}
                    <Hr style={hr} />
                    <Row>
                        <Column style={{ ...paragraph, fontWeight: "bold" }}>Vorläufige Gesamtsumme</Column>
                        <Column style={{ ...paragraph, fontWeight: "bold", textAlign: "right" }}>{euro(d.preis.summe)}</Column>
                    </Row>
                    <Row>
                        <Column style={paragraph}>davon Kaution – sofort fällig</Column>
                        <Column style={{ ...paragraph, textAlign: "right" }}>{euro(d.preis.kaution)}</Column>
                    </Row>
                    <Row>
                        <Column style={paragraph}>Restbetrag – nach der Vermietung per Rechnung</Column>
                        <Column style={{ ...paragraph, textAlign: "right" }}>{euro(d.preis.rest)}</Column>
                    </Row>

                    <Hr style={hr} />
                    <Text style={label}>{MIETVERTRAG_TITEL}</Text>
                    <Text style={paragraph}>Buchung von {d.zeitraum}</Text>
                    {MIETVERTRAG_PUNKTE.map((p, i) => (
                        <Text key={p} style={{ ...paragraph, margin: "6px 0" }}>{i + 1}. {p}</Text>
                    ))}
                    <Text style={{ ...paragraph, ...box }}>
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

                    <Text style={label}>Weitere Hinweise laut Preisliste</Text>
                    {MIETBEDINGUNGEN.map((b) => (
                        <Text key={b} style={{ ...paragraph, fontSize: "13px", margin: "4px 0" }}>• {b}</Text>
                    ))}
                </Section>

                <Section style={{ ...content, paddingBottom: 30 }}>
                    <Hr style={hr} />
                    <Text style={{ ...paragraph, fontSize: "12px", textAlign: "center", margin: 0 }}>
                        © Skiclub Wehingen e.V. - Steighof 1, 78564 Wehingen
                    </Text>
                </Section>
            </Container>
        </Body>
    </Html>
);

export default MietBuchung;

const main = {
    backgroundColor: "#dbddde",
    fontFamily:
        '-apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,Oxygen-Sans,Ubuntu,Cantarell,"Helvetica Neue",sans-serif',
};
const container = { margin: "30px auto", backgroundColor: "#fff", borderRadius: 5, overflow: "hidden" };
const content = { padding: "0 40px" };
const paragraph = { fontSize: "14px", lineHeight: "22px", color: "#3c4043" };
const label = { fontSize: "14px", lineHeight: "26px", fontWeight: "700", color: "#1279BF", marginBottom: "-12px" };
const box = { backgroundColor: "#EAF4FB", padding: "16px", borderRadius: 8 };
const hr = { borderColor: "#e8eaed", margin: "20px 0" };
