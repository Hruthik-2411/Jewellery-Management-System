import React, { useState, useEffect } from 'react';
import { FaChartBar, FaRobot } from 'react-icons/fa';
import { useLanguage } from '../../context/LanguageContext';
import API from '../../utils/api';

const MONTHS_EN = ['','Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
const MONTHS_TE = ['','జన','ఫిబ్','మార్','ఏప్రి','మే','జూన్','జూలై','ఆగ','సెప్','అక్టో','నవ','డిసె'];

export default function AnalyticsPage() {
  const { lang }         = useLanguage();
  const [tab,    setTab] = useState('overview');
  const [year,   setYear]= useState(new Date().getFullYear());
  const [month,  setMonth]=useState(new Date().getMonth()+1);
  const [data,   setData]= useState(null);
  const [plData, setPlData]= useState(null);
  const [loanData,setLoanData]=useState(null);
  const [schemeData,setSchemeData]=useState(null);
  const [aiInsight,setAiInsight]=useState('');
  const [aiLoading,setAiLoading]=useState(false);
  const [loading,setLoading]=useState(true);

  useEffect(() => {
    const fetchAll = async () => {
      setLoading(true);
      try {
        const [salesRes, plRes, loanRes, schemeRes] = await Promise.all([
          API.get(`/reports/sales-analytics?year=${year}&lang=${lang}`),
          API.get(`/reports/profit-loss?month=${month}&year=${year}&lang=${lang}`),
          API.get(`/reports/loans-summary?lang=${lang}`),
          API.get(`/reports/schemes-summary?lang=${lang}`),
        ]);
        setData(salesRes.data);
        setPlData(plRes.data);
        setLoanData(loanRes.data);
        setSchemeData(schemeRes.data);
      } catch(err) { console.error(err); }
      finally { setLoading(false); }
    };
    fetchAll();
  }, [year, month, lang]);

  const getAiInsights = async () => {
    setAiLoading(true);
    try {
      const res = await API.get(`/ai/monthly-insights?month=${month}&year=${year}&lang=${lang}`);
      setAiInsight(res.data.insights);
    } catch(err) { setAiInsight('AI insights unavailable. Please check your Claude API key.'); }
    finally { setAiLoading(false); }
  };

  if (loading) return <div className="loading-spinner"><div className="spinner"/></div>;

  const months = lang === 'te' ? MONTHS_TE : MONTHS_EN;
  const monthlyData = data?.monthlyData || [];
  const maxRevenue  = Math.max(...monthlyData.map(m => m.total.revenue), 1);

  return (
    <div>
      {/* Header */}
      <div style={{ display:'flex', alignItems:'center', justifyContent:'space-between', marginBottom:'24px', flexWrap:'wrap', gap:'12px' }}>
        <div style={{ display:'flex', alignItems:'center', gap:'12px' }}>
          <FaChartBar color="#C9A84C" size={22}/>
          <h1 style={{ fontSize:'24px', fontWeight:'700', color:'#1A1208' }}>
            {lang==='te' ? 'విశ్లేషణలు' : 'Analytics & Reports'}
          </h1>
        </div>
        <div style={{ display:'flex', gap:'10px', alignItems:'center' }}>
          <select value={year} onChange={e => setYear(parseInt(e.target.value))} style={{ padding:'9px 14px', border:'1.5px solid #E8E0D0', borderRadius:'10px', fontSize:'13px', color:'#2D2010', outline:'none' }}>
            {[2024,2025,2026].map(y => <option key={y} value={y}>{y}</option>)}
          </select>
          <select value={month} onChange={e => setMonth(parseInt(e.target.value))} style={{ padding:'9px 14px', border:'1.5px solid #E8E0D0', borderRadius:'10px', fontSize:'13px', color:'#2D2010', outline:'none' }}>
            {MONTHS_EN.slice(1).map((m,i) => <option key={i+1} value={i+1}>{m}</option>)}
          </select>
        </div>
      </div>

      {/* Tabs */}
      <div style={{ display:'flex', gap:'4px', background:'#F5F5F5', borderRadius:'12px', padding:'4px', marginBottom:'24px', width:'fit-content' }}>
        {[
          { key:'overview', label: lang==='te' ? 'అవలోకనం' : 'Overview' },
          { key:'sales',    label: lang==='te' ? 'అమ్మకాలు' : 'Sales' },
          { key:'pl',       label: lang==='te' ? 'లాభనష్టాలు' : 'Profit & Loss' },
          { key:'loans',    label: lang==='te' ? 'రుణాలు' : 'Loans' },
          { key:'schemes',  label: lang==='te' ? 'పథకాలు' : 'Schemes' },
        ].map(t => (
          <button key={t.key} onClick={() => setTab(t.key)} style={{
            padding:'8px 18px', borderRadius:'10px', fontSize:'13px', fontWeight:'600', cursor:'pointer', border:'none', transition:'all 0.2s',
            background: tab===t.key ? '#FFFFFF' : 'transparent',
            color:      tab===t.key ? '#1A1208'  : '#8A7050',
            boxShadow:  tab===t.key ? '0 2px 8px rgba(0,0,0,0.1)' : 'none',
          }}>{t.label}</button>
        ))}
      </div>

      {/* OVERVIEW TAB */}
      {tab === 'overview' && (
        <div>
          {/* Year totals */}
          <div style={{ display:'grid', gridTemplateColumns:'repeat(auto-fit,minmax(180px,1fr))', gap:'16px', marginBottom:'24px' }}>
            {[
              { label: lang==='te' ? 'మొత్తం ఆదాయం' : 'Total Revenue',  value:`₹${(data?.yearTotals?.revenue||0).toLocaleString()}`, color:'#27AE60', bg:'#F0FFF4' },
              { label: lang==='te' ? 'మొత్తం లాభం'   : 'Total Profit',   value:`₹${(data?.yearTotals?.profit||0).toLocaleString()}`,  color:'#3498DB', bg:'#EBF5FB' },
              { label: lang==='te' ? 'మొత్తం బిల్లులు' : 'Total Bills',  value: data?.yearTotals?.bills || 0,                          color:'#C9A84C', bg:'#FDF8F0' },
              { label: lang==='te' ? 'మొత్తం తగ్గింపు' : 'Total Bargain', value:`₹${(data?.yearTotals?.bargain||0).toLocaleString()}`, color:'#E74C3C', bg:'#FFF3F3' },
            ].map((s,i) => (
              <div key={i} style={{ background:s.bg, borderRadius:'14px', padding:'18px', border:`1px solid ${s.color}33` }}>
                <div style={{ fontSize:'12px', color:'#8A7050', marginBottom:'4px' }}>{s.label}</div>
                <div style={{ fontSize:'26px', fontWeight:'700', color:s.color }}>{s.value}</div>
              </div>
            ))}
          </div>

          {/* Monthly Revenue Bar Chart */}
          <div style={{ background:'#FFFFFF', borderRadius:'16px', padding:'24px', boxShadow:'0 2px 12px rgba(0,0,0,0.05)', marginBottom:'24px' }}>
            <h3 style={{ fontSize:'16px', fontWeight:'600', color:'#1A1208', marginBottom:'20px' }}>
              {lang==='te' ? `${year} నెలవారీ ఆదాయం` : `${year} Monthly Revenue`}
            </h3>
            <div style={{ display:'flex', alignItems:'flex-end', gap:'8px', height:'160px', paddingBottom:'8px' }}>
              {monthlyData.map((m, i) => (
                <div key={i} style={{ flex:1, display:'flex', flexDirection:'column', alignItems:'center', gap:'4px' }}>
                  <div style={{ fontSize:'10px', color:'#8A7050', fontWeight:'600' }}>
                    {m.total.revenue > 0 ? `₹${Math.round(m.total.revenue/1000)}k` : ''}
                  </div>
                  <div style={{
                    width:'100%', borderRadius:'4px 4px 0 0',
                    background: m.total.revenue > 0
                      ? 'linear-gradient(180deg, #E8C97A, #C9A84C)'
                      : '#F5EDD8',
                    height:`${Math.max((m.total.revenue/maxRevenue)*130, m.total.revenue > 0 ? 8 : 0)}px`,
                    transition:'height 0.3s',
                    cursor:'pointer',
                    position:'relative',
                  }}>
                    <div style={{ position:'absolute', bottom:'calc(100% + 4px)', left:'50%', transform:'translateX(-50%)', background:'#1A1208', color:'#C9A84C', padding:'4px 8px', borderRadius:'6px', fontSize:'11px', fontWeight:'600', whiteSpace:'nowrap', opacity:0, transition:'opacity 0.2s', pointerEvents:'none' }} className="bar-tooltip">
                      ₹{m.total.revenue?.toLocaleString()}
                    </div>
                  </div>
                  <div style={{ fontSize:'10px', color:'#8A7050' }}>{months[m.month]}</div>
                </div>
              ))}
            </div>
          </div>

          {/* AI Insights */}
          <div style={{ background:'linear-gradient(135deg,#1A1208,#2D2010)', borderRadius:'16px', padding:'24px', border:'1px solid rgba(201,168,76,0.3)' }}>
            <div style={{ display:'flex', alignItems:'center', justifyContent:'space-between', marginBottom:'16px' }}>
              <div style={{ display:'flex', alignItems:'center', gap:'10px' }}>
                <FaRobot color="#C9A84C" size={20}/>
                <span style={{ color:'#C9A84C', fontWeight:'600', fontSize:'15px' }}>
                  {lang==='te' ? 'AI వ్యాపార అంతర్దృష్టులు' : 'AI Business Insights'}
                </span>
              </div>
              <button onClick={getAiInsights} disabled={aiLoading} style={{ background:'linear-gradient(135deg,#C9A84C,#E8C97A)', color:'#1A1208', border:'none', padding:'9px 20px', borderRadius:'10px', fontWeight:'600', cursor:'pointer', fontSize:'13px', opacity: aiLoading ? 0.7 : 1 }}>
                {aiLoading ? 'Generating...' : lang==='te' ? 'అంతర్దృష్టులు పొందండి' : 'Get Insights'}
              </button>
            </div>
            {aiInsight ? (
              <div style={{ color:'#E8C97A', fontSize:'14px', lineHeight:'1.8', whiteSpace:'pre-wrap' }}>{aiInsight}</div>
            ) : (
              <div style={{ color:'#5C4A2A', fontSize:'14px', textAlign:'center', padding:'20px' }}>
                {lang==='te' ? '"అంతర్దృష్టులు పొందండి" నొక్కండి' : 'Click "Get Insights" to see AI analysis of this month\'s business performance'}
              </div>
            )}
          </div>
        </div>
      )}

      {/* SALES TAB */}
      {tab === 'sales' && (
        <div>
          <div style={{ display:'grid', gridTemplateColumns:'repeat(auto-fit,minmax(280px,1fr))', gap:'20px' }}>
            {/* Top Categories */}
            <div style={{ background:'#FFFFFF', borderRadius:'16px', padding:'22px', boxShadow:'0 2px 12px rgba(0,0,0,0.05)' }}>
              <h3 style={{ fontSize:'15px', fontWeight:'600', color:'#1A1208', marginBottom:'16px' }}>
                {lang==='te' ? 'అగ్ర వర్గాలు' : 'Top Categories'}
              </h3>
              {(data?.topCategories || []).map((cat, i) => (
                <div key={i} style={{ display:'flex', justifyContent:'space-between', alignItems:'center', padding:'10px 0', borderBottom:'1px solid #F5EDD8' }}>
                  <div style={{ display:'flex', alignItems:'center', gap:'10px' }}>
                    <span style={{ background:'linear-gradient(135deg,#C9A84C,#E8C97A)', color:'#1A1208', width:'24px', height:'24px', borderRadius:'50%', display:'flex', alignItems:'center', justifyContent:'center', fontSize:'12px', fontWeight:'700' }}>{i+1}</span>
                    <span style={{ fontSize:'14px', fontWeight:'500', color:'#1A1208', textTransform:'capitalize' }}>{cat._id}</span>
                  </div>
                  <div style={{ textAlign:'right' }}>
                    <div style={{ fontSize:'14px', fontWeight:'700', color:'#C9A84C' }}>₹{cat.totalRevenue?.toLocaleString()}</div>
                    <div style={{ fontSize:'11px', color:'#8A7050' }}>{cat.count || cat.totalBills} bills</div>
                  </div>
                </div>
              ))}
            </div>

            {/* Payment Mode Breakdown */}
            <div style={{ background:'#FFFFFF', borderRadius:'16px', padding:'22px', boxShadow:'0 2px 12px rgba(0,0,0,0.05)' }}>
              <h3 style={{ fontSize:'15px', fontWeight:'600', color:'#1A1208', marginBottom:'16px' }}>
                {lang==='te' ? 'చెల్లింపు విధానాలు' : 'Payment Methods'}
              </h3>
              {(data?.paymentModes || []).map((pm, i) => {
                const total = (data?.paymentModes||[]).reduce((s,p) => s+(p.totalAmount||0), 0);
                const pct   = total > 0 ? Math.round((pm.totalAmount/total)*100) : 0;
                const colors = { cash:'#27AE60', upi:'#3498DB', card:'#9B59B6', credit:'#E67E22', mixed:'#E74C3C' };
                return (
                  <div key={i} style={{ marginBottom:'14px' }}>
                    <div style={{ display:'flex', justifyContent:'space-between', fontSize:'13px', marginBottom:'5px' }}>
                      <span style={{ fontWeight:'600', color:'#2D2010', textTransform:'uppercase' }}>{pm._id}</span>
                      <span style={{ color:'#8A7050' }}>₹{pm.totalAmount?.toLocaleString()} ({pct}%)</span>
                    </div>
                    <div style={{ background:'#F5EDD8', borderRadius:'4px', height:'8px', overflow:'hidden' }}>
                      <div style={{ height:'100%', width:`${pct}%`, background: colors[pm._id] || '#C9A84C', borderRadius:'4px', transition:'width 0.4s' }}/>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Monthly table */}
          <div style={{ background:'#FFFFFF', borderRadius:'16px', overflow:'hidden', boxShadow:'0 2px 12px rgba(0,0,0,0.05)', marginTop:'20px' }}>
            <table style={{ width:'100%', borderCollapse:'collapse', fontSize:'13px' }}>
              <thead>
                <tr style={{ background:'#1A1208' }}>
                  {[lang==='te'?'నెల':'Month', lang==='te'?'ఆదాయం':'Revenue', lang==='te'?'లాభం':'Profit', lang==='te'?'బిల్లులు':'Bills', lang==='te'?'బంగారు':'Gold', lang==='te'?'వెండి':'Silver'].map(h => (
                    <th key={h} style={{ padding:'13px 14px', textAlign:'left', color:'#C9A84C', fontWeight:'600', fontSize:'12px', textTransform:'uppercase' }}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {monthlyData.filter(m => m.total.bills > 0).map((m, i) => (
                  <tr key={i} style={{ borderBottom:'1px solid #F5EDD8', background: i%2===0 ? '#FFFFFF' : '#FDFAF5' }}>
                    <td style={{ padding:'11px 14px', fontWeight:'600', color:'#1A1208' }}>{months[m.month]}</td>
                    <td style={{ padding:'11px 14px', fontWeight:'700', color:'#27AE60' }}>₹{m.total.revenue?.toLocaleString()}</td>
                    <td style={{ padding:'11px 14px', fontWeight:'700', color:'#3498DB' }}>₹{m.total.profit?.toLocaleString()}</td>
                    <td style={{ padding:'11px 14px', color:'#6B5B3E' }}>{m.total.bills}</td>
                    <td style={{ padding:'11px 14px', color:'#C9A84C' }}>₹{m.gold?.revenue?.toLocaleString()}</td>
                    <td style={{ padding:'11px 14px', color:'#888' }}>₹{m.silver?.revenue?.toLocaleString()}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* PROFIT & LOSS TAB */}
      {tab === 'pl' && plData && (
        <div>
          <div style={{ display:'grid', gridTemplateColumns:'repeat(auto-fit,minmax(200px,1fr))', gap:'16px', marginBottom:'24px' }}>
            {[
              { label: lang==='te'?'మొత్తం ఆదాయం':'Total Revenue',  value:`₹${plData.income?.totalRevenue?.toLocaleString()}`,  color:'#27AE60', bg:'#F0FFF4' },
              { label: lang==='te'?'మొత్తం లాభం'  :'Gross Profit',   value:`₹${plData.income?.totalProfit?.toLocaleString()}`,   color:'#3498DB', bg:'#EBF5FB' },
              { label: lang==='te'?'మొత్తం ఖర్చులు':'Total Expenses', value:`₹${plData.expenses?.totalExpenses?.toLocaleString()}`,color:'#E74C3C', bg:'#FFF3F3' },
              { label: lang==='te'?'నికర లాభం'     :'Net Profit',     value:`₹${plData.netProfit?.toLocaleString()}`,             color: plData.netProfit >= 0 ? '#27AE60' : '#E74C3C', bg: plData.netProfit >= 0 ? '#F0FFF4' : '#FFF3F3' },
            ].map((s,i) => (
              <div key={i} style={{ background:s.bg, borderRadius:'14px', padding:'18px', border:`1px solid ${s.color}33` }}>
                <div style={{ fontSize:'12px', color:'#8A7050', marginBottom:'4px' }}>{s.label}</div>
                <div style={{ fontSize:'26px', fontWeight:'700', color:s.color }}>{s.value}</div>
              </div>
            ))}
          </div>

          <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:'20px' }}>
            {/* Income breakdown */}
            <div style={{ background:'#FFFFFF', borderRadius:'16px', padding:'22px', boxShadow:'0 2px 12px rgba(0,0,0,0.05)' }}>
              <h3 style={{ fontSize:'15px', fontWeight:'600', color:'#1A1208', marginBottom:'16px' }}>Income by Metal</h3>
              {(plData.income?.byMetal||[]).map((m,i) => (
                <div key={i} style={{ display:'flex', justifyContent:'space-between', padding:'10px 0', borderBottom:'1px solid #F5EDD8', fontSize:'14px' }}>
                  <span style={{ textTransform:'capitalize', fontWeight:'500', color:'#1A1208' }}>{m.metalType}</span>
                  <div style={{ textAlign:'right' }}>
                    <div style={{ fontWeight:'700', color:'#27AE60' }}>₹{m.totalRevenue?.toLocaleString()}</div>
                    <div style={{ fontSize:'12px', color:'#3498DB' }}>profit: ₹{m.totalProfit?.toLocaleString()}</div>
                  </div>
                </div>
              ))}
            </div>

            {/* Expense breakdown */}
            <div style={{ background:'#FFFFFF', borderRadius:'16px', padding:'22px', boxShadow:'0 2px 12px rgba(0,0,0,0.05)' }}>
              <h3 style={{ fontSize:'15px', fontWeight:'600', color:'#1A1208', marginBottom:'16px' }}>Expense Breakdown</h3>
              {(plData.expenses?.breakdown||[]).map((e,i) => (
                <div key={i} style={{ display:'flex', justifyContent:'space-between', padding:'10px 0', borderBottom:'1px solid #F5EDD8', fontSize:'14px' }}>
                  <span style={{ textTransform:'capitalize', fontWeight:'500', color:'#1A1208' }}>{TYPE_LABELS[e.type]||e.type}</span>
                  <span style={{ fontWeight:'700', color:'#E74C3C' }}>₹{e.amount?.toLocaleString()}</span>
                </div>
              ))}
              {(plData.expenses?.breakdown||[]).length === 0 && <p style={{ color:'#8A7050', fontSize:'14px' }}>No expenses this month</p>}
            </div>
          </div>
        </div>
      )}

      {/* LOANS TAB */}
      {tab === 'loans' && loanData && (
        <div>
          <div style={{ display:'grid', gridTemplateColumns:'repeat(auto-fit,minmax(180px,1fr))', gap:'16px', marginBottom:'24px' }}>
            {[
              { label:'Active Loans',     value: loanData.summary?.totalActiveLoans,                               color:'#27AE60', bg:'#F0FFF4' },
              { label:'Overdue Loans',    value: loanData.summary?.totalOverdueLoans,                              color:'#E74C3C', bg:'#FFF3F3' },
              { label:'Total Principal',  value:`₹${loanData.summary?.totalPrincipal?.toLocaleString()}`,          color:'#3498DB', bg:'#EBF5FB' },
              { label:'Total Interest',   value:`₹${loanData.summary?.totalInterest?.toLocaleString()}`,           color:'#F39C12', bg:'#FFF8E1' },
              { label:'Total Outstanding',value:`₹${loanData.summary?.totalOutstanding?.toLocaleString()}`,        color:'#C9A84C', bg:'#FDF8F0' },
            ].map((s,i) => (
              <div key={i} style={{ background:s.bg, borderRadius:'14px', padding:'16px', border:`1px solid ${s.color}33` }}>
                <div style={{ fontSize:'11px', color:'#8A7050', marginBottom:'3px' }}>{s.label}</div>
                <div style={{ fontSize:'22px', fontWeight:'700', color:s.color }}>{s.value}</div>
              </div>
            ))}
          </div>

          {/* Overdue loans */}
          {loanData.overdueLoans?.length > 0 && (
            <div style={{ background:'#FFFFFF', borderRadius:'16px', padding:'22px', boxShadow:'0 2px 12px rgba(0,0,0,0.05)', marginBottom:'20px', border:'1px solid #FFCDD2' }}>
              <h3 style={{ fontSize:'15px', fontWeight:'600', color:'#E74C3C', marginBottom:'14px' }}>⚠ Overdue Loans</h3>
              {loanData.overdueLoans.map((l,i) => (
                <div key={i} style={{ display:'flex', justifyContent:'space-between', padding:'12px 0', borderBottom:'1px solid #FFF3F3', fontSize:'13px' }}>
                  <div>
                    <div style={{ fontWeight:'600', color:'#1A1208' }}>{l.customerName}</div>
                    <div style={{ color:'#6B5B3E' }}>{l.customerPhone} | {l.loanNumber}</div>
                  </div>
                  <div style={{ textAlign:'right' }}>
                    <div style={{ fontWeight:'700', color:'#E74C3C', fontSize:'15px' }}>₹{l.totalOutstanding?.toLocaleString()}</div>
                    <div style={{ color:'#F39C12', fontSize:'12px' }}>{l.daysOverdue || 0} days overdue</div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* SCHEMES TAB */}
      {tab === 'schemes' && schemeData && (
        <div>
          <div style={{ display:'grid', gridTemplateColumns:'repeat(auto-fit,minmax(180px,1fr))', gap:'16px', marginBottom:'24px' }}>
            {[
              { label:'Active Enrollments', value: schemeData.summary?.totalActive,                                   color:'#27AE60', bg:'#F0FFF4' },
              { label:'Completed',          value: schemeData.summary?.totalCompleted,                                 color:'#3498DB', bg:'#EBF5FB' },
              { label:'Overdue Payments',   value: schemeData.summary?.totalOverdue,                                   color:'#E74C3C', bg:'#FFF3F3' },
              { label:'Total Collected',    value:`₹${schemeData.summary?.totalCollected?.toLocaleString()}`,          color:'#C9A84C', bg:'#FDF8F0' },
              { label:'Expected This Month',value:`₹${schemeData.summary?.expectedThisMonth?.toLocaleString()}`,       color:'#F39C12', bg:'#FFF8E1' },
              { label:'Collected This Month',value:`₹${schemeData.summary?.collectedThisMonth?.toLocaleString()}`,     color:'#27AE60', bg:'#F0FFF4' },
            ].map((s,i) => (
              <div key={i} style={{ background:s.bg, borderRadius:'14px', padding:'16px', border:`1px solid ${s.color}33` }}>
                <div style={{ fontSize:'11px', color:'#8A7050', marginBottom:'3px' }}>{s.label}</div>
                <div style={{ fontSize:'22px', fontWeight:'700', color:s.color }}>{s.value}</div>
              </div>
            ))}
          </div>

          {/* Overdue customers */}
          {schemeData.overdueCustomers?.length > 0 && (
            <div style={{ background:'#FFFFFF', borderRadius:'16px', padding:'22px', boxShadow:'0 2px 12px rgba(0,0,0,0.05)', border:'1px solid #FFE082' }}>
              <h3 style={{ fontSize:'15px', fontWeight:'600', color:'#F39C12', marginBottom:'14px' }}>⚠ Overdue Scheme Payments</h3>
              {schemeData.overdueCustomers.map((c,i) => (
                <div key={i} style={{ display:'flex', justifyContent:'space-between', padding:'12px 0', borderBottom:'1px solid #FFF8E1', fontSize:'13px' }}>
                  <div>
                    <div style={{ fontWeight:'600', color:'#1A1208' }}>{c.customerName}</div>
                    <div style={{ color:'#6B5B3E' }}>{c.customerPhone} | {c.schemeName}</div>
                  </div>
                  <div style={{ textAlign:'right' }}>
                    <div style={{ fontWeight:'700', color:'#F39C12', fontSize:'15px' }}>₹{((c.monthsPending||0)*(c.monthlyAmount||0)).toLocaleString()}</div>
                    <div style={{ color:'#E74C3C', fontSize:'12px' }}>{c.monthsPending} months pending</div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}

const TYPE_LABELS = { rent:'Rent', salary:'Salary', electricity:'Electricity', gold_purchase:'Gold Purchase', silver_purchase:'Silver Purchase', maintenance:'Maintenance', marketing:'Marketing', food:'Food', transport:'Transport', medical:'Medical', education:'Education', miscellaneous:'Miscellaneous' };