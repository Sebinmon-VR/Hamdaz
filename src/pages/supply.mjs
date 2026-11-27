// One page per industrial supply range at /supply/<id>/ (src/content/capabilities.mjs supplyAreas): overview,
// what we supply, how an order runs, FAQs, the other ranges and contact.
import { site, contact, supplyUrl, supplyHub, waLink, isoValidTo } from '../data.mjs';
import { pageHero, content, head, btn, tlink, tone, pad2, capList, capFocus, supplyImg, supplyLive, contactSection } from '../components.mjs';
import { supply, supplyAreas, supplyItems } from '../content/capabilities.mjs';
import { icon } from '../icons.mjs';
import { ldScript, orgNode, breadcrumbNode, faqNode, crumbTrail, prose, numbered, faqList, ORG_ID } from '../blocks.mjs';

// beside the overview: what stands behind every order (true of the company, not of one range)
const why = [
  ['ISO 9001 · 14001 · 45001', `Quality, environmental and occupational health &amp; safety management, certified by Bureau Veritas (valid to ${isoValidTo}).`],
  ['ICV certified · ADNOC supplier', 'A registered ADNOC supplier with an In-Country Value certificate, based in Abu Dhabi.'],
  ['One supplier, many ranges', 'Industrial supply alongside IT, cybersecurity, ELV and audio visual, from one accountable team.'],
];

// the questions every range shares, after its own (capabilities.mjs faqs); only what the site already states
const office = contact.offices[0];
const sharedFaqs = [
  ['How do I request a quotation?', `Send your item list, part numbers or material request through our contact form, by email to ${contact.email}, on WhatsApp or by phone on ${office.phones[0].label}. Include the quantities and the delivery location, and we will come back to you with a quotation.`],
  ['How long does delivery take?', 'It depends on the item, the quantity and whether it is in stock. Every quotation gives the delivery time for each item, and we tell you at once if an item has a long lead time. If your requirement is urgent, say so when you send it.'],
  ['Which brands and manufacturers do you supply?', 'We source to your specification. If your material request names a manufacturer or part number, we quote for that item. Where an equivalent is acceptable, we can offer alternatives for your approval before you order.'],
  ['Can you provide certificates and documents with the items?', 'Tell us which documents you need when you ask for a quotation, such as test certificates, certificates of conformity, certificates of origin or datasheets. The quotation confirms which documents come with each item.'],
  ['Where are you based, and do you deliver outside Abu Dhabi?', 'Our office is in Millennium Tower on Hamdan Street, Abu Dhabi, and we work with organisations across the UAE. Tell us where the items are needed and the quotation confirms the delivery arrangements.'],
  ['Are you a registered ADNOC supplier?', 'Yes. Hamdaz is a registered ADNOC supplier with an In-Country Value (ICV) certificate. We are also certified to ISO 9001 (quality), ISO 14001 (environment) and ISO 45001 (occupational health and safety) by Bureau Veritas.'],
  ['Do you also work on IT, security and ELV systems?', 'Yes. Alongside industrial supply, Hamdaz designs, installs and supports IT infrastructure, cybersecurity, MCC-certified CCTV and ELV systems, audio visual and networking, so one partner can cover both.'],
];

export default supplyAreas.map((a) => {
  const url = supplyUrl(a.id);
  const items = supplyItems(a);
  const others = supplyAreas.filter((x) => x !== a);
  const crumbs = [['What We Do', 'services.html'], [supply.title, supplyHub], [a.title, url]];
  const ask = encodeURIComponent(`${a.title} supply`);
  const faqs = [...(a.faqs || []), ...sharedFaqs];

  const hero = pageHero({ crumb: crumbTrail(crumbs.slice(0, -1).concat([[a.title]])), eyebrow: supply.title, title: a.h1, text: a.lead, hero: 'layers' });

  const overview = `<section class="sec sp-sec">
  <div class="wrap">
    ${head({ idx: '01', label: 'Overview', meta: supply.title, title: a.title })}
    <div class="sp-ov">
      <div class="sp-ov-text">
        ${prose(a.intro)}
        <div class="sp-actions" data-reveal>
          ${btn('Request a quotation', `contact.html?about=${ask}`, { magnetic: true })}
          ${btn('WhatsApp', waLink(`Hello Hamdaz, I would like a quotation for ${a.title} products.`), { variant: 'ghost', ic: 'whatsapp', ext: true })}
        </div>
      </div>
      <aside class="sp-side">
        <figure class="sp-media" data-reveal>${tone(supplyImg(a), `${a.title} supply by Hamdaz Technologies, Abu Dhabi`, 1200, 800, supplyLive[a.id] ? ` data-live="${supplyLive[a.id]}"` : '')}</figure>
        <p class="sp-kh">Why Hamdaz</p>
        <ul class="sp-points">${why.map(([t, d]) => `<li data-reveal><h3>${t}</h3><p>${d}</p></li>`).join('')}</ul>
      </aside>
    </div>
  </div>
</section>`;

  // the product lines; a range with several groups (HSE & Safety) shows each under its own heading
  const grouped = a.groups.length > 1;
  const range = `<section class="sec sp-sec" id="products">
  <div class="wrap">
    ${head({ idx: '02', label: 'What we supply', meta: `${items.length} product lines`, title: 'What we supply' })}
    ${grouped
      ? `<div class="cap-groups">${a.groups.map((g, i) => `<div class="cap-group">
      <h3 class="cap-h"><span class="mono">${pad2(i + 1)}</span>${g.title}<b class="mono">${g.items.length}</b></h3>
      ${capList(g.items, 3)}
    </div>`).join('\n    ')}</div>`
      : capList(items, 3)}
    ${capFocus(a.focus)}
  </div>
</section>`;

  const order = `<section class="sec sp-sec">
  <div class="wrap">
    ${head({ idx: '03', label: 'How to order', meta: `${supply.steps.length} steps`, title: 'From your requirement to delivery', text: 'Send us an item list, part numbers or a full material request, and we take it from there.' })}
    ${numbered(supply.steps, 'sp-steps')}
  </div>
</section>`;

  const questions = `<section class="sec sp-sec">
  <div class="wrap">
    ${head({ idx: '04', label: 'FAQs', meta: `${faqs.length} questions`, title: `${a.title}: common questions` })}
    ${faqList(faqs)}
  </div>
</section>`;

  const more = `<section class="sec sp-sec">
  <div class="wrap">
    ${head({ idx: '05', label: supply.title, meta: `${supplyAreas.length} ranges`, title: 'Other supply ranges', action: tlink('All services', 'services.html') })}
    <nav class="cat-nav" aria-label="Other supply ranges"><ul>${others.map((o) => `<li><a href="${supplyUrl(o.id)}">${icon(o.icon)}<span>${o.title}</span><b>${pad2(supplyItems(o).length)}</b></a></li>`).join('')}</ul></nav>
  </div>
</section>`;

  const jsonld = ldScript(
    {
      '@type': 'CollectionPage',
      '@id': `${site.url}/${url}#page`,
      name: a.h1,
      description: a.seoDescription,
      url: `${site.url}/${url}`,
      image: `${site.url}/${supplyImg(a, 'jpg')}`,
      about: { '@id': ORG_ID },
      mainEntity: { '@type': 'ItemList', name: `${a.title}: what we supply`, itemListElement: items.map((name, i) => ({ '@type': 'ListItem', position: i + 1, name })) },
    },
    orgNode(),
    // the hub is a section of What We Do (services.html#supply), so the structured trail leaves it out
    breadcrumbNode([crumbs[0], crumbs[2]]),
    faqNode(faqs),
  );

  return {
    file: `${url}index.html`,
    path: url,
    active: 'services',
    earth: true,
    modules: ['assets/js/svc-live.js'],
    bodyClass: 'page-detail',
    fullTitle: `${a.seoTitle} | Hamdaz`,
    description: a.seoDescription,
    image: `${site.url}/${supplyImg(a, 'jpg')}`,
    jsonld,
    body: [hero, content(overview, range, order, questions, more, contactSection({ idx: '06' }))].join('\n'),
  };
});
