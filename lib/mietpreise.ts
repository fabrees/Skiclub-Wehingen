// Preisliste der Skihütte (Stand 01.07.2021, public/documents/mietpreise-skihuette.pdf).
// Wird von Formular (Browser) und API (Server) genutzt, damit beide gleich rechnen.
// Alle Beträge in Cent. Bei neuer Preisliste: Werte hier und das PDF austauschen.

import { tageImZeitraum, Tag } from "@/lib/datum";

export const PREISLISTE_STAND = "01.07.2021";

export type Saison = "sommer" | "winter";

export const SAISON_NAME: Record<Saison, string> = {
  sommer: "Sommer (01.05. – 30.09.)",
  winter: "Winter (01.10. – 30.04.)",
};

export const KAUTION = 5000;

export const MIETE: Record<Saison, { ersterTag: number; folgetag: number }> = {
  sommer: { ersterTag: 32000, folgetag: 8000 },
  winter: { ersterTag: 34000, folgetag: 10000 },
};

export const PERGOLA = {
  keine: { name: "Keine Pergola", preis: 0 },
  offen: { name: "Pergola offen mit Biergarnituren", preis: 2000 },
  dach: { name: "Pergola (nur Dach) mit Biergarnituren", preis: 7000 },
  komplett: { name: "Pergola (Dach, Seitenwände, Beleuchtung) mit Biergarnituren", preis: 15000 },
} as const;
export type PergolaOption = keyof typeof PERGOLA;

export const HEIZPILZ = {
  keiner: { name: "Kein Heizpilz", preis: 0 },
  ohneGas: { name: "Heizpilz – ohne Gas", preis: 1500 },
  mitGas: { name: "Heizpilz – mit Gas", preis: 3500 },
} as const;
export type HeizpilzOption = keyof typeof HEIZPILZ;

export const UEBERNACHTUNG = {
  erwachsene: { name: "Erwachsene", preis: 800 },
  jugendliche: { name: "Jugendliche", preis: 700 },
  kinder: { name: "Kinder", preis: 650 },
  kleinkinder: { name: "Kinder unter 5 Jahren", preis: 0 },
} as const;
export type Gastgruppe = keyof typeof UEBERNACHTUNG;
export const GASTGRUPPEN = Object.keys(UEBERNACHTUNG) as Gastgruppe[];

export const MAX_PERSONEN = 60; // Gruppen ohne Übernachtung
export const MAX_UEBERNACHTUNG = 30; // Matratzenlager

export type MietEingabe = {
  von: Tag;
  bis: Tag; // inklusive, wie im Buchungskalender
  personen: number;
  uebernachtung: boolean;
  gaeste: Record<Gastgruppe, number>;
  pergola: PergolaOption;
  heizpilz: HeizpilzOption;
};

export type Posten = { text: string; detail?: string; betrag: number };

export type MietPreis = {
  tage: number;
  naechte: number;
  posten: Posten[];
  summe: number;
  kaution: number;
  rest: number;
};

export function saisonVon(tag: Tag): Saison {
  const monat = Number(tag.slice(5, 7));
  return monat >= 5 && monat <= 9 ? "sommer" : "winter";
}

export const euro = (cent: number) =>
  (cent / 100).toLocaleString("de-DE", { style: "currency", currency: "EUR" });

export function anzahlUebernachtungsgaeste(gaeste: Record<Gastgruppe, number>) {
  return GASTGRUPPEN.reduce((s, g) => s + (gaeste[g] || 0), 0);
}

// Prüft die Eingabe fachlich; gibt eine Fehlermeldung oder null zurück
export function pruefeMietEingabe(e: MietEingabe): string | null {
  if (e.bis < e.von) return "Der Abreisetag muss nach dem Anreisetag liegen.";
  if (e.personen < 1) return "Bitte geben Sie die ungefähre Personenzahl an.";
  if (e.personen > MAX_PERSONEN) return `Die Hütte ist für Gruppen bis ${MAX_PERSONEN} Personen ausgelegt.`;
  if (e.uebernachtung) {
    const gaeste = anzahlUebernachtungsgaeste(e.gaeste);
    if (e.von === e.bis) return "Für eine Übernachtung bitte einen späteren Abreisetag wählen.";
    if (gaeste < 1) return "Bitte geben Sie an, wie viele Personen übernachten.";
    if (gaeste > MAX_UEBERNACHTUNG)
      return `Im Matratzenlager können höchstens ${MAX_UEBERNACHTUNG} Personen übernachten.`;
    if (gaeste > e.personen) return "Es können nicht mehr Personen übernachten, als insgesamt kommen.";
  }
  return null;
}

export function berechneMietpreis(e: MietEingabe): MietPreis {
  const tage = tageImZeitraum(e.von, e.bis);
  const naechte = Math.max(tage.length - 1, 0);
  const posten: Posten[] = [];

  // Erster Tag als Pauschale nach Saison des Anreisetags
  const ersteSaison = saisonVon(tage[0]);
  posten.push({
    text: "Gebühr für den ersten Tag (Pauschale)",
    detail: SAISON_NAME[ersteSaison],
    betrag: MIETE[ersteSaison].ersterTag,
  });

  // Folgetage je Saison zusammengefasst
  const folgetage: Record<Saison, number> = { sommer: 0, winter: 0 };
  for (const t of tage.slice(1)) folgetage[saisonVon(t)]++;
  for (const s of ["sommer", "winter"] as Saison[]) {
    const n = folgetage[s];
    if (n > 0) {
      posten.push({
        text: `${n} weitere${n === 1 ? "r" : ""} Folgetag${n === 1 ? "" : "e"}`,
        detail: `${SAISON_NAME[s]}, je ${euro(MIETE[s].folgetag)}`,
        betrag: n * MIETE[s].folgetag,
      });
    }
  }

  // Zusatzleistungen werden je Miettag berechnet
  const tagText = `${tage.length} ${tage.length === 1 ? "Tag" : "Tage"}`;
  for (const extra of [
    e.pergola !== "keine" ? PERGOLA[e.pergola] : null,
    e.heizpilz !== "keiner" ? HEIZPILZ[e.heizpilz] : null,
  ]) {
    if (extra) posten.push({ text: extra.name, detail: `${tagText} × ${euro(extra.preis)}`, betrag: tage.length * extra.preis });
  }

  if (e.uebernachtung && naechte > 0) {
    for (const g of GASTGRUPPEN) {
      const n = e.gaeste[g] || 0;
      if (n > 0) {
        const preis = UEBERNACHTUNG[g].preis;
        posten.push({
          text: `Übernachtung ${UEBERNACHTUNG[g].name}`,
          detail: preis
            ? `${n} × ${naechte} ${naechte === 1 ? "Nacht" : "Nächte"} × ${euro(preis)}`
            : `${n} Person${n === 1 ? "" : "en"}, frei`,
          betrag: n * naechte * preis,
        });
      }
    }
  }

  const summe = posten.reduce((s, p) => s + p.betrag, 0);
  return { tage: tage.length, naechte, posten, summe, kaution: KAUTION, rest: Math.max(summe - KAUTION, 0) };
}

// Hinweise aus der Preisliste, die nicht in die Summe eingehen
export const MIETBEDINGUNGEN = [
  "Die Preise verstehen sich inkl. 19 % MwSt und inkl. Küchenbenutzung.",
  "Bettzeug (Schlafsack, Spannleintuch usw.) ist mitzubringen.",
  "Die Skihütte ist sauber und gereinigt zu verlassen. Bei dann noch vorhandenen Verunreinigungen ist eine Gebühr von mindestens 30 Euro zu entrichten.",
  "Die Kaution wird mit der Rechnung verrechnet und gilt als Vorauszahlung.",
  "Eine Rückzahlung der Kaution erfolgt – auch bei Rücktritt vom Mietvertrag – nicht.",
];
