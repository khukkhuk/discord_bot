const { REST, Routes, SlashCommandBuilder } = require('discord.js');

const commands = [
  new SlashCommandBuilder()
    .setName('selfkick')
    .setDescription('ตั้งเวลาเตะตัวเองออกจาก VC')
    .addIntegerOption(option =>
      option.setName('time').setDescription('จำนวนเวลา').setRequired(true))
    .addStringOption(option =>
      option.setName('unit')
        .setDescription('หน่วยเวลา')
        .setRequired(true)
        .addChoices(
          { name: 'minutes', value: 'minutes' },
          { name: 'hours', value: 'hours' }
        )),

  new SlashCommandBuilder()
    .setName('selfkickcancel')
    .setDescription('ยกเลิก timer ของตัวเอง')
];
const rest = new REST({ version: '10' }).setToken(process.env.TOKEN);

(async () => {
  await rest.put(
    Routes.applicationGuildCommands(
      process.env.APPLICATION_ID,
      "605635013958041600"
    ),
    { body: commands }
  );
  /*await rest.put(
    Routes.applicationCommands(process.env.APPLICATION_ID),
    { body: [] }
  );*/
  
  console.log('✅ Commands deployed');
})();