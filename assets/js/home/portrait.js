// Use the original responsive image as both the texture and the static fallback.
export function createPortrait(hero, image, desktop, reduced) {
  const canvas = document.createElement("canvas");
  const gl = canvas.getContext("webgl2", {alpha:false, antialias:false, depth:false});
  if (!gl) return null;

  const program = gl.createProgram();
  function attach(type, source) {
    const shader = gl.createShader(type);
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    gl.attachShader(program, shader);
    gl.deleteShader(shader);
  }
  attach(gl.VERTEX_SHADER, `#version 300 es
    uniform float time, amplitude;
    uniform bool portrait;
    out vec2 uv;
    
    // Each profile is calibrated in pixels of the original Hugo crop, before scaling.
    float weight(vec2 p, vec2 center, vec2 radii) {
      return 1.0 - smoothstep(0.25, 1.0, length((p-center)/radii));
    }
    // In the full 2000px illustration, each lower leg pivots at its own knee.
    // A small delayed ankle rotation lets the toes follow the shin.
    vec2 legShift(vec2 p) {
      if (p.y < 780.0 || p.y > 1340.0 || p.x < 1210.0 || p.x > 1560.0) return vec2(0);
      float beat = time*1.31 + 0.12*sin(time*.63);
      float frontX = 1442.0 - .36*min(p.y-782.0,320.0);
      float backX = 1396.0 + .13*(p.y-880.0);
      // Pin the hourglass and its turquoise vine below the front boot. Leave
      // a mesh cell between the vine tip (1289,1146) and moving vertices.
      float front = smoothstep(782.0,875.0,p.y)*(1.0-smoothstep(1115.0,1140.0,p.y))
                  * (1.0-smoothstep(40.0,72.0,abs(p.x-frontX)))
                  * smoothstep(1275.0,1320.0,p.x);
      float back = smoothstep(920.0,1050.0,p.y)*(1.0-smoothstep(1296.0,1318.0,p.y))
                 * (1.0-smoothstep(44.0,76.0,abs(p.x-backX)));
      vec2 nearLeg = vec2(p.y-782.0,1442.0-p.x)*(.026*sin(beat));
      nearLeg += vec2(p.y-992.0,1366.0-p.x)*(.015*sin(beat-.55)*smoothstep(964.0,1020.0,p.y));
      vec2 farLeg = vec2(p.y-880.0,1396.0-p.x)*(.015*sin(beat-1.12));
      farLeg += vec2(p.y-1160.0,1432.0-p.x)*(.009*sin(beat-1.72)*smoothstep(1130.0,1195.0,p.y));
      // The glass rim runs behind the rear boot. Slide along its tangent
      // through the crossing so the visible segments stay collinear.
      float rim = p.y - (1163.0 + .29*(p.x-1290.0));
      farLeg.y = mix(.29*farLeg.x, farLeg.y, smoothstep(42.0,104.0,abs(rim)));
      return mix(back*farLeg,nearLeg,front);
    }
    vec2 wideShift(vec2 p, float phase) {
      // Use the same coordinates as the old banner (it started at y=260 rather than y=214).
      p.y -= 46.0;
      float chest = weight(p, vec2(1260,395), vec2(175,155));
      float head = 1.0 - smoothstep(102.0,148.0,length(p-vec2(1376,277)));
      float arm = weight(p, vec2(1130,345), vec2(180,75));
      vec2 shift = vec2(0.55,-2.35) * sin(phase) * max(chest,0.44*arm);
      shift = mix(shift,vec2(0.5,-1.55)*sin(phase-0.22),head);
      float lag = (p.x-1150.0)*0.005;
      float hair = weight(p, vec2(1000,200),vec2(220,218));
      float silk = weight(p, vec2(815,259),vec2(220,95));
      float tail = weight(p, vec2(726,535),vec2(435,180));
      shift += vec2(2.5,4.0)*hair*sin(time*1.22+lag);
      shift += vec2(1.0,5.0)*silk*sin(time*1.22+lag-0.5);
      shift += vec2(-2.0,6.4)*tail*sin(time*0.96+lag);
      // Keep the diagonal beam in front of the character straight.
      return shift*smoothstep(30.0,74.0,abs(p.x + 0.36*p.y - 1342.0))
           + legShift(p+vec2(0,260));
    }
    vec2 tallShift(vec2 p, float phase) {
      float hand = weight(p,vec2(695,894),vec2(390,180));
      float shoulders = weight(p,vec2(360,1000),vec2(450,300));
      float head = 1.0-smoothstep(220.0,390.0,length(p-vec2(458,595)));
      vec2 shift = vec2(0.55,-2.35)*shoulders*sin(phase);
      shift = mix(shift,vec2(0.5,-1.55)*sin(phase-0.22),head);
      shift += vec2(3.8,1.9)*weight(p,vec2(193,918),vec2(150,212))*sin(time*1.17+p.y*0.006);
      shift += vec2(-2.5,1.4)*weight(p,vec2(737,599),vec2(147,184))*sin(time*1.26);
      return mix(shift,vec2(0.7,-1.05)*sin(phase-0.45),hand);
    }
    void main() {
      vec2 screen = vec2(gl_VertexID % 129,gl_VertexID / 129) / vec2(128,64);
      gl_Position = vec4(screen.x*2.0-1.0,1.0-screen.y*2.0,0,1);
      float phase = time*1.08;
      vec2 size = portrait ? vec2(1080,1340) : vec2(2000,1380);
      vec2 p = screen * size;
      vec2 shift = portrait ? tallShift(p,phase) : wideShift(p,phase);
      uv = (p-shift*amplitude)/size;
    }`);
  attach(gl.FRAGMENT_SHADER, `#version 300 es
    precision highp float;
    uniform sampler2D art;
    uniform bool portrait;
    uniform vec2 gaze;
    uniform float blink, renderWidth;
    float lod;
    in vec2 uv;
    out vec4 color;
    void wideEyes() {
      const vec2 size = vec2(2000,1380);
      vec2 p = uv * size - vec2(1376,346);
      if (any(greaterThan(abs(p),vec2(44)))) return;
    
      // Rotate into the eye line (47 degrees), then clip each lid to its visible aperture.
      mat2 face = mat2(0.682,-0.73135,0.73135,0.682);
      vec2 local = face * p;
      bool farEye = local.x > 0.0;
      vec2 q = local - (farEye ? vec2(23.6,1.1) : vec2(-21.25,-2.5));
      float x = q.x / (farEye ? 7.4 : 13.2);
      float fringe = farEye ? smoothstep(-2.2,0.0,q.x + 0.70*q.y + 3.5) : 1.0;
      float top = farEye ? -6.5 + 5.0*x : -7.0 + 4.9*x*x;
      float bottom = farEye ? 7.6-3.5*x-3.0*x*x : 8.0-6.5*x*x;
      float edge = (1.0-smoothstep(0.81,1.06,abs(x))) * fringe;
      if (edge <= 0.0 || q.y < top-4.0 || q.y > bottom+3.0) return;
      vec2 iris = q - (farEye ? vec2(0,0) : vec2(-2.6,0));
      float weight = 1.0-smoothstep(0.38,1.0,length(iris/vec2(10,8)));
      vec2 offset = transpose(face) * (gaze * weight * edge);
      color = textureLod(art, uv-offset/size, lod);
      if (blink <= 0.0) return;
    
      float closed = farEye ? 4.4-3.5*x-2.0*x*x : 4.6-4.0*x*x;
      float lid = mix(top,closed,blink);
      float cover = smoothstep(top-3.8,top-1.0,q.y) *
                    (1.0-smoothstep(bottom,bottom+2.0,q.y));
      float skinMask = max(1.0-smoothstep(lid-0.7,lid+0.8,q.y),smoothstep(0.64,0.96,blink));
      vec3 skin = mix(vec3(1.0,0.94,0.90),vec3(0.94,0.80,0.78),farEye ? 0.85 : 0.24);
      float strength = smoothstep(0.0,0.28,blink)*edge;
      color.rgb = mix(color.rgb,skin,cover*skinMask*strength);
      float lash = 1.0-smoothstep(0.55,2.1,abs(q.y-lid));
      color.rgb = mix(color.rgb,vec3(0.22,0.12,0.18),lash*strength);
    }
    // The portrait faces the other way. Keep the silver locks over each eye
    // stationary while the lids blink behind them. Coordinates are in the
    // upright 2.7x eye detail, with (405,475) at the bridge of the nose.
    void tallEyes() {
      const vec2 size = vec2(1080,1340);
      vec2 p = uv * size - vec2(459,643);
      if (abs(p.x)>160.0 || abs(p.y)>108.0) return;
      mat2 face = mat2(0.898794,0.438371,-0.438371,0.898794);
      vec2 q = face * p * 2.7 + vec2(405,475);
      bool right = q.x > 405.0;
      float x = right ? (644.0-q.x)/114.0 : (q.x-168.0)/137.0;
      if (abs(x)>1.1) return;
      float top = right ? 398.0+54.0*(x+.18)*(x+.18) : 387.0+55.0*(x+.10)*(x+.10);
      float bottom = right ? 568.0-60.0*x*x-17.0*x : 558.0-68.0*x*x-16.0*x;
      if (q.y < top-28.0 || q.y > bottom+12.0) return;
      float exposed = 1.0-smoothstep(.87,1.04,abs(x));
      float dy = q.y-420.0;
      if (right) {
        float strand = 648.0-0.407*dy-0.0019*dy*dy;
        exposed *= smoothstep(4.0,12.0,abs(q.x-strand));
        exposed *= smoothstep(575.0,590.0,q.x+0.72*dy);
      } else {
        exposed *= mix(smoothstep(1.0,5.0,abs(q.x-123.0+0.20*dy)),1.0,smoothstep(409.0,486.0,q.y));
        exposed *= mix(smoothstep(1.0,4.0,abs(q.x-153.0-0.24*dy)),1.0,smoothstep(405.0,445.0,q.y));
        float fringe = 191.0+0.49*dy+0.003*dy*dy;
        exposed *= mix(smoothstep(4.0,10.0,abs(q.x-fringe)),1.0,smoothstep(418.0,458.0,q.y));
      }
      vec2 iris = q - (right ? vec2(613,460) : vec2(173,453));
      float focus = 1.0-smoothstep(0.38,1.0,length(iris/vec2(97,83)));
      vec2 offset = transpose(face) * (gaze*focus*exposed*1.55);
      color = textureLod(art,uv-offset/size,lod);
      if (blink <= 0.0) return;
      float closed = (right ? 523.0 : 516.0)-61.0*x*x+4.0*x;
      float lid = mix(top+12.0,closed,blink);
      float mask = smoothstep(top-28.0,top-9.0,q.y)*(1.0-smoothstep(bottom-3.0,bottom+11.0,q.y));
      float skinMask = max(1.0-smoothstep(lid-2.0,lid+3.0,q.y),smoothstep(.66,.97,blink));
      vec3 skin = mix(vec3(1.0,0.975,0.98),vec3(.93,.81,.86),smoothstep(.02,1.0,-x));
      float strength = exposed*smoothstep(.0,.25,blink);
      color.rgb = mix(color.rgb,skin,mask*skinMask*strength);
      float lash = 1.0-smoothstep(3.5,9.0,abs(q.y-lid)*(1.0+0.48*x));
      color.rgb = mix(color.rgb,vec3(.23,.08,.15),lash*strength);
    }
    void main() {
      color = texture(art,uv,-0.45);
      if (blink == 0.0 && length(gaze)<0.01) return;
      lod = max(0.0, log2(float(textureSize(art,0).x) / renderWidth) - 0.45);
      if (portrait) tallEyes();
      else wideEyes();
    }`);
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    console.warn("首页使用静态原画", gl.getProgramInfoLog(program));
    return null;
  }
  gl.useProgram(program);
  // Adjacent triangles share the same deformed vertices.
  const indices = new Uint16Array(128 * 64 * 6);
  for (let row = 0; row < 64; row++) {
    for (let col = 0; col < 128; col++) {
      const v = row * 129 + col;
      indices.set([v,v+1,v+129,v+129,v+1,v+130], (row*128+col)*6);
    }
  }
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, indices, gl.STATIC_DRAW);
  const time = gl.getUniformLocation(program, "time");
  const renderWidth = gl.getUniformLocation(program, "renderWidth");
  const eyelid = gl.getUniformLocation(program, "blink");
  const gaze = gl.getUniformLocation(program, "gaze");
  const amplitude = gl.getUniformLocation(program, "amplitude");
  const portrait = gl.getUniformLocation(program, "portrait");
  gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
  canvas.hidden = true;
  canvas.setAttribute("aria-hidden","true");
  image.closest("picture").after(canvas);

  let tall = false;
  let frame = 0, last = 0, elapsed = 0, ready = false;
  const blinkDuration = 0.320, closeTime = 0.105, openTime = 0.170;
  let nextBlink = 4 + Math.random()*4, doubleBlink = false;
  let targetX = 0, targetY = 0, eyeX = 0, eyeY = 0;
  function look(x, y) {
    // Convert screen direction to the tilted face axes and bound iris travel.
    const length = Math.max(0.35, Math.hypot(x,y));
    const c = tall ? 0.898794 : 0.682;
    const s = tall ? -0.438371 : 0.73135;
    targetX = 1.45 * (c*x + s*y) / length;
    targetY = 0.95 * (c*y - s*x) / length;
  }
  function draw() {
    const age = elapsed - nextBlink;
    const amount = Math.max(0, Math.min(1, age / closeTime, (blinkDuration-age) / openTime));
    if (age >= blinkDuration) {
      doubleBlink = !doubleBlink && Math.random() < 0.12;
      nextBlink = elapsed + (doubleBlink ? 0.16 : 4 + Math.random()*4);
    }
    gl.uniform1f(eyelid, amount*amount*(3-2*amount));
    gl.uniform2f(gaze, eyeX, eyeY);
    gl.uniform1f(time, elapsed);
    gl.drawElements(gl.TRIANGLES, indices.length, gl.UNSIGNED_SHORT, 0);
  }
  function resize() {
    const width = image.clientWidth, height = image.clientHeight;
    if (!width || !height || !ready) return;
    const scale = Math.min(devicePixelRatio, (tall ? 1080 : 2000) / width, desktop.matches ? 2 : 1.75);
    canvas.width = Math.round(width * scale);
    canvas.height = Math.round(height * scale);
    gl.viewport(0,0,canvas.width,canvas.height);
    gl.uniform1f(renderWidth, canvas.width);
    gl.uniform1i(portrait, tall);
    gl.uniform1f(amplitude, Math.min(1.1, (tall ? 720 : 1500) / width));
    draw();
  }
  function tick(now) {
    frame = requestAnimationFrame(tick);
    if (now-last < (desktop.matches ? 32 : 40)) return;
    const dt = last ? Math.min(100,now-last) / 1000 : 0;
    elapsed += dt;
    const ease = 1 - Math.exp(-dt*8);
    eyeX += (targetX-eyeX)*ease;
    eyeY += (targetY-eyeY)*ease;
    last = now;
    draw();
  }
  function update(active) {
    canvas.hidden = !ready || reduced.matches;
    if (active && ready && !frame) frame = requestAnimationFrame(tick);
    if (!active && frame) {
      cancelAnimationFrame(frame);
      frame = last = 0;
      eyeX = eyeY = targetX = targetY = 0;
      if (elapsed >= nextBlink) nextBlink = elapsed + 4 + Math.random()*4;
      if (ready) draw();
    }
  }
  function upload() {
    if (!image.naturalWidth || gl.isContextLost()) return;
    tall = image.naturalHeight > image.naturalWidth;
    gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,image);
    gl.generateMipmap(gl.TEXTURE_2D);
    ready = true;
    resize();
    update(hero.classList.contains("is-playing"));
  }
  canvas.addEventListener("webglcontextlost", () => {
    ready = false;
    update(false);
  });
  new ResizeObserver(resize).observe(image);
  image.addEventListener("load", upload);
  if (image.complete) upload();
  return {canvas, update, look};
}

