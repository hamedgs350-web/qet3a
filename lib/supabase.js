import { createClient } from '@supabase/supabase-js';

// عميل عادي (للاستخدام بالمتصفح/الصفحات)
export const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
);

// عميل بصلاحيات كاملة (يُستخدم فقط داخل الخادم/API routes، أبداً بالمتصفح)
export const supabaseAdmin = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL,
  process.env.SUPABASE_SERVICE_ROLE_KEY
);
