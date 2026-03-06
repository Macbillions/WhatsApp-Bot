import config from '../config/config.js';

export default {
    name: 'owner',
    aliases: ['creator', 'dev'],
    description: 'Get owner contact information',
    category: 'general',
    
    async execute(sock, msg, messageData, args) {
        const ownerJid = `${config.OWNER_NUMBER}@s.whatsapp.net`;
        
        const vcard = `BEGIN:VCARD\nVERSION:3.0\nFN:${config.OWNER_NAME}\nTEL;type=CELL;type=VOICE;waid=${config.OWNER_NUMBER}:+${config.OWNER_NUMBER}\nEND:VCARD`;

        await sock.sendMessage(messageData.from, {
            contacts: {
                displayName: config.OWNER_NAME,
                contacts: [{ vcard }]
            }
        }, { quoted: msg });

        await sock.sendMessage(messageData.from, {
            text: `👤 *Bot Owner:* ${config.OWNER_NAME}\n\n_Contact saved above!_`
        }, { quoted: msg });
    }
};
