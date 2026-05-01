import React, { useState, useEffect, useCallback } from 'react';
import { FaClipboardList, FaPlus, FaTimes, FaSearch } from 'react-icons/fa';
import { useLanguage } from '../../context/LanguageContext';
import API from '../../utils/api';

const STATUS_CONFIG = {
  pending:     { label:'Pending',     color:'#F39C12', bg:'#FFF8E1' },
  in_progress: { label:'In Progress', color:'#3498DB', bg:'#EBF5FB' },
  ready:       { label:'Ready',       color:'#27AE60', bg:'#F0FFF4' },
  delivered:   { label:'Delivered',   color:'#888',    bg:'#F5F5F5' },
  cancelled:   { label:'Cancelled',   color:'#E74C3C', bg:'#FFF3F3' },
};

export default function OrdersPage() {
  const { lang }    = useLanguage();
  const [orders,    setOrders]    = useState([]);
  const [loading,   setLoading]   = useState(true);
  const [status,    setStatus]    = useState('');
  const [search,    setSearch]    = useState('');
  const [showAdd,   setShowAdd]   = useState(false);
  const [selected,  setSelected]  = useState(null);

  const fetchOrders = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams({ limit:50, ...(status && {status}), ...(search && {search}) });
      const res = await API.get(`/orders?${params}`);
      setOrders(res.data.data || []);
    } catch(err) { console.error(err); }
    finally { setLoading(false); }
  }, [status, search]);

  useEffect(() => { fetchOrders(); }, [fetchOrders]);

  const updateStatus = async (id, newStatus) => {
    try {
      await API.put(`/orders/${id}/status`, { status: newStatus });
      fetchOrders();
    } catch(err) { alert(err.response?.data?.message || 'Failed to update'); }
  };

  return (
    <div>
      <div style={{ display:'flex', alignItems:'center', justifyContent:'space-between', marginBottom:'24px', flexWrap:'wrap', gap:'12px' }}>
        <div style={{ display:'flex', alignItems:'center', gap:'12px' }}>
          <FaClipboardList color="#C9A84C" size={22}/>
          <h1 style={{ fontSize:'24px', fontWeight:'700', color:'#1A1208' }}>
            {lang==='te' ? 'కస్టమ్ ఆర్డర్లు' : 'Custom Orders'}
          </h1>
        </div>
        <button onClick={() => setShowAdd(true)} className="btn-gold" style={{ padding:'10px 20px' }}>
          <FaPlus size={13}/> New Order
        </button>
      </div>

      {/* Status summary pills */}
      <div style={{ display:'flex', gap:'10px', marginBottom:'20px', flexWrap:'wrap' }}>
        <button onClick={() => setStatus('')} style={{ padding:'8px 18px', borderRadius:'20px', fontSize:'13px', fontWeight:'600', cursor:'pointer', background: status==='' ? '#1A1208' : '#FFFFFF', color: status==='' ? '#C9A84C' : '#6B5B3E', border:`1.5px solid ${status==='' ? '#C9A84C' : '#E8E0D0'}` }}>All</button>
        {Object.entries(STATUS_CONFIG).map(([key, cfg]) => (
          <button key={key} onClick={() => setStatus(key)} style={{ padding:'8px 18px', borderRadius:'20px', fontSize:'13px', fontWeight:'600', cursor:'pointer', background: status===key ? cfg.color : cfg.bg, color: status===key ? '#FFFFFF' : cfg.color, border:`1.5px solid ${cfg.color}` }}>
            {cfg.label}
          </button>
        ))}
      </div>

      {/* Search */}
      <div style={{ display:'flex', alignItems:'center', background:'#FFFFFF', border:'1.5px solid #E8E0D0', borderRadius:'10px', padding:'0 14px', gap:'10px', marginBottom:'20px', maxWidth:'400px' }}>
        <FaSearch color="#C9A84C" size={14}/>
        <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search by name, phone, order number"
          style={{ border:'none', outline:'none', flex:1, padding:'10px 0', fontSize:'14px', color:'#2D2010', background:'transparent' }}/>
      </div>

      {loading ? (
        <div className="loading-spinner"><div className="spinner"/></div>
      ) : orders.length === 0 ? (
        <div style={{ textAlign:'center', padding:'60px', color:'#8A7050' }}>No orders found</div>
      ) : (
        <div style={{ display:'flex', flexDirection:'column', gap:'14px' }}>
          {orders.map(order => {
            const cfg      = STATUS_CONFIG[order.status] || STATUS_CONFIG.pending;
            const daysLeft = Math.ceil((new Date(order.expectedDeliveryDate) - new Date()) / (1000*60*60*24));
            return (
              <div key={order._id} style={{ background:'#FFFFFF', borderRadius:'16px', padding:'20px', boxShadow:'0 2px 12px rgba(0,0,0,0.05)', border:`1px solid ${order.isOverdue ? '#FFCDD2' : 'rgba(201,168,76,0.15)'}` }}>
                <div style={{ display:'flex', justifyContent:'space-between', flexWrap:'wrap', gap:'12px', marginBottom:'14px' }}>
                  <div style={{ flex:1 }}>
                    <div style={{ display:'flex', alignItems:'center', gap:'10px', marginBottom:'6px', flexWrap:'wrap' }}>
                      <span style={{ fontSize:'16px', fontWeight:'700', color:'#1A1208' }}>{order.customerName}</span>
                      <span style={{ background:cfg.bg, color:cfg.color, padding:'3px 10px', borderRadius:'8px', fontSize:'11px', fontWeight:'700' }}>{cfg.label}</span>
                      {order.isOverdue && <span style={{ background:'#FFF3F3', color:'#E74C3C', padding:'3px 10px', borderRadius:'8px', fontSize:'11px', fontWeight:'700' }}>⚠ OVERDUE</span>}
                    </div>
                    <div style={{ fontSize:'13px', color:'#6B5B3E', marginBottom:'4px' }}>
                      📞 {order.customerPhone} &nbsp;|&nbsp; 🔖 {order.orderNumber}
                    </div>
                    <div style={{ fontSize:'14px', fontWeight:'500', color:'#2D2010', marginBottom:'6px' }}>
                      {order.itemName} — {order.metalType} {order.purity}
                      {order.approximateWeight > 0 && ` (~${order.approximateWeight}g)`}
                    </div>
                    <p style={{ fontSize:'13px', color:'#8A7050', lineHeight:'1.4' }}>{order.description}</p>
                    {order.agentName && <div style={{ fontSize:'12px', color:'#6B5B3E', marginTop:'6px' }}>👤 Agent: {order.agentName}</div>}
                  </div>

                  <div style={{ textAlign:'right', minWidth:'150px' }}>
                    <div style={{ fontSize:'12px', color:'#8A7050', marginBottom:'2px' }}>Advance Paid</div>
                    <div style={{ fontSize:'20px', fontWeight:'700', color:'#27AE60', marginBottom:'6px' }}>₹{order.advanceAmount?.toLocaleString()}</div>
                    <div style={{ fontSize:'12px', color:'#8A7050' }}>
                      Est: ₹{order.estimatedPrice?.toLocaleString()}
                    </div>
                    <div style={{ fontSize:'12px', marginTop:'6px', fontWeight:'600', color: order.isOverdue ? '#E74C3C' : daysLeft <= 3 ? '#F39C12' : '#27AE60' }}>
                      {order.isOverdue ? `${Math.abs(daysLeft)} days overdue` : `${daysLeft} days left`}
                    </div>
                    <div style={{ fontSize:'11px', color:'#8A7050' }}>
                      Due: {new Date(order.expectedDeliveryDate).toLocaleDateString('en-IN')}
                    </div>
                  </div>
                </div>

                {/* Status action buttons */}
                {order.status !== 'delivered' && order.status !== 'cancelled' && (
                  <div style={{ display:'flex', gap:'8px', flexWrap:'wrap', paddingTop:'12px', borderTop:'1px solid #F5EDD8' }}>
                    <span style={{ fontSize:'12px', color:'#8A7050', alignSelf:'center' }}>Move to:</span>
                    {Object.entries(STATUS_CONFIG).filter(([k]) => k !== order.status && k !== 'pending').map(([key, c]) => (
                      <button key={key} onClick={() => updateStatus(order._id, key)} style={{
                        background: c.bg, color: c.color, border:`1px solid ${c.color}`,
                        padding:'5px 12px', borderRadius:'8px', fontSize:'12px', fontWeight:'600', cursor:'pointer',
                      }}>{c.label}</button>
                    ))}
                    <button onClick={() => setSelected(order)} style={{ marginLeft:'auto', background:'#FDF8F0', color:'#A07830', border:'1px solid #C9A84C', padding:'5px 12px', borderRadius:'8px', fontSize:'12px', fontWeight:'600', cursor:'pointer' }}>
                      View Details
                    </button>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      {showAdd   && <AddOrderModal onClose={() => setShowAdd(false)} onSuccess={() => { setShowAdd(false); fetchOrders(); }}/>}
      {selected  && <OrderDetailModal order={selected} onClose={() => setSelected(null)}/>}
    </div>
  );
}

function AddOrderModal({ onClose, onSuccess }) {
  const [form, setForm] = useState({ customerName:'', customerPhone:'', itemName:'', metalType:'gold', purity:'916', approximateWeight:'', description:'', advanceAmount:'0', advancePaymentMode:'cash', estimatedPrice:'', expectedDeliveryDate:'', notes:'' });
  const [submitting, setSubmitting] = useState(false);
  const [error, setError]           = useState('');

  const handleSubmit = async e => {
    e.preventDefault(); setError(''); setSubmitting(true);
    try {
      await API.post('/orders', { ...form, approximateWeight:parseFloat(form.approximateWeight)||0, advanceAmount:parseFloat(form.advanceAmount)||0, estimatedPrice:parseFloat(form.estimatedPrice)||0 });
      onSuccess();
    } catch(err) { setError(err.response?.data?.message || 'Failed'); }
    finally { setSubmitting(false); }
  };

  const inp = { width:'100%', padding:'10px 14px', border:'1.5px solid #E8E0D0', borderRadius:'10px', fontSize:'14px', outline:'none', color:'#2D2010', boxSizing:'border-box' };
  const lbl = { display:'block', fontSize:'12px', fontWeight:'600', color:'#6B5B3E', marginBottom:'6px', textTransform:'uppercase' };
  const ch  = e => setForm(p=>({...p,[e.target.name]:e.target.value}));

  return (
    <Modal title="New Custom Order" onClose={onClose} wide>
      {error && <div style={{ background:'#FFF3F3', border:'1px solid #FFCDD2', borderRadius:'10px', padding:'12px', marginBottom:'16px', color:'#C62828', fontSize:'13px' }}>{error}</div>}
      <form onSubmit={handleSubmit}>
        <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:'14px', marginBottom:'14px' }}>
          <div><label style={lbl}>Customer Name *</label><input name="customerName" value={form.customerName} onChange={ch} required style={inp}/></div>
          <div><label style={lbl}>Phone *</label><input name="customerPhone" value={form.customerPhone} onChange={ch} required style={inp}/></div>
          <div><label style={lbl}>Item Name *</label><input name="itemName" value={form.itemName} onChange={ch} required style={inp} placeholder="e.g. Antique Necklace"/></div>
          <div><label style={lbl}>Metal Type *</label>
            <select name="metalType" value={form.metalType} onChange={ch} style={inp}>
              <option value="gold">Gold</option><option value="silver">Silver</option>
            </select>
          </div>
          <div><label style={lbl}>Purity</label>
            <select name="purity" value={form.purity} onChange={ch} style={inp}>
              <option value="916">22KT Gold</option><option value="750">18KT Gold</option>
              <option value="999">Pure Silver</option><option value="925">Sterling Silver</option>
            </select>
          </div>
          <div><label style={lbl}>Approx Weight (g)</label><input name="approximateWeight" type="number" value={form.approximateWeight} onChange={ch} style={inp} placeholder="0"/></div>
          <div style={{ gridColumn:'1/-1' }}><label style={lbl}>Description *</label><textarea name="description" value={form.description} onChange={ch} required rows={3} style={{ ...inp, resize:'vertical' }} placeholder="Describe what customer wants in detail..."/></div>
          <div><label style={lbl}>Advance Amount (₹)</label><input name="advanceAmount" type="number" value={form.advanceAmount} onChange={ch} style={inp}/></div>
          <div><label style={lbl}>Advance Mode</label>
            <select name="advancePaymentMode" value={form.advancePaymentMode} onChange={ch} style={inp}>
              <option value="cash">Cash</option><option value="upi">UPI</option><option value="card">Card</option>
            </select>
          </div>
          <div><label style={lbl}>Estimated Price (₹)</label><input name="estimatedPrice" type="number" value={form.estimatedPrice} onChange={ch} style={inp}/></div>
          <div><label style={lbl}>Expected Delivery Date *</label><input name="expectedDeliveryDate" type="date" value={form.expectedDeliveryDate} onChange={ch} required style={inp}/></div>
          <div style={{ gridColumn:'1/-1' }}><label style={lbl}>Notes</label><input name="notes" value={form.notes} onChange={ch} style={inp} placeholder="Internal notes"/></div>
        </div>
        <div style={{ display:'flex', gap:'12px', justifyContent:'flex-end' }}>
          <button type="button" onClick={onClose} className="btn-outline">Cancel</button>
          <button type="submit" disabled={submitting} className="btn-gold" style={{ padding:'11px 28px' }}>{submitting ? 'Creating...' : 'Create Order'}</button>
        </div>
      </form>
    </Modal>
  );
}

function OrderDetailModal({ order, onClose }) {
  const cfg = STATUS_CONFIG[order.status] || STATUS_CONFIG.pending;
  return (
    <Modal title={`Order: ${order.orderNumber}`} onClose={onClose} wide>
      <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:'12px', marginBottom:'20px' }}>
        {[
          { label:'Customer',    value: order.customerName },
          { label:'Phone',       value: order.customerPhone },
          { label:'Item',        value: order.itemName },
          { label:'Metal/Purity',value: `${order.metalType} — ${order.purity}` },
          { label:'Approx Weight',value: `${order.approximateWeight}g` },
          { label:'Status',      value: cfg.label, color: cfg.color },
          { label:'Order Date',  value: new Date(order.orderDate).toLocaleDateString('en-IN') },
          { label:'Delivery Date',value: new Date(order.expectedDeliveryDate).toLocaleDateString('en-IN') },
          { label:'Advance',     value: `₹${order.advanceAmount?.toLocaleString()} (${order.advancePaymentMode})` },
          { label:'Estimated',   value: `₹${order.estimatedPrice?.toLocaleString()}` },
        ].map((item,i) => (
          <div key={i} style={{ background:'#FDF8F0', borderRadius:'10px', padding:'12px 16px' }}>
            <div style={{ fontSize:'11px', color:'#8A7050', fontWeight:'600', textTransform:'uppercase', marginBottom:'4px' }}>{item.label}</div>
            <div style={{ fontSize:'14px', fontWeight:'600', color: item.color || '#1A1208' }}>{item.value}</div>
          </div>
        ))}
      </div>
      <div style={{ background:'#FDF8F0', borderRadius:'12px', padding:'16px', marginBottom:'20px' }}>
        <div style={{ fontSize:'12px', color:'#8A7050', fontWeight:'600', textTransform:'uppercase', marginBottom:'8px' }}>Description</div>
        <p style={{ fontSize:'14px', color:'#2D2010', lineHeight:'1.6' }}>{order.description}</p>
      </div>
      {order.notes && (
        <div style={{ background:'#EBF5FB', borderRadius:'12px', padding:'16px', marginBottom:'20px' }}>
          <div style={{ fontSize:'12px', color:'#8A7050', fontWeight:'600', textTransform:'uppercase', marginBottom:'8px' }}>Notes</div>
          <p style={{ fontSize:'14px', color:'#2D2010' }}>{order.notes}</p>
        </div>
      )}
      <div style={{ display:'flex', justifyContent:'flex-end' }}>
        <button onClick={onClose} className="btn-outline">Close</button>
      </div>
    </Modal>
  );
}

function Modal({ title, onClose, children, wide }) {
  return (
    <div style={{ position:'fixed', inset:0, background:'rgba(0,0,0,0.6)', zIndex:1000, display:'flex', alignItems:'center', justifyContent:'center', padding:'20px' }} onClick={onClose}>
      <div style={{ background:'#FFFFFF', borderRadius:'20px', padding:'28px', width:'100%', maxWidth: wide ? '720px' : '480px', maxHeight:'90vh', overflowY:'auto', boxShadow:'0 20px 60px rgba(0,0,0,0.3)' }} onClick={e => e.stopPropagation()}>
        <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:'24px' }}>
          <h2 style={{ fontSize:'18px', fontWeight:'700', color:'#1A1208' }}>{title}</h2>
          <button onClick={onClose} style={{ background:'#F5F5F5', border:'none', width:'32px', height:'32px', borderRadius:'50%', cursor:'pointer', display:'flex', alignItems:'center', justifyContent:'center', color:'#6B5B3E' }}><FaTimes size={14}/></button>
        </div>
        {children}
      </div>
    </div>
  );
}