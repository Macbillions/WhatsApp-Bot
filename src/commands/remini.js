import axios from 'axios';
import config from '../config/config.js';

async function downloadImageBuffer(sock, msg) {
    if (msg.message?.imageMessage) {
        return await sock.downloadMediaMessage(msg);
    }

    const quoted = msg.message?.extendedTextMessage?.contextInfo;
    const quotedImage = quoted?.quotedMessage?.imageMessage;

    if (!quotedImage) return null;

    const quotedMsg = {
        key: {
            remoteJid: msg.key.remoteJid,
            fromMe: false,
            id: quoted.stanzaId,
            participant: quoted.participant || msg.key.participant
        },
        message: quoted.quotedMessage
    };

    return await sock.downloadMediaMessage(quotedMsg);
}

export default {
    name: 'remini',
    aliases: ['enhance', 'upscale'],
    description: 'Enhance or upscale an image (send image with caption or reply)',
    category: 'ai',
    prefix: '.',

    async execute(sock, msg, messageData) {
        if (!config.REMINI_API_URL || !config.REMINI_API_KEY) {
            return await sock.sendMessage(messageData.from, {
                text: '❌ REMINI_API_URL or REMINI_API_KEY is not set in .env'
            }, { quoted: msg });
        }

        const buffer = await downloadImageBuffer(sock, msg);
        if (!buffer) {
            return await sock.sendMessage(messageData.from, {
                text: '❌ Please send an image with caption `.remini` or reply to an image with `.remini`'
            }, { quoted: msg });
        }

        try {
            await sock.sendMessage(messageData.from, {
                text: '✨ Enhancing image...'
            }, { quoted: msg });

            const response = await axios.post(config.REMINI_API_URL, buffer, {
                headers: {
                    Authorization: `Bearer ${config.REMINI_API_KEY}`,
                    'X-API-KEY': config.REMINI_API_KEY,
                    'Content-Type': 'application/octet-stream'
                },
                responseType: 'arraybuffer'
            });

            const outBuffer = Buffer.from(response.data);

            await sock.sendMessage(messageData.from, {
                image: outBuffer,
                caption: '✅ Enhanced image'
            }, { quoted: msg });
        } catch (error) {
            const detail = error.response?.data?.error?.message || error.message;
            await sock.sendMessage(messageData.from, {
                text: `❌ Remini error: ${detail}`
            }, { quoted: msg });
        }
    }
};
