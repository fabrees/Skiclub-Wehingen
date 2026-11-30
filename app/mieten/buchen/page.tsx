import { Metadata } from "next";
import Link from "next/link";
import PageHeader from "@/components/PageHeader";
import MietBuchungForm from "@/components/MietBuchungForm";
import { istGueltigerTag } from "@/lib/datum";
import { DOKUMENTE } from "@/lib/verein";

export const metadata: Metadata = {
  title: "Skihütte buchen – Skiclub Wehingen",
  description:
    "Verbindliche Buchung der Skihütte des Skiclubs Wehingen mit Preisberechnung nach aktueller Preisliste.",
  robots: { index: false, follow: false },
};

type Props = {
  searchParams: Promise<{ von?: string; bis?: string; vorname?: string; nachname?: string; email?: string }>;
};

// Text aus dem Link übernehmen: nur ein Wert, ohne Zeilenumbrüche, begrenzte Länge
const textAusLink = (wert: unknown, max: number) =>
  typeof wert === "string" ? wert.replace(/[\r\n]+/g, " ").trim().slice(0, max) || undefined : undefined;

const Buchen = async ({ searchParams }: Props) => {
  const { von, bis, vorname, nachname, email } = await searchParams;
  const startVon = von && istGueltigerTag(von) ? von : undefined;
  const startBis = bis && istGueltigerTag(bis) ? bis : undefined;

  return (
    <div>
      <PageHeader eyebrow="Skihütte" title="Skihütte verbindlich buchen">
        Hier tragen Sie die Eckdaten Ihrer Hüttenmiete ein. Sie sehen sofort Ihren vorläufigen Preis nach der{" "}
        <a href={DOKUMENTE.mietpreise} target="_blank" rel="noopener noreferrer" className="font-semibold text-brand-600 underline">
          aktuellen Preisliste
        </a>
        . Mit Eingang der Kaution ist Ihre Reservierung bestätigt.
        <span className="mt-3 block text-base">
          Noch keinen Termin abgestimmt?{" "}
          <Link href="/mieten#anfrage" className="font-semibold text-brand-600 underline">
            Zur Mietanfrage
          </Link>
        </span>
      </PageHeader>

      <section className="mx-auto max-w-4xl px-4 py-12 sm:px-6 sm:py-16">
        <MietBuchungForm
          start={{
            von: startVon,
            bis: startBis,
            firstName: textAusLink(vorname, 100),
            lastName: textAusLink(nachname, 100),
            email: textAusLink(email, 200),
          }}
        />
      </section>
    </div>
  );
};

export default Buchen;
