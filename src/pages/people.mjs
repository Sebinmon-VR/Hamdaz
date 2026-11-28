import { careers, people } from '../data.mjs';
import { content, head, bar, contactSection, tlink } from '../components.mjs';
import { ldScript, breadcrumbNode } from '../blocks.mjs';

// Our People: the organisation chart; resting on (or clicking) a face opens that person's full-page profile.
//
// The chart comes from the Hamdaz ERP (hamdaz-2.0, HR -> Organisation). HR arranges it there, writes each
// person's details, makes their cut-out photo, and presses Publish. assets/js/people.js then reads
// GET {careers.api}/careers/people every time the page loads, so a Publish needs no rebuild of this site.
// The build reads it too, so the page has the real team without JavaScript and for search engines.
// Until the ERP has a published chart, the copy in src/data.mjs (people: the September 2026 organogram)
// stands in. people.sample marks stock sample data: while it is true the page stays out of search.
// PEOPLE_API (local builds only) points the chart at another copy of the feed, e.g. the ERP's draft preview.
const api = process.env.PEOPLE_API || careers.api;

async function fromErp() {
  try {
    const r = await fetch(`${api}/careers/people`, { signal: AbortSignal.timeout(8000) });
    if (!r.ok) return null;
    const d = await r.json();
    if (!Array.isArray(d.people) || !d.people.some((p) => p.level === 2)) return null;
    return {
      teams: d.teams.map((t) => ({ id: t.key, name: t.name, short: t.short, parent: t.parent ?? null, office: t.office ?? null, note: t.note ?? null })),
      list: d.people.map((p) => ({
        img: p.photo || null, name: p.name, title: p.title, team: p.team, office: p.office, level: p.level,
        colour: p.colour, bio: p.bio, skills: p.skills || [], linkedin: p.linkedin || null,
      })),
    };
  } catch {
    return null;
  }
}

const live = await fromErp();
const chartData = live ?? { teams: people.teams, list: people.list };
const teamName = (id) => chartData.teams.find((t) => t.id === id)?.name ?? '';
const office = { ad: 'Abu Dhabi', in: 'Kerala' };
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');

// a short dark band instead of the full-screen hero, so the chart is on the first screen
const hero = `<section class="page-hero pp-hero" data-dark>
  <div class="pp-hero-glow" aria-hidden="true"></div>
  <div class="page-hero-inner">
    <p class="mono crumbs"><a href="index.html">Home</a> <span aria-hidden="true">/</span> <a href="about.html">Who We Are</a> <span aria-hidden="true">/</span> Our People</p>
    <div class="pp-hero-row">
      <h1 class="display" data-split>Our People</h1>
      <p class="lead" data-reveal>The team behind every Hamdaz project: <span data-pp-count>${chartData.list.length}</span> people in Abu Dhabi and Kerala, under one CEO.</p>
    </div>
  </div>
</section>`;

const chart = `<section class="sec pp-sec">
  <div class="wrap">
    ${bar({ idx: '01', label: 'The team', meta: 'UAE — India' })}
    <div class="pp-chart pre" data-people data-api="${esc(api)}">
      <ul class="pp-list">${chartData.list.map((p) => `<li><b>${esc(p.name)}</b> ${esc(p.title)}${p.team ? `, ${esc(teamName(p.team))}` : ''}, ${office[p.office] ?? ''}</li>`).join('')}</ul>
    </div>
    <p class="pp-hint mono" data-pp-hint>Rest on a face, or click it, to open their profile</p>
  </div>
</section>`;

const join = `<section class="sec">
  <div class="wrap">
    ${head({ idx: '02', label: 'Join the team', title: 'Want to work with us?', text: 'We hire engineers, developers and project people in Abu Dhabi and Kerala.', action: tlink('See open roles', 'careers.html') })}
  </div>
</section>`;

// the full-page profile, filled in by people.js
const overlay = `<div class="pf" id="pf" hidden role="dialog" aria-modal="true" aria-label="Profile">
  <div class="pf-stage" data-pf-stage></div>
  <div class="pf-top"><button type="button" class="pf-back" data-pf-close>← Back to the team</button><span class="mono pf-count" data-pf-count></span></div>
  <button type="button" class="pf-arr prev" data-pf-go="-1" aria-label="Previous person"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5l-7 7 7 7"/></svg></button>
  <button type="button" class="pf-arr next" data-pf-go="1" aria-label="Next person"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 5l7 7-7 7"/></svg></button>
  <nav class="pf-strip" data-pf-strip aria-label="Everyone"></nav>
</div>`;

const data = `<script type="application/json" id="people-data">${JSON.stringify(chartData).replace(/</g, '\\u003c')}</script>`;

export default {
  file: 'people.html',
  path: 'people.html',
  active: 'people',
  fullTitle: 'Our People | Hamdaz Technologies',
  description: 'Meet the Hamdaz Technologies team in the UAE and India: the CEO, the department heads and the people who plan, build and support every project from Abu Dhabi and Kerala.',
  // Out of search and the sitemap while the page shows sample people (see people in src/data.mjs).
  noindex: !live && Boolean(people.sample),
  scripts: ['assets/js/people.js'],
  jsonld: ldScript(breadcrumbNode([['Who We Are', 'about.html'], ['Our People', 'people.html']])),
  body: [hero, content(chart, join, contactSection({ idx: '03' })), overlay, data].join('\n'),
};
