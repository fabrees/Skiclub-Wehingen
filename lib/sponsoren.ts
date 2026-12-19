/**
 * Sponsoren des MTB-Trails.
 *
 * Neue Sponsoren einfach unten in das Array `sponsoren` eintragen. Die
 * Reihenfolge innerhalb einer Stufe bestimmt die Reihenfolge auf der Seite.
 *
 * logo:    optional, Pfad zu einer Datei unter /public,
 *          z.B. "/mtb/sponsoren/musterfirma.png". Ohne Logo wird der Name
 *          als Schriftzug dargestellt. Die Stufe "unterstuetzer" wird immer
 *          als reine Namensliste ohne Logos angezeigt.
 * website: optional, mit "https://" beginnend.
 */

export type SponsorLevel = "top" | "partner" | "unterstuetzer";

export interface Sponsor {
  name: string;
  level: SponsorLevel;
  logo?: string;
  website?: string;
}

export const sponsorLevel: {
  key: SponsorLevel;
  title: string;
  description: string;
}[] = [
  {
    key: "top",
    title: "Top Trail Partner",
    description: "Prägen den Trail und genießen maximale Sichtbarkeit.",
  },
  {
    key: "partner",
    title: "Trail Partner",
    description: "Bringen den Trail voran und gestalten ihn sichtbar mit.",
  },
  {
    key: "unterstuetzer",
    title: "Weitere Unterstützer",
    description: "Sind dabei und unterstützen als wichtige Basis den Trailbau.",
  },
];

export const sponsoren: Sponsor[] = [
  { name: "Häring", level: "top", logo: "/mtb/sponsoren/haering.png" },
  { name: "Rees Zerspanungstechnik", level: "top", logo: "/mtb/sponsoren/rees-zerspanungstechnik.png" },
  { name: "Radwelt Meßmer Rottweil", level: "top", logo: "/mtb/sponsoren/radwelt-messmer.png" },

  { name: "Treppenbau Kreuzberger", level: "partner", logo: "/mtb/sponsoren/treppenbau-kreuzberger.png" },
  { name: "Pizzeria Il Gusto", level: "partner", logo: "/mtb/sponsoren/pizzeria-il-gusto.png" },
  { name: "Hebach", level: "partner", logo: "/mtb/sponsoren/hebach.png" },
  { name: "Gosma – Weber Gruppe", level: "partner", logo: "/mtb/sponsoren/gosma-weber-gruppe.png" },
  { name: "Denkinger", level: "partner", logo: "/mtb/sponsoren/denkinger.png" },
  { name: "Volz Gruppe", level: "partner", logo: "/mtb/sponsoren/volz-gruppe.png" },
  { name: "Soflex", level: "partner", logo: "/mtb/sponsoren/soflex.png" },
  { name: "Warad", level: "partner", logo: "/mtb/sponsoren/warad.png" },
  { name: "Planungsbüro Hermle", level: "partner", logo: "/mtb/sponsoren/planungsbuero-hermle.png" },
  { name: "Hapa", level: "partner", logo: "/mtb/sponsoren/hapa.png" },
  { name: "Sieger Aktiengesellschaft", level: "partner", logo: "/mtb/sponsoren/sieger.png" },
  { name: "Hirsch Privatbrauerei", level: "partner", logo: "/mtb/sponsoren/hirsch-brauerei.png" },
  { name: "EnBW", level: "partner", logo: "/mtb/sponsoren/enbw.png" },
  { name: "Staiger & Schneider Holzbauwerke", level: "partner", logo: "/mtb/sponsoren/staiger-schneider.png" },
  { name: "Andreas Kirsch & Susanne Lander vom Steighof 1", level: "partner" },
  { name: "Aesculap – B. Braun", level: "partner", logo: "/mtb/sponsoren/aesculap.png" },

  { name: "Arap’s Kebap", level: "unterstuetzer" },
  { name: "Kreissparkasse Tuttlingen", level: "unterstuetzer" },
  { name: "Jürgen Forster GmbH & Co. KG", level: "unterstuetzer" },
  { name: "Marquardt Gruppe", level: "unterstuetzer" },
  { name: "Queens Pub", level: "unterstuetzer" },
  { name: "Fortschritt Physiotherapie und Training", level: "unterstuetzer" },
  { name: "Gätschmann Optik", level: "unterstuetzer" },
  { name: "Rüdiger Tack", level: "unterstuetzer" },
  { name: "Gerd Linse", level: "unterstuetzer" },
  { name: "Holzmanufaktur Rottweil", level: "unterstuetzer" },
  { name: "Penny: Dein Lebensmittel-Discounter", level: "unterstuetzer" },
  { name: "Volksbank Schwarzwald-Donau-Neckar eG", level: "unterstuetzer" },
  { name: "Bierhelden GbR", level: "unterstuetzer" },
  { name: "Klemens Burkard", level: "unterstuetzer" },
  { name: "BIKEBOX GmbH", level: "unterstuetzer" },
];

export const sponsorenByLevel = (level: SponsorLevel): Sponsor[] =>
  sponsoren.filter((sponsor) => sponsor.level === level);
