const { Client, GatewayIntentBits } = require('discord.js');
const express = require('express');
const fs = require('fs');

const app = express();

// ====== CONFIG ======
const TOKEN = process.env.TOKEN;

// ====== LOG SYSTEM ======
function log(message) {
  const time = new Date().toISOString();
  const line = `[${time}] ${message}`;
  console.log(line);
  fs.appendFileSync('bot.log', line + '\n');
}

// ====== DISCORD CLIENT ======
const client = new Client({
  intents: [
    GatewayIntentBits.Guilds,
    GatewayIntentBits.GuildVoiceStates
  ]
});

const timers = new Map();

// ====== READY ======
client.once('ready', () => {
  log(`✅ Logged in as ${client.user.tag}`);
});

// ====== ERROR HANDLING ======
process.on('unhandledRejection', (err) => {
  log("UNHANDLED REJECTION: " + err.stack);
});

process.on('uncaughtException', (err) => {
  log("UNCAUGHT EXCEPTION: " + err.stack);
});

// ====== COMMAND HANDLER ======
client.on('interactionCreate', async (interaction) => {
  if (!interaction.isChatInputCommand()) return;

  log(`Command: ${interaction.commandName} by ${interaction.user.tag}`);

  const member = interaction.member;

  try {
    // =====================
    // SELF KICK
    // =====================
    if (interaction.commandName === 'selfkick') {
      const time = interaction.options.getInteger('time');
      const unit = interaction.options.getString('unit');

      const voiceChannel = member.voice.channel;

      if (!voiceChannel) {
        return interaction.reply({
          content: '❌ คุณต้องอยู่ใน Voice Channel ก่อน',
          ephemeral: true
        });
      }

      if (timers.has(member.id)) {
        return interaction.reply({
          content: '❌ คุณมี timer อยู่แล้ว',
          ephemeral: true
        });
      }

      let duration =
        unit === 'hours'
          ? time * 60 * 60 * 1000
          : time * 60 * 1000;

      await interaction.reply({
        content: `⏳ อีก ${time} ${unit} คุณจะถูกเตะออก`,
        ephemeral: true
      });

      log(`SET TIMER: ${member.user.tag} ${time} ${unit}`);

      const timeout = setTimeout(() => {
        try {
          if (member.voice.channel) {
            member.voice.disconnect().catch(() => {});
            log(`KICKED: ${member.user.tag}`);
          }
          timers.delete(member.id);
        } catch (err) {
          log("ERROR IN TIMEOUT: " + err.stack);
        }
      }, duration);

      timers.set(member.id, timeout);
    }

    // =====================
    // CANCEL
    // =====================
    if (interaction.commandName === 'selfkickcancel') {
      if (!timers.has(member.id)) {
        return interaction.reply({
          content: '❌ คุณไม่มี timer ให้ยกเลิก',
          ephemeral: true
        });
      }

      clearTimeout(timers.get(member.id));
      timers.delete(member.id);

      log(`CANCEL TIMER: ${member.user.tag}`);

      return interaction.reply({
        content: '✅ ยกเลิก timer เรียบร้อย',
        ephemeral: true
      });
    }

  } catch (err) {
    log("COMMAND ERROR: " + err.stack);

    if (!interaction.replied) {
      interaction.reply({
        content: '❌ เกิด error',
        ephemeral: true
      });
    }
  }
});

// ====== EXPRESS KEEP ALIVE ======
app.get('/', (req, res) => {
  res.send('Bot is alive');
});

app.listen(3000, () => {
  log('🌐 Web server running');
});

// ====== START BOT ======
client.login(TOKEN);