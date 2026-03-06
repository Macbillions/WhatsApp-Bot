import config from '../config/config.js';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
let cachedCommands = null;
let cacheTime = 0;

async function getCachedCommands() {
    const now = Date.now();
    // Cache for 5 minutes (300000ms)
    if (cachedCommands && (now - cacheTime) < 300000) {
        return cachedCommands;
    }

    // Get all commands
    const commandsPath = path.join(__dirname);
    const commandFiles = fs.readdirSync(commandsPath)
        .filter(file => file.endsWith('.js') && file !== 'commandLoader.js');

    const commands = {};

    for (const file of commandFiles) {
        const filePath = path.join(commandsPath, file);
        const fileUrl = `file:///${filePath.replace(/\\/g, '/')}`;
        const commandModule = await import(fileUrl);
        
        if (commandModule.default && commandModule.default.name) {
            const cmd = commandModule.default;
            const category = cmd.category || 'other';
            
            if (!commands[category]) {
                commands[category] = [];
            }
            
            commands[category].push({
                name: cmd.name,
                desc: cmd.description || 'No description',
                aliases: cmd.aliases || [],
                prefix: cmd.prefix || null
            });
        }
    }

    cachedCommands = commands;
    cacheTime = now;
    return commands;
}

export default {
    name: 'menu',
    aliases: ['help', 'commands'],
    description: 'Display all available commands',
    category: 'general',
    
    async execute(sock, msg, messageData, args) {
        const commands = await getCachedCommands();

        // Build menu text
        let menuText = `╭━━━『 *${config.BOT_NAME}* 』━━━┈⊷\n`;
        menuText += `│\n`;
        menuText += `│ 👤 *Owner:* ${config.OWNER_NAME}\n`;
        menuText += `│ 🔖 *Prefix:* ${config.PREFIX}\n`;
        menuText += `│ 🌐 *Mode:* ${config.MODE}\n`;
        menuText += `│ 📦 *Commands:* ${Object.values(commands).flat().length}\n`;
        menuText += `│\n`;
        menuText += `╰━━━━━━━━━━━━━━━┈⊷\n\n`;

        for (const [category, cmds] of Object.entries(commands)) {
            menuText += `╭─『 *${category.toUpperCase()}* 』\n`;
            
            cmds.forEach(cmd => {
                const aliases = cmd.aliases.length > 0 ? ` (${cmd.aliases.join(', ')})` : '';
                const displayPrefix = cmd.prefix || config.PREFIX;
                menuText += `│ • ${displayPrefix}${cmd.name}${aliases}\n`;
                menuText += `│   _${cmd.desc}_\n`;
            });
            
            menuText += `╰────────────⊷\n\n`;
        }

        menuText += `_Type ${config.PREFIX}commandname to use a command_`;

        await sock.sendMessage(messageData.from, {
            text: menuText
        }, { quoted: msg });
    }
};
