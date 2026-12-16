import { motion, useReducedMotion, useScroll, useTransform } from "motion/react";
import { useEffect, useRef, useState } from "react";
import { ArrowDown, ArrowRight, CalendarDays, Clock3, Expand, MapPin, Pause, Play, Volume2, VolumeX } from "lucide-react";
import type { EventData, EventStatus } from "../data/events";
import { countdownParts, cx, formatDate, formatLongDate, formatRange, formatTime, pad, useNow } from "../lib/utils";
import { scrollToSection } from "./Chrome";
import { Media, Reveal, SeatBar, StatusBadge } from "./ui";

export function Hero({ event, status, seats }: { event: EventData; status: EventStatus; seats: number }) {
  const ref = useRef<HTMLElement>(null);
  const reduced = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end start"] });
  const titleY = useTransform(scrollYProgress, [0, 1], [0, 170]);
  const titleScale = useTransform(scrollYProgress, [0, 1], [1, 0.84]);
  const gridY = useTransform(scrollYProgress, [0, 1], [0, 180]);
  const posterY = useTransform(scrollYProgress, [0, 1], [0, -85]);
  const posterScale = useTransform(scrollYProgress, [0, 1], [1, 1.08]);
  const tokens = event.title.split(" ");
  const primary = status === "upcoming" ? { label: seats === 0 ? "Join Waitlist" : "Register Now", target: "register" } : status === "live" ? { label: "Enter Live Desk", target: "live-tools" } : { label: "View Recap", target: "teaser" };

  return (
    <section ref={ref} id="hero" className="relative h-[115svh] min-h-[760px] overflow-clip" aria-labelledby="event-title">
      <div className="sticky top-0 flex h-svh min-h-[680px] flex-col overflow-hidden pt-[var(--nav-height)]">
        <motion.div style={reduced ? undefined : { y: gridY }} className="dot-grid pointer-events-none absolute inset-y-0 right-0 w-[58%] opacity-60 [mask-image:linear-gradient(to_left,black,transparent)]" aria-hidden="true" />
        <div className="pointer-events-none absolute left-[7%] top-[20%] h-px w-[22%] bg-line" aria-hidden="true" />
        <div className="container-shell relative z-10 flex flex-1 flex-col justify-between py-7 sm:py-10">
          <motion.div initial={reduced ? false : { opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: .7, delay: .1 }} className="flex items-center justify-between gap-4">
            <StatusBadge status={status} />
            <span className="eyebrow text-right text-muted">{event.edition}<span className="mx-2 text-line">/</span>{formatDate(event.start, { year: "numeric" })}</span>
          </motion.div>

          <motion.div style={reduced ? undefined : { y: titleY, scale: titleScale }} className="origin-left py-8 sm:py-4">
            <h1 id="event-title" className="flex flex-wrap items-baseline gap-x-[.18em] font-display text-[clamp(3.65rem,11.4vw,10.4rem)] font-extrabold leading-[.84] tracking-[-.075em]" aria-label={event.title}>
              {tokens.map((token, index) => (
                <span key={`${token}-${index}`} className="inline-block overflow-hidden pb-[.09em]" aria-hidden="true">
                  <motion.span
                    className={cx("inline-block", index === tokens.length - 1 && "text-stroke")}
                    initial={reduced ? false : { y: "110%", opacity: 0 }} animate={{ y: "0%", opacity: 1 }}
                    transition={{ duration: .85, delay: .18 + index * .1, ease: [0.16, 1, 0.3, 1] }}
                  >{token}</motion.span>
                </span>
              ))}
            </h1>
            <motion.p initial={reduced ? false : { opacity: 0, y: 22 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: .75, delay: .58, ease: [0.16, 1, 0.3, 1] }} className="mt-5 max-w-xl font-display text-[clamp(1.25rem,2.4vw,2.15rem)] font-bold leading-tight tracking-[-.035em] sm:mt-7">{event.tagline}</motion.p>
          </motion.div>

          <div className="grid items-end gap-7 md:grid-cols-12 md:gap-6">
            <motion.div initial={reduced ? false : { opacity: 0, y: 22 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: .75, delay: .67 }} className="md:col-span-5">
              <p className="mb-5 max-w-md text-sm leading-6 text-muted sm:text-[15px]">{event.summary}</p>
              <div className="flex flex-wrap gap-2.5">
                <button className="btn btn-primary" onClick={() => scrollToSection(primary.target)}>{primary.label}<ArrowRight size={16} /></button>
                <button className="btn btn-secondary" onClick={() => scrollToSection(status === "completed" ? "resources" : "teaser")}><Play size={14} fill="currentColor" />{status === "completed" ? "Event Resources" : "Watch Teaser"}</button>
              </div>
            </motion.div>
            <motion.dl initial={reduced ? false : { opacity: 0, y: 22 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: .75, delay: .76 }} className="grid grid-cols-2 gap-x-4 gap-y-5 border-t border-line pt-5 md:col-span-4 md:grid-cols-1 md:border-l md:border-t-0 md:pl-6 md:pt-0">
              <div className="col-span-2 flex gap-3 md:col-span-1"><CalendarDays size={17} className="mt-0.5 shrink-0 text-muted" /><div><dt className="eyebrow text-muted">Date</dt><dd className="mt-1 text-sm font-semibold">{formatRange(event.start, event.end)}</dd></div></div>
              <div className="flex gap-3"><Clock3 size={17} className="mt-0.5 shrink-0 text-muted" /><div><dt className="eyebrow text-muted">Time</dt><dd className="mt-1 text-sm font-semibold">{formatTime(event.start)}</dd></div></div>
              <div className="flex gap-3"><MapPin size={17} className="mt-0.5 shrink-0 text-muted" /><div><dt className="eyebrow text-muted">Venue</dt><dd className="mt-1 text-sm font-semibold">{event.venue.name.split(" · ")[0]}</dd></div></div>
            </motion.dl>
            <motion.div style={reduced ? undefined : { y: posterY, scale: posterScale }} initial={reduced ? false : { opacity: 0, clipPath: "inset(100% 0 0 0)" }} animate={{ opacity: 1, clipPath: "inset(0% 0 0 0)" }} transition={{ duration: .9, delay: .5, ease: [0.16, 1, 0.3, 1] }} className="hidden origin-bottom md:col-span-3 md:block">
              <Media asset={event.poster} eager reveal={false} className="ml-auto !aspect-[4/3] max-w-[300px] rounded-sm lg:!aspect-[4/4.2]" />
            </motion.div>
          </div>
          <motion.button onClick={() => scrollToSection(status === "completed" ? "teaser" : "countdown")} initial={reduced ? false : { opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 1.1 }} className="absolute bottom-6 right-0 hidden items-center gap-2 text-[10px] uppercase tracking-[.16em] text-muted lg:flex" aria-label="Scroll to next section">Scroll to explore<ArrowDown size={14} /></motion.button>
        </div>
      </div>
    </section>
  );
}

export function Countdown({ event, status, seats }: { event: EventData; status: EventStatus; seats: number }) {
  const now = useNow(1000);
  if (status === "completed") return null;
  const isLive = status === "live";
  const parts = countdownParts(isLive ? event.end : event.start, now);
  const units = [{ value: parts.days, label: "Days" }, { value: parts.hours, label: "Hours" }, { value: parts.minutes, label: "Minutes" }, { value: parts.seconds, label: "Seconds" }];
  const currentSession = event.days.flatMap((day) => day.sessions).find((session) => now >= new Date(session.start).getTime() && now < new Date(session.end).getTime());
  return (
    <section id="countdown" className="border-y border-line bg-surface" aria-label={isLive ? "Live event clock" : "Event countdown"}>
      <div className="container-shell grid lg:grid-cols-12">
        <div className="py-10 md:py-14 lg:col-span-9 lg:border-r lg:border-line lg:pr-10">
          <Reveal className="mb-7 flex items-center justify-between gap-4"><p className="eyebrow text-muted"><span className="text-ink">02</span><span className="mx-2">/</span>{isLive ? "EVENT CLOCK" : "COUNTDOWN"}</p><p className="text-xs text-muted">{isLive ? `Ends ${formatTime(event.end)}` : formatLongDate(event.start)}</p></Reveal>
          <div className="grid grid-cols-4" aria-live="off">
            {units.map((unit, index) => <Reveal key={unit.label} delay={index * .08} className="border-l border-line pl-3 first:border-l-0 first:pl-0 sm:pl-6"><div className="numeric font-display text-[clamp(2.15rem,6vw,5.9rem)] font-extrabold leading-none tracking-[-.065em]">{unit.label === "Days" ? pad(unit.value) : pad(unit.value)}</div><p className="eyebrow mt-3 !text-[9px] text-muted sm:!text-[11px]">{unit.label}</p></Reveal>)}
          </div>
          {isLive && <Reveal delay={.25} className="mt-8 flex items-center gap-3 border-t border-line pt-5"><span className="live-dot" /><p className="text-sm"><span className="eyebrow mr-3 text-muted">Now on stage</span><span className="font-semibold">{currentSession?.title ?? "Between sessions"}</span></p></Reveal>}
        </div>
        <Reveal delay={.18} className="border-t border-line py-9 lg:col-span-3 lg:border-t-0 lg:py-14 lg:pl-9">
          {isLive ? <><p className="eyebrow text-muted">Today’s programme</p><p className="numeric mt-4 font-display text-4xl font-extrabold tracking-[-.05em]">{event.days[0].sessions.length}</p><p className="mt-1 text-sm text-muted">carefully paced sessions</p><button onClick={() => scrollToSection("schedule")} className="mt-6 inline-flex items-center gap-2 text-sm font-semibold">View live schedule<ArrowRight size={15} /></button></> : <><div className="flex items-end justify-between gap-4"><div><p className="eyebrow text-muted">{seats === 0 ? "Capacity reached" : "Seats left"}</p><p className="numeric mt-3 font-display text-5xl font-extrabold leading-none tracking-[-.05em]">{pad(seats)}</p></div><p className="numeric pb-1 text-xs text-muted">/ {event.capacity}</p></div><div className="mt-6"><SeatBar seats={seats} capacity={event.capacity} /></div><p className="mt-4 text-xs leading-5 text-muted">{seats === 0 ? "Registration has moved to a free waitlist." : `${Math.round((seats / event.capacity) * 100)}% of places remain. Registration closes ${formatDate(event.details.deadline)}.`}</p></>}
        </Reveal>
      </div>
    </section>
  );
}

export function Teaser({ event, status }: { event: EventData; status: EventStatus }) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const frameRef = useRef<HTMLDivElement>(null);
  const [playing, setPlaying] = useState(false);
  const [muted, setMuted] = useState(true);
  const [time, setTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const reduced = useReducedMotion();

  useEffect(() => { setPlaying(false); setTime(0); }, [event.id]);
  const toggle = async () => {
    const video = videoRef.current;
    if (!video) return;
    if (video.paused) { try { await video.play(); } catch { setPlaying(false); } } else video.pause();
  };
  const seek = (event: React.MouseEvent<HTMLButtonElement>) => {
    const video = videoRef.current;
    if (!video || !duration) return;
    const rect = event.currentTarget.getBoundingClientRect();
    video.currentTime = Math.max(0, Math.min(1, (event.clientX - rect.left) / rect.width)) * duration;
  };
  const fullscreen = async () => { try { await frameRef.current?.requestFullscreen(); } catch { /* unsupported browser */ } };
  const progress = duration ? (time / duration) * 100 : 0;
  const isRecap = status === "completed";

  return (
    <section id="teaser" className={cx("py-20 md:py-28", isRecap && "border-b border-line bg-surface")}>
      <div className="container-shell">
        <Reveal className="mb-7 flex items-end justify-between gap-5"><div><p className="eyebrow mb-4 text-muted"><span className="text-ink">{isRecap ? "02–03" : "03"}</span><span className="mx-2">/</span>{isRecap ? "OFFICIAL RECAP" : "WATCH THE TEASER"}</p><h2 className="font-display text-3xl font-extrabold tracking-[-.04em] md:text-5xl">{isRecap ? "Two days. One lasting archive." : "A glimpse inside the room."}</h2></div><p className="hidden text-xs text-muted sm:block">{event.teaser.caption}<br />{event.teaser.duration} · SOUND OPTIONAL</p></Reveal>
        <motion.div ref={frameRef} initial={reduced ? false : { clipPath: "inset(8% 4% 8% 4%)", opacity: .5 }} whileInView={{ clipPath: "inset(0% 0% 0% 0%)", opacity: 1 }} viewport={{ once: true, amount: .15 }} transition={{ duration: .9, ease: [0.16, 1, 0.3, 1] }} className="group relative aspect-[16/10] overflow-hidden rounded-lg border border-line bg-black sm:aspect-video">
          <video
            ref={videoRef} className="h-full w-full object-cover" src={event.teaser.video} poster={event.teaser.poster} preload="none" playsInline muted={muted}
            onPlay={() => setPlaying(true)} onPause={() => setPlaying(false)} onEnded={() => setPlaying(false)}
            onTimeUpdate={(e) => setTime(e.currentTarget.currentTime)} onLoadedMetadata={(e) => setDuration(e.currentTarget.duration)}
            onClick={toggle} aria-label={`${event.teaser.caption} video`}
          />
          <div className={cx("pointer-events-none absolute inset-0 transition-colors", playing ? "bg-black/0" : "bg-black/20")} />
          <div className="absolute inset-0 flex items-center justify-center">
            <motion.button onClick={toggle} whileTap={{ scale: .95 }} className={cx("flex h-20 w-20 items-center justify-center rounded-full bg-brand text-black shadow-xl transition-all hover:scale-105 sm:h-24 sm:w-24", playing && "opacity-0 group-hover:opacity-100 group-focus-within:opacity-100")} aria-label={playing ? "Pause video" : "Play video"}><span className="flex h-full w-full items-center justify-center">{playing ? <Pause size={25} fill="currentColor" /> : <Play size={27} fill="currentColor" className="ml-1" />}</span></motion.button>
          </div>
          <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/85 to-transparent p-4 pt-12 text-white sm:p-6 sm:pt-16">
            <button className="group/bar relative block h-5 w-full cursor-pointer" onClick={seek} aria-label={`Seek video, ${Math.round(progress)} percent played`}><span className="absolute inset-x-0 top-2 h-1 bg-white/30" /><span className="absolute left-0 top-2 h-1 bg-brand" style={{ width: `${progress}%` }} /><span className="absolute top-[5px] h-2.5 w-2.5 -translate-x-1/2 rounded-full bg-brand opacity-0 transition-opacity group-hover/bar:opacity-100" style={{ left: `${progress}%` }} /></button>
            <div className="flex items-center justify-between gap-4">
              <div className="flex items-center gap-3"><button onClick={toggle} className="p-1 text-white hover:text-brand" aria-label={playing ? "Pause" : "Play"}>{playing ? <Pause size={17} /> : <Play size={17} />}</button><button onClick={() => setMuted((value) => !value)} className="p-1 text-white hover:text-brand" aria-label={muted ? "Unmute" : "Mute"}>{muted ? <VolumeX size={18} /> : <Volume2 size={18} />}</button><span className="numeric text-[10px] text-white/75">{pad(Math.floor(time / 60))}:{pad(Math.floor(time % 60))} / {pad(Math.floor(duration / 60))}:{pad(Math.floor(duration % 60))}</span></div>
              <button onClick={fullscreen} className="p-1 text-white hover:text-brand" aria-label="Enter fullscreen"><Expand size={17} /></button>
            </div>
          </div>
        </motion.div>
        <Reveal className="mt-4 flex items-center justify-between text-[10px] uppercase tracking-[.14em] text-muted"><span>IEEE Computer Society · Event film placeholder</span><span>16:9 · Video poster replaceable</span></Reveal>
      </div>
    </section>
  );
}
