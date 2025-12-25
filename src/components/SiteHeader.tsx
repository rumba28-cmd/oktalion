"use client";

import Image from "next/image";
import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { MainNav } from "@/components/MainNav";
import { LanguageSwitch } from "@/components/LanguageSwitch";

type Labels = { services: string; book: string; faq: string; contact: string };

export function SiteHeader({ locale, labels }: { locale: string; labels: Labels }) {
  const [open, setOpen] = useState(false);
  const pathname = usePathname() || "";

  // close on route change
  useEffect(() => {
    setOpen(false);
  }, [pathname]);

  // lock body scroll when menu is open
  useEffect(() => {
    if (!open) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prev;
    };
  }, [open]);

  return (
    <header className="sticky top-0 z-40 border-b bg-white/80 backdrop-blur">
      <div className="mx-auto flex max-w-5xl items-center justify-between gap-3 px-4 py-4">
        <a href={`/${locale}`} className="flex items-center gap-3">
          <Image src="/logo.png" alt="oktalion" width={160} height={40} priority />
        </a>

        {/* Desktop nav */}
        <div className="hidden md:block">
          <MainNav locale={locale} labels={labels} />
        </div>

        {/* Desktop right controls */}
        <div className="hidden items-center gap-3 md:flex">
          <a
            className="rounded-md px-3 py-2 text-sm font-semibold text-zinc-900 ring-1 ring-transparent transition hover:bg-brand-50 hover:text-brand-900 hover:ring-brand-200 focus:outline-none focus:ring-2 focus:ring-brand-200"
            href="tel:+4916096443697"
          >
            +49 (0) 160 964 436 97
          </a>
          <LanguageSwitch locale={locale} />
        </div>

        {/* Mobile burger */}
        <button
          type="button"
          className="inline-flex items-center justify-center rounded-md border border-zinc-200 px-3 py-2 text-sm font-semibold text-zinc-900 md:hidden"
          aria-label="Open menu"
          aria-expanded={open}
          onClick={() => setOpen(true)}
        >
          Menu
        </button>

        {/* Mobile overlay + panel */}
        {open && (
          <div
            className="fixed inset-0 z-50 bg-black/40"
            onClick={() => setOpen(false)}
            role="dialog"
            aria-modal="true"
          >
            <div
              className="fixed left-0 right-0 top-0 max-h-[85vh] overflow-auto bg-white shadow-xl"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="mx-auto grid max-w-5xl gap-3 px-4 py-4">
                <div className="flex items-center justify-between gap-3">
                  <div className="text-sm font-semibold text-zinc-900">Menu</div>
                  <button
                    type="button"
                    className="rounded-md border border-zinc-200 px-3 py-2 text-sm font-semibold"
                    aria-label="Close menu"
                    onClick={() => setOpen(false)}
                  >
                    Close
                  </button>
                </div>

                <MainNav
                  locale={locale}
                  labels={labels}
                  className="flex-col items-stretch gap-2"
                  linkClassName="w-full"
                  onNavigate={() => setOpen(false)}
                />

                <div className="mt-2 grid gap-3 border-t pt-3">
                  <a className="rounded-md border px-3 py-2 text-sm font-semibold" href="tel:+4916096443697">
                    Anrufen: +49 (0) 160 964 436 97
                  </a>

                  <div className="w-fit">
                    <LanguageSwitch locale={locale} />
                  </div>
                </div>

                <div className="h-2" />
              </div>
            </div>
          </div>
        )}
      </div>
    </header>
  );
}
