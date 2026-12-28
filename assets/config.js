/* =========================================================================
   إعدادات الاتصال — ملف واحد بيتغير لما الـ API يجهز.
   الواجهة مبتتكلمش مع قاعدة البيانات مباشرة، ومفيش أي مفتاح سري هنا.
   ========================================================================= */
window.MOS_CONFIG = {
  /* عنوان الـ Node API */
  apiBase: 'https://moslehathy-api.vercel.app',

  /* مشروع Supabase — للدخول بجوجل (مفتاح publishable عام) */
  supabaseUrl: 'https://bptlsmuisfdiwrnqaznr.supabase.co',
  supabaseKey: 'sb_publishable_3zy6JyH35SvLI3MQCS140Q_SyttfuwR',

  storageKey: 'moslehathy.session'
};
