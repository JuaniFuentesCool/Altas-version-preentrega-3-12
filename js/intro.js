/* =========================================================================
   ATLAS · INTRO (marco contextual, sólo la primera visita)
   Un relato con scroll: los círculos se redistribuyen en cada paso.
     0 Miradas · 1 Problema · 2 Recolectar · 3 Procesar · 4 Capas ·
     5 Explorar · 6 Oportunidad · 7 Cómo se usa
   Se puede saltar siempre y volver a ver desde "¿Qué es ATLAS?".
   v11.5: todos los círculos con borde de color fuerte + interior suave,
   en todos los pasos; pesos de scroll por paso; capas de arriba hacia abajo.
   ========================================================================= */
(function (A) {
  const s = A.s, I = window.ATLAS_INFORME;
  const sec = document.getElementById("intro-scroll");
  const svg = document.getElementById("intro-svg");
  svg.setAttribute("data-nohand", "");        // el estilo lo maneja este archivo, no el recolor global
  const steps = [...document.querySelectorAll(".istep")];
  // Los textos viven dentro del escenario fijo: cambian en sincronía con los círculos
  sec.querySelector(".istage").appendChild(sec.querySelector(".isteps"));
  const N = 72, STEPS = 8;
  // Cuánto scroll ocupa cada paso (Procesar, más corto; Capas, más largo para recorrerlas)
  const WT = [1, 1, 1, .55, 1.8, 1, 1.15, 1.1];
  const CUM = WT.reduce((a, w) => (a.push(a[a.length - 1] + w), a), [0]), TOT = CUM[STEPS];
  const HOLD = k => k === 4 ? .84 : .6;       // parte del paso que se sostiene antes de transicionar
  const COL = [A.C.ciudadanos, A.C.publico, A.C.privado];
  const AC = A.C.acento, ACS = "#dec414";

  const hex = h => [1, 3, 5].map(j => parseInt(h.slice(j, j + 2), 16));
  const toHex = a => "#" + a.map(v => Math.round(v).toString(16).padStart(2, "0")).join("");
  const mix = (a, b, t) => toHex(hex(a).map((v, j) => v + (hex(b)[j] - v) * t));
  const PASTEL = COL.map(c => mix(c, "#ffffff", .5));

  /* Semilla fija: el dibujo es siempre el mismo */
  let seed = 11; const rnd = () => ((seed = (seed * 9301 + 49297) % 233280) / 233280);

  /* ---------- Actores / grandes círculos ---------- */
  const big = [
    { lab: ["CIUDADANÍA", "CONFLICTOS"], c: A.C.ciudadanos },
    { lab: ["SECTOR PÚBLICO", "NECESIDADES"], c: A.C.publico },
    { lab: ["SECTOR PRIVADO", "RECURSOS"], c: A.C.privado }
  ];
  const BIG_SPREAD = [[330, 330], [560, 330], [790, 330]];
  const R0 = 92, D = 210, RR = D / Math.sqrt(3), OC = [560, 318];
  // Distancia (desde el centro) donde queda centrado cada rótulo dentro de la parte propia de su círculo
  const RB = 168, D0 = Math.sqrt(RB * RB - D * D / 4) - RR / 2, LD = (D0 + RR + RB) / 2;
  const BIG_OVER = [[OC[0], OC[1] - RR], [OC[0] - D / 2, OC[1] + RR / 2], [OC[0] + D / 2, OC[1] + RR / 2]];
  const defs = s("defs", {}, svg);
  const clips = big.map((b, i) => s("circle", {}, s("clipPath", { id: "ic" + i }, defs)));
  const bigG = s("g", {}, svg);
  big.forEach(b => {
    b.el = s("circle", { r: R0, fill: b.c, "fill-opacity": .14, stroke: b.c, "stroke-width": 1.4 }, bigG);
  });
  const bigT = s("g", {}, svg);
  big.forEach(b => {
    b.t = s("text", { "text-anchor": "middle", "dominant-baseline": "middle", fill: "#111", "font-size": 14, "font-weight": 600, "letter-spacing": 1.4, class: "ibig-t" }, bigT);
  });
  // Intersección negra (el símbolo)
  const interG = s("g", { "clip-path": "url(#ic1)" }, svg);
  const inter2 = s("g", { "clip-path": "url(#ic2)" }, interG);
  const interC = s("circle", { fill: "#111" }, inter2);
  // Señal: "dónde actuar"
  const pinG = s("g", { opacity: 0 }, svg);
  const PIN = [OC[0] + 14, OC[1] + 10], PL = [770, 112];
  s("path", { d: `M${PIN[0]} ${PIN[1]}C${PIN[0] + 60} ${PIN[1] - 120},${PL[0] - 90} ${PL[1]},${PL[0] - 6} ${PL[1]}`, fill: "none", stroke: "#111", "stroke-width": 1.1, "stroke-dasharray": "2 5", "stroke-linecap": "round" }, pinG);
  s("circle", { cx: PIN[0], cy: PIN[1], r: 4, fill: AC, stroke: "#111", "stroke-width": 1 }, pinG);
  s("rect", { x: PL[0], y: PL[1] - 1, width: 132, height: 10, fill: AC }, pinG);
  s("text", { x: PL[0] + 2, y: PL[1] + 6, "font-size": 22, class: "ipin-t" }, pinG, "Dónde actuar");

  /* ---------- Capas (papel vegetal apilado) ---------- */
  const layersG = s("g", { opacity: 0 }, svg);
  const GR = I.grupos;
  const PX = 400, HW = 200, HH = 76, Y0 = 500, GAP = 64, LIFT = 78;
  const planes = GR.map((g, i) => {
    const y = Y0 - i * GAP;
    const gg = s("g", {}, layersG);
    gg.style.transition = "transform .55s cubic-bezier(.2,.7,.2,1)";
    const poly = s("path", { d: `M${-HW} 0 L0 ${-HH} L${HW} 0 L0 ${HH} Z`, fill: "#fff", "fill-opacity": .78, stroke: "#111", "stroke-width": 1.1 }, gg);
    poly.style.transition = "fill .35s";
    return { gg, poly, y0: y };
  });
  /* Temas de la capa encendida, escritos sobre la hoja */
  const temasG = s("g", { "text-anchor": "middle" }, layersG);
  temasG.style.transition = "transform .55s cubic-bezier(.2,.7,.2,1), opacity .3s";
  /* Nombre de cada capa unido a su plano con una línea punteada */
  const capLab = s("g", {}, layersG);
  const LX = 650;
  const labs = GR.map((g, i) => {
    const gg = s("g", {}, capLab);
    gg.style.transition = "opacity .3s";
    const line = s("path", { fill: "none", stroke: "#111", "stroke-width": 1.1, "stroke-dasharray": "2 5", "stroke-linecap": "round" }, gg);
    const dot = s("circle", { r: 3.5, fill: "#111" }, gg);
    const bg = s("rect", { height: 10, fill: AC, opacity: 0 }, gg);
    const n = s("text", { "font-size": 15, class: "icap-n" }, gg, String(GR.length - i).padStart(2, "0"));
    const t1 = s("text", { "font-size": 23, class: "icap-t" }, gg, g.nombre);
    const t2 = s("text", { "font-size": 12.5, fill: "#55554f" }, gg, `${g.cats.length} tema${g.cats.length > 1 ? "s" : ""}`);
    return { gg, line, dot, bg, n, t1, t2 };
  });
  // Orden de lectura: de arriba hacia abajo
  const ORDER = GR.map((_, i) => GR.length - 1 - i);
  let lastAct = null;

  /* ---------- Puntos ---------- */
  const dots = Array.from({ length: N }, (_, i) => ({
    g: i % 3, el: s("circle", { r: 6, "stroke-width": 1.3 }, svg),
    rx: rnd(), ry: rnd(), rs: rnd(), ang: rnd() * Math.PI * 2, rad: rnd()
  }));

  /* Cada punto en cada paso: [x, y, r, relleno, opacidad, opacidad del relleno, borde] */
  function layout(k, d, i) {
    const c = COL[d.g];
    switch (k) {
      case 0: { // alrededor de su actor
        const [cx, cy] = BIG_SPREAD[d.g], r = R0 + 18 + d.rad * 60;
        return [cx + Math.cos(d.ang) * r, cy + Math.sin(d.ang) * r * .9, 4 + d.rs * 4, c, 1, .3, c];
      }
      case 1: // dispersión: algunas voces pesan más
        return [300 + d.rx * 600, 70 + d.ry * 500, 3 + Math.pow(d.rs, 3) * 22, c, 1, .25, c];
      case 2: { // recolectar: todo junto, negro con borde pastel
        const a = i * 2.4, r = 9.5 * Math.sqrt(i);
        return [560 + Math.cos(a) * r, 330 + Math.sin(a) * r, 6.5, "#111111", 1, 1, PASTEL[d.g]];
      }
      case 3: { // procesar: tres grupos por voz
        const cc = [[450, 230], [680, 230], [565, 440]][d.g], j = Math.floor(i / 3), a = j * 2.4, r = 12.5 * Math.sqrt(j);
        return [cc[0] + Math.cos(a) * r, cc[1] + Math.sin(a) * r, 8, c, 1, .3, c];
      }
      case 4: { // capas: los puntos bajan a las hojas
        const p = i % 5, y = Y0 - p * GAP;
        return [PX + (d.rx - .5) * 240, y + (d.ry - .5) * 50, 3, c, 0, .3, c];
      }
      case 5: { // explorar: grilla compacta, una sola elegida (amarilla)
        const col = i % 9, row = Math.floor(i / 9), on = i === 39;
        return [175 + col * 42, 165 + row * 42, on ? 13 : 9, on ? AC : c, 1, on ? .55 : .18, on ? ACS : c];
      }
      case 6: // oportunidad: todo converge al cruce
        return [OC[0] + (d.rx - .5) * 30, OC[1] + (d.ry - .5) * 30, 2, c, 0, .3, c];
      default:
        return [OC[0], OC[1], 0, c, 0, .3, c];
    }
  }

  function at(p) {
    const f = A.clamp(p, 0, 1) * TOT;
    let k = 0; while (k < STEPS - 1 && f >= CUM[k + 1]) k++;
    return [k, A.clamp((f - CUM[k]) / WT[k], 0, .9999)];
  }

  function render(p) {
    const [k, local] = at(p);
    // Cada paso se sostiene y al final transiciona al siguiente
    const t = A.ease(A.seg(local, HOLD(k), 1)), k2 = Math.min(STEPS - 1, k + 1);
    steps.forEach((el, i) => el.classList.toggle("on", i === k));

    dots.forEach((d, i) => {
      const a = layout(k, d, i), b = layout(k2, d, i);
      const e = d.el;
      e.setAttribute("cx", A.lerp(a[0], b[0], t).toFixed(1));
      e.setAttribute("cy", A.lerp(a[1], b[1], t).toFixed(1));
      e.setAttribute("r", Math.max(0, A.lerp(a[2], b[2], t)).toFixed(2));
      e.setAttribute("fill", a[3] === b[3] ? a[3] : mix(a[3], b[3], t));
      e.setAttribute("opacity", A.lerp(a[4], b[4], t).toFixed(2));
      e.setAttribute("fill-opacity", A.lerp(a[5], b[5], t).toFixed(2));
      e.setAttribute("stroke", a[6] === b[6] ? a[6] : mix(a[6], b[6], t));
    });

    // Grandes círculos: visibles en 0, ausentes 1–5, superpuestos en 6.
    // Al pasar a 7 ("Cómo se usa") se apagan y NO vuelven.
    const vis = st => st === 0 || st === 6 ? 1 : 0;
    const bo = A.lerp(vis(k), vis(k2), t);
    const ovK = k >= 6 ? 1 : k2 === 6 ? t : 0;
    big.forEach((b, i) => {
      const pos = st => st === 6 || st === 7 ? BIG_OVER[i] : BIG_SPREAD[i];
      const pa = pos(k), pb = pos(k2);
      const x = A.lerp(pa[0], pb[0], t), y = A.lerp(pa[1], pb[1], t);
      const r = (k >= 6 || k2 >= 6) ? A.lerp(k >= 6 ? RB : R0, RB, t) : R0;
      [b.el, clips[i]].forEach(e => { e.setAttribute("cx", x); e.setAttribute("cy", y); e.setAttribute("r", r); });
      b.el.setAttribute("opacity", bo.toFixed(3));
      const ux = (BIG_OVER[i][0] - OC[0]) / RR, uy = (BIG_OVER[i][1] - OC[1]) / RR;
      b.t.setAttribute("x", (x + ux * (LD - RR) * ovK).toFixed(1));
      b.t.setAttribute("y", (y + uy * (LD - RR) * ovK).toFixed(1));
      b.t.textContent = k >= 5 ? b.lab[1] : b.lab[0];
      b.t.setAttribute("opacity", bo.toFixed(3));
    });
    interC.setAttribute("cx", clips[0].getAttribute("cx")); interC.setAttribute("cy", clips[0].getAttribute("cy"));
    interC.setAttribute("r", clips[0].getAttribute("r"));
    interC.setAttribute("opacity", k >= 6 ? 1 : k === 5 ? t : 0);
    pinG.setAttribute("opacity", (k === 6 ? 1 - t : 0) * A.seg(local, 0, .25));

    // Capas: aparecen en el paso 4 y se encienden de a una, de arriba hacia abajo
    const lo = A.lerp(k === 4 ? 1 : 0, k2 === 4 ? 1 : 0, t);
    layersG.setAttribute("opacity", lo);
    const act = k === 4 ? ORDER[Math.min(4, Math.floor(local / HOLD(4) * 5))] : -1;
    planes.forEach((pl, i) => {
      const spread = k === 4 ? 1 : A.lerp(.4, 1, lo);
      const open = act >= 0 && i > act ? -LIFT : 0;     // las hojas de arriba se abren para mostrar la encendida
      const py = 330 + (pl.y0 - 330) * spread + open;
      pl.gg.style.transform = `translate(${PX}px,${py}px)`;
      pl.poly.setAttribute("fill", i === act ? AC : "#fff");
      pl.poly.setAttribute("fill-opacity", i === act ? .9 : .78);
      const L = labs[i], ty = Y0 - i * GAP - 8;
      const ex = PX + HW, ey = py;
      L.line.setAttribute("d", `M${ex} ${ey}C${ex + 26} ${ey},${LX - 34} ${ty},${LX - 10} ${ty}`);
      L.dot.setAttribute("cx", ex); L.dot.setAttribute("cy", ey);
      L.n.setAttribute("x", LX); L.n.setAttribute("y", ty + 7);
      L.t1.setAttribute("x", LX + 30); L.t1.setAttribute("y", ty + 7);
      L.t2.setAttribute("x", LX + 30); L.t2.setAttribute("y", ty + 25);
      const w = (L.t1.getComputedTextLength ? L.t1.getComputedTextLength() : 200) || 200;
      L.bg.setAttribute("x", LX + 27); L.bg.setAttribute("y", ty + 1); L.bg.setAttribute("width", w + 6);
      L.bg.setAttribute("opacity", i === act ? 1 : 0);
      L.gg.setAttribute("opacity", act < 0 ? 1 : i === act ? 1 : .38);
    });
    if (act !== lastAct) {
      lastAct = act;
      temasG.innerHTML = "";
      if (act >= 0) {
        const cats = GR[act].cats, y0 = -(cats.length - 1) * 10.5;
        cats.forEach((c, j) => s("text", { x: 0, y: y0 + j * 21 + 5, "font-size": 15, class: "icap-c" }, temasG, c.nombre));
      }
    }
    if (act >= 0) {
      const py = 330 + (planes[act].y0 - 330);
      temasG.style.transform = `translate(${PX}px,${py}px)`;
    }
    temasG.style.opacity = act >= 0 ? 1 : 0;

    if (p > .97) A.store.set("introVista", true);
  }

  /* ---------- Cinco pasos: anillo dividido en etapas (como un reloj de avance) ---------- */
  const how = document.querySelector(".ihow");
  if (how) {
    const items = [...how.querySelectorAll("li")];
    const CX = 380, CY = 320, RI = 74, ROUT = [128, 138, 148, 158, 168], OP = [.14, .3, .48, .68, .92];
    const pt = (a, r) => [CX + Math.cos(a) * r, CY + Math.sin(a) * r];
    const arc = (a0, a1, r0, r1) => {
      const [x0, y0] = pt(a0, r1), [x1, y1] = pt(a1, r1), [x2, y2] = pt(a1, r0), [x3, y3] = pt(a0, r0);
      return `M${x0} ${y0}A${r1} ${r1} 0 0 1 ${x1} ${y1}L${x2} ${y2}A${r0} ${r0} 0 0 0 ${x3} ${y3}Z`;
    };
    const deg = Math.PI / 180;
    let g = `<circle cx="${CX}" cy="${CY}" r="182" fill="none" stroke="#111" stroke-width=".7" stroke-dasharray="1.5 5"/>`;
    g += `<circle cx="${CX}" cy="${CY}" r="${RI - 8}" fill="none" stroke="#111" stroke-width=".7"/>`;
    items.forEach((li, k) => {
      const mid = -90 + k * 72, a0 = (mid - 34) * deg, a1 = (mid + 34) * deg;
      g += `<path d="${arc(a0, a1, RI, ROUT[k])}" fill="rgba(248,229,68,${OP[k]})" stroke="${ACS}" stroke-width="1.2"/>`;
      // marca hacia el rótulo
      const [mx, my] = pt(mid * deg, ROUT[k] + 4), [nx, ny] = pt(mid * deg, 178);
      g += `<path d="M${mx} ${my}L${nx} ${ny}" stroke="#111" stroke-width=".9" stroke-dasharray="1.5 3.5"/>`;
      const ic = li.querySelector("[data-ico]"), name = ic && ic.dataset.ico;
      const [ix, iy] = pt(mid * deg, (RI + ROUT[k]) / 2);
      if (name) g += `<g transform="translate(${ix - 13} ${iy - 13}) scale(1.08)" fill="none" stroke="#111" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" style="color:#111">${A.icoPaths(name)}</g>`;
    });
    g += `<path transform="translate(${CX} ${CY + 6}) scale(.62) translate(-150 -155)" d="M150 110.6A76.8 76.8 0 0 1 188.4 177.2A76.8 76.8 0 0 1 111.6 177.2A76.8 76.8 0 0 1 150 110.6Z" fill="#111"/>`;
    const ring = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    ring.setAttribute("class", "ihow-ring"); ring.setAttribute("viewBox", "0 0 760 640");
    ring.setAttribute("aria-hidden", "true"); ring.setAttribute("data-nohand", "");
    ring.innerHTML = g;
    how.appendChild(ring);
  }

  A.intro = {
    update() { render(A.progress(sec)); },
    done() { A.store.set("introVista", true); }
  };
  render(0);
})(window.ATLAS);
