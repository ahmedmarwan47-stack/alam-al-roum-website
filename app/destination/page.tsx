import Navbar from "@/components/sections/Navbar";
import PageHero from "@/components/sections/PageHero";
import InTown from "@/components/destination/InTown";
import Connectivity from "@/components/sections/Connectivity";
import WaterFall from "@/components/destination/WaterFall";
import RomansToToday from "@/components/destination/RomansToToday";
import Masterplan from "@/components/sections/Masterplan";
import Landmarks from "@/components/sections/Landmarks";
import Faq from "@/components/sections/Faq";
import Cta from "@/components/sections/Cta";
import Footer from "@/components/sections/Footer";
import { destHero, destFaq, destMasterplan, usps } from "@/lib/destination";

export const metadata = { title: "Destination — Alam Al Roum" };

/**
 * Destination page, in the order of the 22 Dec review (Mark #91): About Alam Al Roum (the history and the coin
 * as one scene, RomansToToday), the masterplan, the project USPs, transportation, the environment. The Story ("This shoreline guided
 * sailors home", the Experience Center) is off the page, its component kept: the timeline tells the first chapter and
 * the USPs the second.
 */
export default function Destination() {
  return (
    <main>
      <Navbar />
      <PageHero data={destHero} />
      {/* 1 · About Alam Al Roum: Since the Romans, the coastline, then the coin opens onto the city */}
      <RomansToToday />
      {/* 2 · Masterplan: the client's USP board, twelve highlights and the seven gates (it was on About) */}
      <Masterplan places copy={destMasterplan} />
      {/* 3 · Project USPs; from lg their photo column runs to its section's top, so the map above keeps its distance */}
      <div className="bg-limestone-50 lg:pt-20"><Landmarks data={usps} /></div>
      {/* 4 · Transportation */}
      <InTown />
      <Connectivity tag="To Town" compact visa />
      {/* 5 · Environment. #65 (12 Nov): the water section on a still sea, the limestone above falling into it (Figma 11545:12304) */}
      <WaterFall />
      <Faq data={destFaq} />
      <Cta />
      <Footer />
    </main>
  );
}
