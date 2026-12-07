// Gemeinsame Helfer für die Formulare mit Mailversand (nur Server)

export function smtpKonfiguration() {
    const { SMTP_HOST, SMTP_PORT, SMTP_USER, SMTP_PASS, MIETANFRAGE_FROM, MIETANFRAGE_TO } = process.env;
    if (!SMTP_HOST || !SMTP_USER || !SMTP_PASS || !MIETANFRAGE_FROM || !MIETANFRAGE_TO) return null;

    const port = Number(SMTP_PORT ?? 465);
    return {
        transport: {
            host: SMTP_HOST,
            port,
            // Port 465: direkt TLS, sonst STARTTLS
            secure: process.env.SMTP_SECURE ? process.env.SMTP_SECURE === "true" : port === 465,
            auth: { user: SMTP_USER, pass: SMTP_PASS },
        },
        from: MIETANFRAGE_FROM,
        to: MIETANFRAGE_TO.split(",").map((a) => a.trim()).filter(Boolean),
    };
}

// Einfache Begrenzung pro IP (im Speicher des Prozesses), je Formular eigene Instanz
export function rateLimiter(limit: number, fensterMs: number) {
    const zugriffe = new Map<string, number[]>();
    return (ip: string) => {
        const jetzt = Date.now();
        const zeiten = (zugriffe.get(ip) ?? []).filter((t) => jetzt - t < fensterMs);
        zeiten.push(jetzt);
        zugriffe.set(ip, zeiten);
        return zeiten.length > limit;
    };
}

// Öffentliche Adresse der Website für Links in Mails.
// NEXTAUTH_URL ist je Umgebung gesetzt (live/test), sonst die Adresse der Anfrage.
export function oeffentlicheUrl(req: { nextUrl: { origin: string } }) {
    return process.env.NEXTAUTH_URL || req.nextUrl.origin;
}
