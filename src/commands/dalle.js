import config from '../config/config.js';
import { createImage } from '../services/openai.js';
import { resolveCommandText } from '../utils/messageText.js';

export default {
    name: 'dalle',
    aliases: ['image', 'img'],
    description: 'Generate an AI image from a prompt',
    category: 'ai',
    prefix: '.',

    async execute(sock, msg, messageData, args) {
        const prompt = resolveCommandText(args, messageData);

        if (!prompt) {
            return await sock.sendMessage(messageData.from, {
                text: '❌ *Usage:* .dalle <prompt>\n\n*Example:* .dalle A neon city skyline at sunset'
            }, { quoted: msg });
        }

        if (!config.OPENAI_API_KEY) {
            return await sock.sendMessage(messageData.from, {
                text: '❌ OPENAI_API_KEY is not set in .env'
            }, { quoted: msg });
        }

        try {
            await sock.sendMessage(messageData.from, {
                text: '🖼️ Generating image...'
            }, { quoted: msg });

            const imageUrl = await createImage({
                prompt,
                model: config.OPENAI_IMAGE_MODEL,
                size: '1024x1024'
            });

            await sock.sendMessage(messageData.from, {
                image: { url: imageUrl },
                caption: `🎨 Prompt: ${prompt}`
            }, { quoted: msg });
        } catch (error) {
            await sock.sendMessage(messageData.from, {
                text: `❌ ${error.message}`
            }, { quoted: msg });
        }
    }
};
