// Link auf die Buchungsseite mit vorausgefüllten Angaben.
// Wird vom Admin-Bereich per Mail an den Mieter geschickt.

import { istGueltigerTag, Tag } from "@/lib/datum";

export const BUCHUNGSSEITE = "/mieten/buchen";

// Im Kalender steht der Name als ein Feld ("Vorname Nachname").
// Erstes Wort = Vorname, Rest = Nachname (z. B. "Anna von Berg").
export function nameAufteilen(name: string | null | undefined) {
  const teile = (name ?? "").trim().split(/\s+/).filter(Boolean);
  if (teile.length < 2) return { vorname: teile[0], nachname: undefined };
  return { vorname: teile[0], nachname: teile.slice(1).join(" ") };
}

export function buchungsLink(
  basisUrl: string,
  angaben: { von?: Tag; bis?: Tag; name?: string | null; email?: string | null }
) {
  const url = new URL(BUCHUNGSSEITE, basisUrl);
  const { vorname, nachname } = nameAufteilen(angaben.name);
  const werte: Record<string, string | null | undefined> = {
    von: angaben.von && istGueltigerTag(angaben.von) ? angaben.von : undefined,
    bis: angaben.bis && istGueltigerTag(angaben.bis) ? angaben.bis : undefined,
    vorname,
    nachname,
    email: angaben.email?.trim(),
  };
  for (const [schluessel, wert] of Object.entries(werte)) {
    if (wert) url.searchParams.set(schluessel, wert);
  }
  return url.toString();
}
