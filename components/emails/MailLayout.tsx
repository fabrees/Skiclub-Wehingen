import { Body, Button, Column, Container, Head, Heading, Hr, Html, Link, Preview, Row, Section, Text } from "@react-email/components";
import * as React from "react";

// Gemeinsames Layout und Stile aller Vereins-Mails.
// Abstände und Hintergrund liegen bewusst auf Tabellenzellen: Webmailer
// entfernen oft das <body>-Styling und ignorieren Padding an Tabellen.

const schrift =
    '-apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,Oxygen-Sans,Ubuntu,Cantarell,"Helvetica Neue",sans-serif';

// Farben der Website: Alb-Blau hell als Fläche, Gletscherblau als Akzent
const farbe = {
    flaeche: "#F3F7FB",
    rahmen: "#E3EDF6",
    akzent: "#1279BF",
    akzentHell: "#CDE6F6",
    hinweis: "#EAF4FB",
    text: "#14283D",
    textLeise: "#2F5B85",
    grau: "#6b7280",
};

export const stil = {
    text: { fontSize: "14px", lineHeight: "22px", color: farbe.text },
    klein: { fontSize: "13px", lineHeight: "20px", color: farbe.text, margin: "4px 0" },
    leise: { color: farbe.grau },
    label: { fontSize: "14px", lineHeight: "26px", fontWeight: "700", color: farbe.akzent, margin: "16px 0 0" },
    box: { fontSize: "14px", lineHeight: "22px", color: farbe.text, backgroundColor: farbe.hinweis, padding: "16px", borderRadius: 8 },
    trenner: { borderColor: farbe.rahmen, margin: "20px 0" },
};

export const MailLayout = ({
    vorschau,
    titel,
    children,
}: {
    vorschau: string;
    titel: string;
    children: React.ReactNode;
}) => (
    <Html lang="de">
        <Head />
        <Preview>{vorschau}</Preview>
        <Body style={{ margin: 0, padding: 0, backgroundColor: farbe.flaeche, fontFamily: schrift }}>
            <Section style={{ width: "100%", backgroundColor: farbe.flaeche }}>
                <Row>
                    <Column style={{ padding: "32px 12px" }}>
                        <Container style={karte}>
                            <Section style={{ backgroundColor: farbe.akzent }}>
                                <Row>
                                    <Column style={{ padding: "24px 32px" }}>
                                        <Text style={kopfMarke}>SKICLUB WEHINGEN E.V.</Text>
                                        <Heading style={kopfTitel}>{titel}</Heading>
                                    </Column>
                                </Row>
                            </Section>
                            <Section>
                                <Row>
                                    <Column style={{ padding: "12px 32px 28px" }}>{children}</Column>
                                </Row>
                            </Section>
                        </Container>
                        <Container>
                            <Text style={fuss}>
                                Skiclub Wehingen e.V. · Steighof 1 · 78564 Wehingen
                                <br />
                                sc-wehingen.de
                            </Text>
                        </Container>
                    </Column>
                </Row>
            </Section>
        </Body>
    </Html>
);

// Überschrift mit Wert darunter, z. B. "Zeitraum" / "01.12.2026"
export const Feld = ({ titel, children, vorformatiert }: { titel: string; children: React.ReactNode; vorformatiert?: boolean }) => (
    <>
        <Text style={stil.label}>{titel}</Text>
        <Text style={{ ...stil.text, margin: "2px 0 0", ...(vorformatiert ? { whiteSpace: "pre-wrap" as const } : {}) }}>
            {children}
        </Text>
    </>
);

export const Trenner = () => <Hr style={stil.trenner} />;

// Zeile mit Text links und Betrag rechts
export const BetragZeile = ({ text, detail, betrag, fett }: { text: string; detail?: string; betrag: string; fett?: boolean }) => (
    <Row>
        <Column style={{ ...stil.text, padding: "4px 0", ...(fett ? { fontWeight: "bold" } : {}) }}>
            {text}
            {detail && <span style={stil.leise}><br />{detail}</span>}
        </Column>
        <Column
            style={{
                ...stil.text,
                padding: "4px 0",
                textAlign: "right",
                verticalAlign: "top",
                whiteSpace: "nowrap",
                ...(fett ? { fontWeight: "bold" } : {}),
            }}
        >
            {betrag}
        </Column>
    </Row>
);

// Blauer Knopf als Link; dazu passend LinkZumKopieren, falls der Knopf nicht geht
export const Knopf = ({ href, children }: { href: string; children: React.ReactNode }) => (
    <Button href={href} style={knopf}>
        {children}
    </Button>
);

export const LinkZumKopieren = ({ href }: { href: string }) => (
    <Text style={stil.klein}>
        Falls der Knopf nicht funktioniert, kopieren Sie diesen Link in Ihren Browser:
        <br />
        <Link href={href} style={{ color: farbe.akzent, wordBreak: "break-all" }}>{href}</Link>
    </Text>
);

export const TextLink = ({ href, children }: { href: string; children: React.ReactNode }) => (
    <Link href={href} style={{ color: farbe.akzent }}>{children}</Link>
);

const knopf = {
    display: "inline-block",
    margin: "16px 0 8px",
    padding: "12px 24px",
    borderRadius: "999px",
    backgroundColor: farbe.akzent,
    color: "#ffffff",
    fontSize: "15px",
    fontWeight: "700",
    textDecoration: "none",
};

const karte = {
    maxWidth: "600px",
    backgroundColor: "#ffffff",
    border: `1px solid ${farbe.rahmen}`,
    borderRadius: "12px",
    overflow: "hidden",
};
const kopfMarke = { margin: 0, fontSize: "12px", lineHeight: "18px", letterSpacing: "1.5px", fontWeight: "700", color: farbe.akzentHell };
const kopfTitel = { margin: "6px 0 0", fontSize: "22px", lineHeight: "28px", fontWeight: "800", color: "#ffffff" };
const fuss = { margin: "16px 0 0", fontSize: "12px", lineHeight: "18px", textAlign: "center" as const, color: farbe.textLeise };
