import React, { useState, useEffect, useCallback } from 'react';
import { FaWallet, FaPlus, FaTimes } from 'react-icons/fa';
import { useLanguage } from '../../context/LanguageContext';
import API from '../../utils/api';

const TYPE_LABELS = { rent:'Rent', salary:'Salary', electricity:'Electricity', gold_purchase:'Gold Purchase', silver_purchase:'Silver Purchase', maintenance:'Maintenance', marketing:'Marketing', food:'Food', transport:'Transport', medical:'Medical', education:'Education', miscellaneous:'Miscellaneous' };
const MONTHS = ['','January','February','March','April','May','June','July','August','September','October','November','December'];

export default function ExpensesPage() {
  const { lang } = useLanguage();
  const [expenses,  setExpenses]  = useState([]);
  const [summary,   setSummary]   = useState({});
  const [loading,   setLoading]   = useState(true);
  const [period,    setPeriod]    = useState('monthly');
  const [owner,     setOwner]     = useState('');
  const [showAdd,   setShowAdd]   = useState(false);
  const [month,     setMonth]     = useState(new Date().getMonth()+1);
  const [year,      setYear]      = useState(new Date().getFullYear());

  const fetchExpenses = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams({ period, ...(owner && {expenseOwner:owner}), month, year });
      const res = await API.get(`/expenses?${params}`);
      setExpenses(res.data.data || []);
      setSummary(res.data.summary || {});
    } catch(err) { console.error(err); }
    finally { setLoading(false); }
  }, [period, owner, month, year]);

  useEffect(() => { fetchExpenses(); }, [fetchExpenses]);

  const deleteExpense = async id => {
    if (!window.confirm('Delete this expense?')) return;
    try { await API.delete(`/expenses/${id}`); fetchExpenses(); }
    catch(err) { alert('Failed to delete'); }
  };

  return (
    <div>
      <div style={{ display:'flex', alignItems:'center', justifyContent:'space-between', marginBottom:'24px', flexWrap:'wrap', gap:'12px' }}>
        <div style={{ display:'flex', alignItems:'center', gap:'12px' }}>
          <FaWallet color="#C9A84C" size={22}/>
          <h1 style={{ fontSize:'24px', fontWeight:'700', color:'#1A1208' }}>
            {lang==='te' ? 'ఖర్చుల నిర్వహణ' : 'Expense Management'}
          </h1>
        </div>
        <button onClick={() => setShowAdd(true)} className="btn-gold" style={{ padding:'10px 20px' }}>
          <FaPlus size={13}/> Add Expense
        </button>
      </div>

      {/* Summary Cards */}
      <div style={{ display:'grid', gridTemplateColumns:'repeat(auto-fit,minmax(180px,1fr))', gap:'16px', marginBottom:'24px' }}>
        {[
          { label:'Shop Expenses',     value:`₹${(summary.shopTotal||0).toLocaleString()}`,     color:'#E74C3C', bg:'#FFF3F3' },
          { label:'Personal Expenses', value:`₹${(summary.personalTotal||0).toLocaleString()}`, color:'#3498DB', bg:'#EBF5FB' },
          { label:'Grand Total',       value:`₹${(summary.grandTotal||0).toLocaleString()}`,   color:'#C9A84C', bg:'#FDF8F0' },
        ].map((s,i) => (
          <div key={i} style={{ background:s.bg, borderRadius:'14px', padding:'18px', border:`1px solid ${s.color}33` }}>
            <div style={{ fontSize:'12px', color:'#8A7050', marginBottom:'4px' }}>{s.label}</div>
            <div style={{ fontSize:'26px', fontWeight:'700', color:s.color }}>{s.value}</div>
          </div>
        ))}
      </div>

      {/* Filters */}
      <div style={{ display:'flex', gap:'12px', marginBottom:'20px', flexWrap:'wrap', alignItems:'center' }}>
        {['daily','weekly','monthly','yearly'].map(p => (
          <button key={p} onClick={() => setPeriod(p)} style={{
            padding:'8px 18px', borderRadius:'20px', fontSize:'13px', fontWeight:'600', cursor:'pointer',
            background: period===p ? '#1A1208' : '#FFFFFF',
            color:      period===p ? '#C9A84C' : '#6B5B3E',
            border:     `1.5px solid ${period===p ? '#C9A84C' : '#E8E0D0'}`,
          }}>{p.charAt(0).toUpperCase()+p.slice(1)}</button>
        ))}
        <select value={owner} onChange={e => setOwner(e.target.value)} style={{ padding:'9px 14px', border:'1.5px solid #E8E0D0', borderRadius:'10px', fontSize:'13px', color:'#2D2010', outline:'none' }}>
          <option value="">All</option>
          <option value="shop">Shop only</option>
          <option value="personal">Personal only</option>
        </select>
        {period === 'monthly' && (
          <>
            <select value={month} onChange={e => setMonth(parseInt(e.target.value))} style={{ padding:'9px 14px', border:'1.5px solid #E8E0D0', borderRadius:'10px', fontSize:'13px', color:'#2D2010', outline:'none' }}>
              {MONTHS.slice(1).map((m,i) => <option key={i+1} value={i+1}>{m}</option>)}
            </select>
            <select value={year} onChange={e => setYear(parseInt(e.target.value))} style={{ padding:'9px 14px', border:'1.5px solid #E8E0D0', borderRadius:'10px', fontSize:'13px', color:'#2D2010', outline:'none' }}>
              {[2024,2025,2026].map(y => <option key={y} value={y}>{y}</option>)}
            </select>
          </>
        )}
      </div>

      {/* Expenses Table */}
      {loading ? (
        <div className="loading-spinner"><div className="spinner"/></div>
      ) : expenses.length === 0 ? (
        <div style={{ textAlign:'center', padding:'60px', color:'#8A7050' }}>No expenses found for this period</div>
      ) : (
        <div style={{ background:'#FFFFFF', borderRadius:'16px', boxShadow:'0 2px 12px rgba(0,0,0,0.05)', overflow:'hidden' }}>
          <table style={{ width:'100%', borderCollapse:'collapse', fontSize:'14px' }}>
            <thead>
              <tr style={{ background:'#FDF8F0', borderBottom:'2px solid rgba(201,168,76,0.2)' }}>
                {['Date','Type','Owner','Description','Amount','Action'].map(h => (
                  <th key={h} style={{ padding:'13px 16px', textAlign:'left', color:'#6B5B3E', fontWeight:'600', fontSize:'12px', textTransform:'uppercase' }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {expenses.map((exp, i) => (
                <tr key={exp._id} style={{ borderBottom:'1px solid #F5EDD8', background: i%2===0 ? '#FFFFFF' : '#FDFAF5' }}>
                  <td style={{ padding:'12px 16px', color:'#6B5B3E', fontSize:'13px' }}>{new Date(exp.expenseDate).toLocaleDateString('en-IN')}</td>
                  <td style={{ padding:'12px 16px' }}>
                    <span style={{ background:'#FDF8F0', color:'#A07830', padding:'3px 10px', borderRadius:'8px', fontSize:'12px', fontWeight:'600' }}>
                      {TYPE_LABELS[exp.type] || exp.type}
                    </span>
                  </td>
                  <td style={{ padding:'12px 16px' }}>
                    <span style={{ background: exp.expenseOwner==='shop' ? '#EBF5FB' : '#F0FFF4', color: exp.expenseOwner==='shop' ? '#3498DB' : '#27AE60', padding:'3px 10px', borderRadius:'8px', fontSize:'12px', fontWeight:'600' }}>
                      {exp.expenseOwner}
                    </span>
                  </td>
                  <td style={{ padding:'12px 16px', color:'#2D2010' }}>{exp.description || '—'}</td>
                  <td style={{ padding:'12px 16px', fontWeight:'700', color:'#E74C3C', fontSize:'15px' }}>₹{exp.amount?.toLocaleString()}</td>
                  <td style={{ padding:'12px 16px' }}>
                    <button onClick={() => deleteExpense(exp._id)} style={{ background:'#FFF3F3', color:'#E74C3C', border:'none', padding:'5px 12px', borderRadius:'6px', cursor:'pointer', fontSize:'12px' }}>Delete</button>
                  </td>
                </tr>
              ))}
            </tbody>
            <tfoot>
              <tr style={{ background:'#1A1208' }}>
                <td colSpan={4} style={{ padding:'13px 16px', color:'#C9A84C', fontWeight:'700', fontSize:'14px' }}>TOTAL</td>
                <td style={{ padding:'13px 16px', color:'#C9A84C', fontWeight:'700', fontSize:'18px' }}>₹{(summary.grandTotal||0).toLocaleString()}</td>
                <td/>
              </tr>
            </tfoot>
          </table>
        </div>
      )}

      {showAdd && <AddExpenseModal onClose={() => setShowAdd(false)} onSuccess={() => { setShowAdd(false); fetchExpenses(); }}/>}
    </div>
  );
}

function AddExpenseModal({ onClose, onSuccess }) {
  const [form, setForm] = useState({ expenseOwner:'shop', type:'rent', amount:'', description:'', expenseDate:new Date().toISOString().split('T')[0] });
  const [submitting, setSubmitting] = useState(false);
  const [error, setError]           = useState('');

  const handleSubmit = async e => {
    e.preventDefault(); setError(''); setSubmitting(true);
    try { await API.post('/expenses', { ...form, amount: parseFloat(form.amount) }); onSuccess(); }
    catch(err) { setError(err.response?.data?.message || 'Failed'); }
    finally { setSubmitting(false); }
  };

  const inp = { width:'100%', padding:'10px 14px', border:'1.5px solid #E8E0D0', borderRadius:'10px', fontSize:'14px', outline:'none', color:'#2D2010', boxSizing:'border-box' };
  const lbl = { display:'block', fontSize:'12px', fontWeight:'600', color:'#6B5B3E', marginBottom:'6px', textTransform:'uppercase' };
  const ch  = e => setForm(p=>({...p,[e.target.name]:e.target.value}));

  return (
    <Modal title="Add Expense" onClose={onClose}>
      {error && <div style={{ background:'#FFF3F3', border:'1px solid #FFCDD2', borderRadius:'10px', padding:'12px', marginBottom:'16px', color:'#C62828', fontSize:'13px' }}>{error}</div>}
      <form onSubmit={handleSubmit}>
        <div style={{ display:'flex', flexDirection:'column', gap:'14px', marginBottom:'20px' }}>
          <div><label style={lbl}>Expense Owner *</label>
            <select name="expenseOwner" value={form.expenseOwner} onChange={ch} style={inp}>
              <option value="shop">Shop Expense</option>
              <option value="personal">Personal Expense</option>
            </select>
          </div>
          <div><label style={lbl}>Type *</label>
            <select name="type" value={form.type} onChange={ch} style={inp}>
              {Object.entries(TYPE_LABELS).map(([k,v]) => <option key={k} value={k}>{v}</option>)}
            </select>
          </div>
          <div><label style={lbl}>Amount (₹) *</label><input name="amount" type="number" value={form.amount} onChange={ch} required style={inp} placeholder="0"/></div>
          <div><label style={lbl}>Description</label><input name="description" value={form.description} onChange={ch} style={inp} placeholder="e.g. March rent payment"/></div>
          <div><label style={lbl}>Date</label><input name="expenseDate" type="date" value={form.expenseDate} onChange={ch} style={inp}/></div>
        </div>
        <div style={{ display:'flex', gap:'12px', justifyContent:'flex-end' }}>
          <button type="button" onClick={onClose} className="btn-outline">Cancel</button>
          <button type="submit" disabled={submitting} className="btn-gold" style={{ padding:'11px 28px' }}>{submitting ? 'Saving...' : 'Add Expense'}</button>
        </div>
      </form>
    </Modal>
  );
}

function Modal({ title, onClose, children }) {
  return (
    <div style={{ position:'fixed', inset:0, background:'rgba(0,0,0,0.6)', zIndex:1000, display:'flex', alignItems:'center', justifyContent:'center', padding:'20px' }} onClick={onClose}>
      <div style={{ background:'#FFFFFF', borderRadius:'20px', padding:'28px', width:'100%', maxWidth:'480px', maxHeight:'90vh', overflowY:'auto', boxShadow:'0 20px 60px rgba(0,0,0,0.3)' }} onClick={e => e.stopPropagation()}>
        <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:'24px' }}>
          <h2 style={{ fontSize:'18px', fontWeight:'700', color:'#1A1208' }}>{title}</h2>
          <button onClick={onClose} style={{ background:'#F5F5F5', border:'none', width:'32px', height:'32px', borderRadius:'50%', cursor:'pointer', display:'flex', alignItems:'center', justifyContent:'center', color:'#6B5B3E' }}><FaTimes size={14}/></button>
        </div>
        {children}
      </div>
    </div>
  );
}