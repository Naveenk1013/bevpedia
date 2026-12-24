import { useState, useEffect } from 'react';
import { NavLink, useNavigate, useLocation } from 'react-router-dom';
import {
  Sparkles,
  GraduationCap,
  Sun,
  Moon,
  X,
  Menu,
  Search,
} from 'lucide-react';

const NAV_ITEMS = [
  { to: '/', label: 'Home', exact: true },
  { to: '/beverages', label: 'Cocktails & Mocktails' },
  { to: '/spirits', label: 'Spirits' },
  { to: '/wine', label: 'Wine' },
  { to: '/beer', label: 'Beer' },
  { to: '/techniques', label: 'Techniques' },
  { to: '/wset', label: 'WSET' },
  { to: '/nchmct', label: 'NCHMCT' },
  { to: '/students', label: 'Student Hub' },
  { to: '/sathi', label: 'SATHI AI', icon: Sparkles },
  { to: '/quiz', label: 'Quiz', icon: GraduationCap },
];

export default function Navbar({ theme, onToggleTheme }) {
  const [menuOpen, setMenuOpen] = useState(false);
  const [search, setSearch] = useState('');
  const navigate = useNavigate();
  const { pathname } = useLocation();

  // Close drawer on route change
  useEffect(() => {
    setMenuOpen(false);
  }, [pathname]);

  // Close drawer on Escape key
  useEffect(() => {
    if (!menuOpen) return;
    const onKey = (e) => {
      if (e.key === 'Escape') setMenuOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [menuOpen]);

  const handleSearch = (e) => {
    if (e.key === 'Enter' && search.trim()) {
      navigate(`/beverages?q=${encodeURIComponent(search.trim())}`);
      setSearch('');
      setMenuOpen(false);
    }
  };

  return (
    <>
      <nav className="navbar" role="navigation" aria-label="Main navigation">
        <div className="container">
          <NavLink to="/" className="nav-logo" onClick={() => setMenuOpen(false)}>
            <span className="nav-logo-icon" style={{ display: 'inline-flex', alignItems: 'center', flexShrink: 0 }}>
              <img
                src="/logo.png"
                alt="Bevpedia"
                style={{ width: '32px', height: '32px', objectFit: 'contain', display: 'block' }}
              />
            </span>
            <span>Beverage Encyclopedia</span>
          </NavLink>

          <div className="nav-actions">
            <div className="nav-desktop-search">
              <Search size={14} className="nav-search-icon" aria-hidden="true" />
              <input
                className="search-input nav-search-input"
                placeholder="Quick search…"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                onKeyDown={handleSearch}
                aria-label="Quick search"
              />
            </div>

            <button
              className="btn-icon"
              onClick={onToggleTheme}
              aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`}
              title="Toggle theme"
            >
              {theme === 'dark' ? <Sun size={20} /> : <Moon size={20} />}
            </button>

            <button
              className="btn-icon hamburger"
              aria-label="Toggle navigation menu"
              aria-expanded={menuOpen}
              onClick={() => setMenuOpen((o) => !o)}
            >
              {menuOpen ? <X size={22} /> : <Menu size={22} />}
            </button>
          </div>
        </div>
      </nav>

      {/* Backdrop + Hamburger Menu Drawer */}
      {menuOpen && (
        <div
          className="nav-backdrop"
          onClick={() => setMenuOpen(false)}
          aria-hidden="true"
        />
      )}

      <div className={`nav-links ${menuOpen ? 'open' : ''}`} role="menu">
        <div className="nav-drawer-search">
          <Search size={15} className="nav-search-icon" aria-hidden="true" />
          <input
            className="search-input nav-search-input"
            placeholder="Search cocktails, spirits, wine…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            onKeyDown={handleSearch}
            aria-label="Quick search"
          />
        </div>

        <div className="nav-drawer-grid">
          {NAV_ITEMS.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.exact}
              className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
              onClick={() => setMenuOpen(false)}
            >
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: '8px' }}>
                {item.icon && <item.icon size={15} />}
                {item.label}
              </span>
            </NavLink>
          ))}
        </div>
      </div>
    </>
  );
}
