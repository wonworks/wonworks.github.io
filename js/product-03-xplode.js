/* 구조 섹션: 스크롤에 따라 부품이 대각선으로 분해됐다가 다시 조립됨 */
(function () {
  "use strict";
  var sec = document.getElementById("pa-sx"), cv = document.getElementById("xpCv");
  if (!sec || !cv) return;
  var gl = cv.getContext("webgl2", { antialias: true, alpha: true, premultipliedAlpha: false });
  if (!gl) { sec.classList.add("nogl"); return; }

  // ---------- GLB ----------
  function boot(u8) {
  var dv = new DataView(u8.buffer), jl = dv.getUint32(12, true);
  var J = JSON.parse(new TextDecoder().decode(u8.subarray(20, 20 + jl)));
  var binOff = 20 + jl + 8;
  var CT = { 5126: Float32Array, 5125: Uint32Array, 5123: Uint16Array, 5121: Uint8Array }, NC = { SCALAR: 1, VEC3: 3, VEC2: 2, VEC4: 4 };
  function acc(k) {
    var a = J.accessors[k], bv = J.bufferViews[a.bufferView], T = CT[a.componentType];
    var off = binOff + (bv.byteOffset || 0) + (a.byteOffset || 0), n = a.count * NC[a.type];
    return new T(u8.buffer.slice(off, off + n * T.BYTES_PER_ELEMENT));
  }
  // part groups: 0 body, 1 motor+spool, 2 wire+eyelet, 3 band
  var GROUP = { body: [0], led: [0], pad: [3], drive: [1, 1, 2, 2] };
  var prims = [], bb = [1e9, 1e9, 1e9, -1e9, -1e9, -1e9];
  J.nodes.forEach(function (nd) {
    var m = J.meshes[nd.mesh], t = nd.translation || [0, 0, 0], gmap = GROUP[m.name] || [0];
    m.primitives.forEach(function (p, pi) {
      var P = acc(p.attributes.POSITION), N = p.attributes.NORMAL != null ? acc(p.attributes.NORMAL) : null, I = acc(p.indices);
      for (var k = 0; k < P.length; k += 3) { P[k] += t[0]; P[k + 1] += t[1]; P[k + 2] += t[2];
        for (var c = 0; c < 3; c++) { bb[c] = Math.min(bb[c], P[k + c]); bb[c + 3] = Math.max(bb[c + 3], P[k + c]); } }
      var mat = J.materials[p.material] || {}, col = (mat.pbrMetallicRoughness || {}).baseColorFactor || [1, 1, 1, 1];
      var vao = gl.createVertexArray(); gl.bindVertexArray(vao);
      var b1 = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b1); gl.bufferData(gl.ARRAY_BUFFER, P, gl.STATIC_DRAW);
      gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 3, gl.FLOAT, false, 0, 0);
      var b2 = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b2); gl.bufferData(gl.ARRAY_BUFFER, N || new Float32Array(P.length), gl.STATIC_DRAW);
      gl.enableVertexAttribArray(1); gl.vertexAttribPointer(1, 3, gl.FLOAT, false, 0, 0);
      var b3 = gl.createBuffer(); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, b3);
      var idx = I instanceof Uint32Array ? I : new Uint32Array(I); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, idx, gl.STATIC_DRAW);
      gl.bindVertexArray(null);
      var metal = mat.name === "motor" || mat.name === "wire";
      prims.push({ vao: vao, n: idx.length, col: col, g: gmap[Math.min(pi, gmap.length - 1)], metal: metal, glow: mat.name === "led", frost: mat.name === "pad" });
    });
  });
  var ctr = [(bb[0] + bb[3]) / 2, (bb[1] + bb[4]) / 2, (bb[2] + bb[5]) / 2], size = Math.max(bb[3] - bb[0], bb[4] - bb[1], bb[5] - bb[2]);

  // ---------- shader ----------
  function sh(type, src) { var o = gl.createShader(type); gl.shaderSource(o, src); gl.compileShader(o); return o; }
  var prog = gl.createProgram();
  gl.attachShader(prog, sh(gl.VERTEX_SHADER, "#version 300 es\nlayout(location=0)in vec3 p;layout(location=1)in vec3 n;uniform mat4 VP;uniform vec3 off;out vec3 vN;out vec3 vP;void main(){vec3 w=p+off;vP=w;vN=n;gl_Position=VP*vec4(w,1.);}"));
  gl.attachShader(prog, sh(gl.FRAGMENT_SHADER, "#version 300 es\nprecision highp float;in vec3 vN;in vec3 vP;uniform vec3 eye;uniform vec4 col;uniform float metal;uniform float glow;uniform float alpha;out vec4 o;void main(){vec3 N=normalize(vN);if(!gl_FrontFacing)N=-N;vec3 V=normalize(eye-vP);vec3 L1=normalize(vec3(-.45,.85,.55)),L2=normalize(vec3(.7,.25,-.4)),L3=normalize(vec3(.2,-.6,.8));float d=max(dot(N,L1),0.)*.78+max(dot(N,L2),0.)*.28+max(dot(N,L3),0.)*.16;float hemi=.5+.5*N.y;vec3 base=col.rgb;vec3 c=base*(.30+.22*hemi+d);vec3 H=normalize(L1+V);float sp=pow(max(dot(N,H),0.),mix(60.,140.,metal))*mix(.22,.9,metal);float fr=pow(1.-max(dot(N,V),0.),3.)*.22;c+=vec3(sp)+fr;c=mix(c,base*1.25,glow);float rim=pow(1.-max(dot(N,V),0.),2.);o=vec4(pow(c,vec3(.92))+rim*.18*step(alpha,.99),alpha<.99?min(1.,alpha+rim*.55):1.);}"));
  gl.linkProgram(prog);
  var U = {}; ["VP", "off", "eye", "col", "metal", "glow", "alpha"].forEach(function (k) { U[k] = gl.getUniformLocation(prog, k); });

  // ---------- math ----------
  function persp(f, a, n, fa) { var t = 1 / Math.tan(f / 2); return [t / a, 0, 0, 0, 0, t, 0, 0, 0, 0, (fa + n) / (n - fa), -1, 0, 0, 2 * fa * n / (n - fa), 0]; }
  function mul(a, b) { var o = new Array(16); for (var c = 0; c < 4; c++) for (var r = 0; r < 4; r++) { var s2 = 0; for (var k = 0; k < 4; k++) s2 += a[k * 4 + r] * b[c * 4 + k]; o[c * 4 + r] = s2; } return o; }
  function look(e, t, up) {
    var z = norm([e[0] - t[0], e[1] - t[1], e[2] - t[2]]), x = norm(cross(up, z)), y = cross(z, x);
    return [x[0], y[0], z[0], 0, x[1], y[1], z[1], 0, x[2], y[2], z[2], 0, -dot(x, e), -dot(y, e), -dot(z, e), 1];
  }
  function cross(a, b) { return [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]; }
  function dot(a, b) { return a[0] * b[0] + a[1] * b[1] + a[2] * b[2]; }
  function norm(a) { var l = Math.hypot(a[0], a[1], a[2]) || 1; return [a[0] / l, a[1] / l, a[2] / l]; }
  function sstep(a, b, x) { var t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); }

  // explode offsets (m) along the model's vertical axis; camera roll turns it into a diagonal
  var OFF = [[0, 0.016, 0], [0, 0.003, 0], [0, -0.007, 0], [0, -0.016, 0]];
  var ANCH = [[0.024, 0.002, 0], [0.002, -0.002, 0.004], [0.0035, -0.0095, 0.0018], [0.021, -0.0135, 0.003]];
  var labels = [].slice.call(sec.querySelectorAll(".xp-l")), stage = sec.querySelector(".xp-stage");
  var W = 0, Hh = 0, dpr = 1, p = 0, need = true, vis = false;
  var VIEWS = { persp: null, front: [0, 0, 0], side: [90, 0, 0], top: [0, 88, 0], iso: [-35, 26, 0] }, view = "persp";
  var cur = { yaw: -40, pitch: 20, roll: -30 }, dyaw = 0, dpitch = 0, zoom = 1, zcur = 1, xray = false, xa = 1;
  var drag = null;
  stage.addEventListener("pointerdown", function (ev) {
    if (ev.target.closest(".xp-tools")) return;
    drag = { x: ev.clientX, y: ev.clientY, id: ev.pointerId, t: ev.pointerType }; stage.classList.add("drag");
    try { stage.setPointerCapture(ev.pointerId); } catch (e) {}
  });
  stage.addEventListener("pointermove", function (ev) {
    if (!drag || ev.pointerId !== drag.id) return;
    var dx = ev.clientX - drag.x, dy = ev.clientY - drag.y; drag.x = ev.clientX; drag.y = ev.clientY;
    dyaw += dx * 0.45; if (drag.t === "mouse") dpitch = Math.max(-70, Math.min(70, dpitch + dy * 0.35)); need = true;
  });
  function endDrag() { drag = null; stage.classList.remove("drag"); }
  stage.addEventListener("pointerup", endDrag); stage.addEventListener("pointercancel", endDrag);
  stage.addEventListener("dblclick", function (ev) { if (!ev.target.closest(".xp-tools")) reset(); });
  function reset() { dyaw = 0; dpitch = 0; zoom = 1; setView("persp"); }
  function setView(v) { view = v; dyaw = 0; dpitch = 0; [].forEach.call(sec.querySelectorAll("#xpViews button"), function (b) { b.classList.toggle("on", b.dataset.v === v); }); need = true; }
  [].forEach.call(sec.querySelectorAll("#xpViews button"), function (b) { b.addEventListener("click", function () { setView(b.dataset.v); }); });
  [].forEach.call(sec.querySelectorAll("[data-z]"), function (b) { b.addEventListener("click", function () { zoom = Math.max(0.45, Math.min(1.8, zoom * (b.dataset.z === "in" ? 0.8 : 1.25))); }); });
  var rb = document.getElementById("xpReset"); if (rb) rb.addEventListener("click", reset);
  var xb = document.getElementById("xpXray"); if (xb) xb.addEventListener("click", function () { xray = !xray; xb.setAttribute("aria-pressed", xray); });
  function size_() {
    dpr = Math.min(2, window.devicePixelRatio || 1); W = cv.clientWidth; Hh = cv.clientHeight;
    cv.width = Math.round(W * dpr); cv.height = Math.round(Hh * dpr); need = true;
  }
  function prog_() {
    var r = sec.getBoundingClientRect(), span = sec.offsetHeight - innerHeight;
    p = Math.min(1, Math.max(0, -r.top / Math.max(1, span))); need = true;
  }
  function draw() {
    var e = sstep(0.12, 0.4, p) * (1 - sstep(0.8, 0.97, p));
    stage.style.setProperty("--e", e.toFixed(3)); stage.dataset.ph = p < 0.12 ? "a" : p > 0.9 ? "c" : "b";
    var narrow = W < 700, tv = VIEWS[view] || [-40 + p * 80, 20, narrow ? -38 : -30];
    cur.yaw += (tv[0] + dyaw - cur.yaw) * 0.12; cur.pitch += (Math.max(-88, Math.min(88, tv[1] + dpitch)) - cur.pitch) * 0.12; cur.roll += (tv[2] - cur.roll) * 0.12; zcur += (zoom - zcur) * 0.15;
    var yaw = cur.yaw * Math.PI / 180, pitch = cur.pitch * Math.PI / 180, roll = cur.roll * Math.PI / 180;
    var dist = size * (narrow ? 4.1 : 2.9) * (1 + e * 0.35) * zcur;
    var tgt = [ctr[0], ctr[1], ctr[2]];
    var eye = [tgt[0] + dist * Math.cos(pitch) * Math.sin(yaw), tgt[1] + dist * Math.sin(pitch), tgt[2] + dist * Math.cos(pitch) * Math.cos(yaw)];
    var fw = norm([tgt[0] - eye[0], tgt[1] - eye[1], tgt[2] - eye[2]]), wr = norm(cross(fw, [0, 1, 0])), wu = cross(wr, fw);
    var up = [wu[0] * Math.cos(roll) + wr[0] * Math.sin(roll), wu[1] * Math.cos(roll) + wr[1] * Math.sin(roll), wu[2] * Math.cos(roll) + wr[2] * Math.sin(roll)];
    var shift = narrow || view !== "persp" ? 0 : size * 0.18 * (1 - e * 0.4);
    var right = norm(cross(norm([tgt[0] - eye[0], tgt[1] - eye[1], tgt[2] - eye[2]]), up));
    var t2 = [tgt[0] - right[0] * shift, tgt[1] - right[1] * shift, tgt[2] - right[2] * shift], e2 = [eye[0] - right[0] * shift, eye[1] - right[1] * shift, eye[2] - right[2] * shift];
    var VP = mul(persp(26 * Math.PI / 180, W / Hh, size * 0.05, size * 20), look(e2, t2, up));
    gl.viewport(0, 0, cv.width, cv.height); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    gl.enable(gl.DEPTH_TEST); gl.useProgram(prog); gl.uniformMatrix4fv(U.VP, false, VP); gl.uniform3fv(U.eye, e2);
    xa += ((xray ? 0.22 : 1 - 0.62 * e) - xa) * 0.15;
    function drawP(q, a) {
      var o = OFF[q.g]; gl.uniform3f(U.off, o[0] * e, o[1] * e, o[2] * e);
      gl.uniform4fv(U.col, q.col); gl.uniform1f(U.metal, q.metal ? 1 : 0); gl.uniform1f(U.glow, q.glow ? 1 : 0); gl.uniform1f(U.alpha, a);
      gl.bindVertexArray(q.vao); gl.drawElements(gl.TRIANGLES, q.n, gl.UNSIGNED_INT, 0);
    }
    gl.disable(gl.BLEND); gl.depthMask(true);
    prims.forEach(function (q) { if (q.g !== 0 && !q.frost) drawP(q, 1); });
    if (xa > 0.995) prims.forEach(function (q) { if (q.g === 0) drawP(q, 1); });
    gl.enable(gl.BLEND); gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA); gl.depthMask(false);
    prims.forEach(function (q) { if (q.frost) drawP(q, 0.5); });
    if (xa <= 0.995) prims.forEach(function (q) { if (q.g === 0) drawP(q, xa); });
    gl.depthMask(true); gl.disable(gl.BLEND);
    // labels follow their part
    labels.forEach(function (el, k) {
      var a = ANCH[k], o = OFF[k], w = [a[0] + o[0] * e, a[1] + o[1] * e, a[2] + o[2] * e];
      var c = [VP[0] * w[0] + VP[4] * w[1] + VP[8] * w[2] + VP[12], VP[1] * w[0] + VP[5] * w[1] + VP[9] * w[2] + VP[13], 0, VP[3] * w[0] + VP[7] * w[1] + VP[11] * w[2] + VP[15]];
      var x = (c[0] / c[3] * 0.5 + 0.5) * W, y = (1 - (c[1] / c[3] * 0.5 + 0.5)) * Hh;
      el.style.transform = "translate(" + x.toFixed(1) + "px," + y.toFixed(1) + "px)";
      el.style.opacity = Math.max(0, Math.min(1, (e - 0.55) / 0.35 - k * 0.08)).toFixed(3);
    });
  }
  function loop() { if (vis) { draw(); requestAnimationFrame(loop); } }
  new IntersectionObserver(function (en) { vis = en[0].isIntersecting; if (vis) { size_(); prog_(); requestAnimationFrame(loop); } }).observe(sec);
  addEventListener("scroll", prog_, { passive: true });
  addEventListener("resize", function () { size_(); prog_(); });
  window.__xp = { set: function (v) { p = v; need = true; draw(); }, view: function (v) { setView(v); } };
  }
  // 오프라인(file://)은 내장본, 온라인은 GLB 파일을 구조 섹션 근처에서 불러옴
  if (window.ER_GLB_B64) {
    var s = atob(window.ER_GLB_B64), a = new Uint8Array(s.length);
    for (var i = 0; i < s.length; i++) a[i] = s.charCodeAt(i);
    boot(a);
  } else {
    var fromB64 = function () { var s = atob(window.ER_GLB_B64), a = new Uint8Array(s.length); for (var i = 0; i < s.length; i++) a[i] = s.charCodeAt(i); boot(a); };
    var viaScript = function () { if (window.ER_GLB_B64) return fromB64(); var sc = document.createElement("script"); sc.src = "models/3D-01_echo-ring-data.js"; sc.onload = fromB64; document.head.appendChild(sc); };
    // 페이지가 뜨자마자 미리 불러와 구조 섹션에 도착하면 바로 보이게
    var started = false, go = function () { if (started) return; started = true; viaScript(); };
    if (document.readyState === "complete") setTimeout(go, 300); else addEventListener("load", function () { setTimeout(go, 300); });
    if ("IntersectionObserver" in window) { var io = new IntersectionObserver(function (e) { if (e[0].isIntersecting) { io.disconnect(); go(); } }, { rootMargin: "2000px 0px" }); io.observe(sec); }
  }
})();
