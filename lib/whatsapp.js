// دوال مساعدة للتعامل مع واتساب Cloud API

// يولّد كود تحقق عشوائي مكوّن من 4 خانات (حروف كبيرة + أرقام)
export function generateCode() {
  return Math.random().toString(36).slice(2, 6).toUpperCase();
}

// يبني رابط واتساب الجاهز اللي يفتح للمستخدم برسالة معبّأة مسبقاً
export function buildWhatsAppLink(code) {
  const businessNumber = process.env.WHATSAPP_BUSINESS_DISPLAY_NUMBER || '96800000000';
  const text = encodeURIComponent(`التسجيل: ${code}`);
  return `https://wa.me/${businessNumber}?text=${text}`;
}

// يتأكد إن الرقم عُماني (يبدأ بـ 968)
export function isOmaniNumber(fullPhone) {
  return fullPhone.startsWith('968');
}
