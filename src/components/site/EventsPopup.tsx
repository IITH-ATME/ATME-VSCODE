import { useEffect, useState } from "react";
import { Link } from "@tanstack/react-router";
import { X, Download, ArrowRight } from "lucide-react";

interface PopupEvent {
  slug: string;
  title: string;
  date: string;
  poster: string;
  posterPdf: string;
}

// Upcoming events shown on the home page popup. Thumbnails along the top
// switch between them; each poster links to its event page.
const POPUP_EVENTS: PopupEvent[] = [
  {
    slug: "tech-prayoga-2026",
    title: "Tech Prayoga 2026",
    date: "16.12.2026 · 9 AM onwards",
    poster: "/images/events/tech-prayoga-2026-poster.jpg",
    posterPdf: "/pdfs/events/Tech-Prayoga-2026-Poster.pdf",
  },
  {
    slug: "sustainable-technologies-for-buildings-workshop-2026",
    title: "Innovative and Cost-Effective Sustainable Technologies for Buildings",
    date: "8th December 2026 · 09:30am to 04:30pm",
    poster: "/images/events/sustainable-technologies-for-buildings-workshop-2026-poster.jpg",
    posterPdf: "/pdfs/events/Sustainable-Technologies-for-Buildings-Workshop-2026-Poster.pdf",
  },
];

export function EventsPopup() {
  const [open, setOpen] = useState(false);
  const [show, setShow] = useState(false);
  const [active, setActive] = useState(0);

  useEffect(() => {
    if (typeof window === "undefined") return;
    if (window.location.pathname !== "/") return;
    const t = setTimeout(() => {
      setOpen(true);
      requestAnimationFrame(() => setShow(true));
    }, 800);
    return () => clearTimeout(t);
  }, []);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") close();
      if (e.key === "ArrowRight") setActive((i) => (i + 1) % POPUP_EVENTS.length);
      if (e.key === "ArrowLeft") setActive((i) => (i - 1 + POPUP_EVENTS.length) % POPUP_EVENTS.length);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  if (!open) return null;

  function close() {
    setShow(false);
    setTimeout(() => setOpen(false), 250);
  }

  const ev = POPUP_EVENTS[active];

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Upcoming events at ATMECE"
      className={`fixed inset-0 z-[100] flex items-center justify-center p-2 sm:p-4 transition-opacity duration-300 ${
        show ? "opacity-100" : "opacity-0"
      }`}
      style={{ backgroundColor: "rgba(8, 30, 45, 0.78)", backdropFilter: "blur(4px)" }}
      onClick={close}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className={`relative flex flex-col w-[94vw] sm:w-[70vw] h-[86dvh] sm:h-[70vh] rounded-2xl bg-card shadow-2xl ring-1 ring-white/20 overflow-hidden transition-all duration-500 ease-out ${
          show ? "opacity-100 scale-100 translate-y-0" : "opacity-0 scale-90 translate-y-6"
        }`}
      >
        <button
          onClick={close}
          aria-label="Close"
          className="absolute top-2 right-2 z-10 grid h-9 w-9 place-items-center rounded-full bg-white text-[#0b2447] shadow-lg hover:scale-110 hover:rotate-90 transition-transform"
        >
          <X className="h-5 w-5" />
        </button>

        <div className="flex items-center gap-2 sm:gap-3 border-b border-border bg-[#129199]/5 px-2 sm:px-3 py-2 pr-12">
          <span className="hidden md:block shrink-0 text-[11px] font-bold uppercase tracking-wider text-[#129199]">
            Upcoming Events
          </span>
          <div className="flex min-w-0 gap-2 overflow-x-auto">
            {POPUP_EVENTS.map((e, i) => (
              <button
                key={e.slug}
                type="button"
                onClick={() => setActive(i)}
                aria-label={`Show ${e.title}`}
                aria-pressed={i === active}
                className={`flex min-w-0 items-center gap-2 rounded-lg border-2 bg-white p-1 pr-3 text-left transition-all ${
                  i === active ? "border-[#f5c518] shadow-md" : "border-transparent opacity-70 hover:opacity-100"
                }`}
              >
                <img
                  src={e.poster}
                  alt=""
                  className="h-10 w-14 sm:h-12 sm:w-16 shrink-0 rounded object-cover object-top"
                  loading="eager"
                />
                <span className="min-w-0">
                  <span className="block max-w-[9rem] sm:max-w-[14rem] truncate text-xs font-semibold text-foreground">
                    {e.title}
                  </span>
                  <span className="hidden sm:block max-w-[14rem] truncate text-[10px] text-muted-foreground">
                    {e.date}
                  </span>
                </span>
              </button>
            ))}
          </div>
        </div>

        <Link
          to="/p/$"
          params={{ _splat: `event/${ev.slug}` }}
          onClick={close}
          aria-label={`View ${ev.title} event details`}
          className="relative min-h-0 flex-1 bg-[#0d3438]/5"
        >
          <img
            key={ev.slug}
            src={ev.poster}
            alt={`${ev.title} poster`}
            className="absolute inset-0 h-full w-full object-contain animate-fade-in"
            loading="eager"
          />
        </Link>

        <div className="flex flex-wrap items-center justify-center gap-2 border-t border-border px-3 py-2">
          <Link
            to="/p/$"
            params={{ _splat: `event/${ev.slug}` }}
            onClick={close}
            className="inline-flex items-center gap-1.5 rounded-md gradient-hero px-4 py-1.5 text-sm font-semibold text-primary-foreground hover:opacity-90"
          >
            View Event Details <ArrowRight className="h-4 w-4" />
          </Link>
          <a
            href={ev.posterPdf}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 rounded-md border border-[#129199] px-4 py-1.5 text-sm font-semibold text-[#129199] hover:bg-[#129199]/10"
          >
            <Download className="h-4 w-4" /> Download Poster
          </a>
        </div>
      </div>
    </div>
  );
}
