import { Link, useParams } from 'react-router-dom';
import {
  Shield,
  FileText,
  Cookie,
  AlertTriangle,
  Copyright,
  Users,
  Mail,
} from 'lucide-react';
import SEO from '../components/SEO';

const LAST_UPDATED = 'December 24, 2026';

const LEGAL_SECTIONS = [
  {
    slug: 'privacy',
    label: 'Privacy Policy',
    icon: Shield,
    seoTitle: 'Privacy Policy | Bevpedia',
    seoDescription:
      'How Bevpedia collects, uses, stores, and protects your personal information, including account data, cookies, advertising, and privacy rights.',
  },
  {
    slug: 'terms',
    label: 'Terms of Service',
    icon: FileText,
    seoTitle: 'Terms of Service | Bevpedia',
    seoDescription:
      'The terms and conditions governing access to and use of Bevpedia, its educational resources, SATHI AI, and YAP Community.',
  },
  {
    slug: 'cookies',
    label: 'Cookie Policy',
    icon: Cookie,
    seoTitle: 'Cookie Policy | Bevpedia',
    seoDescription:
      'Details about the essential cookies, browser localStorage, analytics, and third-party advertising technologies used on Bevpedia.',
  },
  {
    slug: 'disclaimer',
    label: 'Disclaimer',
    icon: AlertTriangle,
    seoTitle: 'Disclaimer & Responsible Drinking | Bevpedia',
    seoDescription:
      'Educational disclaimer, responsible alcohol consumption notice, exam preparation notice, and SATHI AI accuracy disclaimer for Bevpedia.',
  },
  {
    slug: 'copyright',
    label: 'Copyright & DMCA',
    icon: Copyright,
    seoTitle: 'Copyright & DMCA Policy | Bevpedia',
    seoDescription:
      'Intellectual property ownership, permitted educational reuse, attribution guidelines, and copyright takedown procedure for Bevpedia.',
  },
  {
    slug: 'community-guidelines',
    label: 'Community Guidelines',
    icon: Users,
    seoTitle: 'Community Guidelines & Acceptable Use | Bevpedia',
    seoDescription:
      'Expected conduct, 18+ requirement, anti-spam rules, and moderation policies for YAP Community and Bevpedia interactive features.',
  },
];

function PrivacySection() {
  return (
    <section className="legal-section">
      <h2>Privacy Policy</h2>
      <p>
        At <strong>Bevpedia</strong> (accessible at <strong>bevpedia.in</strong>), protecting your
        privacy is a top priority. This Privacy Policy explains what information we collect, why we
        collect it, how it is stored and shared, and the rights available to you under applicable
        privacy laws (including India&rsquo;s Digital Personal Data Protection Act, 2023 (DPDP Act),
        GDPR where applicable, and CCPA/CPRA for California residents).
      </p>

      <h3>1. Information We Collect</h3>
      <ul>
        <li>
          <strong>Account Information (optional):</strong> When you register for SATHI AI history or
          YAP Community, we collect your email address, encrypted password hash, display name,
          optional profile details (username, bio, workplace, location, avatar URL), and an 18+
          age declaration.
        </li>
        <li>
          <strong>User-Generated Content:</strong> Messages you send in YAP Community lounges or
          direct messages, study room participation, and saved SATHI AI conversation history.
        </li>
        <li>
          <strong>Browser Storage &amp; Preferences:</strong> Theme preference (light/dark),
          bookmarked favourite beverages, and authentication tokens stored locally in your browser.
        </li>
        <li>
          <strong>Server &amp; Security Logs:</strong> Standard HTTP metadata such as IP address,
          browser type, referring page, timestamps, and security/firewall logs processed by our
          hosting infrastructure (AWS Amplify / Amazon CloudFront / AWS WAF) to deliver the site and
          block abuse.
        </li>
      </ul>

      <h3>2. How We Use Information</h3>
      <ul>
        <li>To operate, maintain, and secure Bevpedia, user accounts, and community features.</li>
        <li>To save your preferences, favourites, and optional SATHI AI conversation history.</li>
        <li>To prevent spam, harassment, fraud, and unauthorized access.</li>
        <li>To improve educational content, exam resources, and site performance.</li>
        <li>To serve contextual or personalized advertisements through approved ad partners.</li>
      </ul>

      <h3>3. AI Processing (SATHI AI)</h3>
      <p>
        When you submit a prompt to <strong>SATHI AI</strong>, your message text is transmitted over
        HTTPS through our server-side API to our upstream AI inference provider (NVIDIA NIM API) to
        generate a response. Do not share sensitive personal data, passwords, financial details, or
        confidential workplace information inside AI chats.
      </p>

      <h3>4. Third-Party Services &amp; Advertising</h3>
      <p>
        Bevpedia uses third-party partners to host, monetize, and deliver assets, including:
      </p>
      <ul>
        <li><strong>AWS Amplify:</strong> Web hosting, CDN, firewall, authentication, and database.</li>
        <li><strong>Ezoic &amp; Google Advertising Partners:</strong> Third-party vendors that may use cookies and similar technologies to display and measure ads. See our <Link to="/legal/cookies">Cookie Policy</Link> for opt-out choices.</li>
        <li><strong>Cloudinary:</strong> Image hosting and optimization for contributor portraits and media.</li>
        <li><strong>NVIDIA NIM API:</strong> Server-side language model inference for SATHI AI.</li>
      </ul>
      <p>We do <strong>not</strong> sell your personal account credentials or private messages.</p>

      <h3>5. Data Retention &amp; Your Rights</h3>
      <p>
        You may access, update, or permanently delete your profile and associated app data at any
        time through <strong>YAP Profile Settings</strong>. Depending on your jurisdiction, you have
        the right to request access, correction, deletion, withdrawal of consent, or a copy of your
        personal data by contacting us using the details below.
      </p>

      <h3>6. Children&rsquo;s Privacy (18+ Community Policy)</h3>
      <p>
        Because Bevpedia covers alcoholic beverages and includes community messaging, account
        registration and YAP Community are strictly limited to individuals aged <strong>18 or older</strong>.
        We do not knowingly collect personal data from minors. If you believe a minor has submitted
        personal information, please contact us immediately so we can remove it.
      </p>
    </section>
  );
}

function TermsSection() {
  return (
    <section className="legal-section">
      <h2>Terms of Service</h2>
      <p>
        By accessing or using <strong>bevpedia.in</strong> (&ldquo;Bevpedia&rdquo;), you agree to
        these Terms of Service and all applicable laws and regulations. If you do not agree, please
        discontinue use of the site.
      </p>

      <h3>1. Eligibility</h3>
      <p>
        General educational reference pages are intended for hospitality students, educators, and
        professionals. Creating an account, participating in YAP Community, or accessing content
        related to alcoholic beverage consumption requires you to meet the legal age requirement in
        your jurisdiction (minimum 18 years of age for Bevpedia accounts).
      </p>

      <h3>2. Accounts &amp; Security</h3>
      <ul>
        <li>You are responsible for keeping your password confidential and for activity under your account.</li>
        <li>You must provide accurate information and must not impersonate another person or organization.</li>
        <li>We may suspend or terminate accounts that violate these Terms or our <Link to="/legal/community-guidelines">Community Guidelines</Link>.</li>
      </ul>

      <h3>3. Permitted Use License</h3>
      <p>
        Bevpedia grants you a limited, non-exclusive, revocable license to access and use our
        educational materials for personal study, classroom reference, and non-commercial use with
        proper attribution. You may not:
      </p>
      <ul>
        <li>Scrape, mirror, or republish substantial portions of the site for commercial competing products.</li>
        <li>Attempt to bypass authentication, Row Level Security, rate limits, or firewall protections.</li>
        <li>Upload malicious code, spam, or unlawful content through any form or API endpoint.</li>
      </ul>

      <h3>4. User-Generated Content</h3>
      <p>
        You retain ownership of content you post in YAP Community, while granting Bevpedia a
        non-exclusive, royalty-free license to display, store, and distribute that content within the
        platform solely to operate the service. You represent that you have the right to share
        anything you post.
      </p>

      <h3>5. Service Changes &amp; Availability</h3>
      <p>
        We continuously improve Bevpedia and may modify, pause, or retire features (including free
        study tools, AI limits, or community rooms) at any time without prior notice.
      </p>

      <h3>6. Limitation of Liability</h3>
      <p>
        To the maximum extent permitted by law, Bevpedia, its creator, and its contributors shall
        not be liable for any indirect, incidental, special, or consequential damages arising from
        your use of or inability to use the platform, its AI outputs, or third-party links.
      </p>

      <h3>7. Governing Law</h3>
      <p>
        These Terms are governed by the laws of India, without regard to conflict-of-law principles.
        We may update these Terms periodically; continued use after changes take effect constitutes
        acceptance of the revised Terms.
      </p>
    </section>
  );
}

function CookiesSection() {
  return (
    <section className="legal-section">
      <h2>Cookie Policy</h2>
      <p>
        This Cookie Policy explains how Bevpedia uses cookies, <code>localStorage</code>, and
        similar browser technologies when you visit <strong>bevpedia.in</strong>.
      </p>

      <h3>1. Categories of Storage We Use</h3>
      <ul>
        <li>
          <strong>Strictly Necessary / Authentication:</strong> Session tokens or cookies required to
          keep you signed in safely and protect requests from unauthorized access.
        </li>
        <li>
          <strong>Functional Preferences (localStorage):</strong> Your chosen light/dark theme
          (<code>theme</code>) and bookmarked beverage favourites (<code>bevFavourites</code>).
          These remain on your device and are never sold.
        </li>
        <li>
          <strong>Analytics &amp; Performance:</strong> Aggregated measurements used to understand
          popular study sections, fix broken pages, and improve load speed.
        </li>
        <li>
          <strong>Advertising (Ezoic / Google):</strong> Our advertising partners may store cookies
          (including Google&rsquo;s DoubleClick/DART cookie) to display relevant ads, cap frequency,
          and detect invalid traffic.
        </li>
      </ul>

      <h3>2. Managing or Disabling Cookies</h3>
      <p>
        You can control or clear cookies and site storage anytime through your browser settings
        (Chrome, Firefox, Edge, Safari). Note that disabling essential storage may prevent sign-in
        and saved preferences from working.
      </p>
      <p>
        To manage personalized Google ads, visit{' '}
        <a href="https://adssettings.google.com/" target="_blank" rel="noopener noreferrer">
          Google Ad Settings
        </a>
        . For broader industry opt-outs, visit{' '}
        <a href="https://www.aboutads.info/choices/" target="_blank" rel="noopener noreferrer">
          aboutads.info/choices
        </a>{' '}
        or{' '}
        <a href="https://www.youronlinechoices.com/" target="_blank" rel="noopener noreferrer">
          youronlinechoices.com
        </a>
        .
      </p>
    </section>
  );
}

function DisclaimerSection() {
  return (
    <section className="legal-section">
      <h2>Disclaimer &amp; Responsible Drinking</h2>

      <div className="legal-callout">
        <p style={{ margin: 0 }}>
          <strong>Educational Purpose Only:</strong> Bevpedia is an independent academic reference
          created to support hotel management students, beverage researchers, and hospitality
          professionals. It does not promote underage or excessive alcohol consumption.
        </p>
      </div>

      <h3>1. Responsible Drinking &amp; Legal Age</h3>
      <p>
        Alcoholic beverage content is provided strictly for hospitality, culinary, sommelier, and
        academic education. Always follow the minimum legal drinking age and alcohol laws in your
        country or state. If you choose to consume alcohol, please do so responsibly and never drink
        and drive.
      </p>

      <h3>2. No Professional, Medical, or Legal Advice</h3>
      <p>
        Content on Bevpedia does not constitute medical, dietary, allergy, food-safety licensing,
        or legal advice. Always verify allergen information, licensing requirements, and local
        service regulations with certified authorities.
      </p>

      <h3>3. Academic &amp; Exam Preparation Notice</h3>
      <p>
        Bevpedia is <strong>not</strong> officially affiliated with, endorsed by, or sponsored by
        NCHMCT, NTA, WSET, or any listed university. Syllabi, question banks, and mock tests are
        independent study aids. Always confirm official dates, rules, and exam patterns from the
        respective governing body&rsquo;s website.
      </p>

      <h3>4. SATHI AI Accuracy Disclaimer</h3>
      <p>
        Responses from <strong>SATHI AI</strong> are generated automatically by an AI language
        model and may occasionally contain inaccuracies, outdated facts, or omissions. Cross-check
        critical recipes, food-safety temperatures, exam answers, and operational SOPs against
        authoritative textbooks and instructors.
      </p>

      <h3>5. External Links</h3>
      <p>
        Bevpedia may link to external educational, video, or partner websites. We do not control or
        endorse the content, availability, or privacy practices of third-party sites.
      </p>
    </section>
  );
}

function CopyrightSection() {
  return (
    <section className="legal-section">
      <h2>Copyright &amp; DMCA Policy</h2>
      <p>
        Unless otherwise noted, Bevpedia&rsquo;s original software code, UI design, editorial
        compilations, curated notes, quizzes, branding, and site layout are protected by copyright
        and intellectual property laws.
      </p>

      <h3>1. Third-Party Trademarks &amp; Credits</h3>
      <p>
        Brand names, spirit labels, university names, certification titles (such as WSET or
        NCHMCT), and external logos referenced for educational identification remain the property
        of their respective owners. Contributor portraits and submissions are published with the
        respective contributor&rsquo;s permission.
      </p>

      <h3>2. Educational Fair Use &amp; Attribution</h3>
      <p>
        Students and educators are welcome to cite Bevpedia in assignments, presentations, and
        research with clear attribution linking back to <strong>https://bevpedia.in</strong>.
        Bulk copying, re-hosting, or selling our curated datasets without written permission is
        prohibited.
      </p>

      <h3>3. Copyright Takedown (DMCA) Procedure</h3>
      <p>
        If you believe any content on Bevpedia infringes your copyright, please email{' '}
        <a href="mailto:naveen.k1013@gmail.com">naveen.k1013@gmail.com</a> with the subject line
        <strong> &ldquo;Copyright / DMCA Notice&rdquo;</strong> and include:
      </p>
      <ul>
        <li>Your full name and contact information (email or address).</li>
        <li>Identification of the copyrighted work you claim has been infringed.</li>
        <li>The exact URL on <code>bevpedia.in</code> containing the allegedly infringing material.</li>
        <li>A good-faith statement that the use is not authorized by the copyright owner or law.</li>
        <li>A statement that the information in your notice is accurate.</li>
      </ul>
      <p>We review legitimate takedown notices promptly and remove or update verified content.</p>
    </section>
  );
}

function CommunityGuidelinesSection() {
  return (
    <section className="legal-section">
      <h2>Community Guidelines &amp; Acceptable Use</h2>
      <p>
        <strong>YAP Community</strong> is built as a respectful, high-signal space for hospitality
        professionals, students, and educators. By participating, you agree to follow these rules:
      </p>

      <h3>1. 18+ &amp; Real Professional Conduct</h3>
      <ul>
        <li>You must be at least <strong>18 years old</strong> to register and participate.</li>
        <li>Treat fellow learners, faculty, and industry peers with courtesy and professionalism.</li>
      </ul>

      <h3>2. Zero Tolerance for Abuse or Spam</h3>
      <ul>
        <li>No harassment, hate speech, threats, bullying, or sexually explicit content.</li>
        <li>No unsolicited advertising, referral links, scams, or repetitive promotional spam.</li>
        <li>No sharing of private phone numbers, addresses, passwords, or copyrighted exam leaks.</li>
        <li>No encouragement of underage drinking, binge drinking, or unsafe bar/kitchen practices.</li>
      </ul>

      <h3>3. Moderation &amp; Enforcement</h3>
      <p>
        Group admins may remove messages or members inside their lounges. Platform administrators
        reserve the right to remove content or suspend accounts that violate these guidelines to
        protect the community.
      </p>

      <h3>4. Reporting Issues</h3>
      <p>
        To report abuse, spam, privacy concerns, or unsafe content, email{' '}
        <a href="mailto:naveen.k1013@gmail.com">naveen.k1013@gmail.com</a> with the lounge name,
        username, and a brief description of the incident.
      </p>
    </section>
  );
}

export default function LegalPage() {
  const { section } = useParams();
  const validSlugs = new Set(LEGAL_SECTIONS.map((s) => s.slug));
  const activeSlug = section && validSlugs.has(section) ? section : 'all';
  const activeMeta = LEGAL_SECTIONS.find((s) => s.slug === activeSlug);

  const seoTitle = activeMeta
    ? activeMeta.seoTitle
    : 'Legal Information — Privacy, Terms & Policies | Bevpedia';
  const seoDescription = activeMeta
    ? activeMeta.seoDescription
    : 'Privacy Policy, Terms of Service, Cookie Policy, Disclaimer, Copyright/DMCA, and Community Guidelines for Bevpedia.in.';
  const breadcrumbs = activeMeta
    ? [
        { name: 'Legal', item: '/legal' },
        { name: activeMeta.label, item: `/legal/${activeMeta.slug}` },
      ]
    : [{ name: 'Legal', item: '/legal' }];

  return (
    <div className="legal-page animate-fade-in" style={{ padding: '6rem 1rem' }}>
      <SEO title={seoTitle} description={seoDescription} breadcrumbs={breadcrumbs} />

      <div className="container" style={{ maxWidth: '940px' }}>
        <header style={{ textAlign: 'center', marginBottom: '2.5rem' }}>
          <h1 style={{ fontSize: 'clamp(2.2rem, 5vw, 3.2rem)', fontFamily: 'var(--font-display)', marginBottom: '0.75rem' }}>
            {activeMeta ? activeMeta.label : <>Legal <span className="text-gradient">Information</span></>}
          </h1>
          <p className="text-muted">Last Updated: {LAST_UPDATED}</p>
        </header>

        {/* Policy Navigation Pills */}
        <nav className="legal-tabs" aria-label="Legal policy sections">
          <Link to="/legal" className={`legal-tab ${activeSlug === 'all' ? 'active' : ''}`}>
            All Policies
          </Link>
          {LEGAL_SECTIONS.map((item) => {
            const Icon = item.icon;
            return (
              <Link
                key={item.slug}
                to={`/legal/${item.slug}`}
                className={`legal-tab ${activeSlug === item.slug ? 'active' : ''}`}
              >
                <Icon size={14} aria-hidden="true" />
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="detail-card legal-card">
          {(activeSlug === 'all' || activeSlug === 'privacy') && <PrivacySection />}
          {activeSlug === 'all' && <hr style={{ opacity: 0.1, margin: 0 }} />}
          {(activeSlug === 'all' || activeSlug === 'terms') && <TermsSection />}
          {activeSlug === 'all' && <hr style={{ opacity: 0.1, margin: 0 }} />}
          {(activeSlug === 'all' || activeSlug === 'cookies') && <CookiesSection />}
          {activeSlug === 'all' && <hr style={{ opacity: 0.1, margin: 0 }} />}
          {(activeSlug === 'all' || activeSlug === 'disclaimer') && <DisclaimerSection />}
          {activeSlug === 'all' && <hr style={{ opacity: 0.1, margin: 0 }} />}
          {(activeSlug === 'all' || activeSlug === 'copyright') && <CopyrightSection />}
          {activeSlug === 'all' && <hr style={{ opacity: 0.1, margin: 0 }} />}
          {(activeSlug === 'all' || activeSlug === 'community-guidelines') && (
            <CommunityGuidelinesSection />
          )}

          {/* Contact / Grievance Box */}
          <section
            style={{
              background: 'rgba(255,255,255,0.025)',
              padding: '1.75rem',
              borderRadius: '14px',
              border: '1px solid var(--clr-border)',
            }}
          >
            <h2
              style={{
                fontSize: '1.15rem',
                margin: '0 0 0.75rem',
                display: 'flex',
                alignItems: 'center',
                gap: '0.5rem',
                color: 'var(--clr-text)',
              }}
            >
              <Mail size={18} style={{ color: 'var(--clr-accent)' }} />
              Contact &amp; Grievance Officer
            </h2>
            <p style={{ margin: 0, fontSize: '0.92rem', color: 'var(--clr-text-muted)', lineHeight: 1.7 }}>
              For privacy requests, DMCA notices, community reports, or legal questions regarding{' '}
              <strong>bevpedia.in</strong>, please contact:<br />
              <strong>Naveen Kumar</strong> &mdash;{' '}
              <a href="mailto:naveen.k1013@gmail.com" style={{ color: 'var(--clr-accent)' }}>
                naveen.k1013@gmail.com
              </a>
            </p>
          </section>
        </div>
      </div>
    </div>
  );
}
