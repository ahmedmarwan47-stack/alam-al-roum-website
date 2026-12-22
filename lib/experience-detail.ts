/**
 * Experience detail pages. The Marina page follows its Figma frame ("Experience Detail (template · Marina)"
 * 10921:10415); the Hotels page (Figma 10921:10489) was removed in the 22 Dec review;
 * the other nine experiences (Lagoon added 12 Nov, Hospitality 18 Nov) use the same template filled from their own card copy.
 */
import type { SingleHeroData } from "@/components/sections/SingleHero";
import type { OverviewData } from "@/components/sections/Overview";
import type { LandmarksData } from "@/components/sections/Landmarks";
import type { EventsHereData } from "@/components/sections/EventsHere";
import type { GalleryData } from "@/components/sections/Gallery";
import { pageGallery } from "@/lib/content";
import { experiences } from "@/lib/experiences";
import { eventTile, eventsPage } from "@/lib/listings";
import { experienceCommunity } from "@/lib/experience-community";

const m = (f: string) => `/images/marina/${f}.webp`;
const h = (f: string) => `/images/hotels/${f}.webp`;
const ex = (f: string) => `/images/experiences/${f}.webp`;
const ph = (f: string) => `/images/photo/${f}.webp`;
const EYEBROW = "Experiences & Lifestyle";

/**
 * Every experience page has the same sections, in the same order (app/experiences/[slug]/page.tsx): hero, overview,
 * what's here (Landmarks), the community, life in the community, gallery, events, the other experiences, CTA.
 */
export type ExperienceDetail = {
  slug: string; hero: SingleHeroData; overview: OverviewData;
  highlights: LandmarksData; gallery: GalleryData; events: EventsHereData;
};

const marina: ExperienceDetail = {
  slug: "marina",
  hero: { eyebrow: EYEBROW, name: "The Marina", line: "Where the city meets the sea: international and local marinas, a waterfront promenade, and homes that open straight onto the water.", photo: m("hero"), alt: "Two spritz glasses on sunlit water",
    facts: [["2", "Marinas, international and local"], ["22 km", "Water frontage, incl. lagoons"], ["24/7", "Waterfront promenade"]] },
  overview: { tag: "Overview", title: "Life on the water",
    body: "The marina district brings together boating, hospitality, dining, retail and public life within a vibrant waterfront setting that serves as a focal point for residents and visitors alike.",
    photo: "/images/photo/ui-lighthouse-marina.webp", alt: "The lighthouse over the marina at sunset",
    points: [["Life on the quay", "Cafés, restaurants and boutiques line the berths from morning to late evening. The quay is where the city meets, for coffee, a long lunch or a sunset walk."], ["Boating at the door", "Berths in the international and local marinas sit a short walk from home, with services, sailing schools and charters for every kind of boat."],
      ["Events on the water", "Regattas, markets and music on the promenade run through the year, so there is always something happening on the waterfront, in every season."]] },
  highlights: { title: "Landmarks and leisure", body: "Four reasons the marina is the city's meeting point, from the water to the promenade.",
    rows: [
      ["International & local marinas", "Berths for visiting yachts and residents' boats."],
      ["Private residential docking", "Homes that open straight onto the water."],
      ["Waterfront promenade", "A walkable edge lined with cafés and shade."],
      ["Events & culture", "Regattas, markets and evenings on the quay."],
    ].map(([title, body], k) => ({ title, body, large: m(`h${k + 1}-large`), inset: m(`h${k + 1}-inset`) })) },
  gallery: pageGallery("Marina", [ex("marina"), ph("ui-g-boardwalk"), m("h2-large"), ph("ui-g-table"), ph("ui-v-pavilion-dusk"), ph("ui-g-music")]),
  // the marina's own events (location, date and link from the event pages; the golf and sculpture cards were not at the marina)
  events: { tag: "At the marina", title: ["Events at", "the marina"], items: [
    eventTile("Marina regatta weekend", m("ev-regatta")),
    eventTile("Waterfront food market", m("ev-market")),
    eventTile("Coastal 10K run"),
    eventTile("Music by the sea"),
  ] },
};

/** Each experience's own photos for its gallery carousel (pageGallery adds the shared pool after them). */
const shots: Record<string, string[]> = {
  beach: [ph("ui-g-beach"), ph("ui-v-turq"), ph("ui-v-lounger"), ph("ui-sea-wide"), ph("ui-g-coast")],
  lagoon: [ph("ui-lagoon-clear"), "/images/masterplan/lagoon.webp", "/images/destination/transport-water-taxi.webp", "/images/units/apartment-marina.webp", "/images/about/b-ms-lagoons.webp"],
  golf: [h("golf-spa"), ph("ui-g-terraces")],
  sports: ["/images/sustainability/c2-large.webp", "/images/sustainability/c5-large.webp", ph("ui-lagoon-clear")],
  hospitality: [ph("ui-expcenter-lounge"), ph("ui-v-parasol"), h("beachfront-resort"), ph("ui-v-pavilion-dusk"), h("town-centre-suites")],
  "retail-dining": [ph("ui-g-table"), h("ev-chef"), ph("ui-g-boardwalk"), ph("ui-g-music")],
  wellness: [h("ev-yoga"), ph("ui-g-pool"), ph("ui-v-ripples")],
  education: [ph("ui-expcenter-lobby"), ph("ui-expcenter-court"), "/images/sustainability/c1-large.webp"],
  culture: [ph("ui-g-music"), ph("ui-v-sculpture"), ph("ui-g-colonnade"), h("ev-jazz")],
};

/** Hero lines for the seven built from their card (client edit 28 Oct): two even lines from the card's own description and site facts. */
const heroLine: Record<string, string> = {
  beach: "7.2 kilometres of Mediterranean shore and 850,000 square metres of swimmable lagoons, with a promenade along the sand.",
  lagoon: "850,000 square metres of swimmable seawater lagoons woven through the neighbourhoods, with water taxis across to the marina.",
  golf: "An 18-hole championship course by the sea, green all year, with homes framed by its fairways.",
  sports: "Courts, cycling routes and the open sea for an active life, with promenades that make moving part of living.",
  hospitality: "Beach clubs, serviced residences and a concierge for every home: hotel-grade service woven through the city.",
  "retail-dining": "Walkable town centres, a commercial boulevard and waterfront tables, with shops and cafés below the homes.",
  wellness: "Wellness and longevity by the sea: a spa, coastal trails, and yoga on the beach at sunrise.",
  education: "Schools and a dedicated learning hub for families who stay, in a city built to be lived in all year.",
  culture: "Arts, performance and community events all year round, from regattas and markets to evenings on the quay.",
};

/**
 * Quick facts for the hero's fact card (18 Nov review, Omnia #85: every experience, as Marina has). From
 * figures already on the site and the factsheet (7.2 km shore, 1.4M m² beach, 850K m² swimmable lagoons, 22 km lagoon
 * promenade, 980K m² golf course, 370 + 120 berths, 85 % open space, 3,500+ hotel rooms); DRAFT for the client to confirm,
 * the softer ones especially (Retail & Dining, Education, Culture, Hospitality).
 */
const facts: Record<string, [string, string][]> = {
  beach: [["7.2 km", "Of shoreline"], ["1.4M m²", "Of beach"], ["850K m²", "Swimmable lagoons"]],
  lagoon: [["850K m²", "Swimmable lagoons"], ["22 km", "Lagoon promenade"], ["5 min", "By boat to the marina"]],
  hospitality: [["3,500+", "Hotel rooms planned"], ["7.2 km", "Of beachfront"], ["24/7", "Resident concierge"]],
  golf: [["18", "Championship holes"], ["980K m²", "Golf course"], ["All year", "Green by the sea"]],
  sports: [["7.2 km", "Beach promenade"], ["22 km", "Lagoon promenade"], ["490", "Marina berths"]],
  "retail-dining": [["5 min", "To the town centre"], ["1", "Commercial boulevard"], ["Weekly", "Market on the quay"]],
  wellness: [["85 %", "Open space"], ["7.2 km", "Coastal trails"], ["850K m²", "Swimmable lagoons"]],
  education: [["1", "Learning hub"], ["3,000", "Years of history"], ["All year", "Schools for residents"]],
  culture: [["2", "Major venues"], ["3,000", "Years of history"], ["All year", "Events calendar"]],
};

/** Each of the seven card-built experiences: the events closest to it first, then the next upcoming ones (four in all). */
const related: Record<string, { tag: string; title: [string, string]; first: string[] }> = {
  beach: { tag: "On the shore", title: ["Events on", "the shore"], first: ["Full moon beach festival", "Coastal 10K run", "Seaside sculpture unveiling"] },
  lagoon: { tag: "On the water", title: ["Events on", "the lagoons"], first: ["Coastal wellness retreat", "Coastal 10K run", "Full moon beach festival"] },
  golf: { tag: "At the club", title: ["Events at", "the club"], first: ["Coastal open championship", "Grand hotel opening gala"] },
  sports: { tag: "On the move", title: ["Events in", "sport"], first: ["Coastal 10K run", "Marina regatta weekend", "Coastal open championship"] },
  hospitality: { tag: "Hosted here", title: ["Events with", "our hosts"], first: ["Grand hotel opening gala", "Waterfront food market", "Music by the sea"] },
  "retail-dining": { tag: "Around the table", title: ["Events around", "the table"], first: ["Waterfront food market", "Music by the sea", "Grand hotel opening gala"] },
  wellness: { tag: "A slower pace", title: ["Events for", "body and mind"], first: ["Coastal wellness retreat", "Coastal 10K run", "Full moon beach festival"] },
  education: { tag: "Learning", title: ["Events for", "curious minds"], first: ["Roman coast symposium", "Seaside sculpture unveiling"] },
  culture: { tag: "In the calendar", title: ["Events in", "culture"], first: ["Seaside sculpture unveiling", "Music by the sea", "Roman coast symposium"] },
};
const eventsFor = (slug: string): EventsHereData => {
  const r = related[slug], titles = [...r.first, ...eventsPage.upcoming.map((e) => e.title)].filter((t, k, all) => all.indexOf(t) === k).slice(0, 4);
  return { tag: r.tag, title: r.title, items: titles.map((t) => eventTile(t)) };
};

/** The other seven experiences: same template, filled from the experience card and lib/experience-community.ts. */
const fromCard = (slug: string): ExperienceDetail => {
  const x = experiences.find((e) => e.slug === slug)!, here = experienceCommunity[slug].here!;
  return {
    slug,
    hero: { eyebrow: EYEBROW, name: x.title, line: heroLine[slug] ?? x.note, photo: x.photo, alt: x.title, facts: facts[slug] },
    overview: { tag: "Overview", title: x.title, body: x.body },
    highlights: { title: here.title, body: here.body,
      rows: here.rows.map(([title, body], k) => ({ title, body, large: here.photos[k], inset: here.photos[k] })) },
    gallery: pageGallery(x.title, shots[slug]),
    events: eventsFor(slug),
  };
};

export const experienceDetails: ExperienceDetail[] = experiences.map((x) =>
  x.slug === "marina" ? marina : fromCard(x.slug));
