export default {
    name: 'echo',
    aliases: ['say', 'repeat'],
    description: 'Bot repeats your message',
    category: 'fun',
    
    async execute(sock, msg, messageData, args) {
        if (args.length === 0) {
            return await sock.sendMessage(messageData.from, {
                text: '❌ *Usage:* !echo <text>\n\n*Example:* !echo Hello World'
            }, { quoted: msg });
        }

        const text = args.join(' ');

        await sock.sendMessage(messageData.from, {
            text: `🗣️ ${text}`
        }, { quoted: msg });
    }
};
