import { useState, useEffect } from 'react';

export default function Home() {
  const [listings, setListings] = useState([]);
  const [authStep, setAuthStep] = useState('closed'); // closed | start | waiting
  const [code, setCode] = useState('');
  const [waLink, setWaLink] = useState('');

  useEffect(() => {
    fetch('/api/listings')
      .then((r) => r.json())
      .then(setListings)
      .catch(() => {});
  }, []);

  // بدء رحلة التسجيل عبر واتساب
  async function startRegister() {
    const res = await fetch('/api/auth/start-register', { method: 'POST' });
    const data = await res.json();
    setCode(data.code);
    setWaLink(data.waLink);
    setAuthStep('waiting');
    window.open(data.waLink, '_blank');
  }

  // فحص دوري: هل تأكدت الرسالة؟
  useEffect(() => {
    if (authStep !== 'waiting') return;
    const interval = setInterval(async () => {
      const res = await fetch(`/api/auth/check-status?code=${code}`);
      const data = await res.json();
      if (data.confirmed) {
        clearInterval(interval);
        alert(`تم تأكيد رقمك: ${data.phone} — الحين تقدر تكمل إنشاء كلمة المرور`);
        setAuthStep('closed');
      } else if (data.rejected === 'not-omani') {
        clearInterval(interval);
        alert('التسجيل متاح فقط لأرقام سلطنة عُمان');
        setAuthStep('start');
      }
    }, 2000);
    return () => clearInterval(interval);
  }, [authStep, code]);

  return (
    <div style={{ fontFamily: 'Tajawal, sans-serif', padding: 24, direction: 'rtl' }}>
      <h1>قِطعة</h1>

      {authStep === 'closed' && (
        <button onClick={() => setAuthStep('start')}>تسجيل / دخول</button>
      )}

      {authStep === 'start' && (
        <button onClick={startRegister}>📲 أنشئ حساب عبر واتساب</button>
      )}

      {authStep === 'waiting' && <p>بانتظار تأكيد رسالتك على واتساب... الكود: {code}</p>}

      <h2 style={{ marginTop: 40 }}>الإعلانات</h2>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(240px, 1fr))', gap: 16 }}>
        {listings.map((l) => (
          <div key={l.id} style={{ border: '1px solid #ccc', borderRadius: 10, padding: 12 }}>
            <b>{l.title}</b>
            <div>{l.brand} {l.model} · {l.year}</div>
            <div>{l.price} ر.ع</div>
          </div>
        ))}
        {listings.length === 0 && <p>ما فيه إعلانات معتمدة بعد.</p>}
      </div>
    </div>
  );
}
