/* Our People (people.html)
   The organisation chart: one chart, the CEO at the top and every department of the UAE and India under
   them (Sales, Business Operations, Finance…), each department one or more heads, people of its own, and
   groups inside it (Technicians, IT & HSE…), each group with an optional lead. When the departments are
   too wide for the page side by side, the widest ones put their groups on more than one row. The chart
   draws itself the first time it comes into view. Resting on a face (or clicking it)
   opens that person's full-page profile, which grows out of their circle; a strip of everyone along the
   bottom moves between people.
   Data: the chart HR publishes in the Hamdaz ERP (hamdaz-2.0, HR -> Organisation), read live from
   GET <data-api>/careers/people when the page loads, so a Publish there shows here without a rebuild. If the
   ERP has nothing published or cannot be reached, the copy built into the page (<script id="people-data">,
   see src/pages/people.mjs) is used. Everything from the ERP is set as text, never as HTML, and only photo
   URLs on the ERP's own address are used. Each person's colour: pink or blue. */
(function () {
  const dataEl = document.getElementById('people-data');
  const root = document.querySelector('[data-people]');
  if (!dataEl || !root) return;

  const api = (root.dataset.api || '').replace(/\/+$/, '');
  const LINKEDIN = /^https:\/\/([a-z]{2,3}\.)?linkedin\.com\//i;
  // the ERP's answer, in the same shape as the built-in copy; null if it has no chart or does not answer
  async function fromErp() {
    if (!api) return null;
    const ctl = new AbortController();
    const t = setTimeout(() => ctl.abort(), 5000);
    try {
      const r = await fetch(`${api}/careers/people`, { credentials: 'omit', cache: 'no-store', signal: ctl.signal });
      if (!r.ok) return null;
      const d = await r.json();
      if (!Array.isArray(d.people) || !d.people.some((p) => p.level === 2)) return null;
      const str = (v) => (typeof v === 'string' ? v : '');
      const office = (v) => (v === 'in' ? 'in' : v === 'ad' ? 'ad' : null);
      return {
        teams: (d.teams || []).map((t) => ({ id: str(t.key), name: str(t.name), short: str(t.short), parent: t.parent == null ? null : str(t.parent), office: office(t.office), note: str(t.note) || null })),
        list: d.people.map((p) => ({
          img: typeof p.photo === 'string' && p.photo.startsWith(`${api}/careers/people/photos/`) ? p.photo : null,
          name: str(p.name), title: str(p.title), team: p.team == null ? null : str(p.team),
          office: office(p.office) || 'ad', level: [0, 1, 2].includes(p.level) ? p.level : 0,
          colour: p.colour === 'pink' ? 'pink' : 'blue', bio: str(p.bio),
          skills: Array.isArray(p.skills) ? p.skills.map(str).filter(Boolean).slice(0, 3) : [],
          linkedin: LINKEDIN.test(str(p.linkedin)) ? p.linkedin : null,
        })),
      };
    } catch (e) {
      return null;
    } finally {
      clearTimeout(t);
    }
  }
  fromErp().then((live) => {
    const D = live || JSON.parse(dataEl.textContent);
    // nobody at the top, no chart: the plain list built into the page stays
    if (D.list.some((p) => p.level === 2)) start(D);
  });

  function start(D) {
    const OFFICE = { ad: 'Abu Dhabi', in: 'Kerala' };
    const PINK = '#e0559a', BLUE = '#2f7fd8';
    const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const $ = (s, el = document) => el.querySelector(s);
    const $$ = (s, el = document) => [...el.querySelectorAll(s)];
    const esc = (s) => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');
    const EASE = 'cubic-bezier(.2,.8,.2,1)', EASEW = 'cubic-bezier(.65,0,.35,1)';

    const P = D.list.map((p, i) => ({ ...p, i, c: (p.colour ? p.colour === 'pink' : p.gender === 'f') ? PINK : BLUE }));
    const T = D.teams.map((t) => ({ parent: null, office: null, note: null, ...t }));
    const teamById = (id) => T.find((t) => t.id === id);
    const CEO = P.find((p) => p.level === 2);
    const depts = T.filter((t) => !t.parent);
    const groupsOf = (d) => T.filter((t) => t.parent === d.id);
    const heads = (id) => P.filter((p) => p.level === 1 && p.team === id);
    const members = (id) => P.filter((p) => p.level === 0 && p.team === id);
    const deptOf = (p) => { const t = teamById(p.team); return t ? (t.parent ? teamById(t.parent) : t) : null; };
    const groupOf = (p) => { const t = teamById(p.team); return t && t.parent ? t : null; };
    // the people a department shows, in chart order: heads, its own people, then each group's lead and people
    const peopleOf = (d) => [...heads(d.id), ...members(d.id), ...groupsOf(d).flatMap((g) => [...heads(g.id), ...members(g.id)])];
    // everyone on the chart, in chart order
    const shown = [CEO, ...depts.flatMap(peopleOf)];

    // a photo from the ERP, a built-in sample, or none yet (then the initials show)
    const src = (p) => (p.img !== undefined ? p.img : p.photo ? `assets/img/people/${p.photo}.webp` : null);
    const initials = (n) => { const w = String(n).trim().split(/\s+/); return ((w[0] || ' ')[0] + (w.length > 1 ? w[w.length - 1][0] : '')).toUpperCase(); };
    const tile = (p) => (src(p)
      ? `<span class="pan"><span class="pp-sbg"></span></span><span class="clip"><img src="${esc(src(p))}" alt="" decoding="async"></span>`
      : `<span class="pan"><span class="pp-sbg"></span><span class="pp-ini">${esc(initials(p.name))}</span></span>`);

    document.querySelectorAll('[data-pp-count]').forEach((el) => { el.textContent = String(P.length); });

    /* ---------------------------------------------------------------- the chart */
    root.insertAdjacentHTML('beforeend', '<div class="pp-grps" aria-hidden="true"></div><svg class="pp-lines" aria-hidden="true"></svg><div class="pp-labels" aria-hidden="true"></div>'
      + P.map((p) => `<button type="button" class="pp-nd" data-pid="${p.i}" style="--c:${p.c}" aria-label="${esc(p.name)}, ${esc(p.title)}: open profile">${tile(p)}</button>`).join(''));
    root.classList.add('is-live');
    const grps = $('.pp-grps', root), svg = $('.pp-lines', root), labels = $('.pp-labels', root), nodes = $$('.pp-nd', root);
    let lastW = 0;
    // someone whose team is not on the chart has no place on it
    const on = new Set(shown.map((p) => p.i));
    nodes.forEach((n) => n.classList.toggle('off', !on.has(+n.dataset.pid)));

    function elbow(a, b, r, my) {
      const dx = b.x - a.x;
      if (Math.abs(dx) < 1) return `M${a.x} ${a.y}V${b.y}`;
      const s = Math.sign(dx), rr = Math.max(0, Math.min(r, Math.abs(dx) / 2, my - a.y, b.y - my));
      return `M${a.x} ${a.y}V${my - rr}Q${a.x} ${my} ${a.x + s * rr} ${my}H${b.x - s * rr}Q${b.x} ${my} ${b.x} ${my + rr}V${b.y}`;
    }
    // a line through these points, its corners rounded
    function route(pts, r) {
      let d = `M${pts[0][0]} ${pts[0][1]}`;
      for (let j = 1; j < pts.length - 1; j++) {
        const [ax, ay] = pts[j - 1], [bx, by] = pts[j], [nx, ny] = pts[j + 1];
        const l1 = Math.hypot(bx - ax, by - ay), l2 = Math.hypot(nx - bx, ny - by);
        const rr = Math.min(r, l1 / 2, l2 / 2);
        if (rr < 0.5) { d += `L${bx} ${by}`; continue; }
        d += `L${bx - ((bx - ax) / l1) * rr} ${by - ((by - ay) / l1) * rr}Q${bx} ${by} ${bx + ((nx - bx) / l2) * rr} ${by + ((ny - by) / l2) * rr}`;
      }
      const [lx, ly] = pts[pts.length - 1];
      return `${d}L${lx} ${ly}`;
    }

    function layout() {
      const W = root.clientWidth;
      lastW = W;
      const ds = depts;

      // a department's blocks: its own people (no panel), then each group (a panel)
      const blocksOf = (d) => {
        const own = members(d.id);
        return [
          ...(own.length ? [{ team: d, lead: [], people: own, panel: false }] : []),
          ...groupsOf(d).map((g) => ({ team: g, lead: heads(g.id), people: members(g.id), panel: true })),
        ].filter((b) => b.lead.length + b.people.length);
      };
      const B = { ceo: 96, head: 74, lead: 60, mem: 52, headCell: 120, memCell: 108, pad: 14, gapB: 18, gapD: 36, panelMin: 150, trunk: 16, gapR: 40 };
      const colsOf = (b) => (b.people.length >= 3 ? 2 : Math.max(1, b.people.length, b.lead.length));
      const widthOf = (b, k) => Math.max(colsOf(b) * B.memCell * k + (b.panel ? 2 * B.pad * k : 0), b.panel ? B.panelMin * k : 0, b.lead.length * B.memCell * k + (b.panel ? 2 * B.pad * k : 0));
      // a department's blocks in rows of at most `per`; a later row's line comes down its left side
      const per = new Map(ds.map((d) => [d.id, Math.max(1, blocksOf(d).length)]));
      const rowsOf = (d) => { const bs = blocksOf(d), n = per.get(d.id), out = []; for (let j = 0; j < bs.length; j += n) out.push(bs.slice(j, j + n)); return out; };
      const rowW = (row, k) => row.reduce((s, b) => s + widthOf(b, k), 0) + Math.max(0, row.length - 1) * B.gapB * k;
      const rowsW = (rs, k) => rs.reduce((m, r) => Math.max(m, rowW(r, k)), 0);
      const deptW = (d, k) => {
        const rs = rowsOf(d);
        return Math.max(Math.max(1, heads(d.id).length) * B.headCell * k, rowsW(rs, k) + (rs.length > 1 ? 2 * B.trunk * k : 0));
      };
      const total = () => ds.reduce((s, d) => s + deptW(d, 1), 0) + Math.max(0, ds.length - 1) * B.gapD;
      // the next smaller row length that gives n blocks one more row
      const fewer = (n, c) => { for (let r = Math.ceil(n / c) + 1; r <= n; r++) if (Math.ceil(n / r) < c) return Math.ceil(n / r); return 1; };
      // roughly how tall a block and a department come out, to choose which department wraps
      const hOf = (b) => (b.panel ? 42 + (b.team.note ? 26 : 0) : 0) + (b.lead.length ? 120 : 0) + Math.ceil(b.people.length / colsOf(b)) * 122;
      const deptH = (d) => rowsOf(d).reduce((s, r, j) => s + (j ? B.gapR : 0) + Math.max(...r.map(hOf)), 0);
      const chartH = () => Math.max(0, ...ds.map(deptH));
      // too wide to sit side by side at a readable size: departments wrap their groups onto more rows,
      // one step at a time, each time the one that leaves the chart shortest (then the one that saves most)
      const KMIN = 0.88;
      while (total() * KMIN > W - 8) {
        let best = null;
        ds.forEach((d) => {
          const was = per.get(d.id);
          if (was < 2) return;
          const w0 = deptW(d, 1);
          per.set(d.id, fewer(blocksOf(d).length, was));
          const h = chartH(), saved = w0 - deptW(d, 1);
          per.set(d.id, was);
          if (!best || h < best.h || (h === best.h && saved > best.saved)) best = { d, h, saved };
        });
        if (!best) break;
        per.set(best.d.id, fewer(blocksOf(best.d).length, per.get(best.d.id)));
      }
      let k = Math.min(1, (W - 8) / total());
      const narrow = W < 700 || k < 0.62;
      if (narrow) k = Math.min(1, W / 420);

      const box = (s) => s * k * 0.88;
      const over = 0.3;
      const put = (p, x, y, s) => { const w = box(s); Object.assign(nodes[p.i].style, { left: `${x - w / 2}px`, top: `${y - w / 2}px`, width: `${w}px`, height: `${w}px`, fontSize: `${Math.round(w * 0.3)}px` }); };
      // a person's name fits their column, so neighbours' names and titles don't run together
      const lbW = narrow ? 104 : Math.min(104, B.memCell * k - 6);
      const name = (p, x, y, cls = '', w = cls === ' mem' || cls === ' lead' ? lbW : 0) => `<span class="pp-lb${cls}" style="left:${x}px;top:${y}px${w ? `;width:${w}px;white-space:normal` : ''}">${esc(p.name)}<small>${esc(p.title)}</small></span>`;
      let lines = '', lab = '', panels = '';
      const ceoW = box(B.ceo);
      const cx = W / 2, cy = 8 + ceoW * over + ceoW / 2;
      put(CEO, cx, cy, B.ceo);
      lab += name(CEO, cx, cy + ceoW / 2 + 4, ' ceo');
      const headW = box(B.head), leadW = box(B.lead), memW = box(B.mem);
      const labelH = 40 * Math.max(k, 0.85);
      // a member's name and title can take two lines each in a narrow column
      const memLabelH = 54 * Math.max(k, 0.85);
      let bottom = cy + ceoW / 2 + labelH;

      // a group panel or a block of people, laid out from its top-left corner; returns its height
      const block = (b, x0, top, w, cols) => {
        // the panel's name line, and its note wrapped to the panel's width
        const noteH = b.panel && b.team.note ? 13 * Math.ceil((b.team.note.length * 5.6) / Math.max(60, w - 26)) + 6 : 0;
        let y = top + (b.panel ? 34 + noteH : 0);
        const cell = (w - (b.panel ? 2 * B.pad * k : 0)) / cols, left = x0 + (b.panel ? B.pad * k : 0);
        if (b.lead.length) {
          const ly = y + leadW * over + leadW / 2 + 6;
          b.lead.forEach((p, j) => { const lx = left + (w - (b.panel ? 2 * B.pad * k : 0)) / 2 + (j - (b.lead.length - 1) / 2) * cell; put(p, lx, ly, B.lead); lab += name(p, lx, ly + leadW / 2 + 3, ' lead'); });
          y = ly + leadW / 2 + memLabelH + 4;
        }
        const rowH = memW * (1 + over) + memLabelH + 8;
        b.people.forEach((p, j) => {
          const col = j % cols, row = Math.floor(j / cols);
          const lastRow = Math.floor((b.people.length - 1) / cols) === row;
          const inRow = lastRow ? b.people.length - row * cols : cols;
          const px = left + cell * (col + 0.5) + (lastRow ? (cols - inRow) * cell / 2 : 0);
          const py = y + memW * over + memW / 2 + 4 + row * rowH;
          put(p, px, py, B.mem);
          lab += name(p, px, py + memW / 2 + 3, ' mem');
        });
        const h = y - top + Math.ceil(b.people.length / cols) * rowH + (b.panel ? 8 : 0);
        if (b.panel) {
          const n = b.lead.length + b.people.length;
          panels += `<div class="pp-grp" style="left:${x0}px;top:${top}px;width:${w}px;height:${h}px;--c:${(b.lead[0] || b.people[0]).c}"><span class="pp-gl mono">${esc(b.team.name)}<i>${n}</i></span>${b.team.note ? `<span class="pp-gn">${esc(b.team.note)}</span>` : ''}</div>`;
        }
        return h;
      };

      if (!narrow) {
        const widths = ds.map((d) => deptW(d, k));
        const span = widths.reduce((s, w) => s + w, 0) + Math.max(0, ds.length - 1) * B.gapD * k;
        let x = (W - span) / 2;
        const bus = cy + ceoW / 2 + labelH + 26;
        const hy = bus + 46 + headW * over + headW / 2;
        ds.forEach((d, di) => {
          const w = widths[di], dx = x + w / 2, hs = heads(d.id);
          lab += `<span class="pp-dt mono" style="left:${dx}px;top:${hy - headW / 2 - headW * over - 22}px">${esc(d.name)}</span>`;
          hs.forEach((h, j) => {
            const hx = dx + (j - (hs.length - 1) / 2) * B.headCell * k;
            put(h, hx, hy, B.head);
            // heads side by side (Sales has two) share the department's width
            lab += name(h, hx, hy + headW / 2 + 4, ' head', hs.length > 1 ? B.headCell * k - 6 : 0);
            lines += `<path data-to="${h.i}" style="--c:${h.c}" pathLength="1" d="${elbow({ x: cx, y: cy }, { x: hx, y: hy }, 16, bus)}"/>`;
          });
          const rs = rowsOf(d);
          let top = hy + headW / 2 + labelH + 34;
          const bus2 = top - 18, xt = dx - rowsW(rs, k) / 2 - B.trunk * k;
          rs.forEach((row, ri) => {
            let bx = dx - rowW(row, k) / 2, rowH = 0;
            row.forEach((b) => {
              const bw = widthOf(b, k), mid = bx + bw / 2;
              const ids = [...b.lead, ...b.people].map((p) => p.i).join(',');
              // to the top of a group's panel, or to the face of a person of the department itself
              const to = b.panel ? { x: mid, y: top } : { x: mid, y: top + memW * over + memW / 2 + 4 };
              const path = ri === 0
                ? elbow({ x: dx, y: hy }, to, 14, bus2)
                : route([[dx, hy], [dx, bus2], [xt, bus2], [xt, top - 18], [mid, top - 18], [to.x, to.y]], 14);
              lines += `<path data-to="${ids}" style="--c:${(b.lead[0] || b.people[0]).c}" pathLength="1" d="${path}"/>`;
              rowH = Math.max(rowH, block(b, bx, top, bw, colsOf(b)));
              bx += bw + B.gapB * k;
            });
            bottom = Math.max(bottom, top + rowH);
            top += rowH + B.gapR;
          });
          if (!rs.length) bottom = Math.max(bottom, hy + headW / 2 + labelH);
          x += w + B.gapD * k;
        });
      } else {
        // phones: one department under another, every face in a wrapped grid
        let y = bottom + 30;
        const cols = 3, inner = W - 8;
        ds.forEach((d) => {
          lab += `<span class="pp-dt mono" style="left:${W / 2}px;top:${y}px">${esc(d.name)}</span>`;
          y += 30;
          const hs = heads(d.id);
          const hy = y + headW * over + headW / 2;
          hs.forEach((h, j) => { const hx = W / 2 + (j - (hs.length - 1) / 2) * (inner / cols); put(h, hx, hy, B.head); lab += name(h, hx, hy + headW / 2 + 4, ' head'); });
          y = hs.length ? hy + headW / 2 + labelH + 22 : y;
          blocksOf(d).forEach((b) => { y += block(b, 4, y, inner, cols) + 14; });
          y += 22;
        });
        bottom = y;
      }
      root.style.height = `${Math.ceil(bottom + 24)}px`;
      svg.innerHTML = lines;
      labels.innerHTML = lab;
      grps.innerHTML = panels;
    }

    // the chart draws itself: the CEO, the lines, then everyone from the top down
    function build() {
      root.classList.remove('pre');
      if (reduce) return;
      const go = (el, kf, o) => el && el.animate(kf, { fill: 'backwards', easing: EASE, ...o });
      const pop = [{ opacity: 0, transform: 'scale(.35)' }, { opacity: 1, transform: 'scale(1)' }];
      const POP = 'cubic-bezier(.34,1.56,.64,1)';
      const ys = shown.map((p) => parseFloat(nodes[p.i].style.top) || 0);
      const min = Math.min(...ys), max = Math.max(...ys) || 1;
      shown.forEach((p, j) => go(nodes[p.i], pop, { duration: 650, delay: 120 + ((ys[j] - min) / (max - min || 1)) * 900 + (p.i % 5) * 25, easing: POP }));
      $$('path', svg).forEach((pa, j) => go(pa, [{ strokeDashoffset: 1 }, { strokeDashoffset: 0 }], { duration: 700, delay: 260 + j * 35 }));
      go(labels, [{ opacity: 0 }, { opacity: 1 }], { duration: 700, delay: 700 });
      go(grps, [{ opacity: 0 }, { opacity: 1 }], { duration: 600, delay: 500 });
    }

    // light up a person's reporting line, and the people under them
    function chainOf(p) {
      const set = new Set([p.i, CEO.i]);
      if (p === CEO) { depts.forEach((d) => heads(d.id).forEach((h) => set.add(h.i))); return set; }
      const d = deptOf(p), g = groupOf(p);
      if (d) heads(d.id).forEach((h) => set.add(h.i));
      if (g) heads(g.id).forEach((h) => set.add(h.i));
      if (p.level === 1 && !g && d) peopleOf(d).forEach((q) => set.add(q.i));
      if (p.level === 1 && g) members(g.id).forEach((q) => set.add(q.i));
      return set;
    }
    function highlight(i) {
      root.classList.toggle('has-hover', i != null);
      const chain = i != null ? chainOf(P[i]) : new Set();
      nodes.forEach((n) => { const k = +n.dataset.pid; n.classList.toggle('lit', chain.has(k)); n.classList.toggle('me', k === i); });
      $$('path', svg).forEach((pa) => pa.classList.toggle('on', pa.dataset.to.split(',').some((k) => chain.has(+k))));
    }

    layout();
    new ResizeObserver(() => { if (root.clientWidth !== lastW) layout(); }).observe(root);
    let built = false;
    new IntersectionObserver((es, o) => { if (es[0].isIntersecting) { o.disconnect(); built = true; build(); } }, { threshold: 0.15 }).observe(root);
    if (matchMedia('(hover: none)').matches) { const h = $('[data-pp-hint]'); if (h) h.textContent = 'Tap a face to open their profile'; }

    /* ---------------------------------------------------------------- the full-page profile */
    const fp = document.getElementById('pf');
    const stage = $('[data-pf-stage]', fp), strip = $('[data-pf-strip]', fp), countEl = $('[data-pf-count]', fp);
    let ORDER = [], sfs = [];
    let cur = -1, open = false, busy = false, armT = 0, swT = 0;
    const lock = (on) => { if (window.hzLockScroll) window.hzLockScroll(on); else document.documentElement.style.overflow = on ? 'hidden' : ''; };
    const letters = (text) => { let k = 0; return text.split(' ').map((w) => `<span class="pf-ln">${[...w].map((ch) => `<span class="pf-ltr" style="--k:${k++}">${esc(ch)}</span>`).join('')}</span>`).join(' '); };
    const names = (list) => list.map((q) => q.name).join(', ');
    const reportsTo = (p) => {
      if (p === CEO) return '—';
      const d = deptOf(p), g = groupOf(p);
      if (g && p.level === 0 && heads(g.id).length) return names(heads(g.id));
      if (p.level === 1 && !g) return CEO.name;
      return d && heads(d.id).length ? names(heads(d.id)) : CEO.name;
    };
    const crowdOf = (p) => [...chainOf(p)].filter((k) => k !== p.i).map((k) => P[k]).filter(src).slice(0, 3);
    function layer(p) {
      const d = deptOf(p), g = groupOf(p), el = document.createElement('div');
      const where = p === CEO ? '' : g ? g.name : d ? d.short || d.name : '';
      const role = p === CEO ? '' : p.level === 1 ? (g ? ' · Lead' : ' · Head') : '';
      const kick = p === CEO ? `Leadership · ${OFFICE[p.office] || ''}` : `${where}${role} · ${OFFICE[p.office] || ''}`;
      el.className = 'pf-l';
      el.style.setProperty('--c', p.c);
      el.innerHTML = `<div class="pf-bg"></div>
        <div class="pf-aur" aria-hidden="true"><i></i><i></i><i></i></div>
        <div class="pf-word" aria-hidden="true">${esc(p.name.split(' ')[0])}</div>
        <div class="pf-crowd" aria-hidden="true">${crowdOf(p).map((q, k) => `<img class="c${k}" src="${esc(src(q))}" alt="">`).join('')}</div>
        ${src(p) ? `<div class="pf-hero"><img src="${esc(src(p))}" alt="${esc(p.name)}, ${esc(p.title)}"></div>` : `<div class="pf-hero pf-hero--ini" aria-hidden="true"><span>${esc(initials(p.name))}</span></div>`}
        <div class="pf-info">
          <p class="mono pf-kick pf-rv" style="--d:0"><i></i>${esc(kick)}</p>
          <h2 class="pf-name">${letters(p.name)}</h2>
          <p class="pf-role pf-rv" style="--d:380">${esc(p.title)}</p>
          ${p.bio ? `<p class="pf-bio pf-rv" style="--d:460">${esc(p.bio)}</p>` : ''}
          ${(p.skills || []).length ? `<ul class="pf-skills pf-rv" style="--d:540">${p.skills.map((x) => `<li>${esc(x)}</li>`).join('')}</ul>` : ''}
          <dl class="pf-facts pf-rv" style="--d:620">
            <div><dt>Team</dt><dd>${p === CEO ? 'All teams' : esc(g && d ? `${d.short || d.name} · ${g.name}` : d ? d.name : '')}</dd></div>
            <div><dt>Reports to</dt><dd>${esc(reportsTo(p))}</dd></div>
            <div><dt>Office</dt><dd>${OFFICE[p.office] || ''}</dd></div>
          </dl>
          ${p.linkedin ? `<a class="pf-li pf-rv" style="--d:700" href="${esc(p.linkedin)}" target="_blank" rel="noopener">LinkedIn ↗</a>` : ''}
        </div>`;
      return el;
    }
    function renderStrip() {
      const groups = [{ name: 'Leadership', ps: [CEO] }, ...depts.map((d) => ({ name: d.short || d.name, ps: peopleOf(d) })).filter((g) => g.ps.length)];
      ORDER = groups.flatMap((g) => g.ps.map((q) => q.i));
      strip.innerHTML = groups.map((g) => `<div class="pf-sg"><span class="pf-sg-name">${esc(g.name)}</span><div class="pf-sg-faces">${g.ps.map((q) => `<button type="button" class="pf-sf" data-pid="${q.i}" style="--c:${q.c}" aria-label="${esc(q.name)}">${tile(q)}</button>`).join('')}</div></div>`).join('');
      sfs = $$('.pf-sf', strip);
      sfs.forEach((b) => {
        const i = +b.dataset.pid;
        b.addEventListener('pointerenter', (e) => { if (e.pointerType !== 'mouse') return; clearTimeout(swT); swT = setTimeout(() => go(i), 80); });
        b.addEventListener('pointerleave', () => clearTimeout(swT));
        b.addEventListener('click', () => { clearTimeout(swT); go(i); });
      });
    }
    renderStrip();
    const mark = () => { sfs.forEach((b) => b.classList.toggle('on', +b.dataset.pid === cur)); countEl.textContent = `${String(ORDER.indexOf(cur) + 1).padStart(2, '0')} / ${String(ORDER.length).padStart(2, '0')}`; };
    // a clip shaped like a face's circle, or a small circle in the middle when the face isn't on screen
    function tileClip(node) {
      const W = innerWidth, H = innerHeight;
      const r = node ? node.getBoundingClientRect() : { left: W / 2 - 40, top: H / 2 - 40, right: W / 2 + 40, bottom: H / 2 + 40, width: 80, height: 80 };
      const rad = Math.min(r.width, r.height) * 0.5;
      return `inset(${r.top.toFixed(1)}px ${(W - r.right).toFixed(1)}px ${(H - r.bottom).toFixed(1)}px ${r.left.toFixed(1)}px round ${rad.toFixed(1)}px)`;
    }
    const live = (el) => requestAnimationFrame(() => requestAnimationFrame(() => el.classList.add('live')));

    // open: the page grows out of the face's circle until it fills the screen
    function show(i, node) {
      if (open) return go(i);
      if (busy) return;
      busy = true;
      open = true;
      cur = i;
      stage.innerHTML = '';
      const el = layer(P[i]);
      stage.append(el);
      fp.hidden = false;
      lock(true);
      mark();
      const done = () => { busy = false; };
      if (reduce) { el.classList.add('live'); done(); return; }
      stage.animate([{ clipPath: tileClip(node) }, { clipPath: 'inset(0px 0px 0px 0px round 0px)' }], { duration: 460, easing: EASEW }).finished.then(done, done);
      $$('.pf-top, .pf-arr, .pf-strip', fp).forEach((c, k) => c.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 300, delay: 220 + k * 30, fill: 'backwards' }));
      $('.pf-hero', el).animate([{ transform: 'translateY(8%) scale(.94)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 620, delay: 80, easing: EASE, fill: 'backwards' });
      live(el);
      $('.pf-back', fp).focus({ preventScroll: true });
    }
    // between people: a wipe with parallax
    function go(i, dirHint) {
      if (!open || i === cur || i < 0) return;
      const dir = dirHint || (ORDER.indexOf(i) > ORDER.indexOf(cur) ? 1 : -1);
      cur = i;
      mark();
      const old = [...stage.children], el = layer(P[i]);
      stage.append(el);
      if (reduce) { old.forEach((o) => o.remove()); el.classList.add('live'); return; }
      old.forEach((o) => {
        o.getAnimations({ subtree: true }).forEach((a) => a.cancel());
        o.animate([{ opacity: 1, transform: 'none' }, { opacity: 0, transform: `translateX(${-dir * 6}vw)` }], { duration: 360, easing: EASEW, fill: 'forwards' }).finished.then(() => o.remove(), () => o.remove());
      });
      el.animate([{ clipPath: dir > 0 ? 'inset(0 0 0 100%)' : 'inset(0 100% 0 0)' }, { clipPath: 'inset(0 0 0 0)' }], { duration: 420, easing: EASEW });
      $('.pf-hero', el).animate([{ transform: `translateX(${dir * 10}vw)` }, { transform: 'none' }], { duration: 580, easing: EASE });
      $('.pf-word', el).animate([{ transform: `translateX(${dir * 22}vw)` }, { transform: 'none' }], { duration: 620, easing: EASE });
      live(el);
    }
    // close: the page shrinks back into the face it came from
    function hide() {
      if (!open || busy) return;
      busy = true;
      const node = nodes[cur], r = node.getBoundingClientRect();
      const seen = !node.classList.contains('off') && r.bottom > 0 && r.top < innerHeight;
      const end = () => {
        fp.hidden = true;
        stage.innerHTML = '';
        stage.getAnimations().forEach((a) => a.cancel());
        $$('.pf-top, .pf-arr, .pf-strip', fp).forEach((c) => c.getAnimations().forEach((a) => a.cancel()));
        lock(false);
        open = false;
        busy = false;
        highlight(null);
        if (seen) node.focus({ preventScroll: true });
        cur = -1;
      };
      if (reduce) { end(); return; }
      stage.animate([{ clipPath: 'inset(0px 0px 0px 0px round 0px)' }, { clipPath: tileClip(seen ? node : null) }], { duration: 360, easing: EASEW, fill: 'forwards' }).finished.then(end, end);
      $$('.pf-top, .pf-arr, .pf-strip', fp).forEach((c) => c.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 180, fill: 'forwards' }));
    }
    const step = (k) => go(ORDER[(ORDER.indexOf(cur) + k + ORDER.length) % ORDER.length], k);

    // the chart: rest on a face (its circle fills with colour), or click it
    nodes.forEach((n) => {
      const i = +n.dataset.pid;
      n.addEventListener('pointerenter', (e) => {
        if (e.pointerType !== 'mouse' || open) return;
        clearTimeout(armT);
        highlight(i);
        n.classList.add('arming');
        armT = setTimeout(() => { n.classList.remove('arming'); show(i, n); }, 340);
      });
      n.addEventListener('pointerleave', () => { clearTimeout(armT); n.classList.remove('arming'); if (!open) highlight(null); });
      n.addEventListener('click', () => { clearTimeout(armT); n.classList.remove('arming'); show(i, n); });
    });
    fp.addEventListener('click', (e) => {
      if (e.target.closest('[data-pf-close]')) return hide();
      const g = e.target.closest('[data-pf-go]');
      if (g) step(+g.dataset.pfGo);
    });
    addEventListener('keydown', (e) => {
      if (!open) return;
      if (e.key === 'Escape') hide();
      if (e.key === 'ArrowRight') step(1);
      if (e.key === 'ArrowLeft') step(-1);
    });
    // scrolling while a profile is open closes it; the page underneath doesn't move
    let wheelSum = 0, wheelT = 0;
    fp.addEventListener('wheel', (e) => {
      e.stopPropagation();
      if (e.target.closest('.pf-strip')) return;
      wheelSum += Math.abs(e.deltaY);
      clearTimeout(wheelT);
      wheelT = setTimeout(() => { wheelSum = 0; }, 300);
      if (wheelSum > 140) { wheelSum = 0; hide(); }
    }, { passive: true });
    fp.addEventListener('touchmove', (e) => e.stopPropagation(), { passive: true });
  }
})();
