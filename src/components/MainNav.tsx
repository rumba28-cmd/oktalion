"use client";

import { usePathname } from "next/navigation";

type Labels = { services: string; book: string; faq: string; contact: string };

function cx(...c: Array<string | false | null | undefined>) {
  return c.filter(Boolean).join(" ");
}

export function MainNav({
  locale,
  labels,
  className,
  linkClassName,
  onNavigate
}: {
  locale: string;
  labels: Labels;
  className?: string;
  linkClassName?: string;
  onNavigate?: () => void;
}) {
  const pathname = usePathname() || "";

  const items = [
    { href: `/${locale}/leistungen`, label: labels.services },
    { href: `/${locale}/termin-buchen`, label: labels.book },
    { href: `/${locale}/faq`, label: labels.faq },
    { href: `/${locale}/kontakt`, label: labels.contact }
  ];

  function isActive(href: string) {
    return pathname === href || pathname.startsWith(href + "/");
  }

  return (
    <nav className={cx("flex flex-wrap items-center gap-1 text-sm", className)}>
      {items.map((it) => {
        const active = isActive(it.href);
        return (
          <a
            key={it.href}
            href={it.href}
            aria-current={active ? "page" : undefined}
            onClick={() => onNavigate?.()}
            className={cx(
              "rounded-md px-3 py-2 transition",
              linkClassName,
              active
                ? "bg-brand-50 text-brand-900 ring-1 ring-brand-200"
                : "text-zinc-700 hover:bg-zinc-50 hover:text-zinc-900"
            )}
          >
            {it.label}
          </a>
        );
      })}
    </nav>
  );
}
