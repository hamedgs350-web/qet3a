import { supabaseAdmin } from '../../../lib/supabase';
import { generateCode, buildWhatsAppLink } from '../../../lib/whatsapp';

// هذا الـ API يستدعيه المتصفح لما المستخدم يضغط "أنشئ حساب عبر واتساب"
// يولّد كود، يخزّنه مؤقتاً بقاعدة البيانات، ويرجّع رابط واتساب الجاهز

export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).end();

  const code = generateCode();

  const { error } = await supabaseAdmin
    .from('verification_codes')
    .insert({ code, verified: false });

  if (error) {
    return res.status(500).json({ error: 'فشل إنشاء كود التحقق' });
  }

  return res.status(200).json({
    code,
    waLink: buildWhatsAppLink(code),
  });
}
