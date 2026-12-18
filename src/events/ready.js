const config = require('../config');
const { start } = require('../cron/scheduler');
const { cleanupOrphanedTickets } = require('../handlers/ticketHandler');

module.exports = {
  name: 'clientReady',
  once: true,
  execute(client) {
    console.log(`✅ تم تسجيل الدخول باسم ${client.user.tag}`);
    start(client);

    // ⭐ عند التشغيل: نحرر أي تذكرة روماتها انحذفت وقت ما كان البوت مطفي (أو قبل هذا التحديث)
    const guild = client.guilds.cache.get(config.GUILD_ID);
    if (guild) {
      cleanupOrphanedTickets(guild, { source: 'فحص عند تشغيل البوت' })
        .then(({ released }) => {
          if (released.length) console.log(`🧹 تم تحرير ${released.length} تذكرة روماتها محذوفة.`);
        })
        .catch((err) => console.error('فشل فحص التذاكر اليتيمة عند التشغيل:', err));
    }
  }
};
