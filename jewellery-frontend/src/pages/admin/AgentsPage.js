import React, { useState, useEffect, useCallback } from 'react';
import { FaUserTie, FaPlus, FaTimes, FaCheckCircle, FaExclamationCircle } from 'react-icons/fa';
import { useLanguage } from '../../context/LanguageContext';
import API from '../../utils/api';

export default function AgentsPage() {
  const { lang }    = useLanguage();
  const [agents,    setAgents]    = useState([]);
  const [loading,   setLoading]   = useState(true);
  const [showAdd,   setShowAdd]   = useState(false);
  const [selected,  setSelected]  = useState(null);
  const [showTxn,   setShowTxn]   = useState(null);

  const fetchAgents = useCallback(async () => {
    setLoading(true);
    try {
      const res = await API.get('/agents');
      setAgents(res.data.data || []);
    } catch (err) { console.error(err); }
    finally { setLoading(false); }
  }, []);

  useEffect(() => { fetchAgents(); }, [fetchAgents]);

  const totalBalance = agents.reduce((sum, a) => sum + (a.currentBalance || 0), 0);

  return (
    <div>
      {/* Header */}
      <div style={{ display:'flex', alignItems:'center', justifyContent:'space-between', marginBottom:'24px', flexWrap:'wrap', gap:'12px' }}>
        <div style={{ display:'flex', alignItems:'center', gap:'12px' }}>
          <FaUserTie color="#C9A84C" size={22}/>
          <h1 style={{ fontSize:'24px', fontWeight:'700', color:'#1A1208' }}>
            {lang==='te' ? 'ఏజెంట్ నిర్వహణ' : 'Agent Management'}
          </h1>
        </div>
        <button onClick={() => setShowAdd(true)} className="btn-gold" style={{ padding:'10px 20px' }}>
          <FaPlus size={13}/> {lang==='te' ? 'నూతన ఏజెంట్' : 'Add Agent'}
        </button>
      </div>

      {/* Summary Card */}
      <div style={{ display:'grid', gridTemplateColumns:'repeat(auto-fit,minmax(200px,1fr))', gap:'16px', marginBottom:'24px' }}>
        <div style={{ background:'#FFF3F3', borderRadius:'14px', padding:'20px', border:'1px solid #FFCDD2' }}>
          <div style={{ fontSize:'12px', color:'#8A7050', marginBottom:'4px' }}>Total Balance Owed</div>
          <div style={{ fontSize:'28px', fontWeight:'700', color:'#E74C3C' }}>₹{totalBalance.toLocaleString()}</div>
          <div style={{ fontSize:'12px', color:'#8A7050', marginTop:'4px' }}>to all agents</div>
        </div>
        <div style={{ background:'#F0FFF4', borderRadius:'14px', padding:'20px', border:'1px solid #C8E6C9' }}>
          <div style={{ fontSize:'12px', color:'#8A7050', marginBottom:'4px' }}>Cleared Agents</div>
          <div style={{ fontSize:'28px', fontWeight:'700', color:'#27AE60' }}>
            {agents.filter(a => a.currentBalance === 0).length}
          </div>
          <div style={{ fontSize:'12px', color:'#8A7050', marginTop:'4px' }}>no pending balance</div>
        </div>
        <div style={{ background:'#FDF8F0', borderRadius:'14px', padding:'20px', border:'1px solid rgba(201,168,76,0.3)' }}>
          <div style={{ fontSize:'12px', color:'#8A7050', marginBottom:'4px' }}>Total Agents</div>
          <div style={{ fontSize:'28px', fontWeight:'700', color:'#C9A84C' }}>{agents.length}</div>
          <div style={{ fontSize:'12px', color:'#8A7050', marginTop:'4px' }}>active suppliers</div>
        </div>
      </div>

      {/* Agent Cards */}
      {loading ? (
        <div className="loading-spinner"><div className="spinner"/></div>
      ) : (
        <div style={{ display:'grid', gridTemplateColumns:'repeat(auto-fill,minmax(340px,1fr))', gap:'16px' }}>
          {agents.map(agent => (
            <div key={agent._id} style={{
              background:'#FFFFFF', borderRadius:'16px', padding:'22px',
              boxShadow:'0 2px 12px rgba(0,0,0,0.05)',
              border:`1px solid ${agent.currentBalance > 0 ? '#FFCDD2' : '#C8E6C9'}`,
              cursor:'pointer', transition:'all 0.2s',
            }}
            onClick={() => setSelected(agent)}
            onMouseEnter={e => e.currentTarget.style.transform='translateY(-3px)'}
            onMouseLeave={e => e.currentTarget.style.transform='translateY(0)'}
            >
              <div style={{ display:'flex', justifyContent:'space-between', alignItems:'flex-start', marginBottom:'16px' }}>
                <div>
                  <div style={{ fontSize:'17px', fontWeight:'700', color:'#1A1208', marginBottom:'4px' }}>{agent.name}</div>
                  <div style={{ fontSize:'13px', color:'#6B5B3E' }}>📞 {agent.phone}</div>
                  <div style={{ fontSize:'12px', color:'#8A7050', marginTop:'3px' }}>📍 {agent.address}</div>
                </div>
                <span style={{
                  background: agent.currentBalance === 0 ? '#F0FFF4' : '#FFF3F3',
                  color:      agent.currentBalance === 0 ? '#27AE60' : '#E74C3C',
                  padding:'4px 12px', borderRadius:'12px', fontSize:'12px', fontWeight:'700',
                  display:'flex', alignItems:'center', gap:'5px',
                }}>
                  {agent.currentBalance === 0 ? <><FaCheckCircle size={11}/> CLEARED</> : <><FaExclamationCircle size={11}/> BALANCE</>}
                </span>
              </div>

              <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center' }}>
                <div>
                  <div style={{ fontSize:'11px', color:'#8A7050', marginBottom:'2px' }}>Current Balance</div>
                  <div style={{ fontSize:'24px', fontWeight:'700', color: agent.currentBalance > 0 ? '#E74C3C' : '#27AE60' }}>
                    {agent.currentBalance === 0 ? '✓ Cleared' : `₹${agent.currentBalance.toLocaleString()}`}
                  </div>
                </div>
                <div style={{ display:'flex', gap:'8px' }}>
                  <button onClick={e => { e.stopPropagation(); setShowTxn({ agent, type:'purchase' }); }} style={{
                    background:'#FFF3F3', color:'#E74C3C', border:'1px solid #FFCDD2',
                    padding:'7px 14px', borderRadius:'8px', fontSize:'12px', fontWeight:'600', cursor:'pointer',
                  }}>+ Purchase</button>
                  <button onClick={e => { e.stopPropagation(); setShowTxn({ agent, type:'payment' }); }} style={{
                    background:'#F0FFF4', color:'#27AE60', border:'1px solid #C8E6C9',
                    padding:'7px 14px', borderRadius:'8px', fontSize:'12px', fontWeight:'600', cursor:'pointer',
                  }}>+ Payment</button>
                </div>
              </div>

              {agent.transactions?.length > 0 && (
                <div style={{ marginTop:'14px', paddingTop:'12px', borderTop:'1px solid #F5EDD8', fontSize:'12px', color:'#8A7050' }}>
                  Last: {agent.transactions[agent.transactions.length-1]?.description || 'Transaction recorded'}
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      {/* Modals */}
      {showAdd  && <AddAgentModal onClose={() => setShowAdd(false)} onSuccess={() => { setShowAdd(false); fetchAgents(); }}/>}
      {selected && <AgentDetailModal agent={selected} onClose={() => setSelected(null)} onTransaction={(type) => { setShowTxn({ agent:selected, type }); setSelected(null); }}/>}
      {showTxn  && <TransactionModal data={showTxn} onClose={() => setShowTxn(null)} onSuccess={() => { setShowTxn(null); fetchAgents(); }}/>}
    </div>
  );
}

function AddAgentModal({ onClose, onSuccess }) {
  const [form, setForm] = useState({ name:'', phone:'', address:'', supplyType:'both', notes:'' });
  const [submitting, setSubmitting] = useState(false);
  const [error, setError]           = useState('');

  const handleSubmit = async e => {
    e.preventDefault(); setError(''); setSubmitting(true);
    try { await API.post('/agents', form); onSuccess(); }
    catch(err) { setError(err.response?.data?.message || 'Failed to add agent'); }
    finally { setSubmitting(false); }
  };

  const inp = { width:'100%', padding:'10px 14px', border:'1.5px solid #E8E0D0', borderRadius:'10px', fontSize:'14px', outline:'none', color:'#2D2010', boxSizing:'border-box' };
  const lbl = { display:'block', fontSize:'12px', fontWeight:'600', color:'#6B5B3E', marginBottom:'6px', textTransform:'uppercase' };

  return (
    <Modal title="Add New Agent / Supplier" onClose={onClose}>
      {error && <ErrorBox msg={error}/>}
      <form onSubmit={handleSubmit}>
        <div style={{ display:'flex', flexDirection:'column', gap:'14px', marginBottom:'20px' }}>
          <div><label style={lbl}>Agent / Company Name *</label><input name="name" value={form.name} onChange={e => setForm(p=>({...p,name:e.target.value}))} required style={inp} placeholder="Full name or company name"/></div>
          <div><label style={lbl}>Phone *</label><input name="phone" value={form.phone} onChange={e => setForm(p=>({...p,phone:e.target.value}))} required style={inp} placeholder="Mobile number"/></div>
          <div><label style={lbl}>Address</label><input name="address" value={form.address} onChange={e => setForm(p=>({...p,address:e.target.value}))} style={inp} placeholder="City, address"/></div>
          <div><label style={lbl}>Supply Type</label>
            <select value={form.supplyType} onChange={e => setForm(p=>({...p,supplyType:e.target.value}))} style={inp}>
              <option value="gold">Gold only</option>
              <option value="silver">Silver only</option>
              <option value="both">Both Gold & Silver</option>
            </select>
          </div>
          <div><label style={lbl}>Notes</label><input value={form.notes} onChange={e => setForm(p=>({...p,notes:e.target.value}))} style={inp} placeholder="Optional notes"/></div>
        </div>
        <ModalFooter onClose={onClose} submitting={submitting} label="Add Agent"/>
      </form>
    </Modal>
  );
}

function AgentDetailModal({ agent, onClose, onTransaction }) {
  return (
    <Modal title={agent.name} onClose={onClose} wide>
      <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:'12px', marginBottom:'20px' }}>
        {[
          { label:'Phone',        value: agent.phone },
          { label:'Address',      value: agent.address || '—' },
          { label:'Supply Type',  value: agent.supplyType },
          { label:'Current Balance', value: agent.currentBalance === 0 ? 'CLEARED ✓' : `₹${agent.currentBalance?.toLocaleString()}`, highlight: agent.currentBalance > 0 },
        ].map((item,i) => (
          <div key={i} style={{ background: item.highlight ? '#FFF3F3' : '#FDF8F0', borderRadius:'10px', padding:'12px 16px' }}>
            <div style={{ fontSize:'11px', color:'#8A7050', fontWeight:'600', textTransform:'uppercase', marginBottom:'4px' }}>{item.label}</div>
            <div style={{ fontSize:'15px', fontWeight:'600', color: item.highlight ? '#E74C3C' : '#1A1208' }}>{item.value}</div>
          </div>
        ))}
      </div>

      <h4 style={{ fontSize:'14px', fontWeight:'600', color:'#1A1208', marginBottom:'12px' }}>Transaction History</h4>
      <div style={{ maxHeight:'300px', overflowY:'auto', display:'flex', flexDirection:'column', gap:'8px' }}>
        {agent.transactions?.length === 0 ? (
          <p style={{ color:'#8A7050', fontSize:'14px', textAlign:'center', padding:'20px' }}>No transactions yet</p>
        ) : (
          [...(agent.transactions || [])].reverse().map((txn, i) => (
            <div key={i} style={{ display:'flex', justifyContent:'space-between', alignItems:'center', padding:'12px 14px', background: txn.type==='purchase' ? '#FFF8F8' : '#F8FFF8', borderRadius:'10px', border:`1px solid ${txn.type==='purchase' ? '#FFCDD2' : '#C8E6C9'}` }}>
              <div>
                <div style={{ fontSize:'13px', fontWeight:'600', color: txn.type==='purchase' ? '#E74C3C' : '#27AE60' }}>
                  {txn.type === 'purchase' ? '↑ Purchase' : '↓ Payment'}
                </div>
                <div style={{ fontSize:'12px', color:'#6B5B3E', marginTop:'2px' }}>{txn.description}</div>
                <div style={{ fontSize:'11px', color:'#8A7050' }}>{new Date(txn.date).toLocaleDateString('en-IN')}</div>
              </div>
              <div style={{ textAlign:'right' }}>
                <div style={{ fontSize:'16px', fontWeight:'700', color: txn.type==='purchase' ? '#E74C3C' : '#27AE60' }}>
                  {txn.type==='purchase' ? '+' : '-'}₹{txn.amount?.toLocaleString()}
                </div>
                <div style={{ fontSize:'11px', color:'#8A7050' }}>Balance: ₹{txn.balanceAfter?.toLocaleString()}</div>
              </div>
            </div>
          ))
        )}
      </div>

      <div style={{ display:'flex', gap:'10px', justifyContent:'flex-end', marginTop:'20px' }}>
        <button onClick={onClose} className="btn-outline">Close</button>
        <button onClick={() => onTransaction('purchase')} style={{ background:'#E74C3C', color:'#fff', padding:'10px 18px', borderRadius:'10px', fontWeight:'600', border:'none', cursor:'pointer', fontSize:'13px' }}>+ Purchase</button>
        <button onClick={() => onTransaction('payment')} style={{ background:'#27AE60', color:'#fff', padding:'10px 18px', borderRadius:'10px', fontWeight:'600', border:'none', cursor:'pointer', fontSize:'13px' }}>+ Payment</button>
      </div>
    </Modal>
  );
}

function TransactionModal({ data, onClose, onSuccess }) {
  const { agent, type } = data;
  const [amount, setAmount]       = useState('');
  const [desc,   setDesc]         = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError]           = useState('');

  const handleSubmit = async e => {
    e.preventDefault(); setError(''); setSubmitting(true);
    try {
      await API.post(`/agents/${agent._id}/transaction`, { type, amount:parseFloat(amount), description:desc });
      onSuccess();
    } catch(err) { setError(err.response?.data?.message || 'Failed'); }
    finally { setSubmitting(false); }
  };

  const inp = { width:'100%', padding:'10px 14px', border:'1.5px solid #E8E0D0', borderRadius:'10px', fontSize:'14px', outline:'none', color:'#2D2010', boxSizing:'border-box' };
  const lbl = { display:'block', fontSize:'12px', fontWeight:'600', color:'#6B5B3E', marginBottom:'6px', textTransform:'uppercase' };
  const isP  = type === 'purchase';

  return (
    <Modal title={`${isP ? 'Record Purchase from' : 'Record Payment to'} ${agent.name}`} onClose={onClose}>
      {error && <ErrorBox msg={error}/>}
      <div style={{ background: isP ? '#FFF3F3' : '#F0FFF4', borderRadius:'12px', padding:'14px', marginBottom:'20px' }}>
        <div style={{ fontSize:'13px', color:'#8A7050', marginBottom:'4px' }}>Current Balance</div>
        <div style={{ fontSize:'24px', fontWeight:'700', color: agent.currentBalance > 0 ? '#E74C3C' : '#27AE60' }}>
          {agent.currentBalance === 0 ? 'Cleared' : `₹${agent.currentBalance?.toLocaleString()}`}
        </div>
      </div>
      <form onSubmit={handleSubmit}>
        <div style={{ display:'flex', flexDirection:'column', gap:'14px', marginBottom:'20px' }}>
          <div><label style={lbl}>Amount (₹) *</label><input type="number" value={amount} onChange={e => setAmount(e.target.value)} required style={inp} placeholder={isP ? "Purchase amount" : "Payment amount"}/></div>
          <div><label style={lbl}>Description</label><input value={desc} onChange={e => setDesc(e.target.value)} style={inp} placeholder={isP ? "e.g. 100g gold chains batch" : "e.g. Paid April balance"}/></div>
        </div>
        <div style={{ display:'flex', gap:'12px', justifyContent:'flex-end' }}>
          <button type="button" onClick={onClose} className="btn-outline">Cancel</button>
          <button type="submit" disabled={submitting} style={{
            background: isP ? '#E74C3C' : '#27AE60', color:'#fff',
            padding:'11px 28px', borderRadius:'10px', fontWeight:'600', border:'none', cursor:'pointer', fontSize:'14px',
            opacity: submitting ? 0.7 : 1,
          }}>
            {submitting ? 'Saving...' : isP ? 'Record Purchase' : 'Record Payment'}
          </button>
        </div>
      </form>
    </Modal>
  );
}

function Modal({ title, onClose, children, wide }) {
  return (
    <div style={{ position:'fixed', inset:0, background:'rgba(0,0,0,0.6)', zIndex:1000, display:'flex', alignItems:'center', justifyContent:'center', padding:'20px' }} onClick={onClose}>
      <div style={{ background:'#FFFFFF', borderRadius:'20px', padding:'28px', width:'100%', maxWidth: wide ? '700px' : '480px', maxHeight:'90vh', overflowY:'auto', boxShadow:'0 20px 60px rgba(0,0,0,0.3)' }} onClick={e => e.stopPropagation()}>
        <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:'24px' }}>
          <h2 style={{ fontSize:'18px', fontWeight:'700', color:'#1A1208' }}>{title}</h2>
          <button onClick={onClose} style={{ background:'#F5F5F5', border:'none', width:'32px', height:'32px', borderRadius:'50%', cursor:'pointer', display:'flex', alignItems:'center', justifyContent:'center', color:'#6B5B3E' }}><FaTimes size={14}/></button>
        </div>
        {children}
      </div>
    </div>
  );
}
function ErrorBox({ msg }) {
  return <div style={{ background:'#FFF3F3', border:'1px solid #FFCDD2', borderRadius:'10px', padding:'12px', marginBottom:'16px', color:'#C62828', fontSize:'13px' }}>{msg}</div>;
}
function ModalFooter({ onClose, submitting, label }) {
  return (
    <div style={{ display:'flex', gap:'12px', justifyContent:'flex-end' }}>
      <button type="button" onClick={onClose} className="btn-outline">Cancel</button>
      <button type="submit" disabled={submitting} className="btn-gold" style={{ padding:'11px 28px' }}>
        {submitting ? 'Saving...' : label}
      </button>
    </div>
  );
}