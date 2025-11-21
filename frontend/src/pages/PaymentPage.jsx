import React, { useEffect, useState } from 'react'

export default function PaymentPage() {
  const url = new URL(window.location.href);
  const orderId = url.searchParams.get('orderId');

  const [phone, setPhone] = useState('');
  const [loading, setLoading] = useState(false);
  const [err, setErr] = useState('');

  async function payMock() {
    setLoading(true); setErr('');
    try {
      const r = await fetch(`${import.meta.env.VITE_BACKEND || 'http://localhost:3001'}/api/payments/mock/success`, {
        method:'POST',
        headers:{'Content-Type':'application/json'},
        body: JSON.stringify({ orderId, phone })
      });
      const j = await r.json();
      if (!r.ok) throw new Error(j.error || 'Payment failed');
      window.location.href = `/success?orderId=${encodeURIComponent(orderId)}`;
    } catch(e) {
      setErr(String(e.message));
    } finally {
      setLoading(false);
    }
  }

  return (
    <div style={{maxWidth:560, margin:'40px auto', fontFamily:'Inter, system-ui'}}>
      <h1>Оплата заказа</h1>
      <p>Заказ: {orderId}</p>
      <p>Для полноценного уведомления в WhatsApp укажите номер (необязательно):</p>
      <input placeholder="+324..." value={phone} onChange={e=>setPhone(e.target.value)} />
      <br/><br/>
      {err && <div style={{color:'crimson'}}>{err}</div>}
      <button disabled={loading} onClick={payMock}>
        {loading ? 'Обработка...' : 'Оплатить (эмуляция)'}
      </button>
    </div>
  )
}