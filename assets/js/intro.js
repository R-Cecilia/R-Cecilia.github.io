(() => {
  const template = document.getElementById("intro-template");
  const brand = document.querySelector(".site-brand svg");
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  const key = "cecilia:orbit-intro";
  if (!template || !brand || !window.HTMLDialogElement || !Element.prototype.animate) return;

  function firstVisit() {
    try {
      if (sessionStorage.getItem(key)) return false;
      sessionStorage.setItem(key,"1");
      const nav = performance.getEntriesByType("navigation")[0];
      return (!nav || nav.type === "navigate") && !location.hash &&
        (!document.referrer || new URL(document.referrer).origin !== location.origin);
    } catch { return false; }
  }

  // Motions use the same elapsed time as the logo and its flight into the header.
  function nightSky(canvas,cx,cy,size) {
    const ctx = canvas.getContext("2d");
    if (!ctx) return () => {};
    const w = canvas.clientWidth, h = canvas.clientHeight;
    const ratio = Math.min(devicePixelRatio,2,2100/Math.max(w,h));
    canvas.width = Math.round(w*ratio);
    canvas.height = Math.round(h*ratio);
    ctx.scale(ratio,ratio);
    const count = Math.min(108,Math.max(42,Math.round(w*h/12000)));
    const stars = Array.from({length:count},(_,i) => ({
      angle:i*2.39996, distance:Math.sqrt((i+.5)/count),
      delay:i*47%280, radius:[2.3,.85,1.4,1.1][i%4],
      color:i%5 ? "#92ffee" : "#ffe0a7"
    }));
    function progress(t) {
      const u = Math.min(1,Math.max(0,t));
      return u*u*(3-2*u);
    }
    // Static dust stays in the distance while brighter stars join the orbit.
    const dust = Array.from({length:Math.min(460,Math.ceil(w*h/3200))},(_,i)=>({
      x:(i*.618034%1)*w, y:(i*i*.414214%1)*h, r:i%7 ? 1 : 1.8
    }));
    const dial = Math.min(size*1.23,h*.14);
    const halo = ctx.createRadialGradient(0,0,0,0,0,dial*1.5);
    halo.addColorStop(0,"#e4fff8");
    halo.addColorStop(.16,"#56f6ea70");
    halo.addColorStop(.52,"#459bfb20");
    halo.addColorStop(1,"#428eff00");
    function compass(t) {
      const phase = progress((t-140)/1350);
      const flash = Math.exp(-(((t-1280)/330)**2));
      ctx.save();
      ctx.globalAlpha = phase*(.32+.56*flash);
      ctx.fillStyle = halo;
      ctx.fillRect(-dial*1.5,-dial*1.5,dial*3,dial*3);
      ctx.rotate(t*.00013);
      ctx.strokeStyle = "#9bedff";
      for (const [i,r] of [dial*.85,dial,dial*1.06].entries()) {
        ctx.globalAlpha = phase*(i===1 ? .42 : .15);
        ctx.beginPath();
        ctx.arc(0,0,r,-Math.PI/2,Math.PI*2*phase-Math.PI/2);
        ctx.stroke();
      }
      for (let i=0;i<120*phase;i++) {
        ctx.rotate(Math.PI/60);
        ctx.globalAlpha = i%10 ? .32 : .85;
        ctx.fillStyle = i%10 ? "#a2ecef" : "#ffdca1";
        ctx.fillRect(-.6,-dial*.97,i%10 ? 1 : 1.5,dial*(i%10 ? .024 : .073));
      }
      ctx.restore();
    }
    return t => {
      ctx.clearRect(0,0,w,h);
      ctx.save();
      ctx.fillStyle = "#c5edff";
      for (const [i,d] of dust.entries()) {
        ctx.globalAlpha = .35+.22*Math.sin(t*.002+i);
        ctx.fillRect(d.x,d.y,d.r,d.r);
      }
      ctx.translate(cx,cy);
      compass(t);
      const ring = progress((t-440)/1110);
      ctx.rotate(-.32);
      ctx.strokeStyle = "#b5f5ff";
      ctx.lineWidth = 1;
      for (let i=0; i<2; i++) {
        ctx.globalAlpha = i ? .19 : .40;
        ctx.beginPath();
        ctx.ellipse(0,0,size*(1.55+i*.20),size*(.42+i*.12),0,0,Math.PI*2*ring);
        ctx.stroke();
      }
      // A warm glint leads the stroke, then dissolves into the finished ring.
      ctx.globalAlpha = Math.sin(Math.PI*ring);
      ctx.fillStyle = ctx.shadowColor = "#fff0bf";
      ctx.shadowBlur = 16;
      ctx.beginPath();
      ctx.arc(Math.cos(ring*2*Math.PI)*size*1.55,Math.sin(ring*2*Math.PI)*size*.42,3.5,0,Math.PI*2);
      ctx.fill();
      for (const [i,s] of stars.entries()) {
        const k = i%4 ? progress((t-540-s.delay)/860) : 0;
        const angle = s.angle+k*1.84+t*.00014;
        const x = Math.cos(angle)*(w*.63*s.distance*(1-k)+k*size*1.55);
        const y = Math.sin(angle)*(h*.71*s.distance*(1-k)+k*size*.42);
        ctx.globalAlpha = progress((t-s.delay)/350)*(.68+.28*Math.sin(t*.003+i));
        ctx.fillStyle = s.color;
        ctx.shadowBlur = i%4 ? 0 : 10;
        ctx.shadowColor = s.color;
        ctx.beginPath();
        ctx.arc(x,y,s.radius*(1-.37*k),0,Math.PI*2);
        ctx.fill();
      }
      ctx.restore();
    };
  }

  function play() {
    if (reduced.matches || document.querySelector("dialog[open]")) return;
    const layer = template.content.firstElementChild.cloneNode(true);
    const scene = layer.querySelector(".intro-scene");
    const mark = brand.cloneNode(true);
    const skip = layer.querySelector("button");
    const flier = layer.querySelector(".hero-butterfly");
    mark.setAttribute("aria-hidden","true");
    layer.insertBefore(mark,skip);
    document.body.append(layer);
    const controller = new AbortController();
    const options = {signal:controller.signal};
    const effects = [];
    let frame = 0;
    const fallback = setTimeout(finish,4100);
    function finish() {
      if (controller.signal.aborted) return;
      clearTimeout(fallback);
      cancelAnimationFrame(frame);
      controller.abort();
      effects.forEach(effect => effect.cancel());
      layer.close();
      layer.remove();
      document.dispatchEvent(new Event("orbit:intro"));
    }
    function animate(el,frames,delay,duration,easing="cubic-bezier(.22,.72,.22,1)") {
      effects.push(el.animate(frames,{delay,duration,easing,fill:"both"}));
    }
    try {
      layer.showModal();
      document.dispatchEvent(new Event("orbit:intro"));
      skip.addEventListener("click",finish,options);
      layer.addEventListener("cancel",finish,options);
      window.addEventListener("pagehide",finish,options);
      window.addEventListener("resize",finish,options);
      reduced.addEventListener("change",finish,options);
      document.addEventListener("visibilitychange",finish,options);
      const target = brand.getBoundingClientRect();
      const w = layer.clientWidth, h = layer.clientHeight;
      const cx = w/2, cy = h*.39;
      const size = Math.min(124,w*.24,h*.22);
      const scale = size/target.width;
      Object.assign(mark.style,{left:target.left+"px",top:target.top+"px",width:target.width+"px",height:target.height+"px"});
      const offset = "translate("+(cx-target.left-target.width/2)+"px,"+(cy-target.top-target.height/2)+"px)";
      const center = offset+" scale("+scale+")";
      animate(mark,[{transform:offset+" rotate(-48deg) scale(.16)",opacity:0},{transform:center,opacity:1}],1070,560);
      const ring = mark.querySelector("ellipse");
      ring.setAttribute("pathLength","1");
      ring.style.strokeDasharray = "1";
      animate(ring,[{strokeDashoffset:1},{strokeDashoffset:0}],1280,620);
      layer.querySelectorAll(".intro-copy > *").forEach((el,i) => animate(el,[
        {opacity:0,transform:"translateY(10px)"},{opacity:1,transform:"translateY(0)"}
      ],1560+i*180,425));
      const draw = nightSky(scene.querySelector("canvas"),cx,cy,size);

      // Hand over to the butterfly anchored in the actual illustration, including on narrow screens.
      function reveal(remaining) {
        animate(mark,[{transform:center},{transform:"none"}],0,remaining*.96,"cubic-bezier(.58,0,.2,1)");
        animate(scene.querySelector(".intro-copy"),[{opacity:1},{opacity:0}],0,180);
        animate(scene,[{opacity:1},{opacity:0}],remaining*.2,remaining*.72);
        animate(skip,[{opacity:1},{opacity:0}],0,150);
        const hero = document.querySelector(".orbit-hero");
        if (!hero) return;
        const goal = hero.querySelector(".hero-butterfly").getBoundingClientRect();
        flier.style.width = goal.width+"px";
        const dx = goal.left + goal.width/2 - cx;
        const dy = goal.top + goal.height/2 - cy;
        const arc = Math.min(132,h*.14,w*.15);
        const trail = Array.from({length:33},(_,i) => {
          const p = i/32;
          const x = dx*p - Math.sin(p*Math.PI*2)*arc*.55;
          const y = dy*p - Math.sin(p*Math.PI)*arc;
          return {opacity:Math.min(1,p*6),transform:"translate("+x+"px,"+y+"px) rotate("+(24*Math.sin(p*6.28))+"deg)"};
        });
        animate(flier,trail,0,remaining,"cubic-bezier(.32,.05,.28,1)");
        animate(hero.querySelector(".hero-stage"),[{scale:1.035},{scale:1}],0,remaining);
        hero.querySelectorAll(".hero-copy > *, .hero-foot").forEach((el,i) =>
          animate(el,[{opacity:0,translate:"0 10px"},{opacity:1,translate:"0 0"}],
            remaining*(.26+i*.065),remaining*.43));
      }
      // The final waypoint coincides with the handoff to the hero.
      const handoff = 2410;
      const track = scene.querySelector(".intro-track");
      const label = track.querySelector("span");
      const waypoints = track.querySelectorAll("i");
      let next = 0, percent = -1;
      function advance(elapsed) {
        const fraction = Math.min(1,elapsed/handoff);
        track.style.setProperty("--travel",fraction*100+"%");
        const value = Math.floor(fraction*100);
        if (value !== percent) {
          label.textContent = String(value).padStart(3,"0")+"%";
          percent = value;
        }
        while (next < waypoints.length && fraction >= next/(waypoints.length-1)) {
          waypoints[next++].classList.add("lit");
        }
      }
      const start = performance.now();
      let leaving = false;
      function tick(now) {
        const t = now-start;
        if (t >= 3400) return finish();
        draw(t);
        if (!leaving) advance(t);
        if (t >= handoff && !leaving) {
          leaving = true;
          reveal(3400-t);
        }
        frame = requestAnimationFrame(tick);
      }
      frame = requestAnimationFrame(tick);
    } catch { finish(); }
  }

  if (firstVisit()) play();
  document.addEventListener("DOMContentLoaded", () => {
    const replay = document.getElementById("intro-replay");
    if (!replay) return;
    const sync = () => { replay.hidden = reduced.matches; };
    sync();
    reduced.addEventListener("change",sync);
    replay.addEventListener("click", () => {
      window.scrollTo({top:0,behavior:"instant"});
      document.getElementById("hero")?.focus({preventScroll:true});
      play();
    });
  },{once:true});
})();
