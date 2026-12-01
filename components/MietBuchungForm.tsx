"use client";
import React, { useState } from "react";
import { useForm } from "react-hook-form";
import { formatZeitraum, heute, istGueltigerTag } from "@/lib/datum";
import { MIETVERTRAG_PUNKTE, MIETVERTRAG_TITEL, MIETVERTRAG_ZUSTIMMUNG } from "@/lib/mietvertrag";
import {
    berechneMietpreis,
    euro,
    GASTGRUPPEN,
    Gastgruppe,
    HEIZPILZ,
    HeizpilzOption,
    MAX_PERSONEN,
    MAX_UEBERNACHTUNG,
    MIETBEDINGUNGEN,
    MietPreis,
    PERGOLA,
    PergolaOption,
    PREISLISTE_STAND,
    pruefeMietEingabe,
    UEBERNACHTUNG,
} from "@/lib/mietpreise";

type FormValues = {
    von: string;
    bis: string;
    personen: number;
    uebernachtung: boolean;
    gaeste: Record<Gastgruppe, number>;
    pergola: PergolaOption;
    heizpilz: HeizpilzOption;
    anlass: string;
    firstName: string;
    lastName: string;
    strasse: string;
    plz: string;
    ort: string;
    telefon: string;
    email: string;
    nachricht: string;
    bedingungen: boolean;
    website: string;
};

type Erfolg = {
    referenz: string;
    zeitraum: string;
    preis: MietPreis;
    email: string;
    bestaetigungVersendet: boolean;
    bank: { kontoinhaber: string; iban: string; bank?: string } | null;
};

const inputClass = (hasError: boolean) =>
    `w-full rounded-xl border bg-white px-4 py-3 text-base outline-none transition focus:border-brand-500 focus:ring-2 focus:ring-brand-100 ${
        hasError ? "border-red-500" : "border-slate-300"
    }`;

const FehlerText = ({ text }: { text?: string }) =>
    text ? <p className="mt-1 text-sm text-red-600">{text}</p> : null;

const Label = ({ htmlFor, children }: { htmlFor: string; children: React.ReactNode }) => (
    <label htmlFor={htmlFor} className="mb-2 block font-semibold text-alb-900">{children}</label>
);

const zahl = (v: unknown) => {
    const n = Number(v);
    return Number.isFinite(n) && n > 0 ? Math.floor(n) : 0;
};

const PreisTabelle = ({ preis }: { preis: MietPreis }) => (
    <div>
        <table className="w-full text-left text-sm sm:text-base">
            <tbody>
                {preis.posten.map((p, i) => (
                    <tr key={i} className="border-b border-slate-200 align-top">
                        <td className="py-2 pr-3">
                            {p.text}
                            {p.detail && <span className="block text-sm text-slate-500">{p.detail}</span>}
                        </td>
                        <td className="whitespace-nowrap py-2 text-right tabular-nums">{euro(p.betrag)}</td>
                    </tr>
                ))}
                <tr className="font-extrabold text-alb-900">
                    <td className="pt-3">Vorläufige Gesamtsumme</td>
                    <td className="whitespace-nowrap pt-3 text-right tabular-nums">{euro(preis.summe)}</td>
                </tr>
            </tbody>
        </table>
        <div className="mt-4 grid gap-3 sm:grid-cols-2">
            <div className="rounded-xl bg-brand-50 p-4">
                <p className="text-sm font-semibold text-brand-700">Jetzt fällig: Kaution</p>
                <p className="text-2xl font-extrabold text-alb-900 tabular-nums">{euro(preis.kaution)}</p>
                <p className="mt-1 text-sm">Mit Eingang der Kaution ist die Reservierung bestätigt.</p>
            </div>
            <div className="rounded-xl bg-alb-50 p-4">
                <p className="text-sm font-semibold text-alb-600">Später: vorläufiger Restbetrag</p>
                <p className="text-2xl font-extrabold text-alb-900 tabular-nums">{euro(preis.rest)}</p>
                <p className="mt-1 text-sm">Wird nach der Vermietung in Rechnung gestellt.</p>
            </div>
        </div>
    </div>
);

type StartWerte = { von?: string; bis?: string; firstName?: string; lastName?: string; email?: string };

const MietBuchungForm = ({ start = {} }: { start?: StartWerte }) => {
    const {
        register,
        handleSubmit,
        watch,
        formState: { errors, isSubmitting },
    } = useForm<FormValues>({
        defaultValues: {
            von: start.von ?? "",
            bis: start.bis ?? "",
            firstName: start.firstName ?? "",
            lastName: start.lastName ?? "",
            email: start.email ?? "",
            personen: undefined,
            uebernachtung: false,
            gaeste: { erwachsene: 0, jugendliche: 0, kinder: 0, kleinkinder: 0 },
            pergola: "keine",
            heizpilz: "keiner",
            bedingungen: false,
        },
    });

    const [erfolg, setErfolg] = useState<Erfolg | null>(null);
    const [error, setError] = useState<string | null>(null);

    const werte = watch();
    const eingabe = {
        von: werte.von,
        bis: werte.bis,
        personen: zahl(werte.personen),
        uebernachtung: !!werte.uebernachtung,
        gaeste: Object.fromEntries(GASTGRUPPEN.map((g) => [g, zahl(werte.gaeste?.[g])])) as Record<Gastgruppe, number>,
        pergola: werte.pergola,
        heizpilz: werte.heizpilz,
    };
    const datumOk = istGueltigerTag(eingabe.von) && istGueltigerTag(eingabe.bis);
    const eingabeFehler = datumOk ? pruefeMietEingabe(eingabe) : null;
    const preis = datumOk && eingabe.bis >= eingabe.von ? berechneMietpreis(eingabe) : null;

    const onSubmit = async (data: FormValues) => {
        setError(null);
        if (eingabeFehler) {
            setError(eingabeFehler);
            return;
        }
        try {
            const response = await fetch("/api/mietbuchung", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ ...data, ...eingabe }),
            });
            const result = await response.json().catch(() => null);
            if (!response.ok) {
                setError(result?.error ?? "Senden fehlgeschlagen. Bitte versuchen Sie es erneut.");
                return;
            }
            setErfolg({
                referenz: result.referenz,
                zeitraum: formatZeitraum(data.von, data.bis),
                preis: result.preis,
                email: data.email,
                bestaetigungVersendet: result.bestaetigungVersendet,
                bank: result.bank,
            });
            window.scrollTo({ top: 0, behavior: "smooth" });
        } catch {
            setError("Keine Verbindung. Bitte prüfen Sie Ihre Internetverbindung und versuchen Sie es erneut.");
        }
    };

    if (erfolg) {
        return (
            <div className="space-y-6">
                <div className="rounded-2xl bg-tanne-50 p-6">
                    <p className="text-lg font-bold text-alb-900">Vielen Dank – Ihre Buchung ist eingegangen!</p>
                    <p className="mt-2">
                        Buchungsnummer <strong>{erfolg.referenz}</strong> für den Zeitraum {erfolg.zeitraum}.{" "}
                        {erfolg.bestaetigungVersendet
                            ? `Eine Bestätigung mit allen Angaben haben wir an ${erfolg.email} gesendet.`
                            : `Die Bestätigung an ${erfolg.email} konnte leider nicht zugestellt werden – der Verein hat Ihre Buchung aber erhalten.`}
                    </p>
                </div>
                <div className="rounded-2xl ring-1 ring-brand-100 p-6">
                    <p className="font-bold text-alb-900">So geht es weiter</p>
                    <p className="mt-2">
                        Bitte überweisen Sie jetzt die Kaution von <strong>{euro(erfolg.preis.kaution)}</strong>. Mit
                        Eingang der Kaution ist Ihre Reservierung bestätigt.
                    </p>
                    {erfolg.bank ? (
                        <dl className="mt-4 grid grid-cols-[auto_1fr] gap-x-4 gap-y-1">
                            <dt className="font-semibold">Kontoinhaber</dt><dd>{erfolg.bank.kontoinhaber}</dd>
                            <dt className="font-semibold">IBAN</dt><dd className="tabular-nums">{erfolg.bank.iban}</dd>
                            {erfolg.bank.bank && (<><dt className="font-semibold">Bank</dt><dd>{erfolg.bank.bank}</dd></>)}
                            <dt className="font-semibold">Verwendungszweck</dt><dd>Kaution {erfolg.referenz}</dd>
                        </dl>
                    ) : (
                        <p className="mt-2">
                            Die Bankverbindung teilt Ihnen der Hüttenwart mit. Verwendungszweck: Kaution {erfolg.referenz}
                        </p>
                    )}
                </div>
                <PreisTabelle preis={erfolg.preis} />
            </div>
        );
    }

    return (
        <form onSubmit={handleSubmit(onSubmit)} method="POST" action={""} className="space-y-8">
            {/* Zeitraum */}
            <fieldset className="space-y-4">
                <legend className="text-xl font-extrabold text-alb-900">1. Zeitraum</legend>
                <div className="grid gap-5 sm:grid-cols-2">
                    <div>
                        <Label htmlFor="von">Anreisetag</Label>
                        <input
                            id="von"
                            type="date"
                            min={heute()}
                            {...register("von", { required: "Bitte geben Sie den Anreisetag an" })}
                            className={inputClass(!!errors.von)}
                        />
                        <FehlerText text={errors.von?.message} />
                    </div>
                    <div>
                        <Label htmlFor="bis">Abreisetag</Label>
                        <input
                            id="bis"
                            type="date"
                            min={werte.von || heute()}
                            {...register("bis", {
                                required: "Bitte geben Sie den Abreisetag an",
                                validate: (bis, v) => !v.von || bis >= v.von || "Der Abreisetag liegt vor dem Anreisetag",
                            })}
                            className={inputClass(!!errors.bis)}
                        />
                        <FehlerText text={errors.bis?.message} />
                    </div>
                </div>
                <p className="text-sm text-slate-600">
                    An- und Abreisetag zählen jeweils als Miettag. Geht der Nutzungszeitraum über Mitternacht, so
                    ist auch der Folgetag zu buchen.
                </p>
            </fieldset>

            {/* Personen */}
            <fieldset className="space-y-4">
                <legend className="text-xl font-extrabold text-alb-900">2. Personen</legend>
                <div className="sm:w-1/2">
                    <Label htmlFor="personen">Ungefähre Anzahl Personen</Label>
                    <input
                        id="personen"
                        type="number"
                        inputMode="numeric"
                        min={1}
                        max={MAX_PERSONEN}
                        placeholder="z. B. 25"
                        {...register("personen", {
                            required: "Bitte geben Sie die ungefähre Personenzahl an",
                            min: { value: 1, message: "Mindestens 1 Person" },
                            max: { value: MAX_PERSONEN, message: `Gruppen bis ${MAX_PERSONEN} Personen` },
                        })}
                        className={inputClass(!!errors.personen)}
                    />
                    <FehlerText text={errors.personen?.message} />
                </div>
                <label className="flex items-center gap-3 font-semibold text-alb-900">
                    <input type="checkbox" {...register("uebernachtung")} className="h-5 w-5 accent-brand-500" />
                    Mit Übernachtung im Matratzenlager (bis {MAX_UEBERNACHTUNG} Personen)
                </label>
                {werte.uebernachtung && (
                    <div className="grid gap-4 rounded-2xl bg-alb-50 p-4 sm:grid-cols-2">
                        {GASTGRUPPEN.map((g) => (
                            <div key={g}>
                                <Label htmlFor={`gaeste-${g}`}>
                                    {UEBERNACHTUNG[g].name}{" "}
                                    <span className="font-normal text-slate-500">
                                        ({UEBERNACHTUNG[g].preis ? `${euro(UEBERNACHTUNG[g].preis)} je Nacht` : "frei"})
                                    </span>
                                </Label>
                                <input
                                    id={`gaeste-${g}`}
                                    type="number"
                                    inputMode="numeric"
                                    min={0}
                                    max={MAX_UEBERNACHTUNG}
                                    {...register(`gaeste.${g}` as const, { min: 0 })}
                                    className={inputClass(false)}
                                />
                            </div>
                        ))}
                        <p className="text-sm text-slate-600 sm:col-span-2">
                            Bettzeug (Schlafsack, Spannleintuch usw.) ist mitzubringen.
                        </p>
                    </div>
                )}
            </fieldset>

            {/* Zusatzleistungen */}
            <fieldset className="space-y-4">
                <legend className="text-xl font-extrabold text-alb-900">3. Zusatzleistungen</legend>
                <div className="grid gap-5 sm:grid-cols-2">
                    <div>
                        <Label htmlFor="pergola">Pergola</Label>
                        <select id="pergola" {...register("pergola")} className={inputClass(false)}>
                            {(Object.keys(PERGOLA) as PergolaOption[]).map((k) => (
                                <option key={k} value={k}>
                                    {PERGOLA[k].name}{PERGOLA[k].preis ? ` (+ ${euro(PERGOLA[k].preis)} je Tag)` : ""}
                                </option>
                            ))}
                        </select>
                    </div>
                    <div>
                        <Label htmlFor="heizpilz">Heizpilz</Label>
                        <select id="heizpilz" {...register("heizpilz")} className={inputClass(false)}>
                            {(Object.keys(HEIZPILZ) as HeizpilzOption[]).map((k) => (
                                <option key={k} value={k}>
                                    {HEIZPILZ[k].name}{HEIZPILZ[k].preis ? ` (+ ${euro(HEIZPILZ[k].preis)} je Tag)` : ""}
                                </option>
                            ))}
                        </select>
                    </div>
                </div>
            </fieldset>

            {/* Preis */}
            <section aria-live="polite" className="rounded-2xl bg-white p-5 ring-1 ring-brand-100 sm:p-6">
                <h3 className="text-xl font-extrabold text-alb-900">Ihr vorläufiger Preis</h3>
                <p className="mb-4 text-sm text-slate-500">Nach Preisliste, Stand {PREISLISTE_STAND}</p>
                {preis ? (
                    <>
                        {eingabeFehler && eingabe.personen > 0 && (
                            <p className="mb-4 rounded-xl bg-amber-50 p-3 text-amber-800">{eingabeFehler}</p>
                        )}
                        <PreisTabelle preis={preis} />
                    </>
                ) : (
                    <p className="text-slate-600">Bitte zuerst An- und Abreisetag eintragen.</p>
                )}
            </section>

            {/* Mieter */}
            <fieldset className="space-y-5">
                <legend className="text-xl font-extrabold text-alb-900">4. Ihre Angaben</legend>
                <div>
                    <Label htmlFor="anlass">Anlass</Label>
                    <input
                        id="anlass"
                        type="text"
                        placeholder="z. B. Geburtstagsfeier, Vereinsausflug, Klassenfahrt"
                        {...register("anlass", { required: "Bitte geben Sie den Anlass an", maxLength: 200 })}
                        className={inputClass(!!errors.anlass)}
                    />
                    <FehlerText text={errors.anlass?.message} />
                </div>
                <div className="grid gap-5 sm:grid-cols-2">
                    <div>
                        <Label htmlFor="firstName">Vorname</Label>
                        <input
                            id="firstName"
                            type="text"
                            autoComplete="given-name"
                            {...register("firstName", { required: "Bitte geben Sie einen Vornamen an", minLength: { value: 2, message: "Bitte geben Sie einen gültigen Vornamen an" } })}
                            className={inputClass(!!errors.firstName)}
                        />
                        <FehlerText text={errors.firstName?.message} />
                    </div>
                    <div>
                        <Label htmlFor="lastName">Nachname</Label>
                        <input
                            id="lastName"
                            type="text"
                            autoComplete="family-name"
                            {...register("lastName", { required: "Bitte geben Sie einen Nachnamen an", minLength: { value: 2, message: "Bitte geben Sie einen gültigen Nachnamen an" } })}
                            className={inputClass(!!errors.lastName)}
                        />
                        <FehlerText text={errors.lastName?.message} />
                    </div>
                </div>
                <div>
                    <Label htmlFor="strasse">Straße und Hausnummer</Label>
                    <input
                        id="strasse"
                        type="text"
                        autoComplete="street-address"
                        {...register("strasse", { required: "Bitte geben Sie Ihre Anschrift an (für die Rechnung)" })}
                        className={inputClass(!!errors.strasse)}
                    />
                    <FehlerText text={errors.strasse?.message} />
                </div>
                <div className="grid gap-5 sm:grid-cols-[10rem_1fr]">
                    <div>
                        <Label htmlFor="plz">PLZ</Label>
                        <input
                            id="plz"
                            type="text"
                            inputMode="numeric"
                            autoComplete="postal-code"
                            {...register("plz", { required: "Bitte PLZ angeben", pattern: { value: /^\d{4,5}$/, message: "Ungültige PLZ" } })}
                            className={inputClass(!!errors.plz)}
                        />
                        <FehlerText text={errors.plz?.message} />
                    </div>
                    <div>
                        <Label htmlFor="ort">Ort</Label>
                        <input
                            id="ort"
                            type="text"
                            autoComplete="address-level2"
                            {...register("ort", { required: "Bitte Ort angeben" })}
                            className={inputClass(!!errors.ort)}
                        />
                        <FehlerText text={errors.ort?.message} />
                    </div>
                </div>
                <div className="grid gap-5 sm:grid-cols-2">
                    <div>
                        <Label htmlFor="email">E-Mail</Label>
                        <input
                            id="email"
                            type="email"
                            autoComplete="email"
                            {...register("email", {
                                required: "Bitte geben Sie eine E-Mail an",
                                pattern: { value: /^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i, message: "Bitte geben Sie eine gültige E-Mail an" },
                            })}
                            className={inputClass(!!errors.email)}
                        />
                        <FehlerText text={errors.email?.message} />
                    </div>
                    <div>
                        <Label htmlFor="telefon">Telefon</Label>
                        <input
                            id="telefon"
                            type="tel"
                            autoComplete="tel"
                            {...register("telefon", { required: "Bitte geben Sie eine Telefonnummer an", minLength: { value: 5, message: "Bitte geben Sie eine gültige Telefonnummer an" } })}
                            className={inputClass(!!errors.telefon)}
                        />
                        <FehlerText text={errors.telefon?.message} />
                    </div>
                </div>
                <div>
                    <Label htmlFor="nachricht">Anmerkungen <span className="font-normal text-slate-500">(optional)</span></Label>
                    <textarea id="nachricht" {...register("nachricht", { maxLength: 5000 })} className={`${inputClass(false)} h-32`} />
                </div>
            </fieldset>

            {/* Mietvertrag und Bedingungen */}
            <fieldset className="space-y-4 rounded-2xl bg-alb-50 p-5">
                <legend className="sr-only">{MIETVERTRAG_TITEL}</legend>
                <div>
                    <p className="text-xl font-extrabold text-alb-900">5. {MIETVERTRAG_TITEL}</p>
                    <ol className="mt-3 list-decimal space-y-2 pl-5">
                        {MIETVERTRAG_PUNKTE.map((p) => <li key={p}>{p}</li>)}
                    </ol>
                </div>
                <div>
                    <p className="font-semibold text-alb-900">Weitere Hinweise laut Preisliste</p>
                    <ul className="mt-2 list-disc space-y-1 pl-5 text-sm">
                        {MIETBEDINGUNGEN.map((b) => <li key={b}>{b}</li>)}
                    </ul>
                </div>
                <label className="flex items-start gap-3 rounded-xl bg-white p-4 font-semibold text-alb-900 ring-1 ring-slate-200">
                    <input
                        type="checkbox"
                        {...register("bedingungen", { required: "Bitte bestätigen Sie den Mietvertrag" })}
                        className="mt-1 h-5 w-5 shrink-0 accent-brand-500"
                    />
                    <span>{MIETVERTRAG_ZUSTIMMUNG}</span>
                </label>
                <FehlerText text={errors.bedingungen?.message} />
            </fieldset>

            {/* Honeypot gegen Spam-Bots, für Besucher unsichtbar */}
            <div aria-hidden="true" className="absolute -left-[9999px] h-px w-px overflow-hidden">
                <label htmlFor="website">Website</label>
                <input id="website" type="text" tabIndex={-1} autoComplete="off" {...register("website")} />
            </div>

            {error && (
                <p role="alert" className="rounded-xl bg-red-50 p-4 text-red-700">{error}</p>
            )}

            <button
                type="submit"
                disabled={isSubmitting}
                className="rounded-full bg-brand-500 px-7 py-3 font-bold text-white transition hover:bg-brand-600 disabled:opacity-60"
            >
                {isSubmitting ? "Wird gesendet …" : "Verbindlich buchen"}
            </button>
        </form>
    );
};

export default MietBuchungForm;
