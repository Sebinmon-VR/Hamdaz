// Industrial Supply (supply/<range>/ and the What We Do cards): live pictures (style A, studio dark) for the four
// supply ranges.
//   gauge     Instrumentation: a pressure gauge on a pipe manifold, behind an isolation valve
//   breaker   Electrical: an open distribution board, a main switch and five breakers on a DIN rail
//   hardhat   HSE & Safety: a yellow safety helmet with a reflective band
//   gears     Mechanical & Other: a gear train on a base plate, turning
import { THREE, BUILD, DESCRIBE, M, CYAN, mesh, rbox, puck, glowMat, canvasTex, textures, lerp, smooth, V2, V3 } from './kit.js';

const P = (o) => new THREE.MeshPhysicalMaterial(o);
const F = '"Segoe UI", system-ui, sans-serif';
const steel = () => P({ color: 0xc9d0d8, metalness: 1, roughness: 0.24 });
// LED materials whose brightness the scenes set every frame
const ledMat = (hex) => { const m = new THREE.MeshBasicMaterial({ color: hex }); m.userData.base = new THREE.Color(hex); return m; };
const setLed = (m, k) => m.color.copy(m.userData.base).multiplyScalar(k);
const sprite = (col, size, op) => { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: textures().radial, color: col, transparent: true, opacity: op, blending: THREE.AdditiveBlending, depthWrite: false })); s.scale.setScalar(size); return s; };
const tube = (points, r, mat, seg = 40) => new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(points.map(([x, y, z]) => new V3(x, y, z))), seg, r, 10), mat);

// the gauge's dial: 0 to 10 bar over 270°, white marks on a dark face (the cyan working band is a lit mesh on top)
let DIAL = null;
function dialTex() {
  if (DIAL) return DIAL;
  DIAL = canvasTex(512, 512, (x, w) => {
    const c = w / 2, at = (v, r) => { const a = ((-135 + v * 27) * Math.PI) / 180; return [c + Math.sin(a) * r, c - Math.cos(a) * r]; };
    const g = x.createRadialGradient(c, c * 0.8, 20, c, c, c); g.addColorStop(0, '#16273a'); g.addColorStop(1, '#08111b');
    x.fillStyle = g; x.fillRect(0, 0, w, w);
    x.lineCap = 'round';
    for (let i = 0; i <= 50; i++) {
      const v = i / 5, major = i % 5 === 0, [x0, y0] = at(v, major ? 196 : 206), [x1, y1] = at(v, 226);
      x.strokeStyle = v > 8.5 ? '#ff6b78' : 'rgba(235,242,248,0.92)'; x.lineWidth = major ? 6 : 2.5;
      x.beginPath(); x.moveTo(x0, y0); x.lineTo(x1, y1); x.stroke();
    }
    x.fillStyle = 'rgba(235,242,248,0.95)'; x.font = `600 38px ${F}`; x.textAlign = 'center'; x.textBaseline = 'middle';
    for (let v = 0; v <= 10; v += 2) { const [px, py] = at(v, 158); x.fillText(String(v), px, py); }
    x.fillStyle = 'rgba(235,242,248,0.6)'; x.font = `500 30px ${F}`; x.fillText('bar', c, c + 112);
  });
  return DIAL;
}

// a spur gear in the xy plane (teeth round the pitch circle, a bore, optional cut-outs between hub and rim), extruded
// along z and centred on it
function gearGeo(N, mod, depth, bore, windows = 0) {
  const r = (mod * N) / 2, ro = r + mod, rr = r - 1.25 * mod, p = (Math.PI * 2) / N, s = new THREE.Shape();
  const pt = (a, rad) => [Math.cos(a) * rad, Math.sin(a) * rad];
  for (let i = 0; i < N; i++) {
    const a = i * p;
    const seq = [[a - p / 2, rr], [a - p * 0.27, rr], [a - p * 0.15, ro], [a + p * 0.15, ro], [a + p * 0.27, rr]];
    seq.forEach(([ang, rad], k) => { const [px, py] = pt(ang, rad); if (i === 0 && k === 0) s.moveTo(px, py); else s.lineTo(px, py); });
  }
  s.closePath();
  const hole = new THREE.Path(); hole.absarc(0, 0, bore, 0, Math.PI * 2, true); s.holes.push(hole);
  if (windows) {
    const rin = bore + mod * 1.6, rout = rr - mod * 1.3, gap = 0.26;
    for (let k = 0; k < windows; k++) {
      const a0 = (k / windows) * Math.PI * 2 + gap, a1 = ((k + 1) / windows) * Math.PI * 2 - gap, w = new THREE.Path();
      w.absarc(0, 0, rout, a0, a1, false); w.absarc(0, 0, rin, a1, a0, true); w.closePath(); s.holes.push(w);
    }
  }
  const g = new THREE.ExtrudeGeometry(s, { depth, bevelEnabled: true, bevelThickness: 0.006, bevelSize: 0.006, bevelSegments: 2, curveSegments: 10 });
  g.translate(0, 0, -depth / 2); g.computeVertexNormals();
  return g;
}

Object.assign(BUILD, {
  // Instrumentation: a pressure gauge on a stainless manifold, with an isolation valve below it. Hover: the valve's
  // lever turns open, the needle rises into the cyan working band and the band lights
  gauge() {
    const g = new THREE.Group(), st = steel(), R = 0.2, GY = 0.6;
    // the manifold: a pipe on two saddles, flanged at both ends, with a tee in the middle
    g.add(mesh(new THREE.CylinderGeometry(0.045, 0.045, 1.08, 40).rotateZ(Math.PI / 2), st, 0, 0.13, 0));
    for (const s of [-1, 1]) {
      g.add(mesh(new THREE.CylinderGeometry(0.085, 0.085, 0.028, 48).rotateZ(Math.PI / 2), st, s * 0.54, 0.13, 0));
      for (let k = 0; k < 6; k++) { const a = (k / 6) * Math.PI * 2; g.add(mesh(new THREE.CylinderGeometry(0.009, 0.009, 0.04, 12).rotateZ(Math.PI / 2), M.dark, s * 0.54, 0.13 + Math.sin(a) * 0.064, Math.cos(a) * 0.064)); }
      g.add(mesh(rbox(0.1, 0.085, 0.13, 0.012), M.dark, s * 0.36, 0.0425, 0));
    }
    g.add(mesh(new THREE.CylinderGeometry(0.056, 0.056, 0.12, 40), st, 0, 0.14, 0));
    // stem, valve body with its lever, hex fitting, then the gauge
    g.add(mesh(new THREE.CylinderGeometry(0.026, 0.026, GY - R - 0.12, 24), st, 0, 0.12 + (GY - R - 0.12) / 2, 0));
    g.add(mesh(rbox(0.1, 0.085, 0.1, 0.016), M.paint, 0, 0.27, 0));
    const lever = new THREE.Group(); lever.position.set(0, 0.325, 0); g.add(lever);
    lever.add(mesh(new THREE.CylinderGeometry(0.014, 0.014, 0.03, 16), st, 0, -0.01, 0));
    lever.add(mesh(rbox(0.024, 0.016, 0.2, 0.007), st, 0, 0.006, 0.09));
    lever.add(mesh(rbox(0.034, 0.026, 0.09, 0.01), P({ color: 0xd8484f, roughness: 0.45, clearcoat: 0.4 }), 0, 0.006, 0.16));
    g.add(mesh(new THREE.CylinderGeometry(0.036, 0.036, 0.035, 6), st, 0, GY - R - 0.03, 0));
    // the gauge: stainless case, chrome bezel, dial, lit band, needle, glass
    const gg = new THREE.Group(); gg.position.set(0, GY, 0); g.add(gg);
    gg.add(mesh(new THREE.CylinderGeometry(R * 1.02, R * 1.02, 0.09, 96).rotateX(Math.PI / 2), st, 0, 0, -0.01));
    gg.add(mesh(new THREE.CylinderGeometry(R * 0.98, R * 0.98, 0.01, 96).rotateX(Math.PI / 2), M.dark, 0, 0, -0.058));
    gg.add(mesh(new THREE.TorusGeometry(R * 1.0, 0.016, 16, 96), P({ color: 0xe9ecf0, metalness: 1, roughness: 0.12 }), 0, 0, 0.036));
    gg.add(mesh(new THREE.CircleGeometry(R * 0.95, 96), new THREE.MeshStandardMaterial({ map: dialTex(), roughness: 0.6 }), 0, 0, 0.034));
    // the working band, 4 to 7 bar (36° to 117° from +x)
    const bandM = ledMat(CYAN), band = mesh(new THREE.TorusGeometry(R * 0.79, 0.0075, 8, 64, (81 * Math.PI) / 180), bandM, 0, 0, 0.0355, { tone: 1 }); band.rotation.z = (36 * Math.PI) / 180; gg.add(band);
    const needle = new THREE.Group(); needle.position.z = 0.04; gg.add(needle);
    const ns = new THREE.Shape(); ns.moveTo(-0.009, -0.045); ns.lineTo(0.009, -0.045); ns.lineTo(0.0022, R * 0.8); ns.lineTo(-0.0022, R * 0.8); ns.closePath();
    needle.add(mesh(new THREE.ExtrudeGeometry(ns, { depth: 0.003, bevelEnabled: false }), new THREE.MeshStandardMaterial({ color: 0xff4d5e, roughness: 0.4, emissive: 0x401018 })));
    gg.add(mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.012, 32).rotateX(Math.PI / 2), st, 0, 0, 0.046));
    gg.add(mesh(new THREE.CircleGeometry(R * 0.97, 96), P({ color: 0xffffff, roughness: 0.03, transparent: true, opacity: 0.1, clearcoat: 1, depthWrite: false }), 0, 0, 0.05, { noDust: true }));
    const glow = sprite(CYAN, 0.55, 0); glow.position.set(0, GY, 0.08); g.add(glow);
    let v = 1.4;
    return {
      g, frame: { target: [0, 0.42, 0], dist: 2.15, az: 0.42, el: 0.12 }, top: 0.85, dustN: 12000,
      shadows: [[0, 0, 1.35, 0.42, 0.9]],
      anim(t, h) {
        const open = smooth(0.05, 0.45, h);
        lever.rotation.y = lerp(Math.PI / 2, 0, open);
        v = lerp(v, lerp(1.4, 5.7, smooth(0.25, 0.85, h)), 0.06);
        needle.rotation.z = ((135 - (v + Math.sin(t * 0.9) * 0.05 + Math.sin(t * 13) * 0.025 * h) * 27) * Math.PI) / 180;
        const lit = smooth(0.55, 0.95, h);
        setLed(bandM, 0.45 + lit * 1.9 + Math.sin(t * 2) * 0.08);
        glow.material.opacity = lit * 0.22;
      },
    };
  },

  // Electrical: an open distribution board, a red main switch and five breakers on a DIN rail with a copper busbar,
  // cables down into the trunking. Hover: the switches flip on one after another and their windows light
  breaker() {
    const g = new THREE.Group(), W = 0.92, H = 0.7, D = 0.26, Z0 = -0.12;
    // the enclosure: back, sides, top and bottom, open at the front
    g.add(mesh(rbox(W, H, 0.025, 0.012), M.paint, 0, H / 2, Z0));
    for (const s of [-1, 1]) g.add(mesh(rbox(0.025, H, D, 0.01), M.paint, s * (W / 2 - 0.0125), H / 2, Z0 + D / 2 - 0.0125));
    for (const y of [0.0125, H - 0.0125]) g.add(mesh(rbox(W, 0.025, D, 0.01), M.paint, 0, y, Z0 + D / 2 - 0.0125));
    g.add(mesh(new THREE.BoxGeometry(W - 0.2, 0.004, 0.004), glowMat(CYAN, 2.2), 0, H - 0.03, Z0 + D - 0.02, { tone: 1 }));
    // the DIN rail, the modules (a double-width main switch, then five breakers) and the busbar over them
    const RY = 0.4, body = P({ color: 0xe9ecef, roughness: 0.42, clearcoat: 0.25 });
    g.add(mesh(rbox(W - 0.1, 0.035, 0.012, 0.004), M.alu, 0, RY, Z0 + 0.02));
    const widths = [0.17, 0.085, 0.085, 0.085, 0.085, 0.085], total = widths.reduce((a, b) => a + b, 0);
    const mods = []; let x = -total / 2;
    widths.forEach((w, i) => {
      const cx = x + w / 2; x += w;
      g.add(mesh(rbox(w - 0.004, 0.3, 0.17, 0.008), body, cx, RY, Z0 + 0.11));
      g.add(mesh(rbox(w - 0.01, 0.13, 0.05, 0.01), body, cx, RY, Z0 + 0.215));
      for (const ty of [RY + 0.115, RY - 0.115]) { g.add(mesh(new THREE.PlaneGeometry(w * 0.55, 0.035), M.dark, cx, ty, Z0 + 0.1955)); g.add(mesh(new THREE.CircleGeometry(0.009, 16), M.alu, cx, ty, Z0 + 0.196)); }
      const win = ledMat(CYAN); g.add(mesh(new THREE.PlaneGeometry(w * 0.4, 0.014), win, cx, RY + 0.048, Z0 + 0.2405, { tone: 1 }));
      const pivot = new THREE.Group(); pivot.position.set(cx, RY - 0.012, Z0 + 0.238); g.add(pivot);
      pivot.add(mesh(rbox(i ? 0.036 : 0.11, 0.026, 0.065, 0.009), i ? M.dark : P({ color: 0xd8484f, roughness: 0.45, clearcoat: 0.4 }), 0, 0, 0.03));
      mods.push({ pivot, win, i });
    });
    g.add(mesh(rbox(total - 0.03, 0.022, 0.03, 0.006), P({ color: 0xc8773e, metalness: 1, roughness: 0.3 }), 0, RY + 0.17, Z0 + 0.12));
    // cables from each module down into the trunking
    const COLS = [0xc83a3a, 0x2c2f34, 0xc83a3a, 0xe0b830, 0x2f6fd6, 0x2c2f34];
    x = -total / 2;
    widths.forEach((w, i) => {
      const cx = x + w / 2; x += w;
      const mat = P({ color: COLS[i], roughness: 0.5, clearcoat: 0.3 });
      for (const o of i ? [0] : [-0.04, 0.04]) g.add(tube([[cx + o, RY - 0.15, Z0 + 0.12], [cx + o, RY - 0.22, Z0 + 0.13], [cx * 0.9 + o, RY - 0.28, Z0 + 0.1], [cx * 0.85 + o, 0.1, Z0 + 0.09]], 0.011, mat));
    });
    g.add(mesh(rbox(W - 0.12, 0.07, 0.11, 0.01), M.dark, 0, 0.09, Z0 + 0.09));
    for (let k = 0; k < 14; k++) g.add(mesh(new THREE.PlaneGeometry(0.02, 0.05), M.paint, -0.36 + k * 0.055, 0.09, Z0 + 0.1455));
    return {
      g, frame: { target: [0, 0.38, 0], dist: 2.25, az: 0.4, el: 0.14 }, top: 0.75, dustN: 12000,
      shadows: [[0, 0, 1.25, 0.55, 0.9]],
      anim(t, h) {
        for (const m of mods) {
          const on = smooth(0.12 + m.i * 0.11, 0.2 + m.i * 0.11, h);
          m.pivot.rotation.x = lerp(0.55, -0.55, on);
          setLed(m.win, on ? 0.35 + on * 2.1 + Math.sin(t * 2 + m.i) * 0.08 : 0.35);
        }
      },
    };
  },

  // HSE & Safety: a yellow safety helmet with a peak, a low crest and a reflective band. Hover: it lifts and turns, and
  // the band lights up as if caught in a torch beam
  hardhat() {
    const g = new THREE.Group(), hat = new THREE.Group(); g.add(hat);
    const ZS = 1.2, shell = P({ color: 0xf2b705, roughness: 0.38, clearcoat: 0.7, clearcoatRoughness: 0.2, emissive: 0x4a3400, emissiveIntensity: 0.55 });
    const prof = [[0, 0.37], [0.08, 0.366], [0.15, 0.352], [0.2, 0.333], [0.245, 0.303], [0.28, 0.262], [0.302, 0.212], [0.314, 0.158], [0.32, 0.105], [0.323, 0.06], [0.324, 0.035]];
    // (the lathe wants its outline from the bottom up, or the shell faces inwards)
    const dome = new THREE.LatheGeometry(prof.slice().reverse().map(([r, y]) => new V2(r, y)), 128); dome.scale(1, 1, ZS);
    hat.add(mesh(dome, shell));
    // the crest along the top and a fainter rib either side: each follows the shell from front to back at x = c, mostly
    // sunk into it
    const yAt = (r) => { for (let k = 0; k < prof.length - 1; k++) { const [r0, y0] = prof[k], [r1, y1] = prof[k + 1]; if (r <= r1) return lerp(y0, y1, (r - r0) / (r1 - r0)); } return prof[prof.length - 1][1]; };
    const rib = (c, rad) => {
      const half = prof.filter(([r]) => r > Math.abs(c) + 0.01 && r < 0.305).map(([r, y]) => [Math.sqrt(r * r - c * c) * ZS, y + rad * 0.2]);
      const pts = [...half.slice().reverse().map(([z, y]) => new V3(c, y, z)), new V3(c, yAt(Math.abs(c)) + rad * 0.2, 0), ...half.map(([z, y]) => new V3(c, y, -z))];
      return new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 80, rad, 12), shell);
    };
    hat.add(rib(0, 0.015)); hat.add(rib(0.1, 0.0065)); hat.add(rib(-0.1, 0.0065));
    // the brim: a ring round the base, widest at the front (the peak), drooping a little at its edge
    const outer = new THREE.Shape(), inner = new THREE.Path(), n = 128;
    for (let i = 0; i < n; i++) {
      const a = (i / n) * Math.PI * 2, front = Math.max(0, Math.cos(a)), back = Math.max(0, -Math.cos(a));
      const ro = 0.34 + front * front * 0.1 + back * 0.015;
      const px = Math.sin(a) * ro, pz = Math.cos(a) * (ro + (ZS - 1) * 0.324);
      if (i) outer.lineTo(px, pz); else outer.moveTo(px, pz);
      const ix = Math.sin(a) * 0.318, iz = Math.cos(a) * 0.318 * ZS;
      if (i) inner.lineTo(ix, iz); else inner.moveTo(ix, iz);
    }
    outer.holes.push(inner);
    const brim = new THREE.ExtrudeGeometry(outer, { depth: 0.012, bevelEnabled: true, bevelThickness: 0.006, bevelSize: 0.006, bevelSegments: 3, curveSegments: 4 });
    brim.rotateX(Math.PI / 2);
    const pos = brim.attributes.position;
    for (let i = 0; i < pos.count; i++) { const z = pos.getZ(i), r = Math.hypot(pos.getX(i), z / ZS); if (r > 0.33) pos.setY(i, pos.getY(i) - (r - 0.33) * 0.18); }
    brim.computeVertexNormals();
    hat.add(mesh(brim, shell, 0, 0.042, 0));
    // the reflective band, and the accessory slots either side
    const bandM = new THREE.MeshStandardMaterial({ color: 0xd8dee5, metalness: 0.5, roughness: 0.25, emissive: new THREE.Color(CYAN), emissiveIntensity: 0 });
    const band = new THREE.CylinderGeometry(0.3195, 0.3222, 0.032, 128, 1, true); band.scale(1, 1, ZS);
    hat.add(mesh(band, bandM, 0, 0.106, 0));
    for (const s of [-1, 1]) hat.add(mesh(rbox(0.014, 0.028, 0.07, 0.006), M.dark, s * 0.323, 0.062, 0.03));
    const glow = sprite(CYAN, 1.1, 0); glow.position.set(0, 0.12, 0.25); g.add(glow);
    return {
      g, frame: { target: [0, 0.2, 0.02], dist: 2.0, az: 0.62, el: 0.26 }, top: 0.45, dustN: 9000,
      shadows: [[0, 0, 0.95, 1.05, 0.9]],
      anim(t, h) {
        const up = smooth(0, 0.6, h);
        hat.position.y = up * 0.07 + Math.sin(t * 1.1) * 0.004 * up;
        hat.rotation.y = up * 0.45 + Math.sin(t * 0.4) * 0.03;
        hat.rotation.x = -up * 0.06;
        const lit = smooth(0.35, 0.9, h);
        bandM.emissiveIntensity = lit * (1.3 + Math.sin(t * 2.4) * 0.12);
        glow.material.opacity = lit * 0.12;
      },
    };
  },

  // Mechanical & Other: a gear train lying on a base plate (a gear driving a pinion, the pinion a smaller gear), on
  // shafts with dark collars. It turns slowly; hover: it speeds up and the ring on the gear's hub comes up
  gears() {
    const g = new THREE.Group(), MOD = 0.034, Y = 0.13, deg = Math.PI / 180;
    g.add(mesh(rbox(1.5, 0.06, 1.5, 0.05), M.paint, 0.06, 0.03, -0.1));
    g.add(mesh(new THREE.BoxGeometry(1.3, 0.004, 0.004), glowMat(CYAN, 2.2), 0.06, 0.05, 0.652, { tone: 1 }));
    const gearM = P({ color: 0xe3e8ee, metalness: 0.75, roughness: 0.36, clearcoat: 0.3 }), pinM = P({ color: 0x9aa4af, metalness: 0.75, roughness: 0.4, clearcoat: 0.3 });
    // each gear: teeth, material, depth, bore, cut-outs; and where it meshes with the one before (the angle from that
    // gear's centre, in the plate's plane: x right, -z away)
    const spec = [[24, gearM, 0.07, 0.05, 5], [14, pinM, 0.09, 0.038, 0], [10, gearM, 0.08, 0.03, 0]];
    const links = [0, 35 * deg, 130 * deg];
    const gears = []; let c = new V2(-0.12, 0.12);
    spec.forEach(([N, mat, d, bore, win], i) => {
      const r = (MOD * N) / 2;
      if (i) { const prev = gears[i - 1], a = links[i], dist = prev.r + r; c = new V2(prev.c.x + Math.cos(a) * dist, prev.c.y - Math.sin(a) * dist); }
      const geo = gearGeo(N, MOD, d, bore, win); geo.rotateX(-Math.PI / 2);
      const m = mesh(geo, mat, c.x, Y, c.y); g.add(m);
      g.add(mesh(new THREE.CylinderGeometry(bore * 0.85, bore * 0.85, Y + d / 2 + 0.03, 32), M.alu, c.x, (Y + d / 2 + 0.03) / 2, c.y));
      g.add(mesh(new THREE.CylinderGeometry(bore * 1.25, bore * 1.25, 0.022, 32), M.dark, c.x, Y + d / 2 + 0.02, c.y));
      g.add(mesh(puck(bore * 1.9, Y - d / 2 - 0.06, 0.008, 0), M.dark, c.x, 0.06, c.y));
      gears.push({ m, N, r, c: c.clone(), a: links[i] });
    });
    const ringM = ledMat(CYAN); g.add(mesh(new THREE.TorusGeometry(0.1, 0.005, 10, 72).rotateX(Math.PI / 2), ringM, gears[0].c.x, Y + 0.042, gears[0].c.y, { tone: 1 }));
    const glow = sprite(CYAN, 0.5, 0); glow.position.set(gears[0].c.x, Y + 0.08, gears[0].c.y); g.add(glow);
    let spin = 0, speed = 0.12;
    return {
      g, frame: { target: [0.16, 0.1, -0.12], dist: 2.85, az: 0.25, el: 0.78 }, top: 0.3, dustN: 14000,
      shadows: [[0.06, -0.1, 1.8, 1.8, 0.9]],
      anim(t, h, dt) {
        speed = lerp(speed, lerp(0.12, 0.6, h), 0.04); spin += (dt || 0.016) * speed;
        // each gear turns the other way at its ratio, phased so a tooth of one sits in a gap of the next
        let psi = spin; gears[0].m.rotation.y = psi;
        for (let i = 1; i < gears.length; i++) {
          const A = gears[i - 1], B = gears[i], pB = (Math.PI * 2) / B.N;
          psi = -(A.N / B.N) * (psi - B.a) + B.a + Math.PI + pB / 2; B.m.rotation.y = psi;
        }
        setLed(ringM, 0.4 + h * 2 + Math.sin(t * 2) * 0.08); glow.material.opacity = h * 0.16;
      },
    };
  },
});

Object.assign(DESCRIBE, {
  gauge: 'A pressure gauge on a stainless manifold, behind an isolation valve. Hover: the valve opens, the needle rises into the cyan working band and the band lights.',
  breaker: 'An open distribution board: a red main switch and five breakers on a DIN rail. Hover: the switches flip on one after another and their windows light.',
  hardhat: 'A yellow safety helmet with a reflective band. Hover: it lifts and turns, and the band lights up as if caught in a torch beam.',
  gears: 'A gear train on a base plate: a steel gear driving a pinion and a smaller gear. Hover: it speeds up and the ring on the hub lights.',
});
