import { useEffect, useState } from "react";
import { Link } from "@tanstack/react-router";
import { X, Download, ArrowRight, ChevronLeft, ChevronRight } from "lucide-react";

interface PopupEvent {
  slug: string;
  title: string;
  date: string;
  poster: string;
  posterPdf: string;
  /** Last day of the event (YYYY-MM-DD). The popup stops showing it after this day. */
  endDate: string;
}

// Upcoming events shown on the home page popup. Thumbnails below the poster
// switch between them; each poster links to its event page. Posters should be
// A4 portrait (1131x1600) so every popup is the same size.
const POSTER_RATIO = 1600 / 1131;
// Vertical space taken by the header, thumbnails, buttons and screen margin.
const CHROME_PX = 225;
const POPUP_EVENTS: PopupEvent[] = [
  {
    slug: "technovate-2026",
    title: "Technovate 2026",
    date: "16.12.2026 · 09:30 AM",
    endDate: "2026-12-16",
    poster: "/images/events/technovate-2026-poster.jpg",
    posterPdf: "/pdfs/events/Technovate-2026-Poster.pdf",
  },
  {
    slug: "tech-avishkar-3-hackathon-2026",
    title: "Tech Avishkar 3.0",
    date: "17 & 18.12.2026 · 24 Hours",
    endDate: "2026-12-18",
    poster: "/images/events/tech-avishkar-3-hackathon-2026-poster.jpg",
    posterPdf: "/images/events/tech-avishkar-3-hackathon-2026-poster.jpg",
  },
];

// Today's date in the visitor's time zone, as YYYY-MM-DD.
function todayIso(): string {
  const d = new Date();
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

export function EventsPopup() {
  const [open, setOpen] = useState(false);
  const [show, setShow] = useState(false);
  const [active, setActive] = useState(0);
  const [events, setEvents] = useState<PopupEvent[]>([]);

  useEffect(() => {
    if (typeof window === "undefined") return;
    if (window.location.pathname !== "/") return;
    // Only upcoming or ongoing events; past events never pop up.
    const today = todayIso();
    const upcoming = POPUP_EVENTS.filter((e) => e.endDate >= today);
    if (upcoming.length === 0) return;
    setEvents(upcoming);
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
      if (e.key === "ArrowRight") go(1);
      if (e.key === "ArrowLeft") go(-1);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  if (!open || events.length === 0) return null;

  function go(step: number) {
    setActive((i) => (i + step + events.length) % events.length);
  }

  function close() {
    setShow(false);
    setTimeout(() => setOpen(false), 250);
  }

  const ev = events[active];
  const many = events.length > 1;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Upcoming events at ATMECE"
      className={`fixed inset-0 z-[100] flex items-center justify-center p-3 transition-opacity duration-300 ${
        show ? "opacity-100" : "opacity-0"
      }`}
      style={{ backgroundColor: "rgba(8, 30, 45, 0.82)", backdropFilter: "blur(5px)" }}
      onClick={close}
    >
      {/* Every popup uses the same A4 poster frame; the dialog is exactly as
          wide as that frame so posters fill it with no side gaps. */}
      <div
        onClick={(e) => e.stopPropagation()}
        className={`@container relative flex flex-col rounded-2xl bg-card shadow-2xl ring-2 ring-[#f5c518]/70 overflow-hidden transition-all duration-500 ease-out ${
          show ? "opacity-100 scale-100 translate-y-0" : "opacity-0 scale-90 translate-y-6"
        }`}
        style={{ width: `min(calc((100dvh - ${CHROME_PX}px) / ${POSTER_RATIO}), calc(100vw - 24px), 560px)` }}
      >
        <div className="relative flex items-center gap-3 bg-gradient-to-r from-[#0b2447] via-[#0f5f73] to-[#129199] px-4 py-2.5 pr-12 text-white">
          <span className="relative flex h-2.5 w-2.5 shrink-0">
            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[#f5c518] opacity-75" />
            <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-[#f5c518]" />
          </span>
          <div className="min-w-0 leading-tight">
            <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#f5c518]">Happening Soon at ATME</p>
            <p className="font-display text-base sm:text-lg font-extrabold">Don&apos;t Miss Out! 🎉</p>
          </div>
          <button
            onClick={close}
            aria-label="Close"
            className="absolute top-1/2 right-2.5 -translate-y-1/2 grid h-8 w-8 place-items-center rounded-full bg-white/15 text-white ring-1 ring-white/40 hover:bg-white hover:text-[#0b2447] hover:rotate-90 transition-all"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="relative w-full bg-[#0d3438]/5" style={{ aspectRatio: `1 / ${POSTER_RATIO}` }}>
          <Link
            to="/p/$"
            params={{ _splat: `event/${ev.slug}` }}
            onClick={close}
            aria-label={`View ${ev.title} event details`}
            className="absolute inset-0"
          >
            <img
              key={ev.slug}
              src={ev.poster}
              alt={`${ev.title} poster`}
              className="h-full w-full object-cover animate-fade-in"
              loading="eager"
            />
          </Link>
          {many && (
            <>
              <button
                type="button"
                onClick={() => go(-1)}
                aria-label="Previous event"
                className="absolute left-2 top-1/2 -translate-y-1/2 grid h-9 w-9 place-items-center rounded-full bg-black/45 text-white backdrop-blur-sm hover:bg-black/70 transition-colors"
              >
                <ChevronLeft className="h-5 w-5" />
              </button>
              <button
                type="button"
                onClick={() => go(1)}
                aria-label="Next event"
                className="absolute right-2 top-1/2 -translate-y-1/2 grid h-9 w-9 place-items-center rounded-full bg-black/45 text-white backdrop-blur-sm hover:bg-black/70 transition-colors"
              >
                <ChevronRight className="h-5 w-5" />
              </button>
            </>
          )}
        </div>

        {many && (
          <div
            className="grid gap-2 border-t border-border bg-[#129199]/5 p-2"
            style={{ gridTemplateColumns: `repeat(${events.length}, minmax(0, 1fr))` }}
          >
            {events.map((e, i) => (
              <button
                key={e.slug}
                type="button"
                onClick={() => setActive(i)}
                aria-label={`Show ${e.title}`}
                aria-pressed={i === active}
                className={`flex min-w-0 items-center gap-2 rounded-lg border-2 bg-white p-1 pr-2 text-left transition-all ${
                  i === active ? "border-[#f5c518] shadow-md" : "border-transparent opacity-70 hover:opacity-100"
                }`}
              >
                <img src={e.poster} alt="" className={`h-11 w-8 shrink-0 rounded object-cover ${events.length > 2 ? "hidden @sm:block" : ""}`} loading="eager" />
                <span className="min-w-0">
                  <span className="line-clamp-2 @sm:text-xs text-[11px] font-semibold leading-tight text-foreground">{e.title}</span>
                  {events.length <= 2 && (
                    <span className="hidden @sm:block truncate text-[10px] text-muted-foreground">{e.date}</span>
                  )}
                </span>
              </button>
            ))}
          </div>
        )}

        <div className="flex items-center justify-center gap-2 border-t border-border px-2 py-2">
          <Link
            to="/p/$"
            params={{ _splat: `event/${ev.slug}` }}
            onClick={close}
            className="inline-flex min-w-0 flex-1 items-center justify-center gap-1 whitespace-nowrap rounded-md gradient-hero px-2 py-1.5 text-xs @sm:text-sm font-semibold text-primary-foreground hover:opacity-90"
          >
            View Event Details <ArrowRight className="h-4 w-4" />
          </Link>
          <a
            href={ev.posterPdf}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-w-0 flex-1 items-center justify-center gap-1 whitespace-nowrap rounded-md border border-[#129199] px-2 py-1.5 text-xs @sm:text-sm font-semibold text-[#129199] hover:bg-[#129199]/10"
          >
            <Download className="h-4 w-4" /> Download Poster
          </a>
        </div>
      </div>
    </div>
  );
}
