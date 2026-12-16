import { motion, useInView, useReducedMotion } from "motion/react";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { ArrowUpRight, Activity, BadgeCheck, BookOpen, Braces, Cpu, Database, GitBranch, MessageSquare, Network, ShieldCheck, Terminal, Users, type LucideIcon } from "lucide-react";
import type { EventStatus, MediaAsset } from "../data/events";
import { siteConfig } from "../data/events";
import { cx } from "../lib/utils";

export function Reveal({ children, className, delay = 0, blur = false, y = 26, scale = false, as = "div" }: { children: ReactNode; className?: string; delay?: number; blur?: boolean; y?: number; scale?: boolean; as?: "div" | "section" | "li" }) {
  const reduced = useReducedMotion();
  const Component = as === "section" ? motion.section : as === "li" ? motion.li : motion.div;
  return (
    <Component
      className={className}
      initial={reduced ? false : { opacity: 0, y, scale: scale ? 0.985 : 1, filter: blur ? "blur(8px)" : "blur(0px)" }}
      whileInView={reduced ? undefined : { opacity: 1, y: 0, scale: 1, filter: "blur(0px)" }}
      viewport={{ once: true, amount: 0.12, margin: "0px 0px -40px 0px" }}
      transition={{ duration: 0.72, delay, ease: [0.16, 1, 0.3, 1] }}
    >{children}</Component>
  );
}

export function SectionHeading({ number, label, title, description, action, className }: { number: string; label: string; title: string; description?: string; action?: ReactNode; className?: string }) {
  return (
    <div className={cx("mb-10 md:mb-16", className)}>
      <Reveal y={14} className="mb-5 flex items-center gap-3">
        <span className="h-[2px] w-6 bg-brand" aria-hidden="true" />
        <p className="eyebrow text-muted"><span className="text-ink">{number}</span><span className="mx-2">/</span>{label}</p>
      </Reveal>
      <div className={cx("gap-6", action ? "flex flex-col justify-between md:flex-row md:items-end" : "grid md:grid-cols-12")}>
        <Reveal blur y={28} delay={0.08} className={action ? "max-w-4xl" : "md:col-span-8"}>
          <h2 className="text-balance font-display text-[clamp(2rem,5vw,4.5rem)] font-extrabold leading-[1.04] tracking-[-0.045em]">{title}</h2>
        </Reveal>
        {(description || action) && (
          <Reveal delay={0.17} className={action ? "shrink-0" : "self-end md:col-span-4"}>
            {description && <p className="max-w-md text-[15px] leading-7 text-muted">{description}</p>}
            {action && <div className="mt-5 md:mt-0">{action}</div>}
          </Reveal>
        )}
      </div>
    </div>
  );
}

export function StatusBadge({ status, className }: { status: EventStatus; className?: string }) {
  const content = status === "live" ? <><span className="live-dot" />LIVE NOW</> : status === "completed" ? "EVENT COMPLETED" : "REGISTRATION OPEN";
  return <span className={cx("eyebrow inline-flex items-center gap-2.5 rounded-full border border-line bg-background/80 px-3 py-2 text-ink backdrop-blur-md", className)}>{content}</span>;
}

export function BrandLogo({ compact = false }: { compact?: boolean }) {
  const { logo, organization, chapter } = siteConfig;
  return (
    <span className="inline-flex items-center gap-3">
      <span className="logo-plate flex h-10 items-center text-black">
        {logo.src ? <img src={logo.src} alt={logo.alt} className="h-7 w-auto object-contain" /> : (
          <svg viewBox="0 0 42 28" className="h-7 w-10" role="img" aria-label={logo.alt}>
            <path d="M2 3h8v18H2V3Zm12 0h8v18h-8V3Zm12 0h12v5H32v3h5v4h-5v6h-6V3Z" fill="currentColor" />
            <path d="M2 24h36v2H2z" fill="#FFD400" />
          </svg>
        )}
      </span>
      {!compact && <span className="hidden leading-none sm:block"><span className="block text-[12px] font-bold tracking-[-.02em]">{organization}</span><span className="mt-1.5 block text-[9px] font-medium uppercase tracking-[.14em] text-muted">{chapter}</span></span>}
    </span>
  );
}

const icons: Record<string, LucideIcon> = { braces: Braces, network: Network, cpu: Cpu, badge: BadgeCheck, activity: Activity, database: Database, terminal: Terminal, shield: ShieldCheck, git: GitBranch, message: MessageSquare, users: Users, book: BookOpen };
export function BenefitIcon({ name }: { name: string }) {
  const Icon = icons[name] ?? Braces;
  return <Icon size={23} strokeWidth={1.5} aria-hidden="true" />;
}

export function Media({ asset, className, eager = false, showLabel = true, reveal = true, onClick }: { asset: MediaAsset; className?: string; eager?: boolean; showLabel?: boolean; reveal?: boolean; onClick?: () => void }) {
  const reduced = useReducedMotion();
  const style = { aspectRatio: asset.ratio.replace(":", " / ") };
  const content = (
    <>
      <motion.img
        src={asset.src} alt={asset.alt} loading={eager ? "eager" : "lazy"} fetchPriority={eager ? "high" : "auto"}
        className="media-img" initial={!reduced && reveal ? { scale: 1.05 } : false} whileInView={!reduced && reveal ? { scale: 1 } : undefined}
        viewport={{ once: true }} transition={{ duration: 0.9, ease: [0.16, 1, 0.3, 1] }}
      />
      {showLabel && <span className="pointer-events-none absolute bottom-3 left-3 rounded-sm border border-white/20 bg-black/75 px-2 py-1 text-[9px] font-semibold uppercase tracking-[.14em] text-white backdrop-blur-sm">{asset.label} · {asset.ratio}</span>}
    </>
  );
  return (
    <motion.div
      className={cx("media-frame relative", onClick && "cursor-zoom-in", className)} style={style}
      initial={!reduced && reveal ? { clipPath: "inset(0 0 100% 0)" } : false}
      whileInView={!reduced && reveal ? { clipPath: "inset(0 0 0% 0)" } : undefined}
      viewport={{ once: true, amount: 0.15 }} transition={{ duration: 0.85, ease: [0.16, 1, 0.3, 1] }}
      onClick={onClick} role={onClick ? "button" : undefined} tabIndex={onClick ? 0 : undefined}
      onKeyDown={onClick ? (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); onClick(); } } : undefined}
    >{content}</motion.div>
  );
}

export function CountUp({ value, suffix = "", className }: { value: number; suffix?: string; className?: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true, margin: "-40px" });
  const reduced = useReducedMotion();
  const [shown, setShown] = useState(reduced ? value : 0);
  useEffect(() => {
    if (!inView) return;
    if (reduced) { setShown(value); return; }
    let frame = 0;
    const start = performance.now();
    const tick = (time: number) => {
      const progress = Math.min(1, (time - start) / 900);
      setShown(Math.round(value * (1 - Math.pow(1 - progress, 3))));
      if (progress < 1) frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [inView, reduced, value]);
  return <span ref={ref} className={cx("numeric", className)}>{shown.toLocaleString("en-IN")}{suffix}</span>;
}

export function SeatBar({ seats, capacity, compact = false }: { seats: number; capacity: number; compact?: boolean }) {
  const percentage = Math.max(0, Math.min(100, (seats / capacity) * 100));
  return (
    <div className={compact ? "w-24" : "w-full"}>
      <div className={cx("overflow-hidden rounded-full bg-raised", compact ? "h-1" : "h-1.5")} role="progressbar" aria-label={`${seats} seats left out of ${capacity}`} aria-valuenow={seats} aria-valuemin={0} aria-valuemax={capacity}>
        <motion.div className="h-full origin-left rounded-full bg-brand" initial={{ scaleX: 0 }} whileInView={{ scaleX: percentage / 100 }} viewport={{ once: true }} transition={{ duration: 0.85, ease: [0.16, 1, 0.3, 1] }} />
      </div>
    </div>
  );
}

export function TextLink({ children, href, external = false, className }: { children: ReactNode; href: string; external?: boolean; className?: string }) {
  return <a href={href} target={external ? "_blank" : undefined} rel={external ? "noreferrer" : undefined} className={cx("group inline-flex items-center gap-2 text-sm font-semibold underline decoration-line underline-offset-4 transition-colors hover:decoration-ink", className)}>{children}<ArrowUpRight size={15} className="transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" /></a>;
}

export function SectionRule() { return <div className="container-shell"><div className="h-px bg-line" /></div>; }
