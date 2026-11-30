// Homepage opening: logo reveal, then a pinned film that moves one stage per swipe, then normal scrolling.
import { mountReveal, TIMING } from "./reveal.js";
import { createFilm } from "./film.js";

const STAGES = [
  { en: ["The Vision", "Every development begins as a single line."], ar: ["الرؤية", "كل مشروع يبدأ بخط واحد."] },
  { en: ["The Foundation", "Set on more than 25 years of building."], ar: ["الأساس", "على أساس أكثر من 25 عاماً من البناء."] },
  { en: ["The Structure", "Built by the team behind Kaakour Construction, since 1999."], ar: ["الهيكل", "يبنيه فريق كعكور للمقاولات، منذ 1999."] },
  { en: ["The Details", "Stone, glass and light, at every level."], ar: ["التفاصيل", "حجر وزجاج وضوء، في كل طابق."] },
  { en: ["The Landmark", "Building today. Shaping tomorrow."], ar: ["المَعلم", "نبني اليوم، ونصنع الغد."] }
];
const UI = {
  en: { begin: "Scroll to begin", next: "Scroll", skip: "Skip intro", explore: "Explore our developments", standin: "Stand-in film. Kostya's final film replaces it.", lang: "العربية", visit: "Book a visit" },
  ar: { begin: "مرّر للبدء", next: "مرّر", skip: "تخطَّ المقدمة", explore: "اكتشف مشاريعنا", standin: "فيلم مؤقت، يُستبدل بفيلم كوستيا النهائي.", lang: "English", visit: "احجز زيارة" }
};

const STEP_MS = 1500;
const reduceMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;
const $ = (id) => document.getElementById(id);

const root = document.documentElement;
const revealSvg = $("reveal");
const canvas = $("film");
const film = createFilm(canvas);

let lang = "en";
let phase = "intro"; // intro → film → page
let t = 0;            // film time: 0 = logo, 1..5 = end of each stage
let animating = false;
let quietUntil = 0;   // ignores the tail of a trackpad swipe so one swipe moves one stage

// ---------- Intro: the logo reveal from the hand-off files ----------
const fmt = () => (innerWidth / innerHeight < 1 ? "mobile" : "desktop");
let renderReveal = mountReveal(revealSvg, fmt());
let introStart = 0;

function runIntro(now) {
  if (phase !== "intro") return;
  if (!introStart) introStart = now;
  const sec = (now - introStart) / 1000;
  renderReveal(Math.min(sec, TIMING.end));
  if (sec >= TIMING.end) return enterFilm();
  requestAnimationFrame(runIntro);
}

function skipIntro() {
  if (phase !== "intro") return;
  renderReveal(TIMING.end);
  enterFilm();
}

function enterFilm() {
  phase = "film";
  root.classList.remove("intro");
  film.draw(0);
  // The canvas sits under the reveal and draws the same frame the reveal ended on, so removing the reveal is invisible.
  revealSvg.style.opacity = "0";
  $("skip").hidden = true;
  updateUI();
}

// ---------- Film: one swipe = one stage ----------
function goTo(target) {
  target = Math.max(0, Math.min(STAGES.length, target));
  if (target === t) return;
  const from = t;
  const dur = reduceMotion ? 0 : STEP_MS * Math.abs(target - from);
  const start = performance.now();
  animating = true;
  const ease = (x) => (x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2);
  const tick = (now) => {
    const k = dur ? Math.min(1, (now - start) / dur) : 1;
    t = from + (target - from) * ease(k);
    film.draw(t);
    updateProgress();
    if (k < 1) return requestAnimationFrame(tick);
    t = target;
    animating = false;
    updateUI();
  };
  requestAnimationFrame(tick);
  updateUI(target);
}

function step(dir) {
  if (phase === "intro") return skipIntro();
  if (phase !== "film" || animating) return;
  if (dir > 0 && t >= STAGES.length) return releasePage();
  goTo(Math.round(t) + dir);
}

function releasePage() {
  phase = "page";
  root.classList.remove("locked");
  $("after").scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth" });
}

function backToFilm() {
  phase = "film";
  root.classList.add("locked");
  scrollTo(0, 0);
}

// ---------- Input ----------
addEventListener("wheel", (e) => {
  if (phase === "page") {
    if (scrollY <= 0 && e.deltaY < 0) { e.preventDefault(); backToFilm(); quietUntil = performance.now() + 500; }
    return;
  }
  e.preventDefault();
  const now = performance.now();
  if (animating || now < quietUntil) { quietUntil = now + 160; return; }
  if (Math.abs(e.deltaY) < 8) return;
  quietUntil = now + 160;
  step(Math.sign(e.deltaY));
}, { passive: false });

let touchY = null;
addEventListener("touchstart", (e) => { touchY = e.touches[0].clientY; }, { passive: true });
addEventListener("touchmove", (e) => { if (phase !== "page") e.preventDefault(); }, { passive: false });
addEventListener("touchend", (e) => {
  if (touchY === null) return;
  const dy = touchY - e.changedTouches[0].clientY;
  touchY = null;
  if (phase === "page") { if (scrollY <= 0 && dy < -40) backToFilm(); return; }
  if (Math.abs(dy) > 40) step(Math.sign(dy));
  else if (phase === "intro") skipIntro();
});

addEventListener("keydown", (e) => {
  if (phase === "page") return;
  if (["ArrowDown", "PageDown", " "].includes(e.key)) { e.preventDefault(); step(1); }
  if (["ArrowUp", "PageUp"].includes(e.key)) { e.preventDefault(); step(-1); }
});

$("skip").addEventListener("click", skipIntro);
$("explore").addEventListener("click", () => { if (phase === "film") releasePage(); });
$("lang").addEventListener("click", () => { lang = lang === "en" ? "ar" : "en"; updateUI(); if (phase !== "intro") film.draw(t); });

addEventListener("resize", () => {
  film.resize();
  renderReveal = mountReveal(revealSvg, fmt());
  if (phase === "intro") renderReveal(Math.min((performance.now() - introStart) / 1000, TIMING.end));
  else { renderReveal(TIMING.end); film.draw(t); }
});

// ---------- Overlay text and progress ----------
function updateProgress() {
  $("bar").style.transform = `scaleX(${t / STAGES.length})`;
}

function updateUI(target = Math.round(t)) {
  const L = UI[lang];
  root.lang = lang;
  root.dir = lang === "ar" ? "rtl" : "ltr";
  $("lang").textContent = L.lang;
  $("visit").textContent = L.visit;
  $("skip").textContent = L.skip;
  $("explore").textContent = L.explore;
  $("standin").textContent = L.standin;

  const idx = target - 1;
  const panel = $("panel");
  if (idx < 0) {
    panel.classList.remove("show");
  } else {
    const [title, text] = STAGES[idx][lang];
    $("num").textContent = String(idx + 1).padStart(2, "0") + " / 05";
    $("title").textContent = title;
    $("text").textContent = text;
    panel.classList.remove("show");
    void panel.offsetWidth; // restart the fade for the new stage
    panel.classList.add("show");
  }
  $("hint").textContent = target === 0 ? L.begin : L.next;
  $("hint-wrap").hidden = phase === "intro" || target >= STAGES.length;
  $("explore").hidden = target < STAGES.length;

  document.querySelectorAll("#ticks li").forEach((li, i) => {
    li.classList.toggle("on", i === idx);
    li.classList.toggle("done", i < idx);
    li.querySelector("span").textContent = STAGES[i][lang][0];
  });
  updateProgress();
}

document.querySelectorAll("#ticks li").forEach((li, i) => {
  li.addEventListener("click", () => { if (phase === "film" && !animating) goTo(i + 1); });
});

// ---------- Start ----------
root.classList.add("locked", "intro");
const jump = parseFloat(new URLSearchParams(location.search).get("t"));
if (!Number.isNaN(jump)) {
  enterFilm();
  t = Math.max(0, Math.min(STAGES.length, jump));
  film.draw(t);
  updateUI(Math.round(t));
} else if (reduceMotion) {
  skipIntro();
} else {
  updateUI(0);
  requestAnimationFrame(runIntro);
}
