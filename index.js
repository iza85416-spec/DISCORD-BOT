const http = require('http');
const {
  Client,
  GatewayIntentBits,
  EmbedBuilder,
  ActionRowBuilder,
  StringSelectMenuBuilder,
  ModalBuilder,
  TextInputBuilder,
  TextInputStyle,
  ButtonBuilder,
  ButtonStyle,
  ChannelType,
  PermissionsBitField
} = require('discord.js');

// 1. Render HTTP Server (24/7 ажиллахын тулд)
const port = process.env.PORT || 3000;
http.createServer((req, res) => {
  res.writeHead(200, { 'Content-Type': 'text/plain; charset=utf-8' });
  res.end('Bot is alive!');
}).listen(port, () => {
  console.log(`HTTP server running on port ${port}`);
});

// 2. Discord Bot Client
const client = new Client({
  intents: [
    GatewayIntentBits.Guilds,
    GatewayIntentBits.GuildMembers,
    GatewayIntentBits.GuildMessages,
    GatewayIntentBits.MessageContent
  ]
});

// Сувгийн ID болон Зургийн тохиргоо
const WELCOME_CHANNEL_ID = '1579476166090162246';
const RULES_CHANNEL_ID = '1579474048730136677';
const TICKET_CHANNEL_ID = '1579487391289319574';
const FIND_CLAN_CHANNEL_ID = '1579491063654129664';

const WELCOME_BANNER_URL =
  'https://cdn.discordapp.com/attachments/1579486885456248883/1579767549086928936/1796698903145.jpg?ex=6b1908ae&is=6b17b72e&hm=8ed244be4143feda00a0c83ae26fc93e67aa2172f0f76bd05cdb740884448e03&';

const TICKET_BANNER_URL =
  'https://cdn.discordapp.com/attachments/1579468172044542124/1579697410131628152/1796699594424.jpg?ex=6b18c75b&is=6b1775db&hm=add9518d835b6fa99e8cf349b2710df20d9c0262a0d8091f66c9522917e30a43&';

const pendingSelections = new Map();

client.once('ready', () => {
  console.log(`Нэвтэрлээ: ${client.user.tag}`);
});

// 3. Командууд (!ping, !ticket-panel)
client.on('messageCreate', async (message) => {
  if (message.author.bot) return;

  if (message.content === '!ping') {
    return message.reply('Pong! Бот идэвхтэй ажиллаж байна.');
  }

  if (message.content === '!ticket-panel') {
    if (!message.member.permissions.has(PermissionsBitField.Flags.Administrator)) {
      return message.reply('Зөвхөн Админ энэ самбарыг байрлуулах эрхтэй.');
    }

    const panelEmbed = new EmbedBuilder()
      .setTitle('🔹 Дэмжлэг ба Хүсэлтийн Төв')
      .setDescription(
        'Доорх цэснээс өөрийн хүсэлтийн ангиллыг сонгоно уу.\n' +
        'Сонгосны дараа маягтыг бөглөж илгээснээр таны хувийн **Ticket** суваг нээгдэнэ.\n\n' +
        '🔓 **Ban цуцлах хүсэлт** — Тоглоомын сервер дээрх хоригийг шалгуулах\n' +
        '🛡️ **Эрх авах / Сурталчилгаа** — Админ болон тусгай эрхийн хүсэлт\n' +
        '📊 **Стат / Reset хүсэлт** — Тоглоомын үзүүлэлт засах эсвэл тэглэх хүсэлт\n' +
        '💡 **Санал, гомдол** — Тоглоом болон Discord сервертэй холбоотой санал'
      )
      .setImage(TICKET_BANNER_URL)
      .setFooter({ text: 'Нэг хэрэглэгч зөвхөн 1 нээлттэй ticket үүсгэх боломжтой' })
      .setColor(0x00D2FF);

    const categoryMenu = new StringSelectMenuBuilder()
      .setCustomId('select_ticket_category')
      .setPlaceholder('Хүсэлтийн төрлөө сонгоно уу...')
      .addOptions([
        {
          label: 'Ban цуцлах хүсэлт',
          description: 'Тоглоомын сервер дээрх ban гаргуулах хүсэлт',
          value: 'unban',
          emoji: '🔓'
        },
        {
          label: 'Эрх авах хүсэлт',
          description: 'Тоглоомын сервер дээр админ / тусгай эрх авах',
          value: 'admin',
          emoji: '🛡️'
        },
        {
          label: 'EXP/KD/RESET хүсэлт',
          description: 'Тоглоомын үзүүлэлтийг өөрчлөх эсвэл reset хийх',
          value: 'stats',
          emoji: '📊'
        },
        {
          label: 'Санал хүсэлт',
          description: 'Тоглоом болон Discord сервертэй холбоотой хүсэлт',
          value: 'feedback',
          emoji: '💬'
        }
      ]);

    const row = new ActionRowBuilder().addComponents(categoryMenu);

    await message.channel.send({
      embeds: [panelEmbed],
      components: [row]
    });
  }
});

// 4. Ticket Interaction Handling
client.on('interactionCreate', async (interaction) => {
  if (interaction.isStringSelectMenu() && interaction.customId === 'select_ticket_category') {
    const selected = interaction.values[0];

    const baseName = `ticket-${interaction.user.username.toLowerCase().replace(/[^a-z0-9]/g, '')}`;
    const existingTicket = interaction.guild.channels.cache.find((ch) =>
      ch.name.startsWith(baseName)
    );

    if (existingTicket) {
      return interaction.reply({
        content: `Танд одоогоор нээлттэй ticket байна: ${existingTicket}. Эхлээд түүнийг хаана уу.`,
        ephemeral: true
      });
    }

    if (selected === 'admin') {
      const tierMenu = new StringSelectMenuBuilder()
        .setCustomId('select_admin_tier')
        .setPlaceholder('Сонирхож буй эрхийн төрлөө сонгоно уу...')
        .addOptions([
          {
            label: 'Starter Admin',
            description: '150,000₮ — 1 сарын эрх, сар бүр 50,000₮-өөр сунгана',
            value: 'Starter Admin (150,000₮ / 1 сар)',
            emoji: '🛡️'
          },
          {
            label: 'Pro VIP',
            description: '500,000₮ — 6 сарын эрх, 6 сар тутам 500,000₮-өөр сунгана',
            value: 'Pro VIP (500,000₮ / 6 сар)',
            emoji: '💎'
          },
          {
            label: 'Master / Boss',
            description: '3,000,000₮ — 1 жилийн эрх, жилд нэг удаа сунгана',
            value: 'Master / Boss (3,000,000₮ / 1 жил)',
            emoji: '👑'
          }
        ]);

      const tierRow = new ActionRowBuilder().addComponents(tierMenu);

      return interaction.reply({
        content: 'Сонирхож буй эрхийн төрлөө сонгоно уу:',
        components: [tierRow],
        ephemeral: true
      });
    }

    const categoryTitles = {
      unban: '🔓 BAN ЦУЦЛАХ МАЯГТ',
      stats: '📊 EXP/KD/RESET МАЯГТ',
      feedback: '💬 САНАЛ ХҮСЭЛТИЙН МАЯГТ'
    };

    pendingSelections.set(interaction.user.id, {
      category: categoryTitles[selected],
      tier: null
    });

    const modal = buildTicketModal('ticket_modal_submit', categoryTitles[selected]);
    return interaction.showModal(modal);
  }

  if (interaction.isStringSelectMenu() && interaction.customId === 'select_admin_tier') {
    const tierValue = interaction.values[0];

    pendingSelections.set(interaction.user.id, {
      category: '🛡️ ЭРХ АВАХ МАЯГТ',
      tier: tierValue
    });

    const modal = buildTicketModal('ticket_modal_submit', '🛡️ ЭРХ АВАХ МАЯГТ');
    return interaction.showModal(modal);
  }

  if (interaction.isModalSubmit() && interaction.customId === 'ticket_modal_submit') {
    await interaction.deferReply({ ephemeral: true });

    const selection = pendingSelections.get(interaction.user.id) || {
      category: '🎫 TICKET ХҮСЭЛТ',
      tier: null
    };
    pendingSelections.delete(interaction.user.id);

    const realName = interaction.fields.getTextInputValue('field_name');
    const gameNick = interaction.fields.getTextInputValue('field_game_nick');
    const phone = interaction.fields.getTextInputValue('field_phone');
    const steamLink = interaction.fields.getTextInputValue('field_steam');
    const socialLink = interaction.fields.getTextInputValue('field_social');

    const cleanUser = interaction.user.username.toLowerCase().replace(/[^a-z0-9]/g, '') || 'user';
    const channelName = `ticket-${cleanUser}`.slice(0, 90);

    const ticketChannel = await interaction.guild.channels.create({
      name: channelName,
      type: ChannelType.GuildText,
      permissionOverwrites: [
        {
          id: interaction.guild.id,
          deny: [PermissionsBitField.Flags.ViewChannel]
        },
        {
          id: interaction.user.id,
          allow: [
            PermissionsBitField.Flags.ViewChannel,
            PermissionsBitField.Flags.SendMessages,
            PermissionsBitField.Flags.ReadMessageHistory,
            PermissionsBitField.Flags.AttachFiles
          ]
        },
        {
          id: client.user.id,
          allow: [
            PermissionsBitField.Flags.ViewChannel,
            PermissionsBitField.Flags.SendMessages,
            PermissionsBitField.Flags.ManageChannels,
            PermissionsBitField.Flags.EmbedLinks
          ]
        }
      ]
    });

    const summaryEmbed = new EmbedBuilder()
      .setTitle(selection.category)
      .setDescription(`Хүсэлт илгээсэн хэрэглэгч: ${interaction.user}`)
      .addFields(
        ...(selection.tier ? [{ name: 'Сонгосон багц / төрөл', value: `\`${selection.tier}\``, inline: false }] : []),
        { name: 'Нэр', value: realName || '—', inline: true },
        { name: 'Тоглоомд харагдах нэр', value: gameNick || '—', inline: true },
        { name: 'Утасны дугаар', value: phone || '—', inline: true },
        { name: 'Steam профайл холбоос', value: steamLink || '—', inline: false },
        { name: 'Facebook эсвэл Instagram холбоос', value: socialLink || '—', inline: false }
      )
      .setColor(0x00D2FF)
      .setTimestamp();

    const closeButtonRow = new ActionRowBuilder().addComponents(
      new ButtonBuilder()
        .setCustomId('close_ticket_channel')
        .setLabel('🔒 Ticket хаах')
        .setStyle(ButtonStyle.Danger)
    );

    await ticketChannel.send({
      content: `Сайн байна уу ${interaction.user}! Таны маягт хүлээн авагдлаа. Нэмэлт тайлбар эсвэл зураг байвал энд илгээнэ үү.`,
      embeds: [summaryEmbed],
      components: [closeButtonRow]
    });

    return interaction.editReply({
      content: `✅ Таны Ticket амжилттай үүслээ: ${ticketChannel}`
    });
  }

  if (interaction.isButton() && interaction.customId === 'close_ticket_channel') {
    await interaction.reply('🔒 Энэ Ticket суваг 3 секундийн дараа устгагдана...');
    setTimeout(() => {
      interaction.channel.delete().catch(() => {});
    }, 3000);
  }
});

function buildTicketModal(customId, title) {
  const modal = new ModalBuilder()
    .setCustomId(customId)
    .setTitle(title.slice(0, 45));

  const nameInput = new TextInputBuilder()
    .setCustomId('field_name')
    .setLabel('Нэр *')
    .setPlaceholder('Та өөрийн нэрийг оруулна уу...')
    .setStyle(TextInputStyle.Short)
    .setRequired(true);

  const gameNickInput = new TextInputBuilder()
    .setCustomId('field_game_nick')
    .setLabel('Тоглоом дээр харагдах нэр *')
    .setPlaceholder('Game server дээр харагдах нэрийг оруулна...')
    .setStyle(TextInputStyle.Short)
    .setRequired(true);

  const phoneInput = new TextInputBuilder()
    .setCustomId('field_phone')
    .setLabel('Утасны дугаар *')
    .setPlaceholder('Утасны дугаараа оруулна уу...')
    .setStyle(TextInputStyle.Short)
    .setRequired(true);

  const steamInput = new TextInputBuilder()
    .setCustomId('field_steam')
    .setLabel('Таны Steam профайл холбоос *')
    .setPlaceholder('https://steamcommunity.com/id/yourname')
    .setStyle(TextInputStyle.Short)
    .setRequired(true);

  const socialInput = new TextInputBuilder()
    .setCustomId('field_social')
    .setLabel('Facebook эсвэл Instagram холбоос *')
    .setPlaceholder('URL холбоос оруулна уу...')
    .setStyle(TextInputStyle.Short)
    .setRequired(true);

  modal.addComponents(
    new ActionRowBuilder().addComponents(nameInput),
    new ActionRowBuilder().addComponents(gameNickInput),
    new ActionRowBuilder().addComponents(phoneInput),
    new ActionRowBuilder().addComponents(steamInput),
    new ActionRowBuilder().addComponents(socialInput)
  );

  return modal;
}

// 5. Welcome систем (Шинэ гишүүн орж ирэхэд)
client.on('guildMemberAdd', async (member) => {
  try {
    const channel = await member.guild.channels.fetch(WELCOME_CHANNEL_ID).catch(() => null);
    if (!channel) return;

    const welcomeEmbed = new EmbedBuilder()
      .setAuthor({
        name: member.guild.name,
        iconURL: member.guild.iconURL({ dynamic: true }) || undefined
      })
      .setTitle(`${member.user.username}, тавтай морил!`)
      .setDescription(
        '**DRAX** community-д нэгдсэнд баярлалаа.\n\n' +
        `• **Дүрэм:** <#${RULES_CHANNEL_ID}>\n` +
        `• **Клан олох:** <#${FIND_CLAN_CHANNEL_ID}>\n` +
        `• **Тусламж:** <#${TICKET_CHANNEL_ID}>`
      )
      .setThumbnail(member.user.displayAvatarURL({ dynamic: true, size: 256 }))
      .setImage(WELCOME_BANNER_URL)
      .setColor(0x00D2FF)
      .setFooter({ text: `Гишүүн #${member.guild.memberCount}` })
      .setTimestamp();

    const buttonsRow = new ActionRowBuilder().addComponents(
      new ButtonBuilder()
        .setLabel('Ticket')
        .setStyle(ButtonStyle.Link)
        .setURL(`https://discord.com/channels/${member.guild.id}/${TICKET_CHANNEL_ID}`),
      new ButtonBuilder()
        .setLabel('Rules')
        .setStyle(ButtonStyle.Link)
        .setURL(`https://discord.com/channels/${member.guild.id}/${RULES_CHANNEL_ID}`),
      new ButtonBuilder()
        .setLabel('Find Clan')
        .setStyle(ButtonStyle.Link)
        .setURL(`https://discord.com/channels/${member.guild.id}/${FIND_CLAN_CHANNEL_ID}`)
    );

    await channel.send({
      content: `${member}`,
      embeds: [welcomeEmbed],
      components: [buttonsRow]
    });
  } catch (err) {
    console.error('Welcome илгээхэд алдаа гарлаа:', err);
  }
});

client.login(process.env.DISCORD_TOKEN);
