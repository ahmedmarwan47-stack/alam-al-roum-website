import Button from "@/components/ui/Button";
import { StoryCard } from "./Cards";
import SectionTitle from "./SectionTitle";
import { news as N } from "@/lib/content";

const card = (it: (typeof N.items)[number]) => ({ tag: it.tag, meta: it.read, title: it.title, photo: it.photo, href: it.href });

/** Phones: one swipe row running to the screen edges, as an article's Keep Reading; a column per card keeps the subgrid rows. */
const swipe = "max-sm:-mx-[var(--gutter)] max-sm:w-auto max-sm:self-stretch max-sm:snap-x max-sm:snap-mandatory max-sm:auto-cols-[72vw] max-sm:grid-flow-col max-sm:grid-rows-[auto_auto_auto] max-sm:gap-x-4 max-sm:gap-y-0 max-sm:overflow-x-auto max-sm:scroll-px-[var(--gutter)] max-sm:px-[var(--gutter)] max-sm:[scrollbar-width:none] max-sm:[&::-webkit-scrollbar]:hidden max-sm:[&>a]:snap-start";

export default function News() {
  return (
    <section className="flex flex-col items-center gap-10 bg-limestone-200 py-12 container-x lg:py-20">
      <SectionTitle tag={N.tag} title={N.title} body={N.body} />
      {/* 22 Dec review: three equal cards, as on the Media Center page (was a large lead story and a pair), in one row
          from sm; phones get a swipe row to the screen edges, each card 72 % of the screen so the next one shows */}
      <div className={`grid w-full gap-8 sm:grid-cols-3 sm:gap-x-6 lg:gap-x-8 ${swipe}`}>
        {N.items.map((it, k) => <StoryCard key={it.title} {...card(it)} delay={k * 0.08} />)}
      </div>
      <Button label={N.cta} href="/media-center" variant="outline" />
    </section>
  );
}
