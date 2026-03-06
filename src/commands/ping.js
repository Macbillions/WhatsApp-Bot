import config from '../config/config.js';

export default {
    name: 'ping',
    aliases: ['p'],
    description: 'Check bot response time',
    category: 'general',
    
    async execute(sock, msg, messageData, args) {
        const start = Date.now();
        
        const sent = await sock.sendMessage(messageData.from, {
            text: '🏓 Pinging...'
        }, { quoted: msg });

        const latency = Date.now() - start;

        await sock.sendMessage(messageData.from, {
            text: `🏓 *Pong!*\n\n⚡ *Response Time:* ${latency}ms\n📱 *Bot:* ${config.BOT_NAME}`,
            edit: sent.key
        });
    }
};
