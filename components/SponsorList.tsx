import React from "react";
import Image from "next/image";
import { Sponsor, sponsorLevel, sponsoren, sponsorenByLevel } from "@/lib/sponsoren";

const SponsorCard = ({ sponsor }: { sponsor: Sponsor }) => {
  const content = (
    <div
      className={`flex w-full items-center justify-center rounded-2xl bg-white ring-1 ring-slate-200 transition hover:ring-brand-500 ${
        sponsor.level === "top" ? "h-36 p-6 sm:h-44" : "h-28 p-4 sm:h-36"
      }`}
    >
      {sponsor.logo ? (
        <Image
          src={sponsor.logo}
          alt={`Logo ${sponsor.name}`}
          width={640}
          height={400}
          className="h-full w-full object-contain"
        />
      ) : (
        <span className="text-balance text-center text-sm font-bold text-alb-900 sm:text-lg">{sponsor.name}</span>
      )}
    </div>
  );

  if (!sponsor.website) return content;

  return (
    <a
      href={sponsor.website}
      target="_blank"
      rel="noopener noreferrer"
      title={sponsor.name}
      className="block"
    >
      {content}
    </a>
  );
};

const SponsorNames = ({ sponsors }: { sponsors: Sponsor[] }) => (
  <ul className="mt-4 flex max-w-4xl flex-wrap justify-center gap-3">
    {sponsors.map((sponsor) => (
      <li
        key={sponsor.name}
        className="rounded-full bg-white px-4 py-2 text-center font-semibold text-alb-900 ring-1 ring-slate-200"
      >
        {sponsor.website ? (
          <a
            href={sponsor.website}
            target="_blank"
            rel="noopener noreferrer"
            className="hover:text-brand-600 hover:underline"
          >
            {sponsor.name}
          </a>
        ) : (
          sponsor.name
        )}
      </li>
    ))}
  </ul>
);

const SponsorList = () => {
  if (sponsoren.length === 0) {
    return (
      <div className="max-w-3xl rounded-2xl bg-white p-8 ring-1 ring-slate-200">
        <p className="text-lg leading-relaxed">
          Unsere Sponsoren werden hier in Kürze vorgestellt. Sie möchten den
          Trail unterstützen? Dann melden Sie sich bei uns unter{" "}
          <a
            href="&#109;&#97;&#105;&#108;&#116;&#111;&#58;&#97;&#117;&#115;&#115;&#99;&#104;&#117;&#115;&#115;&#64;&#115;&#99;&#45;&#119;&#101;&#104;&#105;&#110;&#103;&#101;&#110;&#46;&#100;&#101;"
            className="font-bold text-brand-600 hover:underline"
          >
            ausschuss@sc-wehingen.de
          </a>
          .
        </p>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-12">
      {sponsorLevel.map((level) => {
        const sponsorenDerStufe = sponsorenByLevel(level.key);
        if (sponsorenDerStufe.length === 0) return null;

        return (
          <div key={level.key} className="flex flex-col items-center gap-4">
            <h3 className="text-xl font-extrabold text-alb-900 sm:text-2xl">
              {level.title}
            </h3>
            <p className="text-center text-lg text-slate-500">{level.description}</p>

            {level.key === "unterstuetzer" ? (
              <SponsorNames sponsors={sponsorenDerStufe} />
            ) : (
              <div
                className={`mt-4 grid w-full ${
                  level.key === "top"
                    ? "gap-6 md:grid-cols-3"
                    : "grid-cols-2 gap-4 sm:gap-6 md:grid-cols-3 lg:grid-cols-4"
                }`}
              >
                {sponsorenDerStufe.map((sponsor) => (
                  <SponsorCard key={sponsor.name} sponsor={sponsor} />
                ))}
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
};

export default SponsorList;
