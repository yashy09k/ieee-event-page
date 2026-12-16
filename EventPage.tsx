import { useEffect } from "react";
import { Link, useParams } from "react-router-dom";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { defaultEvent, events, getEvent, type EventData } from "../data/events";
import { usePersistentState } from "../lib/utils";
import { MobileEventBar, PreviewTools, SiteNav, type PreviewSettings } from "../components/Chrome";
import { Hero, Countdown, Teaser } from "../components/HeroAndMedia";
import { About, Details, Prizes, Schedule, Speakers, WhyAttend } from "../components/ProgramSections";
import { FAQ, Footer, PastEditions, Team, Venue } from "../components/CommunitySections";
import { Registration, RegistrationClosed } from "../components/Registration";
import { LiveTools } from "../components/LiveTools";
import { CompletedExtras } from "../components/CompletedExtras";
import { Reveal } from "../components/ui";

function EventExperience({ event }: { event: EventData }) {
  const [preview, setPreview] = usePersistentState<PreviewSettings>(`ieee-preview-${event.id}`, { zeroSeats: false });
  const status = preview.status ?? event.status;
  const seats = preview.zeroSeats ? 0 : event.seatsLeft;
  useEffect(() => {
    document.title = `${event.title} — IEEE Computer Society`;
    window.scrollTo(0, 0);
  }, [event.id, event.title]);

  return (
    <div className="min-h-screen bg-background text-ink">
      <SiteNav event={event} status={status} />
      <main>
        <Hero event={event} status={status} seats={seats} />
        <Countdown event={event} status={status} seats={seats} />
        <Teaser event={event} status={status} />
        <About event={event} />
        <WhyAttend event={event} />
        <Schedule event={event} status={status} />
        <Speakers event={event} />
        <Prizes event={event} status={status} />
        <Details event={event} />
        <Venue event={event} />
        <PastEditions event={event} status={status} />
        <Team event={event} />
        {status === "upcoming" && <Registration event={event} seats={seats} />}
        {status === "live" && <><RegistrationClosed event={event} /><LiveTools event={event} /></>}
        {status === "completed" && <CompletedExtras event={event} />}
        <FAQ event={event} />
      </main>
      <Footer event={event} status={status} />
      <MobileEventBar event={event} status={status} seats={seats} />
      <PreviewTools event={event} settings={preview} onChange={setPreview} />
    </div>
  );
}

export function EventPage() {
  const { slug } = useParams();
  const event = slug ? getEvent(slug) : defaultEvent;
  if (!event) return <UnknownEvent slug={slug} />;
  return <EventExperience key={event.id} event={event} />;
}

export function UnknownEvent({ slug }: { slug?: string }) {
  useEffect(() => { document.title = "Event not found — IEEE Computer Society"; }, []);
  return <div className="min-h-screen bg-background text-ink"><SiteNav /><main className="container-shell flex min-h-[85svh] flex-col justify-center py-32"><Reveal><p className="eyebrow text-muted">404 / EVENT NOT FOUND</p><h1 className="mt-6 max-w-5xl font-display text-[clamp(3.2rem,9vw,8rem)] font-extrabold leading-[.94] tracking-[-.065em]">This event isn’t<br /><span className="text-stroke">on the calendar.</span></h1><p className="mt-7 max-w-lg text-sm leading-7 text-muted">We couldn’t find {slug ? <span className="font-mono text-ink">“{slug}”</span> : "that event"}. The link may have changed, or the edition may not be public yet.</p><div className="mt-8 flex flex-wrap gap-3"><Link to="/events" className="btn btn-primary"><ArrowLeft size={16} />Browse all events</Link><Link to="/" className="btn btn-secondary">Featured event<ArrowRight size={16} /></Link></div><div className="mt-16 grid gap-3 border-t border-line pt-8 sm:grid-cols-3">{events.map((event) => <Link key={event.id} to={`/event/${event.slug}`} className="group rounded-lg border border-line p-5 transition-colors hover:bg-surface"><p className="eyebrow text-muted">{event.status}</p><p className="mt-2 font-display text-xl font-extrabold">{event.title}</p><span className="mt-4 flex items-center gap-2 text-xs font-semibold">View event<ArrowRight size={14} className="transition-transform group-hover:translate-x-1" /></span></Link>)}</div></Reveal></main></div>;
}
