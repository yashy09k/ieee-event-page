import { AnimatePresence, motion, useReducedMotion, useScroll } from "motion/react";
import { useEffect, useRef, useState } from "react";
import { ArrowUpRight, Check, Minus, Plus, Trophy } from "lucide-react";
import type { EventData, EventStatus } from "../data/events";
import { cx, formatDate, formatLongDate, formatTime, useNow } from "../lib/utils";
import { BenefitIcon, Media, Reveal, SectionHeading } from "./ui";

export function About({ event }: { event: EventData }) {
  return (
    <section id="about" className="border-t border-line py-20 md:py-32">
      <div className="container-shell">
        <SectionHeading number="04" label="ABOUT" title={event.about.heading} />
        <div className="grid gap-10 md:grid-cols-12 md:gap-8">
          <div className="md:col-span-4 md:col-start-2">
            <Reveal className="border-l-2 border-brand pl-5"><p className="eyebrow text-muted">WHO THIS IS FOR</p><div className="mt-5 flex flex-wrap gap-2">{event.about.audience.map((tag) => <span key={tag} className="rounded-full border border-line bg-surface px-3 py-1.5 text-xs font-medium">{tag}</span>)}</div></Reveal>
          </div>
          <div className="md:col-span-6">
            {event.about.body.map((paragraph, index) => <Reveal key={paragraph} delay={index * .1}><p className={cx("text-[16px] leading-8 text-muted md:text-[17px]", index > 0 && "mt-6")}>{paragraph}</p></Reveal>)}
            <Reveal delay={.22} className="mt-8 border-t border-line pt-5"><p className="flex gap-3 text-sm font-medium"><Check size={17} className="mt-1 shrink-0" />{event.about.note}</p></Reveal>
          </div>
        </div>
      </div>
    </section>
  );
}

export function WhyAttend({ event }: { event: EventData }) {
  const spans = ["md:col-span-5", "md:col-span-7", "md:col-span-7", "md:col-span-5"];
  return (
    <section id="why-attend" className="bg-surface py-20 md:py-28">
      <div className="container-shell">
        <SectionHeading number="05" label="WHY ATTEND" title="More than two days on your calendar." description="Every part of the programme is designed to produce something useful: a skill, a connection, a review, or a finished piece of work." />
        <div className="grid gap-3 md:grid-cols-12">
          {event.benefits.map((benefit, index) => (
            <Reveal key={benefit.title} delay={index * .09} scale className={spans[index % spans.length]}>
              <motion.article whileHover={{ y: -5 }} transition={{ duration: .25 }} className="group flex h-full min-h-[220px] flex-col justify-between rounded-lg border border-line bg-background p-6 md:min-h-[250px] md:p-8">
                <div className="flex items-start justify-between"><span className="flex h-11 w-11 items-center justify-center rounded-md border border-line bg-surface text-ink transition-colors group-hover:bg-brand group-hover:text-black"><BenefitIcon name={benefit.icon} /></span><span className="numeric text-xs text-muted">0{index + 1}</span></div>
                <div className="mt-10"><h3 className="font-display text-xl font-extrabold tracking-[-.03em] md:text-2xl">{benefit.title}</h3><p className="mt-3 max-w-md text-sm leading-6 text-muted">{benefit.text}</p></div>
              </motion.article>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}

export function Schedule({ event, status }: { event: EventData; status: EventStatus }) {
  const [activeDay, setActiveDay] = useState(0);
  const now = useNow(30000);
  const timeline = useRef<HTMLDivElement>(null);
  const reduced = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: timeline, offset: ["start 75%", "end 65%"] });
  const day = event.days[Math.min(activeDay, event.days.length - 1)];
  useEffect(() => setActiveDay(0), [event.id]);

  const handleTabKeys = (e: React.KeyboardEvent, index: number) => {
    if (e.key !== "ArrowRight" && e.key !== "ArrowLeft") return;
    e.preventDefault();
    const next = e.key === "ArrowRight" ? (index + 1) % event.days.length : (index - 1 + event.days.length) % event.days.length;
    setActiveDay(next);
    document.getElementById(`day-tab-${next}`)?.focus();
  };

  return (
    <section id="schedule" className="py-20 md:py-32">
      <div className="container-shell">
        <SectionHeading number="06" label="SCHEDULE" title="A clear rhythm. Room to go deep." description={status === "live" ? "Times update with the live programme. The session happening now is marked automatically." : "All times are local. Doors open 30 minutes before the first session; the detailed lab plan is shared at check-in."} />
        {event.days.length > 1 && <Reveal className="mb-10 flex gap-1 overflow-x-auto border-b border-line" ><div role="tablist" aria-label="Event days" className="flex min-w-max gap-1">{event.days.map((item, index) => <button key={item.id} id={`day-tab-${index}`} role="tab" aria-selected={activeDay === index} aria-controls="schedule-panel" tabIndex={activeDay === index ? 0 : -1} onClick={() => setActiveDay(index)} onKeyDown={(e) => handleTabKeys(e, index)} className={cx("relative min-w-36 px-4 py-4 text-left transition-colors", activeDay === index ? "text-ink" : "text-muted hover:text-ink")}><span className="eyebrow block">{item.label}</span><span className="mt-1 block text-xs">{formatDate(item.date, { weekday: "short", day: "numeric", month: "short" })}</span>{activeDay === index && <motion.span layoutId="day-tab" className="absolute inset-x-0 bottom-[-1px] h-[2px] bg-brand" />}</button>)}</div></Reveal>}
        <AnimatePresence mode="wait">
          <motion.div key={`${event.id}-${day.id}`} id="schedule-panel" role="tabpanel" aria-labelledby={`day-tab-${activeDay}`} initial={reduced ? false : { opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} transition={{ duration: .35 }} ref={timeline} className="relative">
            <div className="absolute bottom-0 left-[7px] top-0 w-px bg-line sm:left-[139px] md:left-[179px]" aria-hidden="true" />
            <motion.div className="absolute left-[7px] top-0 h-full w-px origin-top bg-brand sm:left-[139px] md:left-[179px]" style={{ scaleY: reduced ? 1 : scrollYProgress }} aria-hidden="true" />
            <ol>
              {day.sessions.map((session, index) => {
                const isNow = status === "live" && now >= new Date(session.start).getTime() && now < new Date(session.end).getTime();
                return (
                  <motion.li key={session.id} initial={reduced ? false : { opacity: 0, y: 24 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, amount: .25 }} transition={{ duration: .65, delay: index * .07, ease: [0.16, 1, 0.3, 1] }} className={cx("relative border-b border-line py-7 first:border-t sm:grid sm:grid-cols-[120px_1fr] sm:gap-8 md:grid-cols-[160px_1fr]", isNow && "bg-surface")}>
                    <div className="absolute left-0 top-8 z-10 sm:left-[132px] md:left-[172px]"><span className={cx("block h-[15px] w-[15px] rounded-full border-[3px] border-background", isNow ? "bg-brand ring-1 ring-brand" : "bg-raised ring-1 ring-line")} /></div>
                    <div className="hidden pt-1 text-right sm:block"><p className="numeric text-sm font-semibold">{formatTime(session.start)}</p><p className="numeric mt-1 text-[11px] text-muted">{formatTime(session.end)}</p></div>
                    <div className={cx("pl-8 pr-2 sm:pb-1 sm:pl-2", isNow && "sm:rounded-r-md")}>
                      <div className="mb-2 flex flex-wrap items-center gap-2"><span className="numeric text-xs font-semibold sm:hidden">{formatTime(session.start)} — {formatTime(session.end)}</span>{isNow && <span className="eyebrow inline-flex items-center gap-2 rounded-full bg-brand px-2.5 py-1 !text-[9px] text-black"><span className="h-1.5 w-1.5 rounded-full bg-black" />Now</span>}<span className="eyebrow rounded-full border border-line px-2.5 py-1 !text-[9px] text-muted">{session.tag}</span></div>
                      <h3 className="font-display text-lg font-extrabold leading-snug tracking-[-.025em] sm:text-xl">{session.title}</h3>
                      <p className="mt-2 text-sm text-muted">{session.speaker}{session.location && <><span className="mx-2 text-line">/</span>{session.location}</>}</p>
                    </div>
                  </motion.li>
                );
              })}
            </ol>
          </motion.div>
        </AnimatePresence>
      </div>
    </section>
  );
}

export function Speakers({ event }: { event: EventData }) {
  const [expanded, setExpanded] = useState<string | null>(null);
  useEffect(() => setExpanded(null), [event.id]);
  return (
    <section id="speakers" className="border-y border-line bg-surface py-20 md:py-28">
      <div className="container-shell">
        <SectionHeading number="07" label="SPEAKERS" title="People who do the work." description="Practitioners and researchers selected for clarity, generosity, and real experience—not just job titles." />
        <div className="grid gap-x-4 gap-y-8 sm:grid-cols-2 lg:grid-cols-4">
          {event.speakers.map((speaker, index) => {
            const isOpen = expanded === speaker.name;
            return <Reveal key={speaker.name} delay={index * .09} scale><motion.article whileHover={{ y: -4 }} className="group h-full">
              <Media asset={{ ...speaker.photo, alt: `Portrait of ${speaker.name}` }} showLabel={false} className="rounded-md grayscale transition-[filter] duration-500 group-hover:grayscale-0" />
              <div className="pt-5"><p className="eyebrow text-muted">{speaker.topic}</p><h3 className="mt-2 font-display text-xl font-extrabold tracking-[-.03em]">{speaker.name}</h3><p className="mt-1 text-xs leading-5 text-muted">{speaker.role}</p>
                <button onClick={() => setExpanded(isOpen ? null : speaker.name)} aria-expanded={isOpen} aria-controls={`speaker-${index}`} className="mt-4 flex items-center gap-2 text-xs font-semibold text-ink">{isOpen ? <Minus size={14} /> : <Plus size={14} />}{isOpen ? "Close bio" : "Read bio"}</button>
                <AnimatePresence initial={false}>{isOpen && <motion.div id={`speaker-${index}`} initial={{ opacity: 0, height: 0, y: 8 }} animate={{ opacity: 1, height: "auto", y: 0 }} exit={{ opacity: 0, height: 0, y: 5 }} transition={{ duration: .35 }} className="overflow-hidden"><p className="pt-4 text-sm leading-6 text-muted">{speaker.bio}</p></motion.div>}</AnimatePresence>
              </div>
            </motion.article></Reveal>;
          })}
        </div>
      </div>
    </section>
  );
}

export function Prizes({ event, status }: { event: EventData; status: EventStatus }) {
  const completed = status === "completed";
  const fallbackWinners = event.prizes.map((prize) => ({ place: prize.place, team: `${prize.title} team`, project: "Winning project title", members: "Team members", prize: prize.amount }));
  const winners = event.winners ?? fallbackWinners;
  return (
    <section id="prizes" className="py-20 md:py-32">
      <div className="container-shell">
        <SectionHeading number="08" label={completed ? "WINNERS" : "PRIZES"} title={completed ? "Work that earned the room." : "Build something worth rewarding."} description={completed ? "Recognised for technical clarity, thoughtful execution, and a demonstration that made the idea tangible." : "The panel rewards problem framing, implementation, usefulness, and the quality of the final demonstration."} />
        {completed ? <div className="border-t border-line">{winners.map((winner, index) => <Reveal key={`${winner.team}-${index}`} delay={index * .08}><article className="grid gap-4 border-b border-line py-7 md:grid-cols-12 md:items-center md:py-8"><div className="numeric font-display text-3xl font-extrabold text-muted md:col-span-1">{winner.place}</div><div className="md:col-span-4"><h3 className="font-display text-2xl font-extrabold tracking-[-.035em]">{winner.team}</h3><p className="mt-1 text-xs text-muted">{winner.members}</p></div><p className="text-sm leading-6 md:col-span-4">{winner.project}</p><p className="text-sm font-semibold md:col-span-3 md:text-right">{winner.prize}</p></article></Reveal>)}</div> : <>
          <div className="grid gap-3 lg:grid-cols-2">
            {event.prizes.map((prize, index) => <Reveal key={prize.place} delay={index * .1} scale className={index === 0 ? "lg:col-span-2" : ""}><motion.article whileHover={{ y: -4 }} className={cx("relative flex h-full min-h-[230px] flex-col justify-between overflow-hidden rounded-lg border p-6 md:p-9", index === 0 ? "border-brand bg-brand text-black md:min-h-[300px]" : "border-line bg-surface")}><div className="flex items-center justify-between"><span className={cx("eyebrow", index === 0 ? "text-black/65" : "text-muted")}>{prize.title}</span><span className={cx("numeric font-display text-sm font-extrabold", index === 0 ? "text-black" : "text-muted")}>{prize.place}</span></div><div className="mt-10 flex flex-col justify-between gap-5 md:flex-row md:items-end"><p className="numeric font-display text-[clamp(2.6rem,7vw,6.5rem)] font-extrabold leading-none tracking-[-.065em]">{prize.amount}</p><p className={cx("max-w-xs text-sm leading-6", index === 0 ? "text-black/70" : "text-muted")}>{prize.detail}</p></div>{index === 0 && <Trophy className="pointer-events-none absolute -right-6 -top-8 h-44 w-44 text-black/[.06]" strokeWidth={1} />}</motion.article></Reveal>)}
          </div>
        </>}
        <Reveal className="mt-10 grid gap-0 border-t border-line md:grid-cols-2">{event.perks.map((perk, index) => <div key={perk} className="flex items-center gap-4 border-b border-line py-4 md:odd:pr-8 md:even:pl-8"><span className="numeric text-[11px] text-muted">{String(index + 1).padStart(2, "0")}</span><p className="text-sm">{perk}</p></div>)}</Reveal>
      </div>
    </section>
  );
}

export function PaymentArea() {
  return <div className="rounded-lg border border-dashed border-muted/60 bg-surface/50 p-6 text-center" aria-label="Payment area, configured later"><p className="eyebrow text-muted">Payment area - configured later</p><p className="mx-auto mt-2 max-w-sm text-xs leading-5 text-muted">No payment is requested or processed in this preview. Connect your provider here later.</p></div>;
}

export function Details({ event }: { event: EventData }) {
  const facts = [{ label: "Registration fee", value: event.details.fee }, { label: "Eligibility", value: event.details.eligibility }, { label: "Team size", value: event.details.teamSize }, { label: "Registration deadline", value: formatLongDate(event.details.deadline) }];
  return (
    <section id="details" className="border-y border-line bg-surface py-20 md:py-28">
      <div className="container-shell"><SectionHeading number="09" label="DETAILS" title="The useful fine print." description="Everything you need to decide, prepare, and arrive with the right expectations." />
        <div className="grid gap-12 lg:grid-cols-12 lg:gap-16">
          <div className="lg:col-span-7"><dl className="border-t border-line">{facts.map((fact, index) => <Reveal key={fact.label} delay={index * .08}><div className="grid gap-2 border-b border-line py-5 sm:grid-cols-[170px_1fr] sm:gap-6"><dt className="eyebrow pt-1 text-muted">{fact.label}</dt><dd className="text-sm font-medium leading-6">{fact.value}</dd></div></Reveal>)}</dl><Reveal delay={.25} className="mt-7"><PaymentArea /></Reveal></div>
          <Reveal delay={.12} className="lg:col-span-5"><div className="rounded-lg border border-line bg-background p-6 md:p-8"><div className="mb-6 flex items-center justify-between"><h3 className="font-display text-xl font-extrabold">Event rules</h3><span className="eyebrow text-muted">04 POINTS</span></div><ol>{event.details.rules.map((rule, index) => <li key={rule} className="flex gap-4 border-t border-line py-4 text-sm leading-6 text-muted"><span className="numeric mt-0.5 shrink-0 text-[11px] font-semibold text-ink">0{index + 1}</span>{rule}</li>)}</ol><a href={`mailto:cs.chapter@ieee.example?subject=${encodeURIComponent(`Question about ${event.title}`)}`} className="mt-5 inline-flex items-center gap-2 text-xs font-semibold">Ask the organizers<ArrowUpRight size={14} /></a></div></Reveal>
        </div>
      </div>
    </section>
  );
}
