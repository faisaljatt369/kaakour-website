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
import droneSite from "../assets/site/drone-site.jpg";
import droneWalls from "../assets/site/drone-walls.jpg";
import site0588 from "../assets/site/site-0588.jpg";
import site0590 from "../assets/site/site-0590.jpg";
import site0594 from "../assets/site/site-0594.jpg";
import site0609 from "../assets/site/site-0609.jpg";
import site9707 from "../assets/site/site-9707.jpg";
import wideBuild from "../assets/site/wide-build.jpg";
import wideView from "../assets/site/wide-view.jpg";

// droneSite: the site, the Baassir water tower and the sea from the drone (11 Nov 2026), on Contact.
export const images = { wideBuild, wideView, droneSite };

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

// Real photos of the OROS site: only the three Kaakour posted on Instagram (Dec 2026), so the site shows
// a few strong pictures rather than many, as Muhammad asked. Dates come from the camera.
export const diary = [
  {
    date: "2026-11-30",
    key: "walls",
    photos: [site0590, site0609, site0588],
  },
] as const;

// The team section on Our story uses different photos from the diary, so the site does not repeat
// itself (Muhammad, 5 Dec): the Kaakour vest at the wall formwork (30 Nov), the pump over the slab
// (11 Nov) and the foundation walls from the drone (11 Nov).
export const team = [site0594, site9707, droneWalls] as const;
