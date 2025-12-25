export function LanguageSwitch({ locale }: { locale: string }) {
  const locales = ["de", "ru", "uk"] as const;

  return (
    <div className="flex items-center gap-2 text-xs">
      {locales.map((l) => {
        const active = l === locale;

        return (
          <a
            key={l}
            href={`/${l}`}
            aria-current={active ? "page" : undefined}
            className={
              "rounded-md border px-2.5 py-1.5 font-semibold transition focus:outline-none focus:ring-2 focus:ring-brand-200 " +
              (active
                ? "bg-brand-800 text-white border-brand-800 shadow-sm"
                : "border-zinc-200 text-zinc-800 hover:border-brand-200 hover:bg-brand-50 hover:text-brand-900")
            }
            title={l.toUpperCase()}
          >
            {l.toUpperCase()}
          </a>
        );
      })}
    </div>
  );
}
