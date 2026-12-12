// Imported rather than addressed by URL, so each one gets its size and a blurred preview at build time.
import rBackDay from "../assets/kostya/back-day.jpg";
import rBackDusk from "../assets/kostya/back-dusk.jpg";
import rBalconies from "../assets/kostya/balconies.jpg";
import rFrontDay from "../assets/kostya/front-day.jpg";
import rFrontDusk from "../assets/kostya/front-dusk.jpg";
import rParking from "../assets/kostya/parking.jpg";
import pDuskUpright from "../assets/kostya/poster-dusk-upright.jpg";
import pDusk from "../assets/kostya/poster-dusk.jpg";
import pOrbitUpright from "../assets/kostya/poster-orbit-upright.jpg";
import pOrbit from "../assets/kostya/poster-orbit.jpg";
import pRevealUpright from "../assets/kostya/poster-reveal-upright.jpg";
import pReveal from "../assets/kostya/poster-reveal.jpg";
import rView from "../assets/kostya/view.jpg";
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

// OROS renders by Kostya (4 to 8 Dec 2026, his Drive folder), artist's impressions of the building as
// Muhammad described it. Each day and dusk pair shares one camera, so the floor outlines on the back
// view fit both. "back" faces the hillside and the balconies; "front" has the entrance and the sign.
export const renders = {
  backDay: rBackDay,
  backDusk: rBackDusk,
  frontDay: rFrontDay,
  frontDusk: rFrontDusk,
  balconies: rBalconies,
  parking: rParking,
  view: rView,
};

// Kostya's OROS videos (9 and 12 Dec 2026), as loops in public/footage (oros-orbit, oros-dusk,
// oros-reveal): -large from his 16:9 versions, -small from his 9:16 ones. These are their first frames,
// shown until the video plays and instead of it for visitors who ask for less motion.
export const posters = {
  orbit: { wide: pOrbit, upright: pOrbitUpright },
  dusk: { wide: pDusk, upright: pDuskUpright },
  reveal: { wide: pReveal, upright: pRevealUpright },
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
