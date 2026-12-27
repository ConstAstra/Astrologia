import { ASPECT_META } from "./interpretations/aspects";
import { ASPECT_META_EN } from "./interpretations/aspects.en";
import { PLANET_META } from "./interpretations/planets";
import { PLANET_META_EN } from "./interpretations/planets.en";
import { SIGN_META } from "./interpretations/signs";
import { SIGN_META_EN } from "./interpretations/signs.en";
import { LIVE_SKY_PLANETS } from "./live-sky";
import { ZODIAC_SIGNS } from "./types";
import type { AspectKey } from "./types";
import type { LiveSkyLabels } from "@/components/sky/LiveSkyWheel";

/** Libellés envoyés à la roue du ciel en direct (côté serveur, pour garder le bundle client léger). */
export function liveSkyLabels(locale: "fr" | "en"): LiveSkyLabels {
  const planets = locale === "en" ? PLANET_META_EN : PLANET_META;
  const signs = locale === "en" ? SIGN_META_EN : SIGN_META;
  const aspects = locale === "en" ? ASPECT_META_EN : ASPECT_META;
  return {
    locale,
    planets: Object.fromEntries(
      LIVE_SKY_PLANETS.map((key) => [key, { name: planets[key].name, symbol: planets[key].symbol, keyword: planets[key].keyword }])
    ) as LiveSkyLabels["planets"],
    signs: ZODIAC_SIGNS.map((key) => ({
      key,
      name: signs[key].name,
      symbol: signs[key].symbol,
      element: SIGN_META[key].element,
    })),
    aspects: Object.fromEntries(
      (Object.keys(ASPECT_META) as AspectKey[]).map((key) => [key, { name: aspects[key].name, tone: ASPECT_META[key].tone }])
    ) as LiveSkyLabels["aspects"],
  };
}
