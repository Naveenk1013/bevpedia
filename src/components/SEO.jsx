import { Helmet } from 'react-helmet-async';
import { useLocation } from 'react-router-dom';

/**
 * SEO, GEO & AEO COMPONENT FOR BEVPEDIA
 *
 * Manages per-route title, meta description, canonical URL, Open Graph,
 * Twitter Card, robots directives, breadcrumbs, and page-specific JSON-LD.
 *
 * Note: The global EducationalOrganization + WebSite @graph lives in index.html
 * so crawlers see a single authoritative entity graph without duplicates.
 */

const SITE_URL = 'https://bevpedia.in';
const DEFAULT_IMAGE = `${SITE_URL}/og-card.jpg`;

const SEO = ({
  title,
  description,
  image,
  keywords = '',
  author = 'Bevpedia',
  type = 'website',
  noindex = false,
  structuredData = null, // Single JSON-LD object OR array of JSON-LD objects
  breadcrumbs = [], // Array of { name, item }
  canonical, // Optional manual override
}) => {
  const { pathname } = useLocation();

  // Canonical URL: force lowercase, strip trailing slash (except root)
  const cleanPathname =
    pathname.endsWith('/') && pathname !== '/'
      ? pathname.slice(0, -1)
      : pathname === '/'
        ? ''
        : pathname;

  const canonicalUrl = (canonical || `${SITE_URL}${cleanPathname}`).toLowerCase();

  const fullTitle = title
    ? `${title} | Bevpedia`
    : 'Bevpedia | Professional Beverage Encyclopedia';

  const fullDescription =
    description ||
    'Free forever for all students and educators — a one-of-a-kind hospitality platform with no payments, no subscriptions, no clickbait, and no hidden ads (only one single designated sponsored spot).';

  const fullKeywords =
    keywords ||
    'beverage encyclopedia, cocktails, mocktails, spirits, wine, beer, bartending techniques, hospitality education, WSET, NCHMCT JEE, NHTET';

  const shareImage = image || DEFAULT_IMAGE;

  const robotsContent = noindex
    ? 'noindex, nofollow'
    : 'index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1';

  const schemaList = Array.isArray(structuredData)
    ? structuredData.filter(Boolean)
    : structuredData
      ? [structuredData]
      : [];

  return (
    <Helmet>
      <html lang="en-IN" />

      {/* ========== ESSENTIAL META TAGS ========== */}
      <title>{fullTitle}</title>
      <meta name="description" content={fullDescription} />
      <meta name="keywords" content={fullKeywords} />
      <meta name="author" content={author} />

      {/* ========== ROBOTS & CANONICAL ========== */}
      <meta name="robots" content={robotsContent} />
      <link rel="canonical" href={canonicalUrl} />

      {/* ========== OPEN GRAPH (FACEBOOK / WHATSAPP / LINKEDIN) ========== */}
      <meta property="og:type" content={type} />
      <meta property="og:locale" content="en_IN" />
      <meta property="og:url" content={canonicalUrl} />
      <meta property="og:title" content={fullTitle} />
      <meta property="og:description" content={fullDescription} />
      <meta property="og:image" content={shareImage} />
      <meta property="og:image:alt" content={fullTitle} />
      <meta property="og:image:width" content="1200" />
      <meta property="og:image:height" content="630" />
      <meta property="og:site_name" content="Bevpedia" />

      {/* ========== TWITTER / X CARD ========== */}
      <meta name="twitter:card" content="summary_large_image" />
      <meta name="twitter:url" content={canonicalUrl} />
      <meta name="twitter:title" content={fullTitle} />
      <meta name="twitter:description" content={fullDescription} />
      <meta name="twitter:image" content={shareImage} />

      {/* ========== PAGE-SPECIFIC STRUCTURED DATA (JSON-LD) ========== */}
      {schemaList.map((schema, idx) => (
        <script key={`ld-${idx}`} type="application/ld+json">
          {JSON.stringify(schema)}
        </script>
      ))}

      {/* ========== BREADCRUMB SCHEMA ========== */}
      {breadcrumbs.length > 0 && (
        <script type="application/ld+json">
          {JSON.stringify({
            '@context': 'https://schema.org',
            '@type': 'BreadcrumbList',
            itemListElement: [
              {
                '@type': 'ListItem',
                position: 1,
                name: 'Home',
                item: SITE_URL,
              },
              ...breadcrumbs.map((bc, index) => ({
                '@type': 'ListItem',
                position: index + 2,
                name: bc.name,
                item: bc.item.startsWith('http') ? bc.item : `${SITE_URL}${bc.item}`,
              })),
            ],
          })}
        </script>
      )}
    </Helmet>
  );
};

export default SEO;
