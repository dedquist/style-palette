import directives from "./robots.txt?raw";
import { showcaseOrigin } from "./site";

/** Preserve the public crawl rules. Only list a sitemap that this build actually serves. */
export function showcaseRobots(origin: string | null) {
  const validated = showcaseOrigin(origin ?? undefined);
  const rules = directives.trimEnd() + "\n";
  return validated ? rules + "\nSitemap: " + validated + "/sitemap.xml\n" : rules;
}
