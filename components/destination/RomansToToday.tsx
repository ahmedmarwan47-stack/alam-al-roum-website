import { existsSync, readFileSync } from "node:fs";
import path from "node:path";
import { coin as C } from "@/lib/about/a-content";
import { history as H } from "@/lib/destination";
import RomansScene from "./RomansScene";

const pub = (f: string) => path.join(process.cwd(), "public", f);
/** The coastline drawing's path, read from the Figma export so the client can draw it stroke by stroke. */
const coastPath = readFileSync(pub(H.line.svg), "utf8").match(/ d="([^"]+)"/)![1];

/** About Alam Al Roum, server side: the coastline's path, and the film's poster once the still exists in public/. */
export default function RomansToToday() {
  return <RomansScene path={coastPath} poster={existsSync(pub(C.poster)) ? C.poster : undefined} />;
}
