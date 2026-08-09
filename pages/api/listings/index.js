import { supabaseAdmin } from '../../../lib/supabase';

export default async function handler(req, res) {
  // ===== عرض الإعلانات مع الفلترة =====
  if (req.method === 'GET') {
    const { zone, brand, model, yearFrom, yearTo, q } = req.query;

    let query = supabaseAdmin
      .from('listings')
      .select('*')
      .eq('status', 'approved')
      .order('created_at', { ascending: false });

    if (zone) query = query.eq('zone_key', zone);
    if (brand) query = query.eq('brand', brand);
    if (model) query = query.eq('model', model);
    if (yearFrom) query = query.gte('year', Number(yearFrom));
    if (yearTo) query = query.lte('year', Number(yearTo));
    if (q) query = query.or(`title.ilike.%${q}%,part_number.ilike.%${q}%`);

    const { data, error } = await query;
    if (error) return res.status(500).json({ error: error.message });
    return res.status(200).json(data);
  }

  // ===== إضافة إعلان جديد =====
  if (req.method === 'POST') {
    const { ownerId, title, partNumber, price, brand, model, year, zoneKey, condition, city, images } = req.body;

    if (!ownerId || !title || !brand || !year || !zoneKey) {
      return res.status(400).json({ error: 'بيانات ناقصة' });
    }

    const { data, error } = await supabaseAdmin
      .from('listings')
      .insert({
        owner_id: ownerId,
        title,
        part_number: partNumber || null,
        price,
        brand,
        model,
        year,
        zone_key: zoneKey,
        condition,
        city,
        images: images || [],
        status: 'pending', // بانتظار موافقة الإدارة
      })
      .select()
      .single();

    if (error) return res.status(500).json({ error: error.message });
    return res.status(201).json(data);
  }

  return res.status(405).end();
}
