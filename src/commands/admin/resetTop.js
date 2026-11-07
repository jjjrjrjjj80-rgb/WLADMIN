const { SlashCommandBuilder, ActionRowBuilder, ButtonBuilder, ButtonStyle } = require('discord.js');
const User = require('../../database/models/User');
const { isOwnerOrSenior } = require('../../utils/permissions');
const { sendAdminLog } = require('../../utils/logger');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('تصفير_التوب')
    .setDescription('تصفير نقاط التوب الأسبوعي لكل الإدارة يدويًا'),
  async execute(interaction) {
    if (!isOwnerOrSenior(interaction.member)) {
      return interaction.reply({ content: '❌ هذا الأمر مخصص للرتب العليا والأونر فقط.', ephemeral: true });
    }

    const row = new ActionRowBuilder().addComponents(
      new ButtonBuilder().setCustomId('resettop_confirm').setLabel('تأكيد التصفير').setStyle(ButtonStyle.Danger),
      new ButtonBuilder().setCustomId('resettop_cancel').setLabel('إلغاء').setStyle(ButtonStyle.Secondary)
    );

    const msg = await interaction.reply({
      content: '⚠️ هل أنت متأكد من تصفير توب الإدارة الأسبوعي لكل الأشخاص؟ هذا الإجراء لا يمكن التراجع عنه.',
      components: [row],
      ephemeral: true,
      fetchReply: true
    });

    try {
      const btn = await msg.awaitMessageComponent({
        filter: i => i.user.id === interaction.user.id && i.customId.startsWith('resettop_'),
        time: 30000
      });

      if (btn.customId === 'resettop_cancel') {
        return btn.update({ content: '✅ تم إلغاء التصفير.', components: [] });
      }

      const result = await User.updateMany({}, { $set: { weeklyXP: 0 } });
      sendAdminLog(interaction.guild, `🔄 قام <@${interaction.user.id}> بتصفير توب التفاعل الأسبوعي يدويًا.`);
      await btn.update({ content: `✅ تم تصفير التوب (${result.modifiedCount} شخص).`, components: [] });
    } catch (e) {
      // انتهت المهلة بدون ضغط
      await interaction.editReply({ content: '⌛ انتهت المهلة، لم يتم التصفير.', components: [] }).catch(() => {});
    }
  }
};
