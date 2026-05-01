// src/pages/admin/InventoryPage.js
import React, { useState, useEffect } from 'react';
import { FaBoxOpen } from 'react-icons/fa';
import API from '../../utils/api';
import { useLanguage } from '../../context/LanguageContext';

export default function InventoryPage() {
  const { lang } = useLanguage();
  const [items, setItems]     = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    API.get('/products?limit=50')
      .then(res => setItems(res.data.data || []))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  return (
    <div>
      <div style={{ display:'flex', alignItems:'center', gap:'12px', marginBottom:'28px' }}>
        <FaBoxOpen color="#C9A84C" size={22}/>
        <h1 style={{ fontSize:'24px', fontWeight:'700', color:'#1A1208' }}>
          {lang === 'te' ? 'జాబితా నిర్వహణ' : 'Inventory Management'}
        </h1>
      </div>

      {loading ? (
        <div className="loading-spinner"><div className="spinner"/></div>
      ) : (
        <div style={{
          background:'#FFFFFF', borderRadius:'16px',
          boxShadow:'0 2px 12px rgba(0,0,0,0.05)', overflow:'hidden'
        }}>
          <table style={{ width:'100%', borderCollapse:'collapse', fontSize:'14px' }}>
            <thead>
              <tr style={{ background:'#FDF8F0', borderBottom:'2px solid rgba(201,168,76,0.2)' }}>
                {['Name','Metal','Purity','Weight','Stock','Visible','Actions'].map(h => (
                  <th key={h} style={{ padding:'14px 16px', textAlign:'left', color:'#6B5B3E', fontWeight:'600', fontSize:'12px', textTransform:'uppercase' }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {items.map((item, i) => (
                <tr key={item._id} style={{ borderBottom:'1px solid #F5EDD8', background: i%2===0?'#FFFFFF':'#FDFAF5' }}>
                  <td style={{ padding:'12px 16px', fontWeight:'500', color:'#1A1208' }}>{item.name}</td>
                  <td style={{ padding:'12px 16px' }}>
                    <span style={{ background: item.metalType==='gold'?'#FDF8F0':'#F5F5F5', color: item.metalType==='gold'?'#A07830':'#555', padding:'3px 10px', borderRadius:'8px', fontSize:'12px', fontWeight:'600' }}>
                      {item.metalType}
                    </span>
                  </td>
                  <td style={{ padding:'12px 16px', color:'#6B5B3E' }}>{item.purity}</td>
                  <td style={{ padding:'12px 16px', color:'#6B5B3E' }}>{item.weightFrom}–{item.weightTo}g</td>
                  <td style={{ padding:'12px 16px' }}>
                    <span style={{ color: item.stockCount>3?'#27AE60':item.stockCount>0?'#F39C12':'#E74C3C', fontWeight:'700' }}>
                      {item.stockCount}
                    </span>
                  </td>
                  <td style={{ padding:'12px 16px' }}>
                    <span style={{ color: item.isVisible?'#27AE60':'#E74C3C', fontSize:'12px', fontWeight:'600' }}>
                      {item.isVisible ? '● Visible' : '○ Hidden'}
                    </span>
                  </td>
                  <td style={{ padding:'12px 16px' }}>
                    <button
                      onClick={() => API.patch(`/products/${item._id}/stock`, { action:'subtract', quantity:1 }).then(() => setItems(prev => prev.map(p => p._id===item._id ? {...p, stockCount: p.stockCount-1} : p)))}
                      style={{ background:'#FFF3F3', color:'#E74C3C', border:'none', padding:'5px 12px', borderRadius:'6px', fontSize:'12px', fontWeight:'600', cursor:'pointer', marginRight:'6px' }}
                    >
                      -1
                    </button>
                    <button
                      onClick={() => API.patch(`/products/${item._id}/toggle-visibility`).then(() => setItems(prev => prev.map(p => p._id===item._id ? {...p, isVisible:!p.isVisible} : p)))}
                      style={{ background:'#FDF8F0', color:'#A07830', border:'1px solid #C9A84C', padding:'5px 12px', borderRadius:'6px', fontSize:'12px', fontWeight:'600', cursor:'pointer' }}
                    >
                      Toggle
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}