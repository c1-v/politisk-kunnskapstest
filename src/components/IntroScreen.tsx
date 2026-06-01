import { useQuizStore } from "../store/quiz";
import { questionsLong, questionsShort } from "../data";
import { HandUnderline } from "./Marks";

interface Choice {
  key: "long" | "short";
  marker: string;
  title: string;
  count: number;
  minutes: number;
  note: string;
}

export default function IntroScreen() {
  const startQuiz = useQuizStore((s) => s.startQuiz);

  // Rough estimate: ~20 seconds per question including reading the explanation.
  const longMinutes = Math.round((questionsLong.length * 20) / 60);
  const shortMinutes = Math.max(1, Math.round((questionsShort.length * 20) / 60));

  const choices: Choice[] = [
    {
      key: "long",
      marker: "A",
      title: "Hele testen",
      count: questionsLong.length,
      minutes: longMinutes,
      note: "alt sammen",
    },
    {
      key: "short",
      marker: "B",
      title: "Kjapp test",
      count: questionsShort.length,
      minutes: shortMinutes,
      note: "et utvalg",
    },
  ];

  return (
    <div className="space-y-20">
      <header className="relative space-y-7">
        <p className="hand text-2xl text-vermilion" aria-hidden="true">
          en liten kunnskapsprøve
        </p>
        <h1 className="text-hero">
          Hvor godt kjenner du{" "}
          <span className="relative inline-block pb-[0.18em]">
            norsk politikk
            <span className="pointer-events-none absolute inset-x-0 bottom-0 h-[0.18em]">
              <HandUnderline />
            </span>
          </span>
          ?
        </h1>
        <p className="max-w-2xl text-xl leading-relaxed text-ink-soft">
          Test deg selv på hva partiene på Stortinget faktisk mener, og på
          hvordan det politiske systemet i Norge fungerer. Du svarer på noen
          spørsmål, og etterpå ser du hva du kan godt og hva du kan friske opp.
        </p>
      </header>

      <section className="stagger grid gap-px overflow-hidden rounded border-2 border-ink bg-ink misprint-ink sm:grid-cols-2">
        <Note marker="01" label="Om testen">
          Testen handler om hva du <em className="not-italic underline decoration-vermilion decoration-2 underline-offset-2">vet</em>, ikke om hva du mener. Du
          blir ikke plassert på et politisk kart, og svarene dine sier ingenting
          om hva du burde stemme.
        </Note>
        <Note marker="02" label="Kildene">
          Spørsmålene bygger på partienes egne programmer for perioden 2025 til
          2029 og på lover og dokumenter fra Stortinget. Når du har svart, ser du
          med en gang hvor svaret kommer fra.
        </Note>
      </section>

      <section className="space-y-5">
        <div className="flex items-baseline gap-3">
          <span className="label">Velg lengde</span>
          <span className="hand text-xl text-vermilion" aria-hidden="true">
            ↓ kryss av
          </span>
        </div>
        <div className="grid gap-5 sm:grid-cols-2">
          {choices.map((c) => (
            <button
              key={c.key}
              type="button"
              onClick={() => startQuiz(c.key)}
              className="group relative flex flex-col gap-6 rounded border-2 border-ink bg-paper-2 p-6 text-left transition-all duration-150 misprint hover:-translate-x-0.5 hover:-translate-y-0.5 hover:bg-paper-edge"
            >
              <div className="flex items-start justify-between">
                <span className="flex h-9 w-9 items-center justify-center rounded-full border-2 border-ink font-display text-base font-semibold">
                  {c.marker}
                </span>
                <span className="hand text-xl text-muted">{c.note}</span>
              </div>
              <div>
                <span className="block font-display text-3xl font-semibold leading-tight">
                  {c.title}
                </span>
                <span className="tnum mt-2 block text-base text-muted">
                  {c.count} spørsmål · ca. {c.minutes} min
                </span>
              </div>
              <span
                aria-hidden="true"
                className="font-display text-2xl text-vermilion transition-transform duration-150 group-hover:translate-x-1.5"
              >
                Start →
              </span>
            </button>
          ))}
        </div>
      </section>
    </div>
  );
}

function Note({
  marker,
  label,
  children,
}: {
  marker: string;
  label: string;
  children: React.ReactNode;
}) {
  return (
    <div className="bg-paper p-7">
      <div className="mb-3 flex items-baseline gap-3">
        <span className="index">{marker}</span>
        <span className="label">{label}</span>
      </div>
      <p className="max-w-md text-base leading-relaxed">{children}</p>
    </div>
  );
}
