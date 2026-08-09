import { supabaseAdmin } from '../../../lib/supabase';

// هذا هو "الويبهوك" (Webhook) — الرابط اللي تتصل فيه ميتا كل ما توصل رسالة واتساب
// جديدة لرقم موقعك. لازم تسجّل هذا الرابط بلوحة تحكم واتساب (Configuration → Webhook)
// بعد ما تنشره على الإنترنت، الرابط بيكون شكله:
// https://موقعك.vercel.app/api/webhook/whatsapp

export default async function handler(req, res) {
  // ميتا ترسل طلب GET أول مرة بس للتأكد إن الرابط شغّال ومسموح لها (Verification handshake)
  if (req.method === 'GET') {
    const mode = req.query['hub.mode'];
    const token = req.query['hub.verify_token'];
    const challenge = req.query['hub.challenge'];

    if (mode === 'subscribe' && token === process.env.WHATSAPP_VERIFY_TOKEN) {
      return res.status(200).send(challenge);
    }
    return res.status(403).send('رمز التحقق غير صحيح');
  }

  // كل رسالة واتساب واردة توصل هنا كـ POST
  if (req.method === 'POST') {
    try {
      const entry = req.body.entry?.[0];
      const changes = entry?.changes?.[0];
      const messages = changes?.value?.messages;

      if (messages && messages.length > 0) {
        const msg = messages[0];
        const fromPhone = msg.from;               // رقم المرسل الكامل (مثال: 96899999999)
        const text = msg.text?.body || '';

        // نبحث عن كود بصيغة "التسجيل: XXXX" داخل نص الرسالة
        const match = text.match(/التسجيل:\s*([A-Z0-9]{4})/i);

        if (match) {
          const code = match[1].toUpperCase();

          // نحدّث السجل: نربط الكود بالرقم اللي أرسل منه فعلياً، ونعلّمه "تم التأكيد"
          await supabaseAdmin
            .from('verification_codes')
            .update({ phone: fromPhone, verified: true })
            .eq('code', code)
            .eq('verified', false);
        }
      }
    } catch (err) {
      console.error('Webhook error:', err);
    }

    // لازم نرجّع 200 دايماً بسرعة، وإلا ميتا توقف إرسال الأحداث لك
    return res.status(200).send('OK');
  }

  return res.status(405).end();
}
