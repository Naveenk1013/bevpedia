import { Link } from 'react-router-dom';
import { ShieldCheck, ExternalLink } from 'lucide-react';
import EzoicAd from './EzoicAd';

const EXPLORE_LINKS = [
  { label: 'Cocktails', to: '/beverages?cat=cocktail' },
  { label: 'Mocktails', to: '/beverages?cat=mocktail' },
  { label: 'Spirits', to: '/spirits' },
  { label: 'Wine', to: '/wine' },
  { label: 'Beer', to: '/beer' },
  { label: 'Techniques', to: '/techniques' },
  { label: 'Glossary', to: '/glossary' },
];

const ACADEMIC_LINKS = [
  { label: 'Student Hub', to: '/students' },
  { label: 'NCHMCT JEE / NHTET', to: '/nchmct' },
  { label: 'WSET Mock Tests', to: '/wset' },
  { label: 'Food Production', to: '/food-production' },
  { label: 'Scholar Notebook', to: '/notebook' },
  { label: 'SATHI AI', to: '/sathi' },
  { label: 'Practice Quiz', to: '/quiz' },
  { label: 'YAP Community', to: '/yap/community' },
];

const COMPANY_LINKS = [
  { label: 'About Creators', to: '/about' },
  { label: 'Sponsorship', to: '/sponsors' },
  { label: 'Privacy Policy', to: '/legal/privacy' },
  { label: 'Terms of Service', to: '/legal/terms' },
  { label: 'Cookie Policy', to: '/legal/cookies' },
  { label: 'Disclaimer', to: '/legal/disclaimer' },
  { label: 'Copyright & DMCA', to: '/legal/copyright' },
];

export default function Footer() {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="footer" role="contentinfo">
      <div className="container footer-ad-wrap">
        <EzoicAd placeholderId={103} />
      </div>

      <div className="container">
        <div className="footer-grid">
          <div className="footer-brand">
            <Link to="/" className="footer-logo" aria-label="Bevpedia Home">
              <span className="footer-logo-icon">
                <img src="/logo.png" alt="" style={{ width: '20px', height: '20px', objectFit: 'contain' }} />
              </span>
              <span className="footer-logo-text">Bevpedia</span>
            </Link>

            <p className="footer-tagline">
              Beverage encyclopedia &amp; hospitality learning hub for students and professionals.
            </p>

            <div className="footer-badge">
              <ShieldCheck size={12} />
              <span>18+ &bull; Drink Responsibly</span>
            </div>
          </div>

          <div className="footer-col">
            <h3 className="footer-col-title">Explore</h3>
            <ul className="footer-links">
              {EXPLORE_LINKS.map((link) => (
                <li key={link.label}>
                  <Link to={link.to}>{link.label}</Link>
                </li>
              ))}
            </ul>
          </div>

          <div className="footer-col">
            <h3 className="footer-col-title">Academics</h3>
            <ul className="footer-links">
              {ACADEMIC_LINKS.map((link) => (
                <li key={link.label}>
                  <Link to={link.to}>{link.label}</Link>
                </li>
              ))}
            </ul>
          </div>

          <div className="footer-col">
            <h3 className="footer-col-title">About &amp; Legal</h3>
            <ul className="footer-links">
              {COMPANY_LINKS.map((link) => (
                <li key={link.label}>
                  <Link to={link.to}>{link.label}</Link>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="footer-bottom">
          <p className="footer-copyright">
            &copy; {currentYear} <strong>Bevpedia</strong> &mdash; Built by{' '}
            <a
              href="https://naveen-kr1.netlify.app/"
              target="_blank"
              rel="noopener noreferrer"
              className="footer-inline-ext"
            >
              Naveen Kumar <ExternalLink size={11} aria-hidden="true" />
            </a>
          </p>

          <div className="footer-bottom-links">
            <Link to="/legal/privacy">Privacy</Link>
            <span aria-hidden="true">&bull;</span>
            <Link to="/legal/terms">Terms</Link>
            <span aria-hidden="true">&bull;</span>
            <Link to="/legal/cookies">Cookies</Link>
            <span aria-hidden="true">&bull;</span>
            <Link to="/legal/community-guidelines">Guidelines</Link>
            <span aria-hidden="true">&bull;</span>
            <Link to="/legal">All Legal</Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
