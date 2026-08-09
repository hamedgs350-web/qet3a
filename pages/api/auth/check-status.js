import { supabaseAdmin } from '../../../lib/supabase';
import { isOmaniNumber } from '../../../lib/whatsapp';

// المتصفح يستدعي هذا الـ API كل ثانيتين (Polling) وهو بشاشة "بانتظار التأكيد"
// يشيك: هل وصلت رسالة واتساب بهذا الكود؟ (الـ Webhook هو اللي يخزّنها)

export default async function handler(req, res) {
  const { code } = req.query;
  if (!code) return res.status(400).json({ error: 'الكود مفقود' });

  const { data, error } = await supabaseAdmin
    .from('verification_codes')
    .select('*')
    .eq('code', code)
    .eq('verified', true)
    .maybeSingle();

  if (error) return res.status(500).json({ error: 'خطأ بالخادم' });
  if (!data) return res.status(200).json({ confirmed: false });

  // تحقق إن الرقم عُماني (رفض أي رقم غير عُماني حسب القاعدة اللي اتفقنا عليها)
  if (!isOmaniNumber(data.phone)) {
    return res.status(200).json({ confirmed: false, rejected: 'not-omani' });
  }

  return res.status(200).json({ confirmed: true, phone: data.phone });
}
