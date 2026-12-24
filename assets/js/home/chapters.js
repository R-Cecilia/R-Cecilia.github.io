// Keep content visible by default. Only animate the first crossing of the viewport.
export function initChapters(reduced) {
  const voyage = document.querySelector(".home-voyage");
  const fine = matchMedia("(hover:hover) and (pointer:fine) and (min-width:768px)");
  const books = voyage.querySelector("#books");
  const direct = document.getElementById(location.hash.slice(1))?.closest(".home-section");
  // An adjoining chapter can touch the viewport without showing a single pixel.
  const viewport = {rootMargin:"-1px 0px"};
  let paused = false;
  const disabled = () => paused || reduced.matches;
  const active = new Set();
  const ease = "cubic-bezier(.2,.73,.24,1)";

  function play(el,frames,duration,delay=0,options={}) {
    if (!el || !el.animate) return;
    const fx = el.animate(frames,{duration,delay,easing:ease,fill:"backwards",...options});
    active.add(fx);
    fx.onfinish = fx.oncancel = () => active.delete(fx);
  }
  function enter(el,y,duration,delay=0) {
    play(el,[{opacity:0,translate:"0 "+y+"px"},{opacity:1,translate:"0 0"}],duration,delay);
  }
  function revealHeading(el) {
    const name = el.querySelector(".chapter-name");
    if (el.closest(".timeline")) {
      play(name,[{opacity:0,translate:"-24px 0"},{opacity:1,translate:"0 0"}],560,50);
    } else enter(name,20,500);
    enter(el.querySelector("h2"),12,440,115);
    enter(el.querySelector(".library-stats"),10,440,165);
    enter(el.querySelector("[data-layout]"),8,450,190);
    const art = el.closest("section").querySelector(".sky-trails");
    if (art) {
      play(art,[{opacity:0},{opacity:1}],850,75);
      play(art.querySelector(".orbit-trace"),[{strokeDashoffset:1},{strokeDashoffset:0}],900,80);
    }
  }
  function revealBook(el) {
    const compact = books.classList.contains("is-list");
    const i = [...books.children].indexOf(el);
    const delay = compact || !fine.matches ? 0 : 45 + i%3*105;
    play(el,[{opacity:0,translate:"0 28px",scale:.968},{opacity:1,translate:"0 0",scale:1}],compact?390:600,delay);
    if (compact) return;
    enter(el.querySelector(".book-art"),10,540,delay+135);
    play(el.querySelector(".notebook-link"),[
      {backgroundPosition:"100% 0"},{backgroundPosition:"0% 0"}
    ],780,delay+90,{pseudoElement:"::after",easing:"ease-in-out"});
  }
  function revealClock(clock) {
    play(clock,[{opacity:0},{opacity:getComputedStyle(clock).opacity}],650);
    clock.querySelectorAll(".dial-trace").forEach((ring,i)=>{
      play(ring,[{strokeDashoffset:1},{strokeDashoffset:0}],940,i*90);
    });
    enter(clock.nextElementSibling,8,480,280);
  }
  let lastNode = -Infinity;
  function revealArticle(li,now) {
    // On a trackpad several nodes can enter on the same frame. Keep the
    // cascade ordered, but never hold up a row the reader has scrolled to.
    const delay = Math.min(380,Math.max(fine.matches ? 90 : 0,lastNode+85-now));
    lastNode = now+delay;
    play(li,[{opacity:0,scale:.45},{opacity:1,scale:1}],320,delay,{pseudoElement:"::after"});
    if (li.nextElementSibling) {
      play(li,[{transform:"scaleY(0)"},{transform:"scaleY(1)"}],490,delay+60,{pseudoElement:"::before"});
    }
    play(li.querySelector("a"),[{opacity:0,translate:"-12px 0"},{opacity:1,translate:"0 0"}],480,delay+100);
  }
  const arrivals = new IntersectionObserver(entries => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      const el = entry.target;
      arrivals.unobserve(el);
      // Direct links, focus, history restoration and jumps should show the destination immediately.
      if (disabled() || entry.boundingClientRect.top < innerHeight*.26 ||
          direct?.contains(el) || el.matches(":focus-within")) continue;
      if (el.matches(".chapter-title")) revealHeading(el);
      else if (el.matches(".notebook-card")) revealBook(el);
      else if (el.matches(".sky-clock")) revealClock(el);
      else if (el.matches(".footer-horizon")) {
        play(el,[{opacity:0},{opacity:1}],750);
        enter(el.nextElementSibling,12,540,130);
      } else revealArticle(el,entry.time);
    }
  },viewport);
  voyage.querySelectorAll(".chapter-title,.notebook-card,.sky-clock,.recent-list li").forEach(el=>arrivals.observe(el));
  arrivals.observe(document.querySelector(".footer-horizon"));

  let card, frame = 0, x, y;
  function clearTilt() {
    if (!card) return;
    cancelAnimationFrame(frame);
    frame = 0;
    for (const name of ["spot-x","spot-y","drift-x","drift-y","turn-x","turn-y"]) {
      card.style.removeProperty("--"+name);
    }
    card = null;
  }
  function tilt() {
    frame = 0;
    const r = card.getBoundingClientRect();
    const u = Math.min(1,Math.max(0,(x-r.left)/r.width));
    const v = Math.min(1,Math.max(0,(y-r.top)/r.height));
    card.style.setProperty("--spot-x",u*100+"%");
    card.style.setProperty("--spot-y",v*100+"%");
    card.style.setProperty("--turn-x",(0.5-v)*5+"deg");
    card.style.setProperty("--turn-y",(u-0.5)*5+"deg");
    card.style.setProperty("--drift-x",(u-0.5)*12+"px");
    card.style.setProperty("--drift-y",(v-0.5)*12+"px");
  }
  books.addEventListener("pointermove",event=>{
    if (disabled() || !fine.matches || event.pointerType==="touch" || books.classList.contains("is-list")) return;
    const next = event.target.closest(".notebook-card");
    if (next!==card) clearTilt();
    if (!next) return;
    card=next; x=event.clientX; y=event.clientY;
    if (!frame) frame=requestAnimationFrame(tilt);
  });
  books.addEventListener("pointerleave",clearTilt);
  fine.addEventListener("change",clearTilt);
  function finish() {
    clearTilt();
    for (const fx of active) fx.cancel();
    active.clear();
  }
  voyage.addEventListener("focusin",finish);
  voyage.querySelector("[data-layout]").addEventListener("click",finish);
  window.addEventListener("pagehide",finish);
  function sync() {
    const stopped = disabled() || document.hidden || !!document.querySelector("dialog[open]");
    voyage.classList.toggle("motion-off",stopped);
    if (stopped) finish();
  }
  return value => { paused=value; sync(); };
}
