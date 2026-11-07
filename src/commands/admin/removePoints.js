const { SlashCommandBuilder } = require('discord.js');
const User = require('../../database/models/User');
const { isOwnerOrSenior } = require('../../utils/permissions');
const { sendAdminLog } = require('../../utils/logger');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('خصم_نقاط')
    .setDescription('خصم نقاط تفاعل (التوب) من إداري معين')
    .addUserOption(opt => opt.setName('الشخص').setDescription('الإداري').setRequired(true))
    .addIntegerOption(opt => opt.setName('العدد').setDescription('عدد النقاط المخصومة').setRequired(true).setMinValue(1)),
  async execute(interaction) {
    if (!isOwnerOrSenior(interaction.member)) {
      return interaction.reply({ content: '❌ هذا الأمر مخصص للرتب العليا والأونر فقط.', ephemeral: true });
    }
    const target = interaction.options.getUser('الشخص');
    const amount = interaction.options.getInteger('العدد');

    const userDoc = await User.findOne({ discordId: target.id });
    const newWeekly = Math.max(0, (userDoc?.weeklyXP || 0) - amount);
    const newAllTime = Math.max(0, (userDoc?.allTimeXP || 0) - amount);

    await User.updateOne(
      { discordId: target.id },
      { $set: { weeklyXP: newWeekly, allTimeXP: newAllTime } },
      { upsert: true, setDefaultsOnInsert: true }
    );

    sendAdminLog(interaction.guild, `➖ قام <@${interaction.user.id}> بخصم ${amount} نقطة من <@${target.id}>`);
    await interaction.reply({ content: `✅ تم خصم ${amount} نقطة من <@${target.id}>. نقاط الأسبوع الآن: **${newWeekly}**`, ephemeral: true });
  }
};
