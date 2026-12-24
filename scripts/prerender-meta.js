#!/usr/bin/env node

/**
 * Build-Time Per-Route Meta & Open Graph Prerenderer for Bevpedia.in
 *
 * Runs after `vite build` and generates `dist/<route>/index.html` for all
 * static hubs, legal pages, and dynamic encyclopedia entries so WhatsApp,
 * LinkedIn, X/Twitter, Discord, Googlebot, and AI crawlers receive exact
 * per-page <title>, <meta>, <link rel="canonical">, and Open Graph cards
 * without needing to execute JavaScript.
 */

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const SITE_URL = 'https://bevpedia.in';
const DEFAULT_IMAGE = `${SITE_URL}/og-card.jpg`;
const DIST_DIR = path.join(__dirname, '../dist');
const BASE_HTML_PATH = path.join(DIST_DIR, 'index.html');

function escapeHtml(str = '') {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/"/g, '&quot;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

function generateSlug(name = '') {
  return String(name)
    .toLowerCase()
    .trim()
    .replace(/[^\w\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-');
}

function truncate(text = '', max = 160) {
  const clean = String(text).replace(/\s+/g, ' ').trim();
  if (clean.length <= max) return clean;
  return `${clean.slice(0, max - 1).trim()}…`;
}

function buildRouteHtml(baseHtml, { routePath, title, description, image }) {
  const cleanRoute = routePath === '/' ? '' : routePath.toLowerCase();
  const canonicalUrl = `${SITE_URL}${cleanRoute}`;
  const fullTitle = escapeHtml(title.includes('Bevpedia') ? title : `${title} | Bevpedia`);
  const safeDesc = escapeHtml(truncate(description, 160));
  const safeImg = escapeHtml(image || DEFAULT_IMAGE);
  const safeUrl = escapeHtml(canonicalUrl);

  let html = baseHtml;

  html = html.replace(/<title>[\s\S]*?<\/title>/i, `<title>${fullTitle}</title>`);
  html = html.replace(
    /<meta\s+name="description"\s+content="[^"]*"\s*\/?>/i,
    `<meta name="description" content="${safeDesc}" />`
  );
  html = html.replace(
    /<meta\s+property="og:url"\s+content="[^"]*"\s*\/?>/i,
    `<meta property="og:url" content="${safeUrl}" />`
  );
  html = html.replace(
    /<meta\s+property="og:title"\s+content="[^"]*"\s*\/?>/i,
    `<meta property="og:title" content="${fullTitle}" />`
  );
  html = html.replace(
    /<meta\s+property="og:description"\s+content="[^"]*"\s*\/?>/i,
    `<meta property="og:description" content="${safeDesc}" />`
  );
  html = html.replace(
    /<meta\s+property="og:image"\s+content="[^"]*"\s*\/?>/i,
    `<meta property="og:image" content="${safeImg}" />`
  );
  html = html.replace(
    /<meta\s+name="twitter:title"\s+content="[^"]*"\s*\/?>/i,
    `<meta name="twitter:title" content="${fullTitle}" />`
  );
  html = html.replace(
    /<meta\s+name="twitter:description"\s+content="[^"]*"\s*\/?>/i,
    `<meta name="twitter:description" content="${safeDesc}" />`
  );
  html = html.replace(
    /<meta\s+name="twitter:image"\s+content="[^"]*"\s*\/?>/i,
    `<meta name="twitter:image" content="${safeImg}" />`
  );

  // Inject per-route canonical link right before </head>
  html = html.replace(
    /<\/head>/i,
    `  <link rel="canonical" href="${safeUrl}" />\n  </head>`
  );

  return html;
}

const STATIC_ROUTES = [
  {
    routePath: '/beverages',
    title: 'Cocktails & Mocktails Encyclopedia',
    description: 'Explore 150+ classic and modern cocktail and mocktail recipes with ingredients, glassware, garnish, history, and bar methods.',
  },
  {
    routePath: '/spirits',
    title: 'Spirits & Distillation Encyclopedia',
    description: 'Professional guide to vodka, gin, rum, tequila, whisky, brandy, absinthe, and liqueurs — production, history, and tasting notes.',
  },
  {
    routePath: '/wine',
    title: 'The Wine Encyclopedia & Region Map',
    description: 'Master red, white, rosé, sparkling, and fortified wines with grape varieties, global regions, and sommelier pairing guides.',
  },
  {
    routePath: '/beer',
    title: 'Global Beer Encyclopedia',
    description: 'Explore lagers, IPAs, stouts, wheat beers, Belgian styles, and sours with ABV, IBU, history, and food pairings.',
  },
  {
    routePath: '/techniques',
    title: 'Professional Bartending Techniques',
    description: 'Step-by-step bar techniques: shaking, stirring, muddling, straining, layering, and mixology fundamentals.',
  },
  {
    routePath: '/glossary',
    title: 'Bar & Beverage Glossary A–Z',
    description: '170+ essential hospitality, wine, spirit, and bartending terms explained clearly for students and professionals.',
  },
  {
    routePath: '/wset',
    title: 'WSET Certification Guide & CBT Mock Tests',
    description: 'Master the WSET curriculum with detailed Level 1–4 study guides and free Computer-Based Training (CBT) mock exams.',
  },
  {
    routePath: '/nchmct',
    title: 'NCHMCT JEE & NHTET Academic Hub',
    description: 'Free NCHMCT JEE and NHTET study materials, previous year papers, and simulated CBT mock tests for hotel management aspirants.',
  },
  {
    routePath: '/students',
    title: 'Hospitality Student Hub & Syllabus Notes',
    description: 'University syllabi, semester-wise hospitality notes, and academic resources for hotel management students.',
  },
  {
    routePath: '/food-production',
    title: 'Food Production Study Library',
    description: 'Culinary arts study materials, kitchen fundamentals, and practical hospitality learning resources.',
  },
  {
    routePath: '/notebook',
    title: 'Scholar Notebook',
    description: 'Draft, format, and export hospitality academic notes and research reports.',
  },
  {
    routePath: '/sathi',
    title: 'SATHI AI — Hospitality Study Companion',
    description: 'Ask SATHI AI anything about hotel operations, F&B service, events, tourism, and hospitality management.',
  },
  {
    routePath: '/quiz',
    title: 'Interactive Beverage Knowledge Quiz',
    description: 'Test your knowledge of cocktails, spirits, wine, beer, and bar techniques across customizable difficulty levels.',
  },
  {
    routePath: '/about',
    title: 'About the Creators & Contributors',
    description: 'Meet the hospitality educators, researchers, and industry leaders behind Bevpedia.',
  },
  {
    routePath: '/sponsors',
    title: 'Sponsorship & Industry Partners',
    description: 'Partner with Bevpedia to support open hospitality education and connect with emerging industry talent.',
  },
  {
    routePath: '/legal',
    title: 'Legal Information — Privacy, Terms & Policies',
    description: 'Privacy Policy, Terms of Service, Cookie Policy, Disclaimer, Copyright/DMCA, and Community Guidelines for Bevpedia.in.',
  },
  {
    routePath: '/legal/privacy',
    title: 'Privacy Policy',
    description: 'How Bevpedia collects, uses, stores, and protects your personal information and privacy rights.',
  },
  {
    routePath: '/legal/terms',
    title: 'Terms of Service',
    description: 'Terms and conditions governing access to Bevpedia, its educational resources, SATHI AI, and YAP Community.',
  },
  {
    routePath: '/legal/cookies',
    title: 'Cookie Policy',
    description: 'Information about essential cookies, localStorage, analytics, and advertising technologies used on Bevpedia.',
  },
  {
    routePath: '/legal/disclaimer',
    title: 'Disclaimer & Responsible Drinking',
    description: 'Educational disclaimer, responsible drinking notice, exam preparation notice, and AI accuracy disclaimer.',
  },
  {
    routePath: '/legal/copyright',
    title: 'Copyright & DMCA Policy',
    description: 'Intellectual property ownership, educational fair use, and DMCA takedown procedure for Bevpedia.',
  },
  {
    routePath: '/legal/community-guidelines',
    title: 'Community Guidelines',
    description: 'Expected conduct, 18+ rule, and anti-spam policies for YAP Community on Bevpedia.',
  },
];

async function run() {
  if (!fs.existsSync(BASE_HTML_PATH)) {
    console.error('❌ dist/index.html not found. Run `vite build` first.');
    process.exit(1);
  }

  const baseHtml = fs.readFileSync(BASE_HTML_PATH, 'utf8');
  const routes = [...STATIC_ROUTES];

  const addItems = (items, prefix, buildDesc) => {
    if (!Array.isArray(items)) return;
    for (const item of items) {
      const name = item.name || item.term || item.title;
      const slug = item.slug || generateSlug(name);
      if (!slug || !name) continue;
      routes.push({
        routePath: `${prefix}/${slug}`,
        title: name,
        description: buildDesc(item, name),
        image: item.image && item.image.startsWith('http') ? item.image : DEFAULT_IMAGE,
      });
    }
  };

  const { cocktails } = await import('../src/data/cocktails.js');
  const { mocktails } = await import('../src/data/mocktails.js');
  const { spirits } = await import('../src/data/spirits.js');
  const { wines } = await import('../src/data/wines.js');
  const { beers } = await import('../src/data/beers.js');
  const { glossary } = await import('../src/data/glossary.js');
  const { techniques } = await import('../src/data/techniques.js');
  const { universities } = await import('../src/Notes/data/universities.js');
  const { semesters } = await import('../src/Notes/data/semesters.js');

  addItems(cocktails, '/beverages', (c, name) => c.description || c.history || `${name} cocktail recipe, ingredients, garnish, and preparation method.`);
  addItems(mocktails, '/beverages', (m, name) => m.description || `${name} mocktail recipe, ingredients, and serving guide.`);
  addItems(spirits, '/spirits', (s, name) => s.tastingNotes || s.description || `Professional guide to ${name}: origin, distillation, and tasting notes.`);
  addItems(wines, '/wine', (w, name) => w.tastingNotes || w.description || `Guide to ${name}: grape varieties, origin, tasting notes, and food pairings.`);
  addItems(beers, '/beer', (b, name) => b.tastingNotes || b.description || `Guide to ${name} beer style: ABV, IBU, origin, and pairings.`);
  addItems(glossary, '/glossary', (g, name) => g.definition || `Definition of ${name} in hospitality and beverage service.`);
  addItems(techniques, '/techniques', (t, name) => t.description || `Step-by-step bartending guide for ${name}.`);

  for (const uni of universities) {
    routes.push({
      routePath: `/students/${uni.id}`,
      title: `${uni.shortName || uni.name} Hospitality Notes`,
      description: `Semester-wise hotel management syllabus and study notes for ${uni.name}.`,
    });
  }

  for (const sem of semesters) {
    routes.push({
      routePath: `/students/${sem.universityId}/${sem.id}`,
      title: `${sem.name} Study Notes`,
      description: `Subject notes, units, and downloadable study material for ${sem.name}.`,
    });
  }

  let written = 0;
  for (const r of routes) {
    const cleanRel = r.routePath.replace(/^\/+/, '').toLowerCase();
    if (!cleanRel) continue;
    const outPath = path.join(DIST_DIR, cleanRel, 'index.html');
    fs.mkdirSync(path.dirname(outPath), { recursive: true });
    fs.writeFileSync(outPath, buildRouteHtml(baseHtml, r), 'utf8');
    written++;
  }

  console.log(`✨ Prerendered per-route meta/OG HTML for ${written} routes in dist/`);
}

run().catch((err) => {
  console.error('❌ Prerender meta failed:', err);
  process.exit(1);
});
