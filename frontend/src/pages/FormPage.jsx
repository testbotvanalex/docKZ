import React, { useMemo, useState } from 'react'

export default function FormPage() {
  const url = new URL(window.location.href);
  const session = url.searchParams.get('session') || 'TESTSESSION';

  const [form, setForm] = useState({
    full_name: '',
    email: '',
    phone: '',
    date: '',
    amount: 49,
    address: ''
  });
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  async function onSubmit(e) {
    e.preventDefault();
    setSaving(true); setError('');
    try {
      const r = await fetch(`${import.meta.env.VITE_BACKEND || 'http://localhost:3001'}/api/forms/save`, {
        method: 'POST',
        headers: {'Content-Type':'application/json'},
        body: JSON.stringify({ session, ...form })
      });
      const j = await r.json();
      if (!r.ok) throw new Error(j.error || 'Save error');

      const r2 = await fetch(`${import.meta.env.VITE_BACKEND || 'http://localhost:3001'}/api/payments/start`, {
        method: 'POST',
        headers: {'Content-Type':'application/json'},
        body: JSON.stringify({ session })
      });
      const j2 = await r2.json();
      if (!r2.ok) throw new Error(j2.error || 'Payment start error');
      window.location.href = j2.checkoutUrl;
    } catch (e) {
      setError(String(e.message));
    } finally {
      setSaving(false);
    }
  }

  return (
    <div style={{maxWidth:560, margin:'40px auto', fontFamily:'Inter, system-ui'}}>
      <h1>Форма для документа</h1>
      <form onSubmit={onSubmit}>
        <label>ФИО<br/>
          <input required value={form.full_name} onChange={e=>setForm(f=>({...f, full_name:e.target.value}))}/>
        </label><br/><br/>
        <label>Email<br/>
          <input type="email" value={form.email} onChange={e=>setForm(f=>({...f, email:e.target.value}))}/>
        </label><br/><br/>
        <label>Телефон<br/>
          <input value={form.phone} onChange={e=>setForm(f=>({...f, phone:e.target.value}))}/>
        </label><br/><br/>
        <label>Дата<br/>
          <input type="date" value={form.date} onChange={e=>setForm(f=>({...f, date:e.target.value}))}/>
        </label><br/><br/>
        <label>Сумма (EUR)<br/>
          <input type="number" min="1" value={form.amount} onChange={e=>setForm(f=>({...f, amount:Number(e.target.value)}))}/>
        </label><br/><br/>
        <label>Адрес<br/>
          <textarea value={form.address} onChange={e=>setForm(f=>({...f, address:e.target.value}))}/>
        </label><br/><br/>

        {error && <div style={{color:'crimson'}}>{error}</div>}
        <button disabled={saving} type="submit">
          {saving ? 'Сохраняем...' : 'Перейти к оплате'}
        </button>
      </form>
    </div>
  )
}