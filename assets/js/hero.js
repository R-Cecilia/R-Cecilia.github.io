import { createPortrait } from "./home/portrait.js";
import { initSections } from "./home/scroll.js";
import { initChapters } from "./home/chapters.js";

(() => {
  const hero = document.querySelector(".orbit-hero");
  if (!hero) return;
  const button = hero.querySelector(".hero-motion");
  const lights = hero.querySelector(".hero-lights");
  const butterfly = hero.querySelector(".hero-butterfly");
  const image = hero.querySelector(".hero-picture img");
  const layers = [hero.querySelector(".hero-picture"), hero.querySelector(".hero-sky"), lights];
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  const syncSections = initSections(hero, reduced);
  const syncChapters = initChapters(reduced);
  const desktop = matchMedia("(hover:hover) and (pointer:fine) and (min-width:768px)");
  let portrait;
  let paused = false, visible = false;
  let flight, nearButterfly = false;

  function fly(dx, dy) {
    if (!butterfly.animate || flight?.playState === "running") return;
    const rest = {transform:"translate(0,0) rotate(0deg)",opacity:1};
    const high = {transform:"translate("+dx+"px,"+dy+"px) rotate(19deg)",opacity:0.95};
    const turn = {transform:"translate("+dx*0.55+"px,"+dy*1.15+"px) rotate(-13deg)",opacity:1};
    flight = butterfly.animate([rest,high,turn,rest],
      {duration:1750, easing:"cubic-bezier(.25,.55,.3,1)"});
  }

  // Keep the title and the portrait clear even on the narrow crop.
  const points = [
    [6,16],[45,18],[52,70],[90,19],[34,90],[58,36],[85,78],[95,54],
    [18,87],[38,28],[48,54],[53,10],[62,83],[87,44],[92,68],[79,90],[34,8],[44,84],
    [19,18],[4,44],[67,19],[30,76],[60,65],[78,58],[5,75],[46,39],[41,72],[97,82]
  ];
  points.forEach(([x,y], i) => {
    const dot = document.createElement("i");
    dot.style.left = x + "%";
    dot.style.top = y + "%";
    dot.style.animationDuration = (5 + i % 6 * .7) + "s";
    dot.style.animationDelay = -(i * 3.7) + "s";
    lights.append(dot);
  });

  function move(x, y) {
    if (!x && !y) portrait?.look(0, 0);
    layers.forEach((layer, i) => {
      const distance = [3, 6, 11][i];
      layer.style.transform = "translate(" + x * distance + "px," + y * distance + "px)";
    });
  }
  function sync() {
    syncSections(paused);
    syncChapters(paused);
    const active = !paused && visible && !document.hidden && !reduced.matches &&
      !document.querySelector("dialog[open]");
    hero.classList.toggle("is-playing", active);
    if (active && portrait === undefined) portrait = createPortrait(hero, image, desktop, reduced);
    portrait?.update(active);
    button.hidden = reduced.matches;
    button.setAttribute("aria-label", paused ? "播放首页动画" : "暂停首页动画");
    if (!active || !desktop.matches) {
      nearButterfly = false;
      move(0, 0);
    }
    if (!active) flight?.cancel();
  }
  hero.addEventListener("pointermove", event => {
    if (!hero.classList.contains("is-playing") || hero.parentElement.classList.contains("guided") ||
        !desktop.matches || event.pointerType === "touch") return;
    const rect = hero.getBoundingClientRect();
    const x = (event.clientX - rect.left) / rect.width;
    const y = (event.clientY - rect.top) / rect.height;
    const home = butterfly.getBoundingClientRect();
    const dx = home.left + home.width/2 - event.clientX;
    const dy = home.top + home.height/2 - event.clientY;
    const distance = Math.hypot(dx,dy);
    if (!nearButterfly && distance < 54) {
      nearButterfly = true;
      fly(dx < 0 ? -42 : 42, -38);
    } else if (distance > 100) nearButterfly = false;
    move(1 - 2*x, 1 - 2*y);
    const tall = image.naturalHeight > image.naturalWidth;
    portrait?.look(x - (tall ? 0.50 : 0.738), (y - (tall ? 0.35 : 0.32))*rect.height/rect.width);
  });
  hero.addEventListener("pointerleave", () => {
    nearButterfly = false;
    move(0, 0);
  });
  document.addEventListener("orbit:intro", sync);
  button.addEventListener("click", () => { paused = !paused; sync(); });
  reduced.addEventListener("change", sync);
  desktop.addEventListener("change", sync);
  document.addEventListener("visibilitychange", sync);
  const dialogs = new MutationObserver(sync);
  document.querySelectorAll("#mobile-nav,.note-search").forEach(dialog =>
    dialogs.observe(dialog,{attributeFilter:["open"]}));
  // A section link leaves a sliver of the hero behind the fixed header.
  // Suspend the drawing loop well before that position, even on short displays.
  new IntersectionObserver(([entry]) => {
    visible = entry.intersectionRatio >= .18;
    sync();
  },{threshold:.18}).observe(hero);
})();
