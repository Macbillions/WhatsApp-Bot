export default {
    name: 'sticker',
    aliases: ['s', 'stiker'],
    description: 'Convert image/video to sticker (Reply to media)',
    category: 'converter',
    
    async execute(sock, msg, messageData, args) {
        const quotedMsg = msg.message?.extendedTextMessage?.contextInfo;
        
        if (!quotedMsg || !quotedMsg.quotedMessage) {
            return await sock.sendMessage(messageData.from, {
                text: '❌ Please reply to an image or short video!\n\n*Usage:* Reply to media with !sticker'
            }, { quoted: msg });
        }

        const mediaMsg = quotedMsg.quotedMessage.imageMessage || 
                        quotedMsg.quotedMessage.videoMessage;

        if (!mediaMsg) {
            return await sock.sendMessage(messageData.from, {
                text: '❌ Replied message is not an image or video!'
            }, { quoted: msg });
        }

        try {
            await sock.sendMessage(messageData.from, {
                text: '⏳ Creating sticker...'
            }, { quoted: msg });

            // Download media
            const buffer = await sock.downloadMediaMessage(msg);

            // Send as sticker (simplified - in production, convert to WebP)
            await sock.sendMessage(messageData.from, {
                sticker: buffer
            }, { quoted: msg });

        } catch (error) {
            await sock.sendMessage(messageData.from, {
                text: `❌ Failed to create sticker: ${error.message}\n\n_Note: This is a basic implementation. Add proper image processing libraries for production._`
            }, { quoted: msg });
        }
    }
};
