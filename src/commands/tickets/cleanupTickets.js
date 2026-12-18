const { SlashCommandBuilder } = require('discord.js');
const { isOwnerOrSenior } = require('../../utils/permissions');
const { cleanupOrphanedTickets } = require('../../handlers/ticketHandler');

const MAX_LIST_LINES = 20;

function listLines(tickets) {
  const lines = tickets.slice(0, MAX_LIST_LINES).map(t => `• #${t.ticketNumber} — <@${t.openerId}>`);
  if (tickets.length > MAX_LIST_LINES) lines.push(`• ... و ${tickets.length - MAX_LIST_LINES} أخرى`);
  return lines.join('\n');
}

module.exports = {
  data: new SlashCommandBuilder()
    .setName('تنظيف_التكتات')
    .setDescription('تحرير التكتات اللي رومها محذوف عشان العضو يقدر يفتح تكت جديد')
    .addUserOption(opt => opt.setName('العضو').setDescription('عضو معين (اتركه فارغًا لفحص كل التكتات المفتوحة)')),
  async execute(interaction) {
    if (!isOwnerOrSenior(interaction.member)) {
      return interaction.reply({ content: '❌ هذا الأمر مخصص للرتب العليا والأونر فقط.', ephemeral: true });
    }

    await interaction.deferReply({ ephemeral: true });

    const target = interaction.options.getUser('العضو');
    const { checked, released, alive } = await cleanupOrphanedTickets(interaction.guild, {
      filter: target ? { openerId: target.id } : {},
      source: `يدوي بواسطة <@${interaction.user.id}>`
    });

    // ==== عضو معين ====
    if (target) {
      if (checked === 0) {
        return interaction.editReply({ content: `ℹ️ <@${target.id}> ما عنده أي تذكرة مفتوحة بالنظام، يقدر يفتح تكت عادي.` });
      }
      const parts = [];
      if (released.length) {
        parts.push(`✅ تم تحرير ${released.length} تذكرة لـ <@${target.id}> لأن رومها محذوف:\n${listLines(released)}`);
      }
      if (alive.length) {
        parts.push(`⚠️ عنده تذكرة شغالة فعلًا (الروم موجود): ${alive.map(t => `<#${t.channelId}>`).join(' ')}\nلازم تنغلق بزر الإغلاق عشان يقدر يفتح غيرها.`);
      } else {
        parts.push('يقدر يفتح تكت جديد الحين 👍');
      }
      return interaction.editReply({ content: parts.join('\n\n') });
    }

    // ==== فحص عام ====
    if (checked === 0) {
      return interaction.editReply({ content: 'ℹ️ ما فيه أي تذاكر مفتوحة بالنظام.' });
    }
    const parts = [`🧹 تم فحص **${checked}** تذكرة مفتوحة:\n• محررة (روم محذوف): **${released.length}**\n• شغالة طبيعي: **${alive.length}**`];
    if (released.length) parts.push(listLines(released));
    return interaction.editReply({ content: parts.join('\n\n') });
  }
};
