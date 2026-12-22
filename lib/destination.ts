import type { LandmarksData } from "@/components/sections/Landmarks";

/** Destination copy, taken from the Figma UI Design page (Destination • Desktop, 10921:7791). */
const d = (f: string) => `/images/destination/${f}`;
const ph = (f: string) => `/images/photo/${f}.webp`;

export const destHero = {
  pre: "Destination",
  title: [{ t: "Arrive by" }, { t: "Land, Sea, Air", i: true }, { t: "And the open land", br: true }],
  body: "On Egypt’s North Coast, 14 km from Marsa Matrouh and within five hours of Europe and the Gulf, Alam Al Roum sits where turquoise water meets open land.",
  photo: d("hero-arrival.webp"), alt: "A traveller arriving with a suitcase",
};

export const inTown = {
  tag: "In town", title: "Transportation",
  body: "A multi-layered transportation network connects destinations efficiently while prioritising accessibility, sustainability and ease of movement.",
  mask: d("coin-mask.svg"),
  modes: [
    { tag: "Connected", title: "The Loop", body: "A continuous route linking every district, the marina and the town centres. Autonomous shuttles run the Loop through the day, with stops a short walk from every home, beach and lagoon promenade.", photo: d("transport-loop-shuttle.webp") },
    { tag: "Low impact", title: "Sustainable solutions", body: "Water taxis link the lagoon districts to the marina, alongside dedicated cycling routes and shaded pedestrian promenades. Shared micromobility, from bikes to e-scooters, covers the short trips in between.", photo: d("transport-water-taxi.webp") },
    { tag: "Planned ahead", title: "Smart mobility", body: "Movement around the city is planned from day one, so every home, beach and town centre stays close. Private vehicles enter through the seven gates on managed routes, keeping neighbourhood streets calm and walkable.", photo: d("transport-city-gate.webp") },
  ],
};

export const waterStrategy = {
  tag: "Environment", title: [{ t: "A city shaped by" }, { t: "Water", i: true }],
  body: "A comprehensive water network manages resources across the destination, supporting the landscape and public spaces while enhancing environmental performance.",
  facts: [
    ["7.2 km", "Mediterranean shoreline"], ["22 km", "Total water frontage, incl. lagoons"],
    ["Swimmable lagoons", "Clear, calm water for every age"], ["Canal promenade", "A waterside walk through the city"],
    ["Marina basin", "Berths at the head of the central axis"], ["Ecological water systems", "Recycled water for every landscape"],
  ],
  cta: "Explore sustainability", href: "/sustainability",
  video: "/video/destination-shore-loop.mp4", poster: d("shore.webp"),
};

/** The masterplan's own title here: its usual one, "A city shaped by water", heads this page's Environment section. */
export const destMasterplan = {
  title: "The whole city on one plan",
  body: "The masterplan extends from the Mediterranean inward: twelve highlights and seven gates along 7.2 km of coast.",
};

/**
 * Project USPs (22 Dec review, Mark #91), in the Landmarks layout. The figures are the client's USP board's, as on the
 * masterplan above them (lib/masterplan.ts, cityPlaces); the Experience Center line is from The Story, which left the page.
 */
export const usps: LandmarksData = {
  title: "What sets the city apart",
  body: "Six reasons to come, and to stay, on one stretch of the Mediterranean.",
  rows: [
    // figures stay in the lines: a heading's words are capitalised, which would print "7.2 Km"
    ["Mediterranean beach", "7.2 km of open sand along the whole coast, with a promenade.", ph("ui-g-beach")],
    ["Open-sea lagoon", "22 km of lagoon open to the sea, with swimmable lagoons near home.", ph("ui-lagoon-clear")],
    ["International & local marinas", "370 berths, a local harbour and 120 dry-stack berths.", "/images/marina/ev-regatta.webp"],
    ["18-hole championship golf", "A course by the sea, green all year.", "/images/experiences/golf.webp"],
    ["Town centres and venues", "Walkable centres, an events center and an international expo center.", "/images/communities/town-centre.webp"],
    ["The Experience Center", "The first part of the city to stand: limestone, shade and the sea.", ph("ui-expcenter-court")],
  ].map(([title, body, photo]) => ({ title, body, large: photo, inset: photo })),
};

export const history = {
  romans: { title: ["Since", "the", "Romans"], photo: d("romans-mosaic.webp"), flower: d("bougainvillea.png"),
    side: { title: "A Year-Round City", body: "A place of permanence, rooted in the history of a coastline that once guided sailors home." } },
  coast: { title: "The coast that guided the Romans", photo: d("coast-guided.webp") },
  photo: d("terracotta-photo.webp"),
  // stops on the 1218 × 273 coastline drawing (Figma 11134:16026)
  line: { svg: d("history-coastline.svg"), stop: d("history-stop.svg"), todayDot: d("history-stop-today.svg"), mark: d("history-mark.svg"),
    stops: [
      { date: "C. 1270 BC", text: "Ramesses II builds a fortress at Zawiyet Umm el-Rakham", x: 85, y: 161.5, label: "above" as const, ly: 59.5 },
      { date: "331 BC", text: "Alexander the Great passes through Paraetonium on his way to Siwa", x: 305, y: 188, label: "below" as const, ly: 205.4 },
      { date: "31 BC", text: "Mark Antony retreats to Paraetonium after Actium", x: 500, y: 136, label: "above" as const, ly: 22 },
      { date: "Legend", text: "Cleopatra’s Bath, a rock pool on the Matrouh shore", x: 710, y: 146, label: "above" as const, ly: 66 },
      { date: "1942", text: "The Battle of El Alamein, a turning point in North Africa", x: 910, y: 77.5, label: "above" as const, ly: 0 },
    ],
    today: { date: "Today", text: "Alam Al Roum", x: 1150, y: 150 } },
};

export const archSea = {
  video: "/video/destination-arch-sky.mp4", webm: "/video/destination-arch-sky.webm", poster: d("arch-sky-poster.webp"),
  clouds: d("clouds-top.png"),
};

export const destFaq = {
  // 15 Nov: the Destination's own questions (it carried the Sustainability FAQ by mistake): getting here and around
  title: "FAQs", body: "Getting here, getting around and visiting the coast.", cta: "Read All FAQs", href: "/faq",
  items: [
    ["Where is Alam Al Roum?", "On Egypt's North Coast, around a rare natural Mediterranean bay with 7.2 kilometers of shoreline, about 12 km east of Marsa Matrouh."],
    ["How do I get there?", "Marsa Matrouh International Airport is about 6 km away and Cairo about 440 km along the International Coastal Road; the new Ras El Hekma airport is under construction."],
    ["How far is it from Europe and the Gulf?", "The city sits within a two to five hour flight of Europe and the GCC."],
    ["How do people move around?", "The Loop links every district, the marina and the town centres, with water taxis across the lagoons."],
    ["Can I visit?", "Yes. The site is accessible from the North Coast road network. Contact our team to arrange a visit or to receive the latest updates."],
  ] as [string, string][],
};
