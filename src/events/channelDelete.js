const Ticket = require('../database/models/Ticket');
const { releaseOrphanedTicket, logOrphanRelease } = require('../handlers/ticketHandler');

// إذا انحذف روم تذكرة يدويًا (بدون زر الإغلاق) نقفل سجلها فورًا عشان ما يبقى العضو محظور من فتح تذكرة جديدة
module.exports = {
  name: 'channelDelete',
  async execute(channel) {
    try {
      if (!channel.guild) return;

      // الإغلاق الطبيعي يقفل السجل قبل حذف الروم، فهذا الفحص يتخطاه تلقائيًا
      const ticket = await Ticket.findOne({ channelId: channel.id, status: { $ne: 'closed' } });
      if (!ticket) return;

      const updated = await releaseOrphanedTicket(ticket, 'تم حذف الروم يدويًا بدون إغلاق التذكرة');
      if (updated) logOrphanRelease(channel.guild, [updated], 'حذف روم يدويًا');
    } catch (err) {
      console.error('فشل معالجة حذف روم التذكرة:', err);
    }
  }
};
