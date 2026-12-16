/**
 * EVENT CONTENT — edit this file to create or update an event.
 * Components never contain event-specific copy. Dates are relative in this demo so
 * all three states stay previewable; replace them with fixed ISO strings in production.
 */

export type EventStatus = "upcoming" | "live" | "completed";
export type FieldType = "text" | "email" | "phone" | "dropdown" | "radio" | "checkbox" | "textarea" | "file";

export interface MediaAsset {
  src: string;
  alt: string;
  ratio: string;
  label: string;
}

export interface FormField {
  id: string;
  label: string;
  type: FieldType;
  required?: boolean;
  placeholder?: string;
  help?: string;
  options?: string[];
  accept?: string;
  disabled?: boolean;
}

export interface Session {
  id: string;
  start: string;
  end: string;
  title: string;
  speaker: string;
  tag: string;
  location?: string;
}

export interface EventDay {
  id: string;
  label: string;
  date: string;
  sessions: Session[];
}

export interface Attendee {
  id: string;
  name: string;
  ticketId: string;
  email: string;
  status: "checked-in" | "registered" | "waitlist";
  checkedInAt?: string;
}

export interface EventData {
  id: string;
  slug: string;
  status: EventStatus;
  edition: string;
  title: string;
  shortTitle: string;
  tagline: string;
  summary: string;
  start: string;
  end: string;
  timezone: string;
  venue: {
    name: string;
    address: string;
    coordinates: string;
    mapEmbedUrl: string;
    directions: string[];
    transport: { mode: string; detail: string }[];
  };
  poster: MediaAsset;
  teaser: { video: string; poster: string; duration: string; caption: string };
  capacity: number;
  seatsLeft: number;
  about: { heading: string; body: string[]; audience: string[]; note: string };
  benefits: { icon: string; title: string; text: string }[];
  days: EventDay[];
  speakers: { name: string; role: string; bio: string; photo: MediaAsset; topic: string }[];
  prizes: { place: string; amount: string; title: string; detail: string }[];
  perks: string[];
  winners?: { place: string; team: string; project: string; members: string; prize: string }[];
  details: { fee: string; eligibility: string; teamSize: string; deadline: string; rules: string[] };
  past: {
    recap: string;
    stats: { value: number; suffix: string; label: string }[];
    photos: MediaAsset[];
  };
  team: { name: string; role: string; photo: MediaAsset; email: string; linkedin: string }[];
  faq: { question: string; answer: string }[];
  registration: {
    modes: ("solo" | "team")[];
    minTeam: number;
    maxTeam: number;
    whatsapp: string;
    fields: FormField[];
    memberFields: FormField[];
  };
  live: { checkInPrefix: string; attendees: Attendee[] };
  resources?: { title: string; type: string; size: string; description: string; content: string }[];
  certificate?: { available: boolean; reference: string };
}

export const siteConfig = {
  organization: "IEEE Computer Society",
  chapter: "Student Branch Chapter",
  // Add your black logo path here, e.g. "/images/ieee-cs-black.svg".
  // The built-in black wordmark below is a deliberate replaceable placeholder.
  logo: { src: "", alt: "IEEE Computer Society logo placeholder" },
  email: "cs.chapter@ieee.example",
  socials: [
    { label: "Instagram", href: "https://www.instagram.com/ieeecomputer/" },
    { label: "LinkedIn", href: "https://www.linkedin.com/company/ieee-computer-society/" },
    { label: "GitHub", href: "https://github.com/ieeecs" },
  ],
  sponsors: [
    { name: "GitHub", tier: "Ecosystem partner", href: "https://github.com" },
    { name: "Postman", tier: "Platform partner", href: "https://www.postman.com" },
    { name: "MongoDB", tier: "Data partner", href: "https://www.mongodb.com" },
    { name: "DigitalOcean", tier: "Cloud partner", href: "https://www.digitalocean.com" },
    { name: "IEEE", tier: "Knowledge partner", href: "https://www.ieee.org" },
  ],
};

const at = (dayOffset: number, hour: number, minute = 0) => {
  const date = new Date();
  date.setDate(date.getDate() + dayOffset);
  date.setHours(hour, minute, 0, 0);
  return date.toISOString();
};
const relative = (minutes: number) => new Date(Date.now() + minutes * 60_000).toISOString();

const img = (src: string, alt: string, ratio = "3:2", label = "Event photograph"): MediaAsset => ({ src, alt, ratio, label });
const portrait = (src: string, alt: string): MediaAsset => img(src, alt, "4:5", "Portrait · replace in events.ts");

const media = {
  auditorium: "https://images.pexels.com/photos/9275222/pexels-photo-9275222.jpeg?auto=compress&cs=tinysrgb&fit=crop&h=900&w=1400",
  speakerStage: "https://images.pexels.com/photos/10401263/pexels-photo-10401263.jpeg?auto=compress&cs=tinysrgb&fit=crop&h=900&w=1400",
  presentation: "https://images.pexels.com/photos/29708258/pexels-photo-29708258.jpeg?auto=compress&cs=tinysrgb&fit=crop&h=900&w=1400",
  presenter: "https://images.pexels.com/photos/29708267/pexels-photo-29708267.jpeg?auto=compress&cs=tinysrgb&fit=crop&h=900&w=1400",
  collaboration: "https://images.pexels.com/photos/1181260/pexels-photo-1181260.jpeg?auto=compress&cs=tinysrgb&fit=crop&h=900&w=1400",
  developers: "https://images.pexels.com/photos/6804068/pexels-photo-6804068.jpeg?auto=compress&cs=tinysrgb&fit=crop&h=900&w=1400",
  discussion: "https://images.pexels.com/photos/4385446/pexels-photo-4385446.jpeg?auto=compress&cs=tinysrgb&fit=crop&h=900&w=1400",
  workshop: "https://images.pexels.com/photos/16070143/pexels-photo-16070143.jpeg?auto=compress&cs=tinysrgb&fit=crop&h=900&w=1400",
  code: "https://images.pexels.com/photos/41691718/pexels-photo-41691718.jpeg?auto=compress&cs=tinysrgb&fit=crop&h=900&w=1400",
  team: "https://images.pexels.com/photos/7869229/pexels-photo-7869229.jpeg?auto=compress&cs=tinysrgb&fit=crop&h=900&w=1400",
};

const portraitMedia = [
  portrait("https://images.pexels.com/photos/7202813/pexels-photo-7202813.jpeg?auto=compress&cs=tinysrgb&fit=crop&h=1000&w=800", "Dr. Mira Shah"),
  portrait("https://images.pexels.com/photos/7877025/pexels-photo-7877025.jpeg?auto=compress&cs=tinysrgb&fit=crop&h=1000&w=800", "Arjun Mehta"),
  portrait("https://images.pexels.com/photos/30975982/pexels-photo-30975982.jpeg?auto=compress&cs=tinysrgb&fit=crop&h=1000&w=800", "Rohan Iyer"),
  portrait("https://images.pexels.com/photos/31660586/pexels-photo-31660586.jpeg?auto=compress&cs=tinysrgb&fit=crop&h=1000&w=800", "Dev Malhotra"),
  portrait("https://images.pexels.com/photos/7681134/pexels-photo-7681134.jpeg?auto=compress&cs=tinysrgb&fit=crop&h=1000&w=800", "Aditya Rao"),
  portrait("https://images.pexels.com/photos/16970130/pexels-photo-16970130.jpeg?auto=compress&cs=tinysrgb&fit=crop&h=1000&w=800", "Kabir Anand"),
];

const upcomingFields: FormField[] = [
  { id: "fullName", label: "Full name", type: "text", required: true, placeholder: "Your full name" },
  { id: "email", label: "College email", type: "email", required: true, placeholder: "you@college.edu", help: "Used for your ticket and confirmation." },
  { id: "phone", label: "Phone number", type: "phone", required: true, placeholder: "+91 98765 43210" },
  { id: "college", label: "College / university", type: "text", required: true, placeholder: "Institution name" },
  { id: "year", label: "Year of study", type: "dropdown", required: true, options: ["First year", "Second year", "Third year", "Final year", "Postgraduate"], placeholder: "Select your year" },
  { id: "track", label: "Preferred track", type: "radio", required: true, options: ["Intelligent systems", "Climate technology", "Open innovation"] },
  { id: "experience", label: "What do you want to build?", type: "textarea", required: true, placeholder: "A problem you care about, an early idea, or a skill you want to explore…" },
  { id: "resume", label: "Portfolio or résumé", type: "file", accept: ".pdf,.doc,.docx", help: "PDF or DOC, up to 5 MB. Optional." },
  { id: "updates", label: "Send me future IEEE CS event updates", type: "checkbox" },
];

const workshopFields: FormField[] = [
  { id: "fullName", label: "Full name", type: "text", required: true, placeholder: "Your full name" },
  { id: "email", label: "Email address", type: "email", required: true, placeholder: "you@college.edu" },
  { id: "phone", label: "Phone number", type: "phone", required: true, placeholder: "+91 98765 43210" },
  { id: "department", label: "Department", type: "dropdown", required: true, options: ["Computer Science", "Information Technology", "Electronics", "Other"], placeholder: "Choose department" },
  { id: "ieeeMember", label: "IEEE membership", type: "radio", required: true, options: ["IEEE member", "Non-member"] },
  { id: "membershipId", label: "IEEE member ID", type: "text", placeholder: "Optional for non-members" },
  { id: "dietary", label: "Access or dietary notes", type: "textarea", placeholder: "Anything our volunteers should prepare for?" },
  { id: "codeOfConduct", label: "I agree to the workshop code of conduct", type: "checkbox", required: true },
];

const coreFaq = [
  { question: "Do I need prior experience to participate?", answer: "No. The programme includes a guided onboarding session and mentor clinics. Curiosity, a laptop, and a willingness to collaborate matter more than your current stack." },
  { question: "Can I attend without an IEEE membership?", answer: "Yes. IEEE membership is not required. Members may receive a fee concession where listed; everyone gets the same sessions, mentoring, and resources." },
  { question: "What should I bring?", answer: "Bring your college ID, laptop, charger, and any hardware your idea needs. We provide Wi-Fi, power, mentoring, water, and the meals listed in the schedule." },
  { question: "How will I receive my ticket?", answer: "A confirmation screen appears immediately after registration. The same ticket QR, calendar links, and venue details are included in the confirmation email preview." },
  { question: "What is the refund policy?", answer: "Registration fees can be refunded until seven days before the event, less any payment-provider charge. Waitlist entries are free and do not require payment." },
];

const sharedTeam = [
  { name: "Ananya Verma", role: "Chapter Chair", photo: portraitMedia[0], email: "ananya@ieee.example", linkedin: "https://www.linkedin.com" },
  { name: "Vihaan Kulkarni", role: "Technical Lead", photo: portraitMedia[1], email: "vihaan@ieee.example", linkedin: "https://www.linkedin.com" },
  { name: "Sara Thomas", role: "Operations Lead", photo: portraitMedia[4], email: "sara@ieee.example", linkedin: "https://www.linkedin.com" },
  { name: "Neil Fernandes", role: "Design & Community", photo: portraitMedia[3], email: "neil@ieee.example", linkedin: "https://www.linkedin.com" },
];

export const events: EventData[] = [
  {
    id: "nexus-26",
    slug: "nexus-26",
    status: "upcoming",
    edition: "04TH EDITION",
    title: "NEXUS / 26",
    shortTitle: "NEXUS",
    tagline: "Build what should exist next.",
    summary: "A 32-hour national student buildathon for thoughtful software, practical AI, and technology with a measurable purpose.",
    start: at(32, 9),
    end: at(33, 17),
    timezone: "Asia/Kolkata",
    venue: {
      name: "Innovation Hall · NIT Bengaluru",
      address: "Innovation Block, National Institute of Technology, Outer Ring Road, Bengaluru, Karnataka 560064",
      coordinates: "12.9716° N, 77.5946° E",
      mapEmbedUrl: "https://www.openstreetmap.org/export/embed.html?bbox=77.575%2C12.955%2C77.615%2C12.99&layer=mapnik&marker=12.9716%2C77.5946",
      directions: ["Enter through the North Gate and show your ticket QR with a college ID.", "Follow the yellow IEEE CS markers to Innovation Block; volunteer check-in is on Level 1."],
      transport: [
        { mode: "Metro", detail: "Green Line to Sandal Soap Factory, then a 12-minute campus shuttle." },
        { mode: "Bus", detail: "BMTC routes 252, 258, and 271 stop at North Gate." },
        { mode: "Car", detail: "Limited visitor parking is available beside the Innovation Block." },
      ],
    },
    poster: img(media.collaboration, "Students collaborating around laptops at NEXUS", "4:5", "Hero poster · 4:5"),
    teaser: { video: "https://videos.pexels.com/video-files/8716433/8716433-uhd_3840_2160_25fps.mp4", poster: media.presentation, duration: "00:16", caption: "NEXUS 26 · Official teaser" },
    capacity: 240,
    seatsLeft: 57,
    about: {
      heading: "A room for rigorous ideas—and the people who make them real.",
      body: ["NEXUS brings student engineers, designers, and researchers together for 32 focused hours. Choose a track, form a team, and move from a clearly framed problem to a working demonstration.", "This is not a slide-deck competition. Mentors challenge assumptions, technical clinics unblock implementation, and the final review rewards useful decisions as much as polished demos."],
      audience: ["Undergraduates", "Postgraduates", "First-time hackers", "Designers", "AI builders", "Open-source contributors"],
      note: "No prior hackathon experience required. Interdisciplinary teams are encouraged.",
    },
    benefits: [
      { icon: "braces", title: "Build with mentorship", text: "Focused clinics with engineers across AI, systems, design, and deployment." },
      { icon: "network", title: "Find your people", text: "Meet collaborators beyond your class, department, and usual circle." },
      { icon: "cpu", title: "Use serious tools", text: "Cloud credits, datasets, device labs, and technical reviews are included." },
      { icon: "badge", title: "Leave with proof", text: "A working project, judged feedback, certificates, and a public demo reel." },
    ],
    days: [
      { id: "day-1", label: "Day 01", date: at(32, 9), sessions: [
        { id: "n1", start: at(32, 9), end: at(32, 10), title: "Check-in & breakfast", speaker: "Volunteer desk", tag: "Arrival", location: "Level 1 foyer" },
        { id: "n2", start: at(32, 10), end: at(32, 11), title: "Opening note: problems worth solving", speaker: "Dr. Mira Shah", tag: "Keynote", location: "Main hall" },
        { id: "n3", start: at(32, 11, 30), end: at(32, 12, 30), title: "Team formation & problem framing", speaker: "NEXUS mentors", tag: "Workshop", location: "Main hall" },
        { id: "n4", start: at(32, 13), end: at(32, 18), title: "Build sprint I", speaker: "Open mentoring", tag: "Build", location: "Labs 1–4" },
        { id: "n5", start: at(32, 19), end: at(32, 20), title: "Designing an honest evaluation", speaker: "Arjun Mehta", tag: "Clinic", location: "Lab 2" },
        { id: "n6", start: at(32, 22), end: at(33, 0), title: "Midnight systems check", speaker: "Technical crew", tag: "Review", location: "Labs 1–4" },
      ] },
      { id: "day-2", label: "Day 02", date: at(33, 8), sessions: [
        { id: "n7", start: at(33, 8), end: at(33, 9), title: "Breakfast & demo desk opens", speaker: "Volunteer desk", tag: "Arrival", location: "Level 1 foyer" },
        { id: "n8", start: at(33, 9), end: at(33, 12), title: "Build sprint II", speaker: "Open mentoring", tag: "Build", location: "Labs 1–4" },
        { id: "n9", start: at(33, 12), end: at(33, 13), title: "Code freeze & submission", speaker: "Technical crew", tag: "Deadline", location: "Devfolio desk" },
        { id: "n10", start: at(33, 13, 30), end: at(33, 15, 30), title: "Final demonstrations", speaker: "Judging panel", tag: "Demo", location: "Main hall" },
        { id: "n11", start: at(33, 16), end: at(33, 17), title: "Awards & closing", speaker: "IEEE Computer Society", tag: "Finale", location: "Main hall" },
      ] },
    ],
    speakers: [
      { name: "Dr. Mira Shah", role: "Principal Researcher · Applied AI Lab", bio: "Mira studies dependable machine learning in public-interest systems. Her opening session shows how to test whether an AI feature earns its complexity.", photo: portraitMedia[0], topic: "Problems worth solving" },
      { name: "Arjun Mehta", role: "Staff Engineer · Distributed Systems", bio: "Arjun has spent a decade building resilient data platforms. He mentors teams on evaluation, observability, and designing for failure.", photo: portraitMedia[1], topic: "Evaluation beyond accuracy" },
      { name: "Rohan Iyer", role: "Product Designer · Climate Systems", bio: "Rohan turns field research into clear digital tools. His clinic focuses on scope, accessibility, and communicating a technical product.", photo: portraitMedia[2], topic: "From research to interface" },
      { name: "Dev Malhotra", role: "Developer Advocate · Open Source", bio: "Dev maintains developer tooling used by student communities worldwide and helps first-time contributors ship changes with confidence.", photo: portraitMedia[3], topic: "Shipping in the open" },
    ],
    prizes: [
      { place: "01", amount: "₹75,000", title: "First place", detail: "Winner trophy, cloud credits, and a funded prototype review." },
      { place: "02", amount: "₹40,000", title: "Second place", detail: "Runner-up trophy, developer kits, and mentor office hours." },
      { place: "03", amount: "₹20,000", title: "Third place", detail: "Third-place trophy and a complete developer tools bundle." },
    ],
    perks: ["Best first-time team · ₹10,000", "Best design · ₹10,000", "All finalists receive certificates", "Top 10 teams join the winter prototype cohort"],
    details: {
      fee: "₹499 / person", eligibility: "Students currently enrolled in any recognised college or university", teamSize: "Solo or teams of 2–4", deadline: at(25, 23, 59),
      rules: ["All code must be written during the event; open-source libraries are allowed with attribution.", "Each participant may join only one team and every member must register individually.", "Projects must include a working demonstration and a short technical README.", "The IEEE code of conduct applies throughout the venue and online channels."],
    },
    past: {
      recap: "NEXUS 25 moved from a campus hack night to a national buildathon. The most remembered projects were not the largest—they were the clearest: a low-cost flood sensor, an accessible lab notebook, and a local-language triage assistant.",
      stats: [{ value: 612, suffix: "+", label: "Attendees" }, { value: 38, suffix: "", label: "Speakers & mentors" }, { value: 146, suffix: "", label: "Projects shipped" }, { value: 27, suffix: "", label: "Colleges represented" }],
      photos: [img(media.auditorium, "NEXUS 25 opening keynote"), img(media.developers, "Teams building through the afternoon"), img(media.discussion, "Mentor review with a student team"), img(media.presenter, "Finalist demonstration on stage"), img(media.team, "Participants celebrating after demos"), img(media.code, "Project code during the final sprint")],
    },
    team: sharedTeam,
    faq: coreFaq,
    registration: {
      modes: ["solo", "team"], minTeam: 2, maxTeam: 4, whatsapp: "https://chat.whatsapp.com/", fields: upcomingFields,
      memberFields: [{ id: "name", label: "Member name", type: "text", required: true, placeholder: "Full name" }, { id: "email", label: "Member email", type: "email", required: true, placeholder: "member@college.edu" }],
    },
    live: { checkInPrefix: "NX26", attendees: [] },
    resources: [{ title: "Participant handbook", type: "TXT", size: "42 KB", description: "Tracks, judging rubric, venue rules, and preparation checklist.", content: "NEXUS / 26 — Participant Handbook\n\nTracks: Intelligent Systems, Climate Technology, Open Innovation\nTeam size: 1–4\nBring: College ID, laptop, charger.\nJudging: Problem clarity 25%, implementation 30%, usefulness 25%, demonstration 20%.\n" }],
  },
  {
    id: "signal-live",
    slug: "signal-live",
    status: "live",
    edition: "SPECIAL SESSION",
    title: "SIGNAL / LIVE",
    shortTitle: "SIGNAL",
    tagline: "Understand the system behind the model.",
    summary: "A one-day, hands-on workshop on reliable machine-learning systems, from dataset decisions to production monitoring.",
    start: relative(-240),
    end: relative(360),
    timezone: "Asia/Kolkata",
    venue: {
      name: "Computing Lab 3 · IEEE Innovation Centre",
      address: "Faculty of Engineering, University Road, Pune, Maharashtra 411007",
      coordinates: "18.5204° N, 73.8567° E",
      mapEmbedUrl: "https://www.openstreetmap.org/export/embed.html?bbox=73.835%2C18.505%2C73.875%2C18.54&layer=mapnik&marker=18.5204%2C73.8567",
      directions: ["Use the Faculty of Engineering east entrance; the help desk is beside reception.", "Computing Lab 3 is on Level 2. Live check-in closes 15 minutes after each session begins."],
      transport: [{ mode: "Rail", detail: "Pune Junction is 4 km away; shared autos run to University Gate." }, { mode: "Bus", detail: "PMPML University stop is a five-minute walk from the east entrance." }, { mode: "Cycle", detail: "Covered cycle parking is available behind the main block." }],
    },
    poster: img(media.code, "Machine learning code on screen at SIGNAL", "4:5", "Hero poster · 4:5"),
    teaser: { video: "https://videos.pexels.com/video-files/8716787/8716787-uhd_3840_2160_25fps.mp4", poster: media.speakerStage, duration: "00:13", caption: "SIGNAL · Session preview" },
    capacity: 120,
    seatsLeft: 0,
    about: {
      heading: "A working day for people who want models to survive contact with reality.",
      body: ["SIGNAL is a compact studio-format workshop. Each concept moves immediately into a notebook exercise, a small-group review, and a production scenario.", "The room is live now. Registered participants can check in below; organizers can validate ticket IDs and monitor attendance without leaving this page."],
      audience: ["ML students", "Backend engineers", "Data enthusiasts", "IEEE members", "Research scholars"],
      note: "A laptop with Python 3.11 and a modern browser is recommended.",
    },
    benefits: [
      { icon: "activity", title: "Measure what matters", text: "Choose metrics tied to real user and system outcomes." },
      { icon: "database", title: "Interrogate the data", text: "Spot leakage, drift, and sampling bias before training." },
      { icon: "terminal", title: "Ship a small service", text: "Package an inference endpoint with practical guardrails." },
      { icon: "shield", title: "Plan for failure", text: "Monitor, roll back, and document responsible operating limits." },
    ],
    days: [{ id: "today", label: "Today", date: relative(0), sessions: [
      { id: "s1", start: relative(-240), end: relative(-180), title: "Check-in & environment setup", speaker: "Volunteer desk", tag: "Arrival", location: "Lab 3 foyer" },
      { id: "s2", start: relative(-180), end: relative(-105), title: "Data is a design decision", speaker: "Dr. Mira Shah", tag: "Studio", location: "Lab 3" },
      { id: "s3", start: relative(-105), end: relative(-20), title: "Evaluation beyond accuracy", speaker: "Arjun Mehta", tag: "Workshop", location: "Lab 3" },
      { id: "s4", start: relative(-20), end: relative(50), title: "Building the inference service", speaker: "Dev Malhotra", tag: "Hands-on", location: "Lab 3" },
      { id: "s5", start: relative(50), end: relative(110), title: "Lunch & mentor tables", speaker: "SIGNAL mentors", tag: "Break", location: "Commons" },
      { id: "s6", start: relative(110), end: relative(220), title: "Observability and drift clinic", speaker: "Arjun Mehta", tag: "Clinic", location: "Lab 3" },
      { id: "s7", start: relative(220), end: relative(300), title: "Failure review & group critique", speaker: "Full faculty", tag: "Review", location: "Lab 3" },
      { id: "s8", start: relative(300), end: relative(360), title: "Closing notes & resource handoff", speaker: "IEEE Computer Society", tag: "Finale", location: "Lab 3" },
    ] }],
    speakers: [
      { name: "Dr. Mira Shah", role: "Principal Researcher · Applied AI Lab", bio: "Mira leads the data studio and works with teams to make sampling, labeling, and operational constraints explicit.", photo: portraitMedia[0], topic: "Data is a design decision" },
      { name: "Arjun Mehta", role: "Staff Engineer · Distributed Systems", bio: "Arjun facilitates two practical sessions on evaluation and observability, using a deliberately imperfect service.", photo: portraitMedia[1], topic: "Evaluation & observability" },
      { name: "Dev Malhotra", role: "Developer Advocate · Open Source", bio: "Dev guides the build-from-notebook-to-service exercise and reviews common deployment shortcuts.", photo: portraitMedia[3], topic: "Inference in production" },
    ],
    prizes: [{ place: "01", amount: "Best system note", title: "Studio recognition", detail: "A technical book bundle and publication on the chapter blog." }, { place: "02", amount: "Best evaluation", title: "Reviewers’ choice", detail: "A mentor review for your next project iteration." }, { place: "03", amount: "Best collaboration", title: "Peer award", detail: "IEEE CS merchandise and an open-source contribution session." }],
    perks: ["Digital workbook for every participant", "Verified certificate after check-out", "Lunch and refreshments included", "Six months access to exercise notebooks"],
    details: { fee: "₹199 members · ₹299 non-members", eligibility: "College students and early-career developers with basic Python familiarity", teamSize: "Individual registration; exercises in tables of four", deadline: relative(-260), rules: ["Bring a laptop; loan devices are limited and must be reserved in advance.", "Do not upload private or personally identifying data to shared notebooks.", "Attendance is recorded at entry and exit for certificate eligibility.", "Be constructive in reviews and follow the IEEE code of conduct."] },
    past: { recap: "The first SIGNAL session turned abstract ML concerns into a shared vocabulary. Participants left with tested notebooks, deployment checklists, and a more useful definition of ‘working’.", stats: [{ value: 184, suffix: "", label: "Workshop alumni" }, { value: 12, suffix: "", label: "Practical exercises" }, { value: 96, suffix: "%", label: "Would recommend" }, { value: 9, suffix: "", label: "Mentors" }], photos: [img(media.workshop, "SIGNAL practical lab session"), img(media.speakerStage, "SIGNAL instructor on stage"), img(media.collaboration, "Small group notebook review"), img(media.code, "Evaluation code on screen"), img(media.discussion, "Mentor discussing a notebook"), img(media.presentation, "Projected system architecture")] },
    team: sharedTeam,
    faq: coreFaq,
    registration: { modes: ["solo"], minTeam: 1, maxTeam: 1, whatsapp: "https://chat.whatsapp.com/", fields: workshopFields, memberFields: [] },
    live: {
      checkInPrefix: "SG26",
      attendees: [
        { id: "a1", name: "Ishita Menon", ticketId: "SG26-8K2P", email: "ishita@college.edu", status: "checked-in", checkedInAt: relative(-215) },
        { id: "a2", name: "Rahul Nair", ticketId: "SG26-4M7Q", email: "rahul@college.edu", status: "checked-in", checkedInAt: relative(-198) },
        { id: "a3", name: "Meera Joshi", ticketId: "SG26-9T3A", email: "meera@college.edu", status: "registered" },
        { id: "a4", name: "Aditya Singh", ticketId: "SG26-2C6R", email: "aditya@college.edu", status: "checked-in", checkedInAt: relative(-166) },
        { id: "a5", name: "Zoya Khan", ticketId: "SG26-7L5D", email: "zoya@college.edu", status: "registered" },
        { id: "a6", name: "Pranav Kulkarni", ticketId: "SG26-3H8W", email: "pranav@college.edu", status: "waitlist" },
        { id: "a7", name: "Nisha Reddy", ticketId: "SG26-6B1N", email: "nisha@college.edu", status: "checked-in", checkedInAt: relative(-148) },
        { id: "a8", name: "Arnav Desai", ticketId: "SG26-5V4E", email: "arnav@college.edu", status: "registered" },
      ],
    },
    resources: [{ title: "SIGNAL lab workbook", type: "TXT", size: "18 KB", description: "Notebook links, setup commands, and evaluation worksheets.", content: "SIGNAL / LIVE — Lab Workbook\n\nSetup: python -m venv .venv && pip install -r requirements.txt\nModules: data audit, evaluation, inference, observability.\nUse only the provided synthetic datasets.\n" }],
  },
  {
    id: "kernel-25",
    slug: "kernel-25",
    status: "completed",
    edition: "2025 ARCHIVE",
    title: "KERNEL / 25",
    shortTitle: "KERNEL",
    tagline: "Small contributions. Lasting systems.",
    summary: "A two-day open-source sprint where students moved from their first issue to reviewed, merged contributions.",
    start: at(-42, 9),
    end: at(-41, 18),
    timezone: "Asia/Kolkata",
    venue: { name: "Central Computing Centre · COEP Tech", address: "Wellesley Road, Shivajinagar, Pune, Maharashtra 411005", coordinates: "18.5294° N, 73.8545° E", mapEmbedUrl: "https://www.openstreetmap.org/export/embed.html?bbox=73.835%2C18.515%2C73.875%2C18.545&layer=mapnik&marker=18.5294%2C73.8545", directions: ["The event has concluded. These directions remain as part of the public archive.", "The Central Computing Centre is accessible from the Wellesley Road entrance."], transport: [{ mode: "Rail", detail: "Shivajinagar station is a 10-minute walk from campus." }, { mode: "Bus", detail: "The COEP bus stop serves the main Wellesley Road entrance." }, { mode: "Access", detail: "Step-free entry and an accessible lift serve the Computing Centre." }] },
    poster: img(media.developers, "KERNEL contributors working together", "4:5", "Hero poster · 4:5"),
    teaser: { video: "https://videos.pexels.com/video-files/6194774/6194774-uhd_3840_2160_25fps.mp4", poster: media.team, duration: "00:11", caption: "KERNEL 25 · Official recap" },
    capacity: 180,
    seatsLeft: 0,
    about: { heading: "An open-source sprint measured by what remained after the weekend.", body: ["KERNEL paired first-time contributors with maintainers across documentation, testing, accessibility, and core engineering. The aim was not a pull-request count—it was a useful, reviewed change.", "This archive preserves the projects, talks, resources, and people behind the 2025 edition. Browse the gallery, download the slides, or tell us what to improve next."], audience: ["New contributors", "Maintainers", "Technical writers", "Designers", "Test engineers", "Student developers"], note: "Archive updated with all publicly shareable project resources." },
    benefits: [{ icon: "git", title: "Make a real contribution", text: "Work on scoped issues with maintainers available in the room." }, { icon: "message", title: "Learn through review", text: "Understand constructive feedback, iteration, and project conventions." }, { icon: "users", title: "Meet the maintainers", text: "Build relationships with the people behind tools you already use." }, { icon: "book", title: "Document the system", text: "Leave behind notes and examples that help the next contributor." }],
    days: [{ id: "day-1", label: "Day 01", date: at(-42, 9), sessions: [{ id: "k1", start: at(-42, 9), end: at(-42, 10), title: "Contributor check-in", speaker: "Volunteer desk", tag: "Arrival" }, { id: "k2", start: at(-42, 10), end: at(-42, 11), title: "How open source actually works", speaker: "Dev Malhotra", tag: "Keynote" }, { id: "k3", start: at(-42, 11, 30), end: at(-42, 17), title: "Contribution sprint", speaker: "Project maintainers", tag: "Sprint" }] }, { id: "day-2", label: "Day 02", date: at(-41, 9), sessions: [{ id: "k4", start: at(-41, 9), end: at(-41, 13), title: "Review & revision", speaker: "Project maintainers", tag: "Sprint" }, { id: "k5", start: at(-41, 14), end: at(-41, 16), title: "Project stories", speaker: "Contributor teams", tag: "Demo" }, { id: "k6", start: at(-41, 16, 30), end: at(-41, 18), title: "Recognition & closing", speaker: "IEEE Computer Society", tag: "Finale" }] }],
    speakers: [{ name: "Dev Malhotra", role: "Developer Advocate · Open Source", bio: "Dev opened KERNEL with a practical map of open-source governance and the habits that make contributors welcome.", photo: portraitMedia[3], topic: "How open source actually works" }, { name: "Dr. Mira Shah", role: "Researcher & Maintainer", bio: "Mira led a documentation clinic about making technical projects legible to people outside their original domain.", photo: portraitMedia[0], topic: "Documentation as infrastructure" }, { name: "Arjun Mehta", role: "Staff Engineer · Distributed Systems", bio: "Arjun reviewed testing and reliability contributions and hosted a candid session on maintainer burnout.", photo: portraitMedia[1], topic: "Reviewing for resilience" }, { name: "Rohan Iyer", role: "Product Designer · Climate Systems", bio: "Rohan helped teams improve contribution flows, empty states, and accessibility in open-source interfaces.", photo: portraitMedia[2], topic: "Design contributions" }],
    prizes: [{ place: "01", amount: "Merged", title: "Contribution", detail: "Quality and maintainability over volume." }, { place: "02", amount: "Reviewed", title: "Collaboration", detail: "Clear communication and generous review." }, { place: "03", amount: "Shared", title: "Documentation", detail: "Resources that outlast the event." }],
    perks: ["All eligible participants received certificates", "Maintainer recommendations for standout contributors", "Selected project stories published by IEEE CS"],
    winners: [{ place: "01", team: "Team Lattice", project: "Offline-first disaster response map", members: "Aisha Belur, Manav Jain, Ishaan Roy", prize: "₹75,000 + prototype fellowship" }, { place: "02", team: "Team Small Hours", project: "Energy-aware job scheduler for campus labs", members: "Rhea Das, Kunal Shah, Tara Nair", prize: "₹40,000 + developer kits" }, { place: "03", team: "Team Plaintext", project: "Local-language technical glossary", members: "Mehul Sen, Diya Kapoor", prize: "₹20,000 + tools bundle" }, { place: "SP", team: "Team Alt Text", project: "Accessibility linting for lecture slides", members: "Anika Bose, Rishi Menon, Zaid Ali", prize: "Best first-time team · ₹10,000" }],
    details: { fee: "₹299 / person (archive)", eligibility: "Open to all enrolled students; no previous open-source contribution required", teamSize: "Individual contributors with project groups of 2–5", deadline: at(-49, 23, 59), rules: ["Contributions had to follow each project’s license and contribution guide.", "Participants could work in code, documentation, testing, design, or accessibility.", "Only reviewed submissions were included in the final project showcase.", "Certificates required attendance on both days and a submitted reflection."] },
    past: { recap: "Across two days, 214 contributors opened 167 pull requests, improved 43 guides, and learned that review is a form of collaboration—not a verdict. Eleven projects are still receiving contributions from KERNEL alumni.", stats: [{ value: 214, suffix: "", label: "Contributors" }, { value: 167, suffix: "", label: "Pull requests" }, { value: 43, suffix: "", label: "Guides improved" }, { value: 11, suffix: "", label: "Projects still active" }], photos: [img(media.team, "KERNEL contributors after the closing session"), img(media.collaboration, "Documentation team reviewing a guide"), img(media.developers, "Open-source sprint in the computing centre"), img(media.presenter, "Maintainer presenting a project story"), img(media.discussion, "Contributors discussing review feedback"), img(media.auditorium, "Closing address in the main auditorium"), img(media.code, "A tested contribution in review"), img(media.workshop, "Students working through a Git exercise")] },
    team: sharedTeam,
    faq: coreFaq,
    registration: { modes: ["solo"], minTeam: 1, maxTeam: 1, whatsapp: "https://chat.whatsapp.com/", fields: workshopFields, memberFields: [] },
    live: { checkInPrefix: "KR25", attendees: [] },
    resources: [{ title: "Open-source starter slides", type: "TXT", size: "28 KB", description: "Dev Malhotra’s opening deck, exported as an accessible text brief.", content: "KERNEL / 25 — Open-source starter brief\n\n1. Read the contribution guide.\n2. Reproduce the issue.\n3. Make the smallest complete change.\n4. Test and document your work.\n5. Receive review with curiosity.\n" }, { title: "Maintainer review checklist", type: "TXT", size: "12 KB", description: "A reusable checklist for clear, constructive pull-request reviews.", content: "KERNEL / 25 — Review Checklist\n\nIs the problem clear? Is the change scoped? Are tests included? Are edge cases described? Is documentation updated? Is feedback specific and kind?\n" }, { title: "Project showcase notes", type: "TXT", size: "36 KB", description: "Project summaries and repository handoff notes from finalist teams.", content: "KERNEL / 25 — Showcase Notes\n\nTeam Lattice: offline-first maps.\nTeam Small Hours: energy-aware scheduling.\nTeam Plaintext: multilingual glossary.\nTeam Alt Text: slide accessibility linting.\n" }],
    certificate: { available: true, reference: "IEEE-CS-KR25" },
  },
];

export const getEvent = (slug?: string) => events.find((event) => event.slug === slug);
export const defaultEvent = events[0];
