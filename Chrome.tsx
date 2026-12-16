import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, Check, ChevronDown, Menu, Moon, Settings2, Sun, X } from "lucide-react";
import type { EventData, EventStatus } from "../data/events";
import { cx } from "../lib/utils";
import { useTheme } from "../hooks/useTheme";
import { BrandLogo, SeatBar } from "./ui";

export const scrollToSection = (id: string) => {
  const element = document.getElementById(id);
  if (element) element.scrollIntoView({ behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth", block: "start" });
};

const sectionLinks = [{ id: "about", label: "About" }, { id: "schedule", label: "Schedule" }, { id: "speakers", label: "Speakers" }, { id: "venue", label: "Venue" }, { id: "faq", label: "FAQ" }];

export function SiteNav({ event, status }: { event?: EventData; status?: EventStatus }) {
  const { theme, toggleTheme } = useTheme();
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState("");
  const reduced = useReducedMotion();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    if (!event) return;
    const observer = new IntersectionObserver((entries) => {
      const visible = entries.filter((entry) => entry.isIntersecting).sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];
      if (visible) setActive(visible.target.id);
    }, { rootMargin: "-20% 0px -65%", threshold: [0, 0.2, 0.5] });
    sectionLinks.forEach(({ id }) => { const el = document.getElementById(id); if (el) observer.observe(el); });
    return () => observer.disconnect();
  }, [event]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") setOpen(false); };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const cta = status === "completed" ? { label: "Resources", id: "resources" } : status === "live" ? { label: "Check in", id: "live-tools" } : { label: "Register", id: "register" };
  const navigateSection = (id: string) => { setOpen(false); window.setTimeout(() => scrollToSection(id), 20); };

  return (
    <>
      <motion.header
        className={cx("site-header fixed inset-x-0 top-0 z-50 border-b transition-colors", scrolled || open ? "border-line bg-background/85 backdrop-blur-xl" : "border-transparent bg-transparent")}
        animate={{ height: scrolled ? 64 : 76 }} transition={{ duration: reduced ? 0 : 0.3 }}
      >
        <div className="container-shell flex h-full items-center justify-between gap-5">
          <Link to="/" aria-label="IEEE Computer Society event home" className="shrink-0 rounded-sm"><BrandLogo /></Link>
          <nav className="hidden items-center gap-6 lg:flex" aria-label="Main navigation">
            {event && sectionLinks.map((link) => (
              <button key={link.id} onClick={() => scrollToSection(link.id)} className={cx("relative py-2 text-[12px] font-medium transition-colors hover:text-ink", active === link.id ? "text-ink" : "text-muted")}>
                {link.label}{active === link.id && <motion.span layoutId="active-nav" className="absolute inset-x-0 -bottom-[1px] h-px bg-brand" />}
              </button>
            ))}
            <Link to="/events" className="py-2 text-[12px] font-medium text-muted transition-colors hover:text-ink">All events</Link>
          </nav>
          <div className="flex items-center gap-2">
            <button className="icon-button" onClick={toggleTheme} aria-label={`Switch to ${theme === "dark" ? "light" : "dark"} theme`} title={`Switch to ${theme === "dark" ? "light" : "dark"} theme`}>
              <AnimatePresence mode="wait" initial={false}><motion.span key={theme} initial={{ opacity: 0, y: 5 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -5 }} transition={{ duration: 0.18 }}>{theme === "dark" ? <Sun size={17} /> : <Moon size={17} />}</motion.span></AnimatePresence>
            </button>
            {event ? <button onClick={() => scrollToSection(cta.id)} className="btn btn-primary hidden !min-h-10 !px-4 sm:inline-flex">{cta.label}<ArrowRight size={15} /></button> : <Link to="/" className="btn btn-primary hidden !min-h-10 !px-4 sm:inline-flex">Featured event<ArrowRight size={15} /></Link>}
            {event && <button className="icon-button lg:hidden" onClick={() => setOpen((value) => !value)} aria-expanded={open} aria-controls="mobile-menu" aria-label={open ? "Close menu" : "Open menu"}>{open ? <X size={19} /> : <Menu size={19} />}</button>}
          </div>
        </div>
      </motion.header>
      <AnimatePresence>
        {open && event && (
          <motion.div id="mobile-menu" className="fixed inset-x-0 top-[64px] z-40 max-h-[calc(100svh-64px)] overflow-y-auto border-b border-line bg-background/98 p-5 backdrop-blur-xl lg:hidden" initial={{ opacity: 0, y: -12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -12 }} transition={{ duration: 0.25 }}>
            <nav className="container-shell !w-full" aria-label="Mobile navigation">
              {sectionLinks.map((link, index) => <motion.button key={link.id} initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: index * 0.04 }} onClick={() => navigateSection(link.id)} className="flex w-full items-center justify-between border-b border-line py-4 text-left font-display text-xl font-bold">{link.label}<ArrowRight size={17} className="text-muted" /></motion.button>)}
              <Link to="/events" onClick={() => setOpen(false)} className="flex w-full items-center justify-between border-b border-line py-4 font-display text-xl font-bold">All events<ArrowRight size={17} className="text-muted" /></Link>
              <button onClick={() => navigateSection(cta.id)} className="btn btn-primary mt-5 w-full">{cta.label}<ArrowRight size={16} /></button>
            </nav>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}

export function MobileEventBar({ event, status, seats }: { event: EventData; status: EventStatus; seats: number }) {
  const target = status === "upcoming" ? "register" : status === "live" ? "live-tools" : "resources";
  return (
    <div className="fixed inset-x-0 bottom-0 z-40 border-t border-line bg-background/92 px-4 pb-[max(12px,env(safe-area-inset-bottom))] pt-3 backdrop-blur-xl sm:hidden">
      <div className="flex items-center gap-3">
        <div className="min-w-0 flex-1">
          {status === "upcoming" ? <><div className="mb-1.5 flex items-center justify-between gap-2"><span className="eyebrow text-muted">{seats === 0 ? "Event full" : "Seats left"}</span><span className="numeric font-display text-sm font-extrabold">{seats}</span></div><SeatBar seats={seats} capacity={event.capacity} compact /></> : <><p className="eyebrow text-muted">{event.shortTitle}</p><p className="truncate text-sm font-semibold">{status === "live" ? "Organizer desk is open" : "Explore the event archive"}</p></>}
        </div>
        <button className="btn btn-primary !min-h-11 !px-4" onClick={() => scrollToSection(target)}>{status === "upcoming" ? (seats === 0 ? "Waitlist" : "Register") : status === "live" ? "Check in" : "Resources"}<ArrowRight size={15} /></button>
      </div>
    </div>
  );
}

export interface PreviewSettings { status?: EventStatus; zeroSeats: boolean; }
export function PreviewTools({ event, settings, onChange }: { event: EventData; settings: PreviewSettings; onChange: (settings: PreviewSettings) => void }) {
  const [open, setOpen] = useState(false);
  return (
    <div className="fixed bottom-[86px] left-3 z-[60] sm:bottom-5 sm:left-5">
      <AnimatePresence>
        {open && <motion.div initial={{ opacity: 0, y: 12, scale: .98 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: 8, scale: .98 }} transition={{ duration: .22 }} className="mb-2 w-[min(300px,calc(100vw-24px))] rounded-xl border border-line bg-raised p-4 shadow-2xl" role="dialog" aria-label="Event preview controls">
          <div className="mb-4 flex items-start justify-between"><div><p className="eyebrow">Preview controls</p><p className="mt-1 text-xs text-muted">Local only · no content is changed</p></div><button onClick={() => setOpen(false)} className="text-muted hover:text-ink" aria-label="Close preview controls"><X size={16} /></button></div>
          <label className="mb-1.5 block text-xs font-semibold" htmlFor="preview-state">Display event as</label>
          <div className="relative"><select id="preview-state" className="input !min-h-11 !text-sm" value={settings.status ?? event.status} onChange={(e) => onChange({ ...settings, status: e.target.value as EventStatus })}><option value="upcoming">Upcoming</option><option value="live">Live</option><option value="completed">Completed</option></select><ChevronDown size={14} className="pointer-events-none absolute right-3 top-4" /></div>
          <label className="mt-4 flex cursor-pointer items-center justify-between gap-3 text-xs"><span><span className="block font-semibold">Set seats to zero</span><span className="mt-0.5 block text-muted">Preview waitlist state</span></span><button type="button" role="switch" aria-checked={settings.zeroSeats} onClick={() => onChange({ ...settings, zeroSeats: !settings.zeroSeats })} className={cx("relative h-6 w-11 rounded-full border border-line transition-colors", settings.zeroSeats ? "bg-brand" : "bg-background")}><motion.span className={cx("absolute top-[3px] h-4 w-4 rounded-full", settings.zeroSeats ? "bg-black" : "bg-muted")} animate={{ left: settings.zeroSeats ? 23 : 3 }} /></button></label>
          <button className="mt-4 inline-flex items-center gap-2 text-xs font-semibold text-muted hover:text-ink" onClick={() => onChange({ zeroSeats: false })}><Check size={13} />Reset to event defaults</button>
        </motion.div>}
      </AnimatePresence>
      <button onClick={() => setOpen((value) => !value)} className="flex h-10 items-center gap-2 rounded-full border border-line bg-raised/95 px-3 text-[10px] font-semibold uppercase tracking-[.12em] text-muted shadow-lg backdrop-blur-lg transition-colors hover:text-ink" aria-expanded={open}><Settings2 size={14} /><span className="hidden min-[380px]:inline">Preview</span></button>
    </div>
  );
}
