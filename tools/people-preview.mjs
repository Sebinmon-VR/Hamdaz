// Our People, locally: builds the site with the (switched off) Our People page on, pointed at the ERP's
// draft preview, and serves it on http://localhost:8081/people.html. `npm run people`
//
// Start the ERP side first, in the ERP backend: `python scripts/org_preview.py` (HR's unpublished draft,
// read-only, on http://127.0.0.1:8790). Without it the page falls back to the copy in src/data.mjs.
//
// The settings live only in this process, so nothing leaks into a later `npm run dist` in the same
// terminal. Do not deploy what this builds: run `npm run dist` before any deploy (it removes people.html
// again while people.show is off).
process.env.SHOW_PEOPLE = '1';
process.env.PEOPLE_API ||= 'http://127.0.0.1:8790';
process.env.PORT ||= '8081';
if (!process.argv.includes('--serve')) process.argv.push('--serve');
console.log(`  Our People preview: chart data from ${process.env.PEOPLE_API}`);
await import('../build.mjs');
