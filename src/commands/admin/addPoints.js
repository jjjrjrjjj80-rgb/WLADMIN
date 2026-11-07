const { SlashCommandBuilder } = require('discord.js');
const User = require('../../database/models/User');
const { isOwnerOrSenior } = require('../../utils/permissions');
const { sendAdminLog } = require('../../utils/logger');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('اضافة_نقاط')
    .setDescription('إضافة نقاط تفاعل (التوب) لإداري معين')
    .addUserOption(opt => opt.setName('الشخص').setDescription('الإداري').setRequired(true))
    .addIntegerOption(opt => opt.setName('العدد').setDescription('عدد النقاط المضافة').setRequired(true).setMinValue(1)),
  async execute(interaction) {
    if (!isOwnerOrSenior(interaction.member)) {
      return interaction.reply({ content: '❌ هذا الأمر مخصص للرتب العليا والأونر فقط.', ephemeral: true });
    }
    const target = interaction.options.getUser('الشخص');
    const amount = interaction.options.getInteger('العدد');

    const updated = await User.findOneAndUpdate(
      { discordId: target.id },
      { $inc: { weeklyXP: amount, allTimeXP: amount } },
      { upsert: true, new: true, setDefaultsOnInsert: true }
    );

    sendAdminLog(interaction.guild, `➕ قام <@${interaction.user.id}> بإضافة ${amount} نقطة لـ <@${target.id}>`);
    await interaction.reply({ content: `✅ تمت إضافة ${amount} نقطة لـ <@${target.id}>. نقاط الأسبوع الآن: **${updated.weeklyXP}**`, ephemeral: true });
  }
};
