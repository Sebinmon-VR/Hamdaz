import { site, services, categories, serviceBySlug, areaUrl, supplyUrl } from '../data.mjs';
import { icon } from '../icons.mjs';
import { pageHero, content, head, tlink, pad2, svcCard, supplyCard, techStrip, contactSection } from '../components.mjs';
import { supply, supplyAreas, supplyItems } from '../content/capabilities.mjs';
import { ldScript, orgNode, breadcrumbNode } from '../blocks.mjs';

const hero = pageHero({ crumb: 'What We Do', eyebrow: 'Services', title: 'What We Do', text: 'AI, cloud, cybersecurity, MCC-certified ELV and security systems, audio visual, networking and software development, delivered across the UAE from Abu Dhabi, with industrial supply beside them.', hero: 'layers' });

// One section per category (data.mjs categories), then the industrial supply ranges (capabilities.mjs), with quick
// links to each at the top. Each card opens the service's own page (service/<slug>/); the row keeps the old anchor
// (services.html#<slug>), which main.js forwards to that page.
let n = 0;
const row = (s) => `
      <li class="svc-row" id="${s.slug}">
        ${svcCard(s, n++)}
      </li>`;

const intro = `<section class="sec cat-intro">
  <div class="wrap">
    ${head({ idx: '01', label: 'Services', meta: `${services.length} services · ${categories.length} areas · ${supplyAreas.length} supply ranges`, title: 'Everything we do, in one place', text: 'Pick an area to jump to it, or open a service for everything it includes.' })}
    <nav class="cat-nav" aria-label="Service areas"><ul>${categories.map((c) => `<li><a href="#${c.id}">${icon(c.icon)}<span>${c.title}</span><b>${pad2(c.services.length)}</b></a></li>`).join('')}</ul></nav>
    <p class="sp-label cat-nav-label"><a href="#supply">${supply.title}</a></p>
    <nav class="cat-nav cat-nav--4" aria-label="${supply.title}"><ul>${supplyAreas.map((a) => `<li><a href="${supplyUrl(a.id)}">${icon(a.icon)}<span>${a.title}</span><b>${pad2(supplyItems(a).length)}</b></a></li>`).join('')}</ul></nav>
  </div>
</section>`;

const list = categories.map((c, ci) => `<section class="sec cat-sec" id="${c.id}">
  <div class="wrap">
    ${head({ idx: pad2(ci + 2), label: c.title, meta: `${c.services.length} services`, title: c.title, text: c.text, action: tlink(`About ${c.title}`, areaUrl(c.id)) })}
    <ol class="svc-grid">${c.services.map((slug) => row(serviceBySlug[slug])).join('')}
    </ol>
  </div>
</section>`).join('\n');

// the industrial supply ranges, as cards like the services above; each opens its own page (supply/<id>/)
const supplySec = `<section class="sec cat-sec" id="supply">
  <div class="wrap">
    ${head({ idx: pad2(categories.length + 2), label: supply.title, meta: `${supplyAreas.length} ranges`, title: supply.title, text: supply.text })}
    <ol class="svc-grid">${supplyAreas.map((a, i) => `
      <li>${supplyCard(a, i)}</li>`).join('')}
    </ol>
  </div>
</section>`;

export default {
  file: 'services.html',
  path: 'services.html',
  active: 'services',
  earth: true,
  modules: ['assets/js/svc-live.js'],
  fullTitle: 'IT, AI, Cybersecurity, ELV & AV Services in Abu Dhabi | Hamdaz',
  description: `${services.length} services across AI, cloud, cybersecurity, MCC-certified CCTV and ELV, AV, networking, software and IT staffing, plus industrial supply, from Abu Dhabi.`,
  jsonld: ldScript(orgNode(), breadcrumbNode([['What We Do', 'services.html']])),
  body: [hero, content(intro, list, supplySec, techStrip(), contactSection({ idx: pad2(categories.length + 3) }))].join('\n'),
};
