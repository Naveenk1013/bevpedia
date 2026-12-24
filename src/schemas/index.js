/**
 * Structured Data (JSON-LD) Templates for Bevpedia — SEO, GEO & AEO
 *
 * Uses a single canonical Organization @id ("https://bevpedia.in/#organization")
 * defined in index.html, valid Schema.org types (no invalid Product errors on
 * encyclopedia entries), accurate route URLs, and en-IN language tags.
 */

const SITE_URL = 'https://bevpedia.in';
const DEFAULT_LOGO = `${SITE_URL}/logo.png`;
const ORG_REF = { '@id': `${SITE_URL}/#organization` };

const toSlug = (item) =>
  item.slug ||
  (item.name || item.term || item.title || '')
    .toLowerCase()
    .trim()
    .replace(/[^\w\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-');

// ============ COCKTAIL / MOCKTAIL PAGE SCHEMA ============
export const cocktailSchema = (cocktail) => {
  const slug = toSlug(cocktail);
  const url = `${SITE_URL}/beverages/${slug}`;

  return {
    '@context': 'https://schema.org',
    '@type': 'Recipe',
    name: cocktail.name,
    description:
      cocktail.description ||
      cocktail.history?.slice(0, 160) ||
      `Professional recipe and guide for ${cocktail.name}.`,
    image: cocktail.image || DEFAULT_LOGO,
    url,
    inLanguage: 'en-IN',
    author: ORG_REF,
    publisher: ORG_REF,
    prepTime: 'PT5M',
    cookTime: 'PT0M',
    totalTime: 'PT5M',
    recipeYield: cocktail.servings || '1 serving',
    recipeCategory: cocktail.category || 'Beverage',
    recipeCuisine: 'International',
    recipeIngredient:
      cocktail.ingredients?.map((ing) =>
        typeof ing === 'string'
          ? ing
          : `${ing.amount || ''} ${ing.unit || ''} ${ing.name || ''}`.trim()
      ) || [],
    recipeInstructions:
      cocktail.instructions?.map((step, idx) => ({
        '@type': 'HowToStep',
        position: idx + 1,
        text: typeof step === 'string' ? step : step.text || '',
      })) || [],
    keywords: cocktail.keywords || `${cocktail.name}, beverage recipe, bartending, mixology`,
  };
};

// ============ SPIRIT PAGE SCHEMA (Article — avoids invalid Product warnings) ============
export const spiritSchema = (spirit) => {
  const slug = toSlug(spirit);
  const url = `${SITE_URL}/spirits/${slug}`;

  return {
    '@context': 'https://schema.org',
    '@type': 'Article',
    headline: `${spirit.name} — Spirits Encyclopedia`,
    description:
      spirit.description ||
      spirit.tastingNotes?.slice(0, 160) ||
      `Professional guide to ${spirit.name}: production, history, and tasting notes.`,
    image: spirit.image || DEFAULT_LOGO,
    url,
    mainEntityOfPage: { '@type': 'WebPage', '@id': url },
    inLanguage: 'en-IN',
    articleSection: 'Spirits & Distillation',
    author: ORG_REF,
    publisher: ORG_REF,
    keywords: spirit.keywords || `${spirit.name}, ${spirit.subtype || 'spirit'}, distillation, bartending`,
  };
};

// ============ WINE PAGE SCHEMA (Article — fixes /wines/ -> /wine/) ============
export const wineSchema = (wine) => {
  const slug = toSlug(wine);
  const url = `${SITE_URL}/wine/${slug}`;

  return {
    '@context': 'https://schema.org',
    '@type': 'Article',
    headline: `${wine.name} — Wine Encyclopedia`,
    description:
      wine.description ||
      wine.tastingNotes?.slice(0, 160) ||
      `Wine guide covering ${wine.name}, origin, grape variety, and food pairings.`,
    image: wine.image || DEFAULT_LOGO,
    url,
    mainEntityOfPage: { '@type': 'WebPage', '@id': url },
    inLanguage: 'en-IN',
    articleSection: 'Wine & Viticulture',
    author: ORG_REF,
    publisher: ORG_REF,
    keywords: wine.keywords || `${wine.name}, ${wine.type || 'wine'}, viticulture, sommelier`,
  };
};

// ============ BEER PAGE SCHEMA (Article — fixes /beers/ -> /beer/) ============
export const beerSchema = (beer) => {
  const slug = toSlug(beer);
  const url = `${SITE_URL}/beer/${slug}`;

  return {
    '@context': 'https://schema.org',
    '@type': 'Article',
    headline: `${beer.name} — Beer Guide`,
    description:
      beer.description ||
      beer.tastingNotes?.slice(0, 160) ||
      `Beer style guide for ${beer.name}, including ABV, IBU, origin, and pairings.`,
    image: beer.image || DEFAULT_LOGO,
    url,
    mainEntityOfPage: { '@type': 'WebPage', '@id': url },
    inLanguage: 'en-IN',
    articleSection: 'Beer & Brewing',
    author: ORG_REF,
    publisher: ORG_REF,
    keywords: beer.keywords || `${beer.name}, ${beer.style || 'beer'}, brewing, hops, malt`,
  };
};

// ============ ARTICLE PAGE SCHEMA ============
export const articleSchema = (article) => {
  const slug = toSlug(article);
  const url = article.url || `${SITE_URL}/articles/${slug}`;

  return {
    '@context': 'https://schema.org',
    '@type': 'Article',
    headline: article.title,
    description: article.description || article.summary,
    image: article.image || DEFAULT_LOGO,
    inLanguage: 'en-IN',
    author: {
      '@type': 'Person',
      name: article.author || 'Naveen Kumar',
    },
    datePublished: article.publishedDate || new Date().toISOString().split('T')[0],
    dateModified: article.updatedDate || article.publishedDate || new Date().toISOString().split('T')[0],
    publisher: ORG_REF,
    mainEntityOfPage: {
      '@type': 'WebPage',
      '@id': url,
    },
    keywords: article.keywords || 'beverage, hospitality, education',
  };
};

// ============ GLOSSARY TERM PAGE SCHEMA ============
export const glossarySchema = (term) => {
  const slug = toSlug(term);
  const url = `${SITE_URL}/glossary/${slug}`;

  return {
    '@context': 'https://schema.org',
    '@type': 'DefinedTerm',
    name: term.term,
    description: term.definition,
    url,
    inLanguage: 'en-IN',
    inDefinedTermSet: `${SITE_URL}/glossary`,
  };
};

// ============ GLOSSARY SET SCHEMA (AEO) ============
export const definedTermSetSchema = (terms = []) => ({
  '@context': 'https://schema.org',
  '@type': 'DefinedTermSet',
  name: 'Bevpedia Bar & Beverage Glossary',
  description: 'A–Z glossary of bartending, mixology, spirits, wine, beer, and hospitality terminology.',
  url: `${SITE_URL}/glossary`,
  inLanguage: 'en-IN',
  hasDefinedTerm: terms.slice(0, 50).map((t) => ({
    '@type': 'DefinedTerm',
    name: t.term,
    description: t.definition,
    url: `${SITE_URL}/glossary/${toSlug(t)}`,
  })),
});

// ============ TECHNIQUE PAGE SCHEMA ============
export const techniqueSchema = (technique) => ({
  '@context': 'https://schema.org',
  '@type': 'HowTo',
  name: technique.name,
  description: technique.description,
  image: technique.image || DEFAULT_LOGO,
  inLanguage: 'en-IN',
  step:
    technique.steps?.map((step, idx) => ({
      '@type': 'HowToStep',
      position: idx + 1,
      text: typeof step === 'string' ? step : step.text || '',
    })) || [],
  tool: technique.tools || [],
  totalTime: technique.duration || undefined,
});

// ============ QUIZ / MOCK TEST SCHEMA (AEO) ============
export const quizSchema = ({ name, description, url, questionCount }) => ({
  '@context': 'https://schema.org',
  '@type': 'Quiz',
  name,
  description,
  url: url.startsWith('http') ? url : `${SITE_URL}${url}`,
  inLanguage: 'en-IN',
  educationalLevel: 'Higher Education',
  provider: ORG_REF,
  ...(questionCount ? { numberOfQuestions: questionCount } : {}),
});

// ============ BREADCRUMB SCHEMA ============
export const breadcrumbSchema = (items) => ({
  '@context': 'https://schema.org',
  '@type': 'BreadcrumbList',
  itemListElement: items.map((item, idx) => ({
    '@type': 'ListItem',
    position: idx + 1,
    name: item.name,
    item: item.url.startsWith('http') ? item.url : `${SITE_URL}${item.url}`,
  })),
});

// ============ FREQUENTLY ASKED QUESTIONS (AEO) ============
export const faqSchema = (faqs) => ({
  '@context': 'https://schema.org',
  '@type': 'FAQPage',
  mainEntity: faqs.map((faq) => ({
    '@type': 'Question',
    name: faq.question,
    acceptedAnswer: {
      '@type': 'Answer',
      text: faq.answer,
    },
  })),
});
