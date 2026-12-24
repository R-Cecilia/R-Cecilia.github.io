// One scroll listener drives the scenery. Native anchors, touch inertia and
// history restoration still work if scripting or motion is disabled.
export function initSections(hero, reduced) {
  const nav = document.querySelector(".section-nav");
  const header = document.getElementById("header-nav");
  const notebookLink = header.querySelector('a[href="#notebooks"]');
  const links = [...nav.querySelectorAll("a")];
  const sections = links.map(link => document.querySelector(link.hash));
  const [, library, recent] = sections;
  const art = hero.querySelector(".hero-stage");
  const copy = hero.querySelector(".hero-copy");
  const foot = hero.querySelector(".hero-foot");
  const butterfly = hero.querySelector(".hero-butterfly");
  const guide = library.querySelector(".flight-guide");
  const title = library.querySelector(".chapter-name");
  const star = title.querySelector(".chapter-star");
  const sky = library.querySelector(".sky-trails");
  const dial = recent.querySelector(".sky-clock");
  const clamp = n => Math.max(0, Math.min(n,1));
  let frame = 0, previous = -1, progress = -1, paused = false;
  const canSettle = matchMedia("(min-width:960px) and (min-height:620px) and (pointer:fine)");
  let lastY = window.scrollY, direction = 0;

  // Only finish the last few pixels in the user's direction after scrolling stops.
  function settle() {
    const sign = direction;
    direction = 0;
    if (!sign || !canSettle.matches || reduced.matches || paused || document.querySelector("dialog[open]")) return;
    const distance = Math.min(100,window.innerHeight*.115);
    const bar = header.offsetHeight;
    const gaps = [-window.scrollY,library.getBoundingClientRect().top-bar,recent.getBoundingClientRect().top-bar];
    const gap = gaps.find(value=>value*sign>1 && Math.abs(value)<distance);
    if (gap) window.scrollBy({top:gap,behavior:"smooth"});
  }

  // The guide lives in the library, outside the clipped hero. Its destination
  // uses layout coordinates, independent of the title's one-off entrance effect.
  function flight(p) {
    const flying = p > .045;
    if (!flying) {
      hero.parentElement.classList.remove("guided");
      return;
    }
    const t = clamp((p-.045)/.855);
    const k = t*t*(3-2*t);
    let x = title.offsetLeft+star.offsetLeft+star.offsetWidth*.5;
    let y = title.offsetTop+star.offsetTop+star.offsetHeight*.5;
    if (t<1) {
      const start = butterfly.getBoundingClientRect();
      const origin = guide.offsetParent.getBoundingClientRect();
      const arc = Math.min(innerWidth*.125,130);
      x += (start.left+start.width/2-origin.left-x)*(1-k) + arc*Math.sin(t*Math.PI*2);
      y += (start.top+start.height/2-origin.top-y)*(1-k) + arc*.5*Math.sin(t*Math.PI);
      // The portrait starts close to the right edge of narrow phones.
      x = Math.min(x,document.documentElement.clientWidth-origin.left-guide.offsetWidth*.9);
    }
    hero.parentElement.classList.add("guided");
    guide.style.transform = "translate("+x+"px,"+y+"px) rotate("+(Math.sin(2*Math.PI*t)*25)+"deg)";
  }

  function update() {
    frame = 0;
    const h = window.innerHeight;
    const bar = header.offsetHeight;
    const edge = library.getBoundingClientRect().top;
    const recentTop = recent.getBoundingClientRect().top;
    const clock = dial.getBoundingClientRect();
    const atEnd = window.scrollY+h >= document.documentElement.scrollHeight-2;
    const current = recentTop < h*.42 || atEnd ? 2 : edge < h*.42 ? 1 : 0;
    const still = reduced.matches || paused;
    const heroHeight = hero.offsetHeight;
    const first = clamp((heroHeight-edge)/Math.max(1,heroHeight-bar));
    const second = clamp((bar-edge)/Math.max(1,recentTop-edge));
    const p = still ? 0 : first;
    if (p !== progress) flight(p);
    // A sliver behind the fixed header doesn't need a running star field.
    library.classList.toggle("in-view",edge<h && recentTop>bar+1);
    recent.classList.toggle("in-view",clock.top<h && clock.bottom>bar);
    header.classList.toggle("over-sky",edge>bar+12);
    header.classList.toggle("is-scrolled",window.scrollY>24);
    nav.classList.toggle("on-sky",edge>h*(still ? .5 : .57));
    links[0].style.setProperty("--fill",first*100+"%");
    links[1].style.setProperty("--fill",second*100+"%");
    if (current !== previous) {
      links.forEach((link,i) => {
        if (i === current) link.setAttribute("aria-current","location");
        else link.removeAttribute("aria-current");
      });
      if (current === 1) notebookLink?.setAttribute("aria-current","location");
      else notebookLink?.removeAttribute("aria-current");
      previous = current;
    }
    // The orbital backdrop lags behind the cards. Only the decorative face moves.
    sky.style.translate = still ? "" : "0 "+((1-p)*-5+second*6)+"%";
    dial.style.translate = still ? "" : "0 "+(1-second)*-6+"%";
    if (p === progress) return;
    progress = p;
    art.style.translate = "0 "+(p*15)+"%";
    copy.style.translate = (-p*4)+"% "+(-p*22)+"%";
    copy.style.opacity = 1-clamp((p-.20)/.43);
    foot.style.opacity = 1-clamp(p/.20);
    copy.classList.toggle("is-faded",p>=.63);
    foot.classList.toggle("is-faded",p>=.20);
    hero.style.setProperty("--dawn",clamp(p/.18));
  }
  function schedule() {
    if (!frame) frame=requestAnimationFrame(update);
  }
  function measure() {
    progress = -1;
    schedule();
  }
  window.addEventListener("scroll",() => {
    if (window.scrollY !== lastY) direction = Math.sign(window.scrollY-lastY);
    lastY = window.scrollY;
    schedule();
  },{passive:true});
  if ("onscrollend" in document) document.addEventListener("scrollend",settle);
  window.addEventListener("resize",measure);
  window.addEventListener("pageshow",measure);
  reduced.addEventListener("change",measure);
  // Fonts and the persisted grid/list mode can alter offsets without scrolling.
  const observer = new ResizeObserver(measure);
  [...sections,title].forEach(section => observer.observe(section));
  nav.hidden = false;
  update();
  return value => {
    if (value===paused) return;
    paused=value;
    measure();
  };
}
