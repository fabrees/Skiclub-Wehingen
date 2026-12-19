"use client";

import { useState } from "react";

// Die Adresse wird erst beim Klick zusammengesetzt, damit sie weder im HTML
// noch in den mitgelieferten Next.js-Daten im Klartext steht. Deshalb hier nur
// das Postfach (Teil vor dem @) übergeben, nie die ganze Adresse.
const DOMAIN_TEILE = ["sc-wehingen", "de"];

type Props = {
  name: string;
  postfach: string;
};

export default function MailAnzeigen({ name, postfach }: Props) {
  const [adresse, setAdresse] = useState<string | null>(null);

  if (adresse) {
    return (
      <a
        // Der Button verschwindet beim Klick, der Fokus wandert auf den Link
        ref={(link) => {
          link?.focus();
        }}
        href={`mailto:${adresse}`}
        className="block truncate text-sm text-brand-600 hover:underline"
      >
        {adresse}
      </a>
    );
  }

  return (
    <button
      type="button"
      onClick={() => setAdresse([postfach, DOMAIN_TEILE.join(".")].join("@"))}
      className="block text-sm text-brand-600 hover:underline"
    >
      E-Mail anzeigen<span className="sr-only"> von {name}</span>
    </button>
  );
}
