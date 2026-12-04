// Imported rather than addressed by URL, so each one gets its size and a blurred preview at build time.
import rBalcony from "../assets/kostya/balcony.jpg";
import rDetail from "../assets/kostya/balcony-detail.jpg";
import rEntrance from "../assets/kostya/entrance-dusk.jpg";
import rFrontDay from "../assets/kostya/front-day.jpg";
import rFrontNight from "../assets/kostya/front-night.jpg";
import rSunset from "../assets/kostya/sea-sunset.jpg";
import rView from "../assets/kostya/sea-view.jpg";
import rSideDay from "../assets/kostya/side-day.jpg";
import rSideNight from "../assets/kostya/side-night.jpg";
import site0579 from "../assets/site/site-0579.jpg";
import site0584 from "../assets/site/site-0584.jpg";
import site0588 from "../assets/site/site-0588.jpg";
import site0594 from "../assets/site/site-0594.jpg";
import site9707 from "../assets/site/site-9707.jpg";
import site9709 from "../assets/site/site-9709.jpg";
import site9715 from "../assets/site/site-9715.jpg";
import site9727 from "../assets/site/site-9727.jpg";
import site9736 from "../assets/site/site-9736.jpg";
import wideBuild from "../assets/site/wide-build.jpg";
import wideView from "../assets/site/wide-view.jpg";

export const images = { wideBuild, wideView };

// OROS renders by Kostya (2 Dec 2026), artist's impressions. Day and night pairs share one camera,
// so the floor outlines fit both.
export const renders = {
  frontDay: rFrontDay,
  frontNight: rFrontNight,
  sideDay: rSideDay,
  sideNight: rSideNight,
  sunset: rSunset,
  view: rView,
  balcony: rBalcony,
  entrance: rEntrance,
  detail: rDetail,
};

// Real photos of the OROS site, newest first. Dates come from the camera.
export const diary = [
  {
    date: "2026-11-30",
    key: "walls",
    photos: [site0594, site0588, site0579, site0584],
  },
  {
    date: "2026-11-11",
    key: "slab",
    photos: [site9727, site9736, site9715, site9707, site9709],
  },
] as const;
