import config from '../config/config.js';
import { resolveCommandText } from '../utils/messageText.js';

function getOwnerJid() {
    if (!config.OWNER_NUMBER) return '';
    return `${config.OWNER_NUMBER}@s.whatsapp.net`;
}

export default {
    name: 'bug',
    aliases: [],
    description: 'Report a bug to the owner',
    category: 'support',
    prefix: '.',

    async execute(sock, msg, messageData, args) {
        const details = resolveCommandText(args, messageData);
        const ownerJid = getOwnerJid();

        if (!details) {
            return await sock.sendMessage(messageData.from, {
                text: '❌ *Usage:* .bug <describe the issue>\n\n*Example:* .bug The .menu command crashes when I use it in groups'
            }, { quoted: msg });
        }

        if (!ownerJid) {
            return await sock.sendMessage(messageData.from, {
                text: '❌ OWNER_NUMBER is not set in .env'
            }, { quoted: msg });
        }

        const report = [
            '🐞 *Bug Report*',
            `From: ${messageData.pushName} (${messageData.sender})`,
            `Chat: ${messageData.isGroup ? 'Group' : 'Private'} (${messageData.from})`,
            `Time: ${new Date().toISOString()}`,
            '',
            details
        ].join('\n');

        await sock.sendMessage(ownerJid, { text: report });
        await sock.sendMessage(messageData.from, {
            text: '✅ Bug report sent to the owner.'
        }, { quoted: msg });
    }
};
