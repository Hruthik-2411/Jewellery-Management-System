import React, { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import {
  FaTachometerAlt, FaFileInvoiceDollar, FaBoxOpen,
  FaLayerGroup, FaHandHoldingUsd, FaUserTie,
  FaClipboardList, FaWallet, FaChartBar,
  FaBars, FaTimes, FaSignOutAlt, FaGem, FaUser
} from 'react-icons/fa';
import { useAuth }     from '../../context/AuthContext';
import { useLanguage } from '../../context/LanguageContext';

const NAV_ITEMS = [
  { path: '/admin/dashboard',  icon: <FaTachometerAlt />,      label: 'Dashboard',   labelTe: 'డాష్‌బోర్డ్',  roles: ['owner','staff'] },
  { path: '/admin/billing',    icon: <FaFileInvoiceDollar />,  label: 'New Bill',    labelTe: 'నూతన బిల్',   roles: ['owner','staff'] },
  { path: '/admin/inventory',  icon: <FaBoxOpen />,            label: 'Inventory',   labelTe: 'జాబితా',       roles: ['owner','staff'] },
  { path: '/admin/schemes',    icon: <FaLayerGroup />,         label: 'Schemes',     labelTe: 'పథకాలు',      roles: ['owner','staff'] },
  { path: '/admin/loans',      icon: <FaHandHoldingUsd />,     label: 'Gold Loans',  labelTe: 'బంగారు రుణాలు', roles: ['owner','staff'] },
  { path: '/admin/agents',     icon: <FaUserTie />,            label: 'Agents',      labelTe: 'ఏజెంట్లు',    roles: ['owner'] },
  { path: '/admin/orders',     icon: <FaClipboardList />,      label: 'Orders',      labelTe: 'ఆర్డర్లు',    roles: ['owner','staff'] },
  { path: '/admin/expenses',   icon: <FaWallet />,             label: 'Expenses',    labelTe: 'ఖర్చులు',     roles: ['owner'] },
  { path: '/admin/analytics',  icon: <FaChartBar />,           label: 'Analytics',   labelTe: 'విశ్లేషణలు',  roles: ['owner'] },
];

export default function AdminLayout({ children }) {
  const { user, logout }        = useAuth();
  const { lang, toggleLanguage } = useLanguage();
  const location                 = useLocation();
  const navigate                 = useNavigate();
  const [sidebarOpen, setSidebarOpen] = useState(true);

  const handleLogout = () => {
    logout();
    navigate('/admin/login');
  };

  const visibleItems = NAV_ITEMS.filter((item) =>
    item.roles.includes(user?.role)
  );

  return (
    <div style={{ display: 'flex', minHeight: '100vh', background: '#F5F5F5' }}>

      {/* ── SIDEBAR ──────────────────────────────────── */}
      <aside style={{
        width:      sidebarOpen ? '240px' : '68px',
        background: '#1A1208',
        transition: 'width 0.3s ease',
        display:    'flex',
        flexDirection:'column',
        position:   'fixed',
        top:        0,
        left:       0,
        bottom:     0,
        zIndex:     100,
        overflow:   'hidden',
      }}>

        {/* Logo */}
        <div style={{
          padding:     '20px 16px',
          borderBottom:'1px solid rgba(201,168,76,0.2)',
          display:     'flex',
          alignItems:  'center',
          gap:         '12px',
        }}>
          <FaGem color="#C9A84C" size={22} style={{ flexShrink: 0 }} />
          {sidebarOpen && (
            <div>
              <div style={{
                fontFamily: 'Playfair Display, serif',
                color:      '#C9A84C',
                fontSize:   '16px',
                fontWeight: '700',
                lineHeight: '1.1',
              }}>
                Sri Palivela Jewellery
              </div>
              <div style={{
                color:    '#5C4A2A',
                fontSize: '11px',
              }}>
                Admin Panel
              </div>
            </div>
          )}
        </div>

        {/* Nav Items */}
        <nav style={{ flex: 1, padding: '12px 0', overflowY: 'auto' }}>
          {visibleItems.map((item) => {
            const isActive = location.pathname === item.path;
            return (
              <Link key={item.path} to={item.path} style={{
                display:    'flex',
                alignItems: 'center',
                gap:        '14px',
                padding:    '11px 18px',
                color:      isActive ? '#C9A84C' : '#8A7050',
                background: isActive ? 'rgba(201,168,76,0.12)' : 'transparent',
                borderLeft: isActive ? '3px solid #C9A84C' : '3px solid transparent',
                fontSize:   '14px',
                fontWeight: isActive ? '600' : '400',
                transition: 'all 0.2s',
                whiteSpace: 'nowrap',
                textDecoration: 'none',
              }}
              onMouseEnter={(e) => { if (!isActive) e.currentTarget.style.color = '#E8C97A'; }}
              onMouseLeave={(e) => { if (!isActive) e.currentTarget.style.color = '#8A7050'; }}
              >
                <span style={{ fontSize: '16px', flexShrink: 0 }}>{item.icon}</span>
                {sidebarOpen && (lang === 'te' ? item.labelTe : item.label)}
              </Link>
            );
          })}
        </nav>

        {/* Bottom: user + logout */}
        <div style={{
          padding:     '16px',
          borderTop:   '1px solid rgba(201,168,76,0.2)',
        }}>
          {sidebarOpen && (
            <div style={{
              display:      'flex',
              alignItems:   'center',
              gap:          '10px',
              marginBottom: '12px',
              padding:      '10px',
              background:   'rgba(201,168,76,0.08)',
              borderRadius: '10px',
            }}>
              <div style={{
                width:          '36px',
                height:         '36px',
                borderRadius:   '50%',
                background:     'linear-gradient(135deg,#C9A84C,#E8C97A)',
                display:        'flex',
                alignItems:     'center',
                justifyContent: 'center',
                flexShrink:     0,
              }}>
                <FaUser color="#1A1208" size={16} />
              </div>
              <div style={{ overflow: 'hidden' }}>
                <div style={{
                  color:     '#E8C97A',
                  fontSize:  '13px',
                  fontWeight:'600',
                  whiteSpace:'nowrap',
                  overflow:  'hidden',
                  textOverflow:'ellipsis',
                }}>
                  {user?.name}
                </div>
                <div style={{
                  color:         '#8A7050',
                  fontSize:      '11px',
                  textTransform: 'capitalize',
                }}>
                  {user?.role}
                </div>
              </div>
            </div>
          )}
          <button onClick={handleLogout} style={{
            display:    'flex',
            alignItems: 'center',
            gap:        '10px',
            color:      '#8A7050',
            background: 'transparent',
            width:      '100%',
            padding:    '8px 10px',
            borderRadius:'8px',
            fontSize:   '14px',
            transition: 'all 0.2s',
          }}
          onMouseEnter={(e) => {
            e.currentTarget.style.background = 'rgba(231,76,60,0.1)';
            e.currentTarget.style.color      = '#E74C3C';
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.background = 'transparent';
            e.currentTarget.style.color      = '#8A7050';
          }}
          >
            <FaSignOutAlt size={16} style={{ flexShrink: 0 }} />
            {sidebarOpen && 'Logout'}
          </button>
        </div>
      </aside>

      {/* ── MAIN CONTENT ─────────────────────────────── */}
      <div style={{
        marginLeft: sidebarOpen ? '240px' : '68px',
        flex:       1,
        transition: 'margin-left 0.3s ease',
        display:    'flex',
        flexDirection:'column',
      }}>

        {/* Top bar */}
        <header style={{
          background:  '#FFFFFF',
          height:      '60px',
          display:     'flex',
          alignItems:  'center',
          justifyContent:'space-between',
          padding:     '0 24px',
          boxShadow:   '0 2px 8px rgba(0,0,0,0.08)',
          position:    'sticky',
          top:         0,
          zIndex:      50,
        }}>
          <button
            onClick={() => setSidebarOpen(!sidebarOpen)}
            style={{
              background: 'transparent',
              color:      '#6B5B3E',
              fontSize:   '18px',
              padding:    '6px',
            }}
          >
            {sidebarOpen ? <FaTimes /> : <FaBars />}
          </button>

          <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
            {/* Language toggle */}
            <div className="lang-toggle">
              <button
                className={`lang-btn ${lang === 'en' ? 'active' : ''}`}
                onClick={() => lang !== 'en' && toggleLanguage()}
              >EN</button>
              <button
                className={`lang-btn ${lang === 'te' ? 'active' : ''}`}
                onClick={() => lang !== 'te' && toggleLanguage()}
              >తె</button>
            </div>

            {/* View website link */}
            <a href="/" target="_blank" rel="noreferrer" style={{
              fontSize:   '13px',
              color:      '#C9A84C',
              fontWeight: '500',
            }}>
              View Website ↗
            </a>
          </div>
        </header>

        {/* Page content */}
        <main style={{ flex: 1, padding: '28px', overflowY: 'auto' }}>
          {children}
        </main>
      </div>
    </div>
  );
}