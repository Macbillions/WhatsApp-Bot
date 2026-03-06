import config from '../config/config.js';

export default {
    name: 'alive',
    aliases: ['online', 'status'],
    description: 'Check if bot is online',
    category: 'general',
    
    async execute(sock, msg, messageData, args) {
        const uptime = process.uptime();
        const hours = Math.floor(uptime / 3600);
        const minutes = Math.floor((uptime % 3600) / 60);
        const seconds = Math.floor(uptime % 60);

        const uptimeStr = `${hours}h ${minutes}m ${seconds}s`;

        const statusText = `
╭━━━『 *BOT STATUS* 』━━━┈⊷
│
│ ✅ *Status:* Online
│ 🤖 *Name:* ${config.BOT_NAME}
│ ⏱️ *Uptime:* ${uptimeStr}
│ 🔖 *Prefix:* ${config.PREFIX}
│ 👤 *Owner:* ${config.OWNER_NAME}
│ 🌐 *Mode:* ${config.MODE}
│
╰━━━━━━━━━━━━━━━┈⊷

_Bot is running smoothly!_
        `.trim();

        await sock.sendMessage(messageData.from, {
            text: statusText
        }, { quoted: msg });
    }
};
