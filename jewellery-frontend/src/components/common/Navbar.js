import React, { useState, useEffect } from 'react';
import { Link, useLocation }           from 'react-router-dom';
import { FaBars, FaTimes, FaGem }      from 'react-icons/fa';
import { useLanguage }                 from '../../context/LanguageContext';

export default function Navbar() {
  const { t, lang, toggleLanguage } = useLanguage();
  const [menuOpen,   setMenuOpen]   = useState(false);
  const [scrolled,   setScrolled]   = useState(false);
  const location                    = useLocation();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 60);
    window.addEventListener('scroll', onScroll);
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  // Close menu on route change
  useEffect(() => { setMenuOpen(false); }, [location]);

  const navLinks = [
    { path: '/',         label: t('home') },
    { path: '/products', label: t('products') },
    { path: '/schemes',  label: t('schemes') },
  ];

  return (
    <nav style={{
      position:   'fixed',
      top:        0,
      left:       0,
      right:      0,
      zIndex:     1000,
      background: scrolled
        ? 'rgba(26,18,8,0.97)'
        : 'rgba(26,18,8,0.85)',
      backdropFilter: 'blur(12px)',
      boxShadow:  scrolled ? '0 2px 20px rgba(0,0,0,0.3)' : 'none',
      transition: 'all 0.3s ease',
    }}>
      <div className="container" style={{
        display:        'flex',
        alignItems:     'center',
        justifyContent: 'space-between',
        height:         '72px',
      }}>

        {/* Logo */}
        <Link to="/" style={{
          display:    'flex',
          alignItems: 'center',
          gap:        '10px',
          color:      '#C9A84C',
        }}>
          <FaGem size={26} />
          <div>
            <div style={{
              fontFamily:  'Playfair Display, serif',
              fontSize:    '20px',
              fontWeight:  '700',
              color:       '#C9A84C',
              lineHeight:  '1.1',
            }}>
              Sri Palivela Jewellery
            </div>
            <div style={{
              fontSize: '11px',
              color:    '#E8C97A',
              letterSpacing: '2px',
            }}>
              PURE GOLD & SILVER
            </div>
          </div>
        </Link>

        {/* Desktop Nav Links */}
        <div style={{
          display:    'flex',
          alignItems: 'center',
          gap:        '32px',
        }} className="desktop-nav">
          {navLinks.map((link) => (
            <Link key={link.path} to={link.path} style={{
              color:      location.pathname === link.path
                ? '#C9A84C'
                : '#E8C97A',
              fontWeight: '500',
              fontSize:   '15px',
              transition: 'color 0.2s',
              borderBottom: location.pathname === link.path
                ? '2px solid #C9A84C'
                : '2px solid transparent',
              paddingBottom: '2px',
            }}>
              {link.label}
            </Link>
          ))}
        </div>

        {/* Right side — Language toggle + menu */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          {/* Language Toggle */}
          <div className="lang-toggle">
            <button
              className={`lang-btn ${lang === 'en' ? 'active' : ''}`}
              onClick={() => lang !== 'en' && toggleLanguage()}
            >
              EN
            </button>
            <button
              className={`lang-btn ${lang === 'te' ? 'active' : ''}`}
              onClick={() => lang !== 'te' && toggleLanguage()}
            >
              తె
            </button>
          </div>

          {/* Mobile menu button */}
          <button
            onClick={() => setMenuOpen(!menuOpen)}
            style={{
              color:      '#C9A84C',
              background: 'transparent',
              fontSize:   '22px',
              display:    'none',
            }}
            className="mobile-menu-btn"
          >
            {menuOpen ? <FaTimes /> : <FaBars />}
          </button>
        </div>
      </div>

      {/* Mobile Menu */}
      {menuOpen && (
        <div style={{
          background:  'rgba(26,18,8,0.98)',
          padding:     '20px',
          borderTop:   '1px solid rgba(201,168,76,0.3)',
        }}>
          {navLinks.map((link) => (
            <Link key={link.path} to={link.path} style={{
              display:     'block',
              color:       location.pathname === link.path ? '#C9A84C' : '#E8C97A',
              padding:     '12px 0',
              fontSize:    '17px',
              fontWeight:  '500',
              borderBottom:'1px solid rgba(255,255,255,0.1)',
            }}>
              {link.label}
            </Link>
          ))}
        </div>
      )}

      <style>{`
        @media (max-width: 768px) {
          .desktop-nav      { display: none !important; }
          .mobile-menu-btn  { display: block !important; }
        }
      `}</style>
    </nav>
  );
}