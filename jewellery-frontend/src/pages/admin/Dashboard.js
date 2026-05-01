import React, { useState, useEffect } from 'react';
import {
  FaRupeeSign, FaFileInvoiceDollar, FaExclamationTriangle,
  FaBoxOpen, FaLayerGroup, FaHandHoldingUsd, FaClipboardList,
  FaArrowUp, FaTachometerAlt
} from 'react-icons/fa';
import { Link }        from 'react-router-dom';
import { useAuth }     from '../../context/AuthContext';
import { useLanguage } from '../../context/LanguageContext';
import API             from '../../utils/api';

export default function Dashboard() {
  const { user }           = useAuth();
  const { lang }           = useLanguage();
  const [data,  setData]   = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchDashboard = async () => {
      try {
        const res = await API.get(`/reports/dashboard?lang=${lang}`);
        setData(res.data);
      } catch (err) {
        console.error('Dashboard fetch error:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchDashboard();
  }, [lang]);

  if (loading) return (
    <div className="loading-spinner"><div className="spinner" /></div>
  );

  const today     = data?.today     || {};
  const thisMonth = data?.thisMonth || {};
  const alerts    = data?.alerts    || {};
  const rates     = data?.rates     || {};
  const financial = data?.financial || {};

  return (
    <div>
      {/* Page title */}
      <div style={{
        display:      'flex',
        alignItems:   'center',
        gap:          '12px',
        marginBottom: '28px',
      }}>
        <FaTachometerAlt color="#C9A84C" size={22} />
        <div>
          <h1 style={{ fontSize: '24px', fontWeight: '700', color: '#1A1208' }}>
            {lang === 'te' ? 'నేటి సారాంశం' : "Today's Dashboard"}
          </h1>
          <p style={{ color: '#8A7050', fontSize: '13px' }}>
            {new Date().toLocaleDateString('en-IN', {
              weekday: 'long', year: 'numeric', month: 'long', day: 'numeric'
            })}
          </p>
        </div>
      </div>

      {/* Today's Rate Banner */}
      <div style={{
        background:   rates.rateSetBy === 'Set'
          ? 'linear-gradient(135deg, #1A1208, #2D2010)'
          : 'linear-gradient(135deg, #7F0000, #B71C1C)',
        borderRadius: '16px',
        padding:      '20px 28px',
        marginBottom: '24px',
        display:      'flex',
        alignItems:   'center',
        justifyContent:'space-between',
        flexWrap:     'wrap',
        gap:          '16px',
      }}>
        <div>
          <div style={{ color: '#8A7050', fontSize: '12px', marginBottom: '4px' }}>
            {lang === 'te' ? 'నేటి రేట్లు (గ్రాము కు)' : "Today's Rates (per gram)"}
          </div>
          <div style={{ display: 'flex', gap: '32px', flexWrap: 'wrap' }}>
            <div>
              <span style={{ color: '#C9A84C', fontSize: '13px' }}>
                {lang === 'te' ? 'బంగారు' : 'Gold (22KT)'}
              </span>
              <div style={{ color: '#FFFFFF', fontSize: '26px', fontWeight: '700' }}>
                {rates.goldRate?.value !== 'Not set'
                  ? `₹${rates.goldRate?.value?.toLocaleString()}`
                  : 'Not Set'}
              </div>
            </div>
            <div>
              <span style={{ color: '#E0E0E0', fontSize: '13px' }}>
                {lang === 'te' ? 'వెండి' : 'Silver'}
              </span>
              <div style={{ color: '#FFFFFF', fontSize: '26px', fontWeight: '700' }}>
                {rates.silverRate?.value !== 'Not set'
                  ? `₹${rates.silverRate?.value?.toLocaleString()}`
                  : 'Not Set'}
              </div>
            </div>
          </div>
        </div>
        {rates.rateSetBy !== 'Set' && (
          <Link to="/admin/billing" style={{
            background:   '#C9A84C',
            color:        '#1A1208',
            padding:      '10px 20px',
            borderRadius: '10px',
            fontWeight:   '700',
            fontSize:     '14px',
          }}>
            ⚠️ Set Today's Rate
          </Link>
        )}
      </div>

      {/* Today's Stats */}
      <div style={{
        display:             'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
        gap:                 '16px',
        marginBottom:        '24px',
      }}>
        {[
          {
            icon:  <FaFileInvoiceDollar size={22} color="#C9A84C" />,
            label: lang === 'te' ? 'నేటి బిల్లులు' : "Today's Bills",
            value: today.totalBills?.value || 0,
            sub:   'bills created',
            color: '#FDF8F0',
          },
          {
            icon:  <FaRupeeSign size={22} color="#27AE60" />,
            label: lang === 'te' ? 'నేటి ఆదాయం' : "Today's Revenue",
            value: `₹${(today.totalRevenue?.value || 0).toLocaleString()}`,
            sub:   'total collected',
            color: '#F0FFF4',
          },
          ...(user?.role === 'owner' ? [{
            icon:  <FaArrowUp size={22} color="#3498DB" />,
            label: lang === 'te' ? 'నేటి లాభం' : "Today's Profit",
            value: `₹${(today.totalProfit?.value || 0).toLocaleString()}`,
            sub:   'net profit',
            color: '#EBF5FB',
          }] : []),
          {
            icon:  <FaBoxOpen size={22} color="#E67E22" />,
            label: lang === 'te' ? 'తక్కువ స్టాక్' : 'Low Stock',
            value: alerts.lowStock?.count || 0,
            sub:   'items need restock',
            color: '#FFF8F0',
          },
        ].map((stat, i) => (
          <div key={i} style={{
            background:   stat.color,
            borderRadius: '16px',
            padding:      '20px',
            border:       '1px solid rgba(201,168,76,0.15)',
            boxShadow:    '0 2px 12px rgba(0,0,0,0.05)',
          }}>
            <div style={{
              display:        'flex',
              alignItems:     'center',
              justifyContent: 'space-between',
              marginBottom:   '12px',
            }}>
              <span style={{ color: '#8A7050', fontSize: '13px', fontWeight: '500' }}>
                {stat.label}
              </span>
              {stat.icon}
            </div>
            <div style={{ fontSize: '28px', fontWeight: '700', color: '#1A1208' }}>
              {stat.value}
            </div>
            <div style={{ color: '#8A7050', fontSize: '12px', marginTop: '4px' }}>
              {stat.sub}
            </div>
          </div>
        ))}
      </div>

      {/* This Month Stats (Owner only) */}
      {user?.role === 'owner' && (
        <div style={{
          background:   '#FFFFFF',
          borderRadius: '16px',
          padding:      '24px',
          marginBottom: '24px',
          boxShadow:    '0 2px 12px rgba(0,0,0,0.05)',
          border:       '1px solid rgba(201,168,76,0.15)',
        }}>
          <h3 style={{
            fontSize:     '16px',
            fontWeight:   '600',
            marginBottom: '20px',
            color:        '#1A1208',
          }}>
            {lang === 'te' ? 'ఈ నెల సారాంశం' : 'This Month Summary'}
          </h3>
          <div style={{
            display:             'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))',
            gap:                 '16px',
          }}>
            {[
              { label: thisMonth.totalRevenue?.label,  value: `₹${(thisMonth.totalRevenue?.value || 0).toLocaleString()}` },
              { label: thisMonth.totalProfit?.label,   value: `₹${(thisMonth.totalProfit?.value  || 0).toLocaleString()}` },
              { label: thisMonth.totalBills?.label,    value: thisMonth.totalBills?.value  || 0 },
              { label: thisMonth.totalExpenses?.label, value: `₹${(thisMonth.totalExpenses?.value || 0).toLocaleString()}` },
              { label: thisMonth.netProfit?.label,     value: `₹${(thisMonth.netProfit?.value     || 0).toLocaleString()}`,
                highlight: true },
            ].map((item, i) => (
              <div key={i} style={{
                padding:      '14px',
                background:   item.highlight ? 'linear-gradient(135deg,#1A1208,#2D2010)' : '#FDF8F0',
                borderRadius: '12px',
                textAlign:    'center',
              }}>
                <div style={{
                  color:      item.highlight ? '#C9A84C' : '#8A7050',
                  fontSize:   '12px',
                  marginBottom:'6px',
                }}>
                  {item.label}
                </div>
                <div style={{
                  color:      item.highlight ? '#FFFFFF' : '#1A1208',
                  fontSize:   '20px',
                  fontWeight: '700',
                }}>
                  {item.value}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Alerts */}
      <div style={{
        display:             'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))',
        gap:                 '20px',
        marginBottom:        '24px',
      }}>

        {/* Overdue Loans Alert */}
        {alerts.overdueLoans?.count > 0 && (
          <AlertCard
            icon={<FaHandHoldingUsd />}
            title={lang === 'te' ? 'గడువు దాటిన రుణాలు' : 'Overdue Loans'}
            count={alerts.overdueLoans.count}
            color="#FFF3F3"
            borderColor="#FFCDD2"
            iconColor="#E74C3C"
            link="/admin/loans"
            items={alerts.overdueLoans.items?.slice(0, 3).map((l) =>
              `${l.customerName} — ₹${l.outstanding?.toLocaleString()}`
            )}
          />
        )}

        {/* Overdue Schemes Alert */}
        {alerts.overdueSchemes?.count > 0 && (
          <AlertCard
            icon={<FaLayerGroup />}
            title={lang === 'te' ? 'బకాయి పథక చెల్లింపులు' : 'Overdue Scheme Payments'}
            count={alerts.overdueSchemes.count}
            color="#FFFBF0"
            borderColor="#FFE082"
            iconColor="#F39C12"
            link="/admin/schemes"
            items={alerts.overdueSchemes.items?.slice(0, 3).map((s) =>
              `${s.customerName} — ${s.schemeName}`
            )}
          />
        )}

        {/* Low Stock Alert */}
        {alerts.lowStock?.count > 0 && (
          <AlertCard
            icon={<FaBoxOpen />}
            title={lang === 'te' ? 'తక్కువ స్టాక్ వస్తువులు' : 'Low Stock Items'}
            count={alerts.lowStock.count}
            color="#F0FFF4"
            borderColor="#C8E6C9"
            iconColor="#27AE60"
            link="/admin/inventory"
            items={alerts.lowStock.items?.slice(0, 3).map((p) =>
              `${p.name} — ${p.stockCount} left`
            )}
          />
        )}

        {/* Pending Orders */}
        {alerts.pendingOrders?.count > 0 && (
          <AlertCard
            icon={<FaClipboardList />}
            title={lang === 'te' ? 'పెండింగ్ ఆర్డర్లు' : 'Pending Orders'}
            count={alerts.pendingOrders.count}
            color="#EBF5FB"
            borderColor="#BBDEFB"
            iconColor="#3498DB"
            link="/admin/orders"
            items={[]}
          />
        )}
      </div>

      {/* Quick Actions */}
      <div style={{
        background:   '#FFFFFF',
        borderRadius: '16px',
        padding:      '24px',
        boxShadow:    '0 2px 12px rgba(0,0,0,0.05)',
        border:       '1px solid rgba(201,168,76,0.15)',
      }}>
        <h3 style={{
          fontSize:     '16px',
          fontWeight:   '600',
          marginBottom: '16px',
          color:        '#1A1208',
        }}>
          {lang === 'te' ? 'త్వరిత చర్యలు' : 'Quick Actions'}
        </h3>
        <div style={{
          display:             'grid',
          gridTemplateColumns: 'repeat(auto-fill, minmax(160px, 1fr))',
          gap:                 '12px',
        }}>
          {[
            { to: '/admin/billing',   label: '+ New Bill',      labelTe: '+ నూతన బిల్', color: '#C9A84C' },
            { to: '/admin/loans',     label: '+ New Loan',      labelTe: '+ నూతన రుణం', color: '#3498DB' },
            { to: '/admin/schemes',   label: '+ Enroll Scheme', labelTe: '+ పథకం నమోదు', color: '#27AE60' },
            { to: '/admin/orders',    label: '+ New Order',     labelTe: '+ నూతన ఆర్డర్', color: '#E67E22' },
            { to: '/admin/inventory', label: 'Update Stock',    labelTe: 'స్టాక్ నవీకరణ', color: '#9B59B6' },
          ].map((action) => (
            <Link key={action.to} to={action.to} style={{
              background:     action.color,
              color:          '#FFFFFF',
              padding:        '14px',
              borderRadius:   '12px',
              textAlign:      'center',
              fontWeight:     '600',
              fontSize:       '14px',
              transition:     'all 0.2s',
              display:        'block',
              textDecoration: 'none',
            }}
            onMouseEnter={(e) => e.currentTarget.style.opacity = '0.85'}
            onMouseLeave={(e) => e.currentTarget.style.opacity = '1'}
            >
              {lang === 'te' ? action.labelTe : action.label}
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
}

// Alert card component
function AlertCard({ icon, title, count, color, borderColor, iconColor, link, items }) {
  return (
    <div style={{
      background:   color,
      border:       `1px solid ${borderColor}`,
      borderRadius: '14px',
      padding:      '18px',
    }}>
      <div style={{
        display:      'flex',
        alignItems:   'center',
        gap:          '10px',
        marginBottom: '12px',
      }}>
        <span style={{ color: iconColor, fontSize: '18px' }}>{icon}</span>
        <span style={{ fontWeight: '600', fontSize: '14px', color: '#1A1208' }}>{title}</span>
        <span style={{
          marginLeft:   'auto',
          background:   iconColor,
          color:        '#FFFFFF',
          width:        '26px',
          height:       '26px',
          borderRadius: '50%',
          display:      'flex',
          alignItems:   'center',
          justifyContent:'center',
          fontSize:     '13px',
          fontWeight:   '700',
        }}>
          {count}
        </span>
      </div>
      {items.map((item, i) => (
        <div key={i} style={{
          fontSize:   '12px',
          color:      '#6B5B3E',
          padding:    '4px 0',
          borderBottom: i < items.length - 1 ? '1px solid rgba(0,0,0,0.06)' : 'none',
        }}>
          {item}
        </div>
      ))}
      <Link to={link} style={{
        display:    'block',
        marginTop:  '12px',
        color:      iconColor,
        fontSize:   '13px',
        fontWeight: '600',
      }}>
        View all →
      </Link>
    </div>
  );
}