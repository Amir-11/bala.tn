import { useBala } from "@/lib/store";

/** The three steps of a frippe run, on a strip of blue tarp. */
export function HowItWorks() {
  const settings = useBala((s) => s.settings);
  const steps = [
    { title: "Coupe la ficelle", text: "La bala s'ouvre et les pièces tombent sur les rails. Une seule de chaque." },
    {
      title: "Mets-la dans ton sac",
      text: `Elle est gardée ${settings.holdMinutes} min rien que pour toi. Jusqu'à ${settings.maxBag} pièces par sac.`,
    },
    {
      title: "Paie au livreur",
      text: `On t'appelle, on livre partout en Tunisie pour ${settings.deliveryFee} DT, et tu paies en cash.`,
    },
  ];

  return (
    <section aria-labelledby="how-title" className="tarp-band mt-12">
      <div className="wrap py-10 sm:py-14">
        <h2 id="how-title" className="text-3xl sm:text-4xl">
          Comment ça marche
        </h2>
        <ol className="mt-6 grid gap-4 md:grid-cols-3 md:gap-5">
          {steps.map((s, i) => (
            <li key={s.title} className="rounded-md border-[3px] border-ink bg-card p-4 text-card-foreground shadow-hard sm:p-5">
              <span className="price-tag -rotate-3 text-xl" aria-hidden="true">
                {i + 1}
              </span>
              <h3 className="mt-3 text-xl leading-tight">{s.title}</h3>
              <p className="mt-1.5 leading-relaxed text-muted-foreground">{s.text}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
