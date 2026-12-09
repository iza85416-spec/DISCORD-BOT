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
    GatewayIntentBits.MessageContent,
    GatewayIntentBits.GuildVoiceStates,
    GatewayIntentBits.GuildInvites
  ]
});

// Сувгийн ID, Auto Role болон Зургийн тохиргоо
const WELCOME_CHANNEL_ID = '1579476166090162246';
const RULES_CHANNEL_ID = '1579474048730136677';
const TICKET_CHANNEL_ID = '1579487391289319574';
const FIND_CLAN_CHANNEL_ID = '1579491063654129664';
const CREATE_VOICE_CHANNEL_ID = '1579783208118259783';
const INVITES_CHANNEL_ID = '1580038106332270782';

const AUTO_ROLE_NAME = 'Member';

const WELCOME_BANNER_URL =
  'https://cdn.discordapp.com/attachments/1579486885456248883/1579767549086928936/1796698903145.jpg?ex=6b1908ae&is=6b17b72e&hm=8ed244be4143feda00a0c83ae26fc93e67aa2172f0f76bd05cdb740884448e03&';

const TICKET_BANNER_URL =
  'https://cdn.discordapp.com/attachments/1579468172044542124/1579697410131628152/1796699594424.jpg?ex=6b18c75b&is=6b1775db&hm=add9518d835b6fa99e8cf349b2710df20d9c0262a0d8091f66c9522917e30a43&';

const RULES_BANNER_URL = WELCOME_BANNER_URL;
const INVITE_BANNER_URL = WELCOME_BANNER_URL;
const LEADERBOARD_BANNER_URL = WELCOME_BANNER_URL;

const RULES_AUTO_DELETE_MS = 10 * 60 * 1000; // 10 минут

const RULES_CONTENT = {
  server_discord: {
    title: '⚔️ 1 · SERVER & DISCORD ДҮРЭМ',
    color: 0x00D2FF,
    description:
      'DRAX хамт олны тоглоомын сервер болон Discord орчинд бүх гишүүдийн дагаж мөрдөх үндсэн журам:\n\n' +
      '**01. Хүндэтгэл ба соёлтой харилцаа:** Бусад тоглогч, гишүүд болон багийнхны нэр төр, хувийн орон зайд хүндэтгэлтэй хандаж, ялгаварлан гадуурхах, хэт доромжлох, хувийн мэдээлэл ил болгох үйлдлийг хатуу хориглоно.\n\n' +
      '**02. Шударга тоглолт ба зөвшөөрөлгүй нэмэлт:** Тоглоомын явцад давуу тал олгох гаднын програм, хууран мэхлэлт, алдаа ашиглах (bug abuse) болон серверийн хэвийн ажиллагаанд саад учруулах аливаа оролдлого шууд хариуцлага хүлээлгэнэ.\n\n' +
      '**03. Сурталчилгаа, спам ба холбоос:** Зөвшөөрөлгүй өөр сервер, бүлэг, суваг эсвэл худалдааны сурталчилгаа оруулах, эможи/мессеж спам хийх, сэжигтэй эсвэл хортой холбоос илгээхийг хориглоно.\n\n' +
      '**04. Дуу хоолой ба сувгийн зохистой хэрэглээ:** Voice өрөөнүүдэд чанга чимээ гаргах, зориуд дуу чимээ тавих, суваг хооронд зорилгогүй үсэрч бусдад саад болохгүй байх; текст сувгуудыг тус тусын зориулалтаар нь ашиглана.\n\n' +
      '**05. Маргаан ба шийдвэр хүлээн зөвшөөрөх:** Тэмцээн, кланы арга хэмжээ болон серверийн маргааны үед олон нийтийн сувагт хэрүүл өдөөхгүй, шаардлагатай бол баримт нотолгоогоо бүрдүүлэн `#ticket` сувгаар албан ёсоор хандана.'
  },
  staff: {
    title: '🛡️ 2 · STAFF БАГИЙН ЖУРАМ',
    color: 0x38BDF8,
    description:
      'Серверийн хяналт, зохицуулалт болон дэмжлэгийн багийн гишүүдийн мөрдөх албан ёсны зарчим:\n\n' +
      '**01. Тэгш байдал ба баримт нотолгоо:** Шийдвэр гаргахдаа танил тал, хувийн үзэмжээр бус бодит баримт, лог болон дүрэмд үндэслэж бүх гишүүнд ижил тэгш хандана.\n\n' +
      '**02. Эрх мэдлийг зүй бусаар ашиглахгүй байх:** Kick, ban, mute, move эсвэл суваг удирдах эрхийг зөвхөн журам сахиулах зорилгоор хэрэглэх бөгөөд хувийн маргаан, өшөө авалт, тоглоомын давуу талд ашиглахыг хориглоно.\n\n' +
      '**03. Ticket ба хүсэлтийг хариуцлагатай шийдвэрлэх:** Хэрэглэгчийн ирүүлсэн ban тайлах, эрх авах, стат болон санал хүсэлтийг хүлээж авсан бол эелдэг, тодорхой, шат дараатайгаар хариу өгч шийдвэрлэнэ.\n\n' +
      '**04. Нууцлал ба дотоод мэдээллийн аюулгүй байдал:** Staff чат, админ хэлэлцүүлэг, зөрчлийн бүртгэл болон хэрэглэгчийн хувийн мэдээллийг гуравдагч этгээд эсвэл нийтийн сувагт задруулахгүй.\n\n' +
      '**05. Үүрэг хариуцлага ба эрхийн хяналт:** Идэвхгүй байх, дүрэм зөрчих эсвэл багийн итгэлийг алдах тохиолдолд тухайн гишүүний Staff эрхийг түр түдгэлзүүлэх эсвэл цуцлах хүртэл арга хэмжээ авна.'
  }
};

const pendingSelections = new Map();
// tempVoiceChannels: voiceChannelId -> ownerUserId
const tempVoiceChannels = new Map();
// invitesCache: guildId -> Map(code -> { uses, inviterId })
const invitesCache = new Map();
// uniqueInvites: guildId -> Map(inviterId -> Set(invitedMemberId))
const uniqueInvites = new Map();

function getGuildUniqueInviteMap(guildId) {
  if (!uniqueInvites.has(guildId)) {
    uniqueInvites.set(guildId, new Map());
  }
  return uniqueInvites.get(guildId);
}

function recordUniqueInvite(guildId, inviterId, invitedMemberId) {
  if (!inviterId || !invitedMemberId || inviterId === invitedMemberId) return 0;
  const guildMap = getGuildUniqueInviteMap(guildId);
  if (!guildMap.has(inviterId)) {
    guildMap.set(inviterId, new Set());
  }
  const invitedSet = guildMap.get(inviterId);
  invitedSet.add(invitedMemberId);
  return invitedSet.size;
}

function getTopInviters(guildId, limit = 10) {
  const guildMap = getGuildUniqueInviteMap(guildId);
  const rows = [];
  guildMap.forEach((invitedSet, inviterId) => {
    const count = invitedSet.size;
    if (count > 0) {
      rows.push({ inviterId, count });
    }
  });
  rows.sort((a, b) => b.count - a.count);
  return rows.slice(0, limit);
}

async function cacheGuildInvites(guild) {
  try {
    const fetchedInvites = await guild.invites.fetch();
    const map = new Map();
    fetchedInvites.forEach((inv) => {
      map.set(inv.code, {
        uses: inv.uses || 0,
        inviterId: inv.inviter ? inv.inviter.id : null
      });
    });
    invitesCache.set(guild.id, map);
  } catch (err) {
    console.error(`Invite жагсаалт татахад алдаа (${guild.name}):`, err.message);
  }
}

client.once('ready', async () => {
  console.log(`Нэвтэрлээ: ${client.user.tag}`);
  for (const [, guild] of client.guilds.cache) {
    await cacheGuildInvites(guild);
  }
});

client.on('inviteCreate', async (invite) => {
  if (!invite.guild) return;
  await cacheGuildInvites(invite.guild);
});

client.on('inviteDelete', async (invite) => {
  if (!invite.guild) return;
  await cacheGuildInvites(invite.guild);
});

// 3. Командууд (!ping, !ticket-panel, !rules-panel, !leaderboard)
client.on('messageCreate', async (message) => {
  if (message.author.bot) return;

  if (message.content === '!ping') {
    return message.reply('Pong! Бот идэвхтэй ажиллаж байна.');
  }

  // 🏆 Top 10 Invite Leaderboard
  if (message.content.toLowerCase() === '!leaderboard') {
    if (!message.guild) return;

    const topList = getTopInviters(message.guild.id, 10);
    const medals = ['🥇', '🥈', '🥉'];

    let descriptionText = '';
    if (topList.length === 0) {
      descriptionText = 'Одоогоор бүртгэгдсэн урилгын мэдээлэл алга байна.\nШинэ гишүүн уригдах үед жагсаалт автоматаар шинэчлэгдэнэ.';
    } else {
      const lines = await Promise.all(
        topList.map(async (entry, idx) => {
          const rankPrefix = medals[idx] || `**${idx + 1}.**`;
          const member =
            message.guild.members.cache.get(entry.inviterId) ||
            (await message.guild.members.fetch(entry.inviterId).catch(() => null));
          const userLabel = member ? `${member}` : `<@${entry.inviterId}>`;
          return `${rankPrefix} ${userLabel} — **${entry.count}** хүн`;
        })
      );
      descriptionText = lines.join('\n\n');
    }

    const lbEmbed = new EmbedBuilder()
      .setAuthor({
        name: `${message.guild.name.toUpperCase()} · TOP INVITERS`,
        iconURL: message.guild.iconURL({ dynamic: true }) || undefined
      })
      .setTitle('🏆 TOP 10 УРИЛГЫН ЖАГСААЛТ')
      .setDescription(descriptionText)
      .setImage(LEADERBOARD_BANNER_URL)
      .setColor(0x00D2FF)
      .setFooter({ text: 'DRAX · Нэг уригдсан хүнийг 1 удаа тоолно' })
      .setTimestamp();

    return message.channel.send({ embeds: [lbEmbed] });
  }

  // 📜 Rules самбар
  if (message.content === '!rules-panel') {
    if (!message.member.permissions.has(PermissionsBitField.Flags.Administrator)) {
      return message.reply('Зөвхөн Админ энэ самбарыг байрлуулах эрхтэй.');
    }

    const rulesPanelEmbed = new EmbedBuilder()
      .setTitle('📌 DRAX · ДҮРЭМ БА ЖУРАМ')
      .setDescription(
        'Танилцах дүрмийн ангиллаа доорх цэснээс сонгоно уу.\n' +
        'Сонгомогц дүрмийн дэлгэрэнгүй гарч ирэх ба **10 минутын дараа** автоматаар устна.\n\n' +
        '**1.** `SERVER, DISCORD` — Нийтийн ба серверийн журам\n' +
        '**2.** `STAFF` — Зохицуулагч багийн журам'
      )
      .setImage(RULES_BANNER_URL)
      .setColor(0x00D2FF)
      .setFooter({ text: 'DRAX · Дүрмийн цэс (10 мин дараа устна)' });

    const rulesSelectMenu = new StringSelectMenuBuilder()
      .setCustomId('select_rules_category')
      .setPlaceholder('Дүрмийн төрлөө сонгоно уу...')
      .addOptions([
        {
          label: 'SERVER, DISCORD',
          description: '1 · Сервер болон Discord дүрэм',
          value: 'server_discord',
          emoji: '1️⃣'
        },
        {
          label: 'STAFF',
          description: '2 · Staff багийн журам',
          value: 'staff',
          emoji: '2️⃣'
        }
      ]);

    const row = new ActionRowBuilder().addComponents(rulesSelectMenu);

    return message.channel.send({
      embeds: [rulesPanelEmbed],
      components: [row]
    });
  }

  // 🎫 Ticket самбар
  if (message.content === '!ticket-panel') {
    if (!message.member.permissions.has(PermissionsBitField.Flags.Administrator)) {
      return message.reply('Зөвхөн Админ энэ самбарыг байрлуулах эрхтэй.');
    }

    const panelEmbed = new EmbedBuilder()
      .setTitle('🔹 Дэмжлэг ба Хүсэлтийн Төв')
      .setDescription(
        'Хүсэлтийн төрлөө доорх цэснээс сонгоод маягтаа бөглөнө үү.\n\n' +
        '🔓 **Ban цуцлах** — Серверийн хориг шалгуулах\n' +
        '🛡️ **Эрх авах** — Админ болон тусгай эрхийн хүсэлт\n' +
        '📊 **EXP / KD / Reset** — Үзүүлэлт засах эсвэл тэглэх\n' +
        '💬 **Санал хүсэлт** — Тоглоом болон серверийн санал'
      )
      .setImage(TICKET_BANNER_URL)
      .setFooter({ text: 'Нэг хэрэглэгч 1 нээлттэй ticket үүсгэнэ' })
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

// 4. Join-to-Create Voice & Auto-Delete
client.on('voiceStateUpdate', async (oldState, newState) => {
  try {
    if (
      CREATE_VOICE_CHANNEL_ID &&
      newState.channelId === CREATE_VOICE_CHANNEL_ID &&
      oldState.channelId !== CREATE_VOICE_CHANNEL_ID
    ) {
      const member = newState.member;
      if (!member || member.user.bot) return;

      const guild = newState.guild;
      const creatorChannel = newState.channel;

      const createdVc = await guild.channels.create({
        name: `🔊 ${member.user.username}-ийн өрөө`,
        type: ChannelType.GuildVoice,
        parent: creatorChannel?.parentId || null,
        userLimit: 0,
        permissionOverwrites: [
          {
            id: member.id,
            allow: [
              PermissionsBitField.Flags.Connect,
              PermissionsBitField.Flags.Speak,
              PermissionsBitField.Flags.ManageChannels,
              PermissionsBitField.Flags.MoveMembers
            ]
          }
        ]
      });

      tempVoiceChannels.set(createdVc.id, member.id);
      await member.voice.setChannel(createdVc);

      const controlEmbed = new EmbedBuilder()
        .setTitle('🎛️ Voice Өрөөний Удирдлага')
        .setDescription(
          `Эзэмшигч: ${member}\n` +
          'Зөвхөн өрөө нээсэн эзэн **нэр**, **хүний тоо** болон **хүн гаргах** товчийг ашиглана.\n' +
          '*(Хүн гармагц өрөө автоматаар устна.)*'
        )
        .setColor(0x00D2FF);

      const controlRow = new ActionRowBuilder().addComponents(
        new ButtonBuilder()
          .setCustomId(`vc_rename_${createdVc.id}`)
          .setLabel('✏️ Нэр солих')
          .setStyle(ButtonStyle.Primary),
        new ButtonBuilder()
          .setCustomId(`vc_limit_${createdVc.id}`)
          .setLabel('👥 Хүний тоо')
          .setStyle(ButtonStyle.Secondary),
        new ButtonBuilder()
          .setCustomId(`vc_kick_${createdVc.id}`)
          .setLabel('👢 Хүн гаргах')
          .setStyle(ButtonStyle.Danger)
      );

      await createdVc.send({
        content: `${member}`,
        embeds: [controlEmbed],
        components: [controlRow]
      }).catch(() => {});
    }

    if (oldState.channelId && oldState.channelId !== newState.channelId) {
      const leftChannelId = oldState.channelId;
      if (tempVoiceChannels.has(leftChannelId)) {
        const vc = await oldState.guild.channels.fetch(leftChannelId).catch(() => null);
        if (vc && vc.members.size === 0) {
          tempVoiceChannels.delete(leftChannelId);
          await vc.delete().catch(() => {});
        }
      }
    }
  } catch (err) {
    console.error('voiceStateUpdate алдаа:', err);
  }
});

function canManageTempVoice(interaction, channelId) {
  const ownerId = tempVoiceChannels.get(channelId);
  const isOwner = ownerId === interaction.user.id;
  const isAdmin = interaction.member.permissions.has(PermissionsBitField.Flags.Administrator);
  return isOwner || isAdmin;
}

// 5. Interaction Handling (Rules + Voice Controls + Ticket System)
client.on('interactionCreate', async (interaction) => {
  // 📜 Rules төрөл сонгох -> 10 минутын дараа өөрөө устна
  if (interaction.isStringSelectMenu() && interaction.customId === 'select_rules_category') {
    const selectedKey = interaction.values[0];
    const ruleData = RULES_CONTENT[selectedKey];
    if (!ruleData) return;

    const ruleEmbed = new EmbedBuilder()
      .setTitle(ruleData.title)
      .setDescription(ruleData.description)
      .setColor(ruleData.color)
      .setFooter({ text: 'Энэ мессеж 10 минутын дараа автоматаар устна' })
      .setTimestamp();

    const replyMsg = await interaction.reply({
      content: `${interaction.user}`,
      embeds: [ruleEmbed],
      fetchReply: true
    });

    setTimeout(async () => {
      if (!replyMsg) return;
      await replyMsg.delete().catch(() => {});
    }, RULES_AUTO_DELETE_MS);

    return;
  }

  // 🎛️ Voice өрөөний товчлуурууд
  if (
    interaction.isButton() &&
    (interaction.customId.startsWith('vc_rename_') ||
      interaction.customId.startsWith('vc_limit_') ||
      interaction.customId.startsWith('vc_kick_'))
  ) {
    let actionType = 'rename';
    let channelId = '';

    if (interaction.customId.startsWith('vc_rename_')) {
      actionType = 'rename';
      channelId = interaction.customId.replace('vc_rename_', '');
    } else if (interaction.customId.startsWith('vc_limit_')) {
      actionType = 'limit';
      channelId = interaction.customId.replace('vc_limit_', '');
    } else if (interaction.customId.startsWith('vc_kick_')) {
      actionType = 'kick';
      channelId = interaction.customId.replace('vc_kick_', '');
    }

    const vc = await interaction.guild.channels.fetch(channelId).catch(() => null);
    if (!vc) {
      return interaction.reply({ content: '❌ Энэ voice суваг аль хэдийн устсан байна.', ephemeral: true });
    }

    if (!canManageTempVoice(interaction, channelId)) {
      return interaction.reply({
        content: '❌ Зөвхөн энэ өрөөг нээсэн хүн удирдах эрхтэй.',
        ephemeral: true
      });
    }

    if (actionType === 'rename') {
      const modal = new ModalBuilder()
        .setCustomId(`vc_modal_rename_${channelId}`)
        .setTitle('Voice сувгийн нэр солих');

      const nameInput = new TextInputBuilder()
        .setCustomId('vc_new_name')
        .setLabel('Шинэ сувгийн нэр *')
        .setPlaceholder('Жишээ нь: Ranked Squad эсвэл Chill')
        .setStyle(TextInputStyle.Short)
        .setMaxLength(90)
        .setRequired(true);

      modal.addComponents(new ActionRowBuilder().addComponents(nameInput));
      return interaction.showModal(modal);
    }

    if (actionType === 'limit') {
      const modal = new ModalBuilder()
        .setCustomId(`vc_modal_limit_${channelId}`)
        .setTitle('Хүний тооны хязгаар тохируулах');

      const limitInput = new TextInputBuilder()
        .setCustomId('vc_new_limit')
        .setLabel('Хамгийн их хүний тоо (0 = хязгааргүй) *')
        .setPlaceholder('0 - 99 хооронд тоо бичнэ үү (жишээ нь: 5)')
        .setStyle(TextInputStyle.Short)
        .setMaxLength(2)
        .setRequired(true);

      modal.addComponents(new ActionRowBuilder().addComponents(limitInput));
      return interaction.showModal(modal);
    }

    if (actionType === 'kick') {
      const targets = vc.members.filter((m) => m.id !== interaction.user.id && !m.user.bot);

      if (targets.size === 0) {
        return interaction.reply({
          content: 'ℹ️ Өрөөнд өөр гаргах хүн алга байна.',
          ephemeral: true
        });
      }

      const options = targets.first(25).map((m) => ({
        label: m.user.username.slice(0, 100),
        description: `ID: ${m.id}`,
        value: m.id
      }));

      const kickMenu = new StringSelectMenuBuilder()
        .setCustomId(`vc_select_kick_${channelId}`)
        .setPlaceholder('Өрөөнөөс гаргах хүнийг сонгоно уу...')
        .addOptions(options);

      const kickRow = new ActionRowBuilder().addComponents(kickMenu);

      return interaction.reply({
        content: 'Өрөөнөөс гаргах хэрэглэгчийг сонгоно уу:',
        components: [kickRow],
        ephemeral: true
      });
    }
  }

  // 👢 Voice өрөөнөөс хүн гаргах Select Menu
  if (interaction.isStringSelectMenu() && interaction.customId.startsWith('vc_select_kick_')) {
    const channelId = interaction.customId.replace('vc_select_kick_', '');
    const vc = await interaction.guild.channels.fetch(channelId).catch(() => null);
    if (!vc) {
      return interaction.reply({ content: '❌ Суваг олдсонгүй.', ephemeral: true });
    }

    if (!canManageTempVoice(interaction, channelId)) {
      return interaction.reply({
        content: '❌ Зөвхөн энэ өрөөг нээсэн хүн удирдах эрхтэй.',
        ephemeral: true
      });
    }

    const targetId = interaction.values[0];
    const targetMember = await interaction.guild.members.fetch(targetId).catch(() => null);

    if (!targetMember || targetMember.voice.channelId !== vc.id) {
      return interaction.reply({
        content: 'ℹ️ Сонгосон хэрэглэгч энэ voice сувагт байхгүй байна.',
        ephemeral: true
      });
    }

    try {
      await targetMember.voice.disconnect('Voice өрөөний эзэн өрөөнөөс гаргав.');
      return interaction.reply({
        content: `✅ **${targetMember.user.username}** voice өрөөнөөс гарлаа.`,
        ephemeral: true
      });
    } catch (err) {
      console.error('Voice kick алдаа:', err);
      return interaction.reply({
        content: '❌ Хэрэглэгчийг гаргаж чадсангүй. Бот-д `Move Members` эрх байгаа эсэхийг шалгана уу.',
        ephemeral: true
      });
    }
  }

  // 🎛️ Voice Modal илгээгдэх үед
  if (interaction.isModalSubmit() && interaction.customId.startsWith('vc_modal_rename_')) {
    const channelId = interaction.customId.replace('vc_modal_rename_', '');
    const vc = await interaction.guild.channels.fetch(channelId).catch(() => null);
    if (!vc) return interaction.reply({ content: '❌ Суваг олдсонгүй.', ephemeral: true });

    if (!canManageTempVoice(interaction, channelId)) {
      return interaction.reply({
        content: '❌ Зөвхөн энэ өрөөг нээсэн хүн удирдах эрхтэй.',
        ephemeral: true
      });
    }

    const newName = interaction.fields.getTextInputValue('vc_new_name').trim();
    await vc.setName(newName);
    return interaction.reply({ content: `✅ Сувгийн нэр **${newName}** болж өөрчлөгдлөө.`, ephemeral: true });
  }

  if (interaction.isModalSubmit() && interaction.customId.startsWith('vc_modal_limit_')) {
    const channelId = interaction.customId.replace('vc_modal_limit_', '');
    const vc = await interaction.guild.channels.fetch(channelId).catch(() => null);
    if (!vc) return interaction.reply({ content: '❌ Суваг олдсонгүй.', ephemeral: true });

    if (!canManageTempVoice(interaction, channelId)) {
      return interaction.reply({
        content: '❌ Зөвхөн энэ өрөөг нээсэн хүн удирдах эрхтэй.',
        ephemeral: true
      });
    }

    const rawLimit = interaction.fields.getTextInputValue('vc_new_limit').trim();
    const parsedLimit = Number(rawLimit);

    if (!Number.isInteger(parsedLimit) || parsedLimit < 0 || parsedLimit > 99) {
      return interaction.reply({
        content: '❌ Зөвхөн `0`-ээс `99` хоорондох бүхэл тоо оруулна уу (`0` нь хязгааргүй).',
        ephemeral: true
      });
    }

    await vc.setUserLimit(parsedLimit);
    const statusText = parsedLimit === 0 ? 'Хязгааргүй (0)' : `${parsedLimit} хүн`;
    return interaction.reply({ content: `✅ Хүний тооны хязгаар **${statusText}** боллоо.`, ephemeral: true });
  }

  // 🎫 Ticket Select Menu & Modal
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

// 6. Welcome, Auto Role & Unique Invite Tracker (Шинэ гишүүн орж ирэхэд)
client.on('guildMemberAdd', async (member) => {
  try {
    if (AUTO_ROLE_NAME) {
      const role = member.guild.roles.cache.find(
        (r) => r.name.toLowerCase() === AUTO_ROLE_NAME.toLowerCase()
      );
      if (role) {
        await member.roles.add(role).catch((err) => {
          console.error('Auto role өгөхөд алдаа:', err);
        });
      }
    }

    let inviterUser = null;
    let uniqueInviteCount = null;

    try {
      const oldInvites = invitesCache.get(member.guild.id) || new Map();
      const currentInvites = await member.guild.invites.fetch();

      let usedInvite = null;
      currentInvites.forEach((inv) => {
        const prev = oldInvites.get(inv.code);
        const prevUses = prev ? prev.uses : 0;
        if ((inv.uses || 0) > prevUses && !usedInvite) {
          usedInvite = inv;
        }
      });

      const updatedMap = new Map();
      currentInvites.forEach((inv) => {
        updatedMap.set(inv.code, {
          uses: inv.uses || 0,
          inviterId: inv.inviter ? inv.inviter.id : null
        });
      });
      invitesCache.set(member.guild.id, updatedMap);

      if (usedInvite && usedInvite.inviter) {
        inviterUser = usedInvite.inviter;
        uniqueInviteCount = recordUniqueInvite(member.guild.id, inviterUser.id, member.id);
      }
    } catch (invErr) {
      console.error('Invite шалгахад алдаа:', invErr.message);
    }

    const totalMembers = member.guild.memberCount;

    const inviteTargetChannelId = INVITES_CHANNEL_ID || WELCOME_CHANNEL_ID;
    const inviteChannel = await member.guild.channels.fetch(inviteTargetChannelId).catch(() => null);
    if (inviteChannel) {
      const inviteEmbed = new EmbedBuilder()
        .setAuthor({
          name: `${member.guild.name.toUpperCase()} · INVITE LOG`,
          iconURL: member.guild.iconURL({ dynamic: true }) || undefined
        })
        .setTitle('✨ Шинэ гишүүн нэгдлээ')
        .setDescription(
          `👤 **Шинэ гишүүн:** ${member}\n` +
          `🎟️ **Урьсан гишүүн:** ${inviterUser ? `${inviterUser}` : '`Тодорхойгүй`'}\n` +
          `🏆 **Урьсан хүний тоо:** ${uniqueInviteCount !== null ? `\`${uniqueInviteCount}\`` : '`Тодорхойгүй`'}\n` +
          `👥 **Нийт гишүүн:** \`${totalMembers}\``
        )
        .setThumbnail(member.user.displayAvatarURL({ dynamic: true, size: 256 }))
        .setImage(INVITE_BANNER_URL)
        .setColor(0x00D2FF)
        .setFooter({ text: 'DRAX · Нэг хүнийг 1 удаа тоолно' })
        .setTimestamp();

      await inviteChannel.send({ embeds: [inviteEmbed] }).catch(() => {});
    }

    const welcomeChannel = await member.guild.channels.fetch(WELCOME_CHANNEL_ID).catch(() => null);
    if (!welcomeChannel) return;

    const welcomeEmbed = new EmbedBuilder()
      .setAuthor({
        name: member.guild.name,
        iconURL: member.guild.iconURL({ dynamic: true }) || undefined
      })
      .setTitle(`Тавтай морил, ${member.user.username}!`)
      .setDescription(
        '**DRAX** серверт нэгдсэнд баярлалаа.\n\n' +
        `📜 **Дүрэм:** <#${RULES_CHANNEL_ID}>\n` +
        `⚔️ **Клан олох:** <#${FIND_CLAN_CHANNEL_ID}>\n` +
        `🎫 **Тусламж:** <#${TICKET_CHANNEL_ID}>`
      )
      .setThumbnail(member.user.displayAvatarURL({ dynamic: true, size: 256 }))
      .setImage(WELCOME_BANNER_URL)
      .setColor(0x00D2FF)
      .setFooter({ text: `DRAX · Гишүүн #${totalMembers}` })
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

    await welcomeChannel.send({
      content: `${member}`,
      embeds: [welcomeEmbed],
      components: [buttonsRow]
    });
  } catch (err) {
    console.error('guildMemberAdd дээр алдаа гарлаа:', err);
  }
});

client.login(process.env.DISCORD_TOKEN);
