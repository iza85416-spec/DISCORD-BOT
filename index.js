const http = require('http');
const { Client, GatewayIntentBits } = require('discord.js');

// 1. Render-ийн Web Service унтраахгүй байх жижиг HTTP сервер
const port = process.env.PORT || 3000;
http.createServer((req, res) => {
  res.writeHead(200, { 'Content-Type': 'text/plain; charset=utf-8' });
  res.end('Bot is alive!');
}).listen(port, () => {
  console.log(`HTTP server running on port ${port}`);
});

// 2. Discord Bot клиент
const client = new Client({
  intents: [
    GatewayIntentBits.Guilds,
    GatewayIntentBits.GuildMessages,
    GatewayIntentBits.MessageContent
  ]
});

client.once('ready', () => {
  console.log(`Нэвтэрлээ: ${client.user.tag}`);
});

client.on('messageCreate', (message) => {
  if (message.author.bot) return;

  if (message.content === '!ping') {
    message.reply('Pong! 24/7 ажиллаж байна.');
  }
});

// Token-оо Render-ийн Environment Variables хэсэгт DISCORD_TOKEN нэрээр хийнэ
client.login(process.env.DISCORD_TOKEN);
