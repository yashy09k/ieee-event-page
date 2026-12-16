import { AnimatePresence, motion } from "motion/react";
import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowLeft, ArrowRight, ArrowUpRight, BusFront, ChevronLeft, ChevronRight, Mail, MapPin, TrainFront, X } from "lucide-react";
import type { EventData, EventStatus, MediaAsset } from "../data/events";
import { siteConfig } from "../data/events";
import { cx } from "../lib/utils";
import { scrollToSection } from "./Chrome";
import { BrandLogo, CountUp, Media, Reveal, SectionHeading } from "./ui";

export function Venue({ event }: { event: EventData }) {
  const mapLink = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(event.venue.address)}`;
  return (
    <section id="venue" className="py-20 md:py-32">
      <div className="container-shell"><SectionHeading number="10" label="VENUE + TRAVEL" title="Know exactly where to go." description="Arrive with time to settle in. Volunteers in IEEE CS badges will be at every listed entry point." />
        <div className="grid overflow-hidden rounded-lg border border-line lg:grid-cols-12">
          <Reveal className="relative min-h-[360px] bg-surface lg:col-span-7 lg:min-h-[520px]" y={0}>
            <iframe src={event.venue.mapEmbedUrl} title={`Map showing ${event.venue.name}`} className="venue-map absolute inset-0 h-full w-full" loading="lazy" referrerPolicy="no-referrer" />
            <a href={mapLink} target="_blank" rel="noreferrer" className="absolute bottom-4 left-4 inline-flex items-center gap-2 rounded-md bg-brand px-4 py-3 font-display text-xs font-extrabold text-black shadow-lg transition-transform hover:-translate-y-1">Open in Maps<ArrowUpRight size={15} /></a>
          </Reveal>
          <div className="border-t border-line p-6 md:p-9 lg:col-span-5 lg:border-l lg:border-t-0">
            <Reveal><MapPin size={23} strokeWidth={1.5} /><h3 className="mt-5 font-display text-2xl font-extrabold leading-tight tracking-[-.035em]">{event.venue.name}</h3><p className="mt-3 text-sm leading-6 text-muted">{event.venue.address}</p><p className="numeric mt-3 text-[10px] uppercase tracking-[.13em] text-muted">{event.venue.coordinates}</p></Reveal>
            <Reveal delay={.1} className="mt-7 border-t border-line pt-6"><p className="eyebrow mb-4 text-muted">ON ARRIVAL</p><ol>{event.venue.directions.map((direction, index) => <li key={direction} className="mb-3 flex gap-3 text-sm leading-6"><span className="numeric mt-1 text-[10px] text-muted">0{index + 1}</span>{direction}</li>)}</ol></Reveal>
            <div className="mt-5 space-y-3">{event.venue.transport.map((item, index) => <Reveal key={item.mode} delay={.14 + index * .07}><div className="flex gap-4 rounded-md bg-surface p-4">{item.mode === "Metro" || item.mode === "Rail" ? <TrainFront size={19} className="mt-0.5 shrink-0 text-muted" /> : <BusFront size={19} className="mt-0.5 shrink-0 text-muted" />}<div><p className="text-xs font-semibold">{item.mode}</p><p className="mt-1 text-xs leading-5 text-muted">{item.detail}</p></div></div></Reveal>)}</div>
          </div>
        </div>
      </div>
    </section>
  );
}

function Lightbox({ photos, index, onClose, onChange }: { photos: MediaAsset[]; index: number; onClose: () => void; onChange: (index: number) => void }) {
  const closeRef = useRef<HTMLButtonElement>(null);
  const previous = () => onChange((index - 1 + photos.length) % photos.length);
  const next = () => onChange((index + 1) % photos.length);
  useEffect(() => {
    const oldOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    closeRef.current?.focus();
    const key = (e: KeyboardEvent) => { if (e.key === "Escape") onClose(); if (e.key === "ArrowLeft") previous(); if (e.key === "ArrowRight") next(); };
    window.addEventListener("keydown", key);
    return () => { document.body.style.overflow = oldOverflow; window.removeEventListener("keydown", key); };
  });
  return <motion.div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/95 p-4 text-white sm:p-10" role="dialog" aria-modal="true" aria-label="Event photo viewer" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={onClose}>
    <button ref={closeRef} onClick={onClose} className="absolute right-4 top-4 z-10 flex h-11 w-11 items-center justify-center rounded-full border border-white/30 bg-black/40 hover:bg-white hover:text-black" aria-label="Close photo viewer"><X size={20} /></button>
    <button onClick={(e) => { e.stopPropagation(); previous(); }} className="absolute left-3 z-10 flex h-11 w-11 items-center justify-center rounded-full border border-white/30 bg-black/40 hover:bg-white hover:text-black sm:left-8" aria-label="Previous photo"><ChevronLeft /></button>
    <AnimatePresence mode="wait"><motion.figure key={index} initial={{ opacity: 0, scale: .985 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: .99 }} transition={{ duration: .3 }} className="flex max-h-full max-w-6xl flex-col items-center" onClick={(e) => e.stopPropagation()}><img src={photos[index].src} alt={photos[index].alt} className="max-h-[78vh] max-w-full rounded-sm object-contain" /><figcaption className="mt-4 flex w-full items-center justify-between gap-4 text-xs text-white/70"><span>{photos[index].alt}</span><span className="numeric">{String(index + 1).padStart(2, "0")} / {String(photos.length).padStart(2, "0")}</span></figcaption></motion.figure></AnimatePresence>
    <button onClick={(e) => { e.stopPropagation(); next(); }} className="absolute right-3 z-10 flex h-11 w-11 items-center justify-center rounded-full border border-white/30 bg-black/40 hover:bg-white hover:text-black sm:right-8" aria-label="Next photo"><ChevronRight /></button>
  </motion.div>;
}

export function PastEditions({ event, status }: { event: EventData; status: EventStatus }) {
  const carousel = useRef<HTMLDivElement>(null);
  const [lightbox, setLightbox] = useState<number | null>(null);
  const [scrollState, setScrollState] = useState({ start: true, end: false });
  const completed = status === "completed";
  const scroll = (direction: number) => carousel.current?.scrollBy({ left: direction * Math.min(620, window.innerWidth * .75), behavior: "smooth" });
  const updateScroll = () => {
    const el = carousel.current;
    if (el) setScrollState({ start: el.scrollLeft < 8, end: el.scrollLeft + el.clientWidth >= el.scrollWidth - 8 });
  };
  useEffect(() => { setLightbox(null); }, [event.id]);

  return (
    <section id="past-editions" className="overflow-hidden border-y border-line bg-surface py-20 md:py-28">
      <div className="container-shell"><SectionHeading number="11" label={completed ? "PHOTO GALLERY" : "PAST EDITIONS"} title={completed ? "The archive, frame by frame." : "A history of showing up."} description={event.past.recap} action={!completed ? <div className="flex gap-2"><button className="icon-button disabled:opacity-30" onClick={() => scroll(-1)} disabled={scrollState.start} aria-label="Scroll gallery left"><ArrowLeft size={17} /></button><button className="icon-button disabled:opacity-30" onClick={() => scroll(1)} disabled={scrollState.end} aria-label="Scroll gallery right"><ArrowRight size={17} /></button></div> : undefined} /></div>
      {completed ? <div className="container-shell grid grid-cols-2 gap-2 md:grid-cols-4">{event.past.photos.map((photo, index) => <Reveal key={`${photo.src}-${index}`} delay={(index % 4) * .08} className={cx(index === 0 && "col-span-2 md:row-span-2", index === 5 && "md:col-span-2")}><Media asset={{ ...photo, ratio: index === 0 ? "1:1" : index % 3 === 0 ? "4:3" : "3:2", label: "Archive photo" }} onClick={() => setLightbox(index)} className="h-full rounded-sm" showLabel={false} /></Reveal>)}</div> : <div ref={carousel} onScroll={updateScroll} className="no-scrollbar flex snap-x snap-mandatory gap-3 overflow-x-auto px-[max(20px,calc((100vw-1280px)/2))] pb-4 [scrollbar-width:none]">{event.past.photos.map((photo, index) => <Reveal key={`${photo.src}-${index}`} delay={(index % 3) * .08} className="w-[82vw] max-w-[620px] shrink-0 snap-start sm:w-[58vw] lg:w-[42vw]"><Media asset={{ ...photo, label: `Edition ${String(event.past.photos.length - index).padStart(2, "0")}` }} className="rounded-md" /><p className="mt-3 text-xs text-muted">{photo.alt}</p></Reveal>)}</div>}
      <div className="container-shell mt-14 grid grid-cols-2 border-y border-line md:grid-cols-4">{event.past.stats.map((stat, index) => <Reveal key={stat.label} delay={index * .09} className="border-line py-7 odd:border-r md:border-r md:px-7 md:first:pl-0 md:last:border-r-0"><CountUp value={stat.value} suffix={stat.suffix} className="font-display text-4xl font-extrabold tracking-[-.05em] md:text-5xl" /><p className="mt-2 text-xs text-muted">{stat.label}</p></Reveal>)}</div>
      <AnimatePresence>{lightbox !== null && <Lightbox photos={event.past.photos} index={lightbox} onClose={() => setLightbox(null)} onChange={setLightbox} />}</AnimatePresence>
    </section>
  );
}

export function Team({ event }: { event: EventData }) {
  return (
    <section id="team" className="py-20 md:py-32"><div className="container-shell"><SectionHeading number="12" label="TEAM" title="Students, making it happen." description="A volunteer chapter team across engineering, operations, design, and community. Say hello when you see us." />
      <div className="grid grid-cols-2 gap-x-3 gap-y-8 lg:grid-cols-4">{event.team.map((member, index) => <Reveal key={member.name} delay={index * .09} scale><motion.article whileHover={{ y: -4 }} className="group"><Media asset={{ ...member.photo, alt: `${member.name}, ${member.role}`, ratio: "1:1", label: "Team portrait" }} showLabel={false} className="rounded-md grayscale group-hover:grayscale-0" /><h3 className="mt-4 font-display text-base font-extrabold tracking-[-.025em] sm:text-lg">{member.name}</h3><p className="mt-1 text-[11px] text-muted sm:text-xs">{member.role}</p><div className="mt-3 flex gap-2"><a href={`mailto:${member.email}`} className="flex h-8 w-8 items-center justify-center rounded-md border border-line text-muted transition-colors hover:bg-raised hover:text-ink" aria-label={`Email ${member.name}`}><Mail size={14} /></a><a href={member.linkedin} target="_blank" rel="noreferrer" className="flex h-8 w-8 items-center justify-center rounded-md border border-line text-muted transition-colors hover:bg-raised hover:text-ink" aria-label={`${member.name} on LinkedIn`}><ArrowUpRight size={14} /></a></div></motion.article></Reveal>)}</div>
    </div></section>
  );
}

export function FAQ({ event }: { event: EventData }) {
  const [open, setOpen] = useState<number | null>(0);
  useEffect(() => setOpen(0), [event.id]);
  return (
    <section id="faq" className="border-t border-line bg-surface py-20 md:py-28"><div className="container-shell grid gap-10 lg:grid-cols-12"><div className="lg:col-span-4"><div className="lg:sticky lg:top-28"><SectionHeading number="14" label="FAQ" title="Good questions, answered." className="!mb-6" /><p className="max-w-sm text-sm leading-6 text-muted">Still unsure? Write to <a href={`mailto:${siteConfig.email}`} className="font-medium text-ink underline decoration-line underline-offset-4">{siteConfig.email}</a>. We usually reply within two working days.</p></div></div><div className="lg:col-span-7 lg:col-start-6"><div className="border-t border-line">{event.faq.map((item, index) => { const isOpen = open === index; return <Reveal key={item.question} delay={index * .07}><div className="border-b border-line"><h3><button onClick={() => setOpen(isOpen ? null : index)} aria-expanded={isOpen} aria-controls={`faq-answer-${index}`} className="flex w-full items-start justify-between gap-6 py-6 text-left"><span className="flex gap-4"><span className="numeric mt-1 text-[10px] text-muted">0{index + 1}</span><span className="font-display text-base font-extrabold leading-6 tracking-[-.02em] sm:text-lg">{item.question}</span></span><motion.span animate={{ rotate: isOpen ? 45 : 0 }} transition={{ duration: .25 }} className="mt-0.5 shrink-0"><PlusIcon /></motion.span></button></h3><AnimatePresence initial={false}>{isOpen && <motion.div id={`faq-answer-${index}`} initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ duration: .35, ease: [0.16, 1, 0.3, 1] }} className="overflow-hidden"><p className="max-w-2xl pb-7 pl-8 pr-8 text-sm leading-7 text-muted">{item.answer}</p></motion.div>}</AnimatePresence></div></Reveal>; })}</div></div></div></section>
  );
}
function PlusIcon() { return <svg width="18" height="18" viewBox="0 0 18 18" fill="none" aria-hidden="true"><path d="M9 2v14M2 9h14" stroke="currentColor" strokeWidth="1.5" /></svg>; }

export function Footer({ event, status }: { event: EventData; status: EventStatus }) {
  const quick = [{ label: "About", id: "about" }, { label: "Schedule", id: "schedule" }, { label: "Speakers", id: "speakers" }, { label: "Venue", id: "venue" }, { label: status === "completed" ? "Resources" : status === "live" ? "Live desk" : "Register", id: status === "completed" ? "resources" : status === "live" ? "live-tools" : "register" }];
  const socialIcon = () => <ArrowUpRight size={14} />;
  return (
    <footer id="footer" className="pb-24 sm:pb-0">
      <section aria-label="Event sponsors" className="border-y border-line py-8"><div className="container-shell mb-6 flex items-center justify-between"><p className="eyebrow text-muted"><span className="text-ink">15</span><span className="mx-2">/</span>SUPPORTED BY</p><p className="hidden text-[10px] uppercase tracking-[.13em] text-muted sm:block">Partner logo placeholders</p></div><div className="overflow-hidden [mask-image:linear-gradient(to_right,transparent,black_8%,black_92%,transparent)]"><div className="marquee-track">{[...siteConfig.sponsors, ...siteConfig.sponsors].map((sponsor, index) => <a key={`${sponsor.name}-${index}`} href={sponsor.href} target="_blank" rel="noreferrer" className="group flex w-64 shrink-0 flex-col justify-center border-r border-line px-8 py-3"><span className="font-display text-xl font-extrabold tracking-[-.04em] text-muted transition-colors group-hover:text-ink">{sponsor.name}</span><span className="eyebrow mt-1 !text-[8px] text-muted">{sponsor.tier}</span></a>)}</div></div></section>
      <div className="container-shell py-14 md:py-20"><div className="grid gap-12 md:grid-cols-12"><div className="md:col-span-5"><Link to="/" className="inline-flex"><BrandLogo /></Link><p className="mt-6 max-w-sm text-sm leading-6 text-muted">Advancing computing through student-led events, careful engineering, and an open community.</p><a href={`mailto:${siteConfig.email}`} className="mt-5 inline-flex text-sm font-semibold underline decoration-line underline-offset-4">{siteConfig.email}</a></div><div className="grid grid-cols-2 gap-8 md:col-span-6 md:col-start-7"><div><p className="eyebrow mb-5 text-muted">QUICK LINKS</p>{quick.map((link) => <button key={link.id} onClick={() => scrollToSection(link.id)} className="mb-3 block text-left text-sm text-muted transition-colors hover:text-ink">{link.label}</button>)}<Link to="/events" className="mb-3 block text-sm text-muted hover:text-ink">All events</Link></div><div><p className="eyebrow mb-5 text-muted">FOLLOW THE CHAPTER</p>{siteConfig.socials.map((social) => <a key={social.label} href={social.href} target="_blank" rel="noreferrer" className="mb-3 flex items-center gap-3 text-sm text-muted transition-colors hover:text-ink">{socialIcon()}{social.label}</a>)}</div></div></div><div className="mt-14 flex flex-col gap-3 border-t border-line pt-6 text-[10px] uppercase tracking-[.12em] text-muted sm:flex-row sm:items-center sm:justify-between"><p>© {new Date().getFullYear()} IEEE Computer Society · Student Branch Chapter</p><p>{event.title} · Demo content · IEEE is a registered trademark</p></div></div>
    </footer>
  );
}
