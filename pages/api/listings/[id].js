import { supabaseAdmin } from '../../../lib/supabase';

export default async function handler(req, res) {
  const { id } = req.query;

  if (req.method === 'GET') {
    const { data, error } = await supabaseAdmin
      .from('listings')
      .select('*')
      .eq('id', id)
      .single();

    if (error) return res.status(404).json({ error: 'الإعلان غير موجود' });

    // زيادة عداد المشاهدات
    await supabaseAdmin
      .from('listings')
      .update({ views: (data.views || 0) + 1 })
      .eq('id', id);

    return res.status(200).json(data);
  }

  if (req.method === 'DELETE') {
    const { ownerId } = req.body;

    const { data: listing } = await supabaseAdmin
      .from('listings')
      .select('owner_id')
      .eq('id', id)
      .single();

    if (!listing || listing.owner_id !== ownerId) {
      return res.status(403).json({ error: 'ما تقدر تحذف هذا الإعلان' });
    }

    const { error } = await supabaseAdmin.from('listings').delete().eq('id', id);
    if (error) return res.status(500).json({ error: error.message });

    return res.status(200).json({ success: true });
  }

  return res.status(405).end();
}
