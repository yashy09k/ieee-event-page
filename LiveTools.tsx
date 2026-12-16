import { AnimatePresence, motion } from "motion/react";
import { useMemo, useState } from "react";
import { Check, CheckCircle2, QrCode, RotateCcw, ScanLine, Search, UserCheck, Users, XCircle } from "lucide-react";
import { events, type Attendee, type EventData } from "../data/events";
import { cx, formatTime, usePersistentState } from "../lib/utils";
import { Reveal } from "./ui";

type ScanResult = { kind: "success" | "error" | "warning"; title: string; message: string } | null;

export function LiveTools({ event }: { event: EventData }) {
  // State preview of a non-live event borrows the sample roster, with matching ticket prefixes.
  const roster = useMemo(() => event.live.attendees.length ? event.live.attendees : (events.find((item) => item.status === "live")?.live.attendees ?? []).map((item) => ({ ...item, ticketId: item.ticketId.replace(/^[^-]+/, event.live.checkInPrefix) })), [event]);
  const [attendees, setAttendees] = usePersistentState<Attendee[]>(`ieee-attendance-${event.id}`, roster);
  const [ticket, setTicket] = useState("");
  const [result, setResult] = useState<ScanResult>(null);
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState<"all" | Attendee["status"]>("all");

  const filtered = useMemo(() => attendees.filter((attendee) => {
    const matchesQuery = `${attendee.name} ${attendee.ticketId} ${attendee.email}`.toLowerCase().includes(query.toLowerCase());
    return matchesQuery && (filter === "all" || attendee.status === filter);
  }), [attendees, filter, query]);
  const checkedIn = attendees.filter((attendee) => attendee.status === "checked-in").length;

  const checkTicket = (raw: string) => {
    const id = raw.trim().toUpperCase();
    if (!id) { setResult({ kind: "error", title: "Ticket ID required", message: `Enter an ID beginning with ${event.live.checkInPrefix}- or use a demo ticket.` }); return; }
    const attendee = attendees.find((item) => item.ticketId.toUpperCase() === id);
    if (!attendee) { setResult({ kind: "error", title: "Ticket not recognised", message: "No matching registration exists in this event roster. Check the characters and try again." }); return; }
    if (attendee.status === "waitlist") { setResult({ kind: "warning", title: "Waitlist entry — no seat", message: `${attendee.name} is on the waitlist. An organizer must confirm capacity before check-in.` }); return; }
    if (attendee.status === "checked-in") { setResult({ kind: "warning", title: "Already checked in", message: `${attendee.name} was checked in ${attendee.checkedInAt ? `at ${formatTime(attendee.checkedInAt)}` : "earlier"}. No duplicate entry was created.` }); return; }
    const checkedInAt = new Date().toISOString();
    setAttendees((current) => current.map((item) => item.id === attendee.id ? { ...item, status: "checked-in", checkedInAt } : item));
    setResult({ kind: "success", title: "Check-in successful", message: `${attendee.name} · ${attendee.ticketId}. Attendance was updated in the list.` });
    setTicket("");
  };

  const markAttendee = (attendee: Attendee) => {
    setAttendees((current) => current.map((item) => item.id === attendee.id ? { ...item, status: "checked-in", checkedInAt: new Date().toISOString() } : item));
    setResult({ kind: "success", title: "Check-in successful", message: `${attendee.name} was checked in from the attendance list.` });
  };

  return (
    <section id="live-tools" className="py-20 md:py-28" aria-labelledby="live-tools-title">
      <div className="container-shell">
        <Reveal className="mb-10 flex flex-col justify-between gap-5 md:flex-row md:items-end"><div><p className="eyebrow text-muted">ORGANIZER MODULES · LOCAL PREVIEW</p><h2 id="live-tools-title" className="mt-3 font-display text-3xl font-extrabold tracking-[-.04em] md:text-5xl">The live desk.</h2><p className="mt-3 max-w-xl text-sm leading-6 text-muted">Ticket validation runs against the sample roster. Check-ins and list updates persist on this device.</p></div><button onClick={() => { setAttendees(roster); setResult(null); }} className="inline-flex items-center gap-2 self-start text-xs font-semibold text-muted hover:text-ink"><RotateCcw size={14} />Reset sample roster</button></Reveal>
        <div className="grid gap-4 lg:grid-cols-12">
          <Reveal className="lg:col-span-5"><div className="h-full rounded-xl border border-line bg-surface p-5 sm:p-7"><div className="flex items-center justify-between"><div><p className="eyebrow text-muted">QR CHECK-IN</p><h3 className="mt-2 font-display text-xl font-extrabold">Scan or enter ticket</h3></div><QrCode size={26} strokeWidth={1.4} /></div>
            <div className="relative mx-auto mt-7 flex aspect-square w-full max-w-[260px] items-center justify-center overflow-hidden rounded-lg border border-line bg-background dot-grid">
              <div className="absolute left-5 top-5 h-8 w-8 border-l-2 border-t-2 border-brand" /><div className="absolute right-5 top-5 h-8 w-8 border-r-2 border-t-2 border-brand" /><div className="absolute bottom-5 left-5 h-8 w-8 border-b-2 border-l-2 border-brand" /><div className="absolute bottom-5 right-5 h-8 w-8 border-b-2 border-r-2 border-brand" />
              <ScanLine size={45} strokeWidth={1} className="text-muted" /><div className="scan-line absolute inset-x-6 top-10 h-px bg-brand shadow-[0_2px_0_rgba(0,0,0,.15)]" /><span className="eyebrow absolute bottom-8 !text-[8px] text-muted">SCANNER-STYLE PREVIEW</span>
            </div>
            <form className="mt-6" onSubmit={(e) => { e.preventDefault(); checkTicket(ticket); }}><label htmlFor="ticket-id" className="mb-2 block text-xs font-semibold">Manual ticket ID</label><div className="flex gap-2"><input id="ticket-id" value={ticket} onChange={(e) => { setTicket(e.target.value.toUpperCase()); setResult(null); }} placeholder={`${event.live.checkInPrefix}-XXXX`} className="input numeric min-w-0 !font-mono !text-sm uppercase" autoComplete="off" /><button className="btn btn-primary !px-4" type="submit">Check</button></div></form>
            <button onClick={() => { const sample = attendees.find((item) => item.status === "registered"); if (sample) { setTicket(sample.ticketId); setResult(null); } }} className="mt-3 text-[11px] font-semibold text-muted underline decoration-line underline-offset-4 hover:text-ink">Use an unchecked demo ticket</button>
            <AnimatePresence mode="wait">{result && <motion.div key={`${result.kind}-${result.title}-${result.message}`} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -6 }} role="status" className={cx("mt-5 flex gap-3 rounded-md border p-4", result.kind === "success" ? "border-[var(--success)]" : result.kind === "error" ? "border-[var(--error)]" : "border-[var(--warning)]")}><span className={cx("mt-0.5", result.kind === "success" ? "text-[var(--success)]" : result.kind === "error" ? "text-[var(--error)]" : "text-[var(--warning)]")}>{result.kind === "success" ? <CheckCircle2 size={19} /> : <XCircle size={19} />}</span><div><p className="text-xs font-bold">{result.title}</p><p className="mt-1 text-[11px] leading-5 text-muted">{result.message}</p></div></motion.div>}</AnimatePresence>
          </div></Reveal>
          <Reveal delay={.1} className="lg:col-span-7"><div className="flex h-full min-h-[600px] flex-col rounded-xl border border-line bg-surface p-5 sm:p-7"><div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-start"><div><p className="eyebrow text-muted">ATTENDANCE LIST</p><h3 className="mt-2 font-display text-xl font-extrabold">Participant roster</h3></div><div className="flex gap-5"><div><p className="numeric font-display text-2xl font-extrabold">{checkedIn}</p><p className="eyebrow !text-[8px] text-muted">CHECKED IN</p></div><div><p className="numeric font-display text-2xl font-extrabold">{attendees.length}</p><p className="eyebrow !text-[8px] text-muted">TOTAL</p></div></div></div>
            <div className="mt-6 flex flex-col gap-3 sm:flex-row"><label className="relative flex-1"><span className="sr-only">Search attendees</span><Search size={15} className="absolute left-3.5 top-4 text-muted" /><input value={query} onChange={(e) => setQuery(e.target.value)} className="input !min-h-11 !pl-10 !text-xs" placeholder="Search name, email, or ticket" /></label><div className="flex overflow-x-auto rounded-md border border-line p-1">{(["all", "checked-in", "registered", "waitlist"] as const).map((item) => <button key={item} onClick={() => setFilter(item)} className={cx("min-h-9 whitespace-nowrap rounded px-2.5 text-[10px] font-semibold capitalize", filter === item ? "bg-raised text-ink" : "text-muted")}>{item === "all" ? "All" : item.replace("-", " ")}</button>)}</div></div>
            <div className="mt-5 flex-1 overflow-hidden rounded-md border border-line"><div className="grid grid-cols-[1fr_auto] gap-3 border-b border-line bg-raised px-4 py-3 text-[9px] font-semibold uppercase tracking-[.12em] text-muted sm:grid-cols-[1fr_120px_auto]"><span>Participant</span><span className="hidden sm:block">Status</span><span>Action</span></div><div className="max-h-[390px] overflow-y-auto">{filtered.length ? filtered.map((attendee) => <div key={attendee.id} className="grid grid-cols-[1fr_auto] items-center gap-3 border-b border-line px-4 py-3 last:border-b-0 sm:grid-cols-[1fr_120px_auto]"><div className="min-w-0"><p className="truncate text-xs font-semibold">{attendee.name}</p><p className="numeric mt-0.5 truncate text-[10px] text-muted">{attendee.ticketId}</p></div><div className="hidden sm:block"><span className={cx("inline-flex items-center gap-1.5 text-[10px] font-medium capitalize", attendee.status === "checked-in" ? "text-[var(--success)]" : attendee.status === "waitlist" ? "text-[var(--warning)]" : "text-muted")}>{attendee.status === "checked-in" ? <Check size={11} /> : <span className="h-1.5 w-1.5 rounded-full bg-current" />}{attendee.status.replace("-", " ")}</span></div><div className="text-right">{attendee.status === "registered" ? <button onClick={() => markAttendee(attendee)} className="rounded border border-line px-2.5 py-1.5 text-[10px] font-semibold hover:bg-raised">Check in</button> : attendee.status === "checked-in" ? <UserCheck size={16} className="ml-auto text-[var(--success)]" aria-label="Checked in" /> : <span className="text-[10px] text-muted">Review</span>}</div></div>) : <div className="flex min-h-40 flex-col items-center justify-center p-6 text-center"><Users size={24} className="text-muted" /><p className="mt-3 text-xs font-semibold">No participants found</p><p className="mt-1 text-[11px] text-muted">Try another search or filter.</p></div>}</div></div>
          </div></Reveal>
        </div>
      </div>
    </section>
  );
}
