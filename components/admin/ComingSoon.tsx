export function ComingSoon({
  title,
  intro,
  features,
}: {
  title: string;
  intro: string;
  features: string[];
}) {
  const hasDatabase = Boolean(process.env.DATABASE_URL);

  return (
    <div className="space-y-8">
      <div>
        <p className="eyebrow text-terracotta">Backoffice</p>
        <h1 className="mt-3 font-serif text-4xl text-ink">{title}</h1>
        <p className="mt-2 max-w-2xl text-ink-mid">{intro}</p>
      </div>

      <div className="rounded-ui bg-cream p-6 sm:p-8">
        <h2 className="font-serif text-2xl text-ink">Ce que cette page permettra</h2>
        <ul className="mt-4 space-y-2.5">
          {features.map((f) => (
            <li key={f} className="flex gap-3 text-sm text-ink-mid">
              <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-terracotta" />
              {f}
            </li>
          ))}
        </ul>

        <div
          className={`mt-8 rounded-ui px-5 py-4 text-sm ${
            hasDatabase
              ? 'bg-maquis/10 text-maquis'
              : 'bg-terracotta/10 text-terracotta-dark'
          }`}
        >
          {hasDatabase
            ? 'Base de données connectée — cette section peut maintenant être développée.'
            : 'En attente de la base de données : sans elle, aucune modification ne peut être enregistrée (le serveur Vercel est en lecture seule).'}
        </div>
      </div>
    </div>
  );
}
