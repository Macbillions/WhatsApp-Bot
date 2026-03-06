import axios from 'axios';
import config from '../config/config.js';
import { resolveCommandText } from '../utils/messageText.js';

export default {
    name: 'gemini',
    aliases: [],
    description: 'Google Gemini AI response',
    category: 'ai',
    prefix: '.',

    async execute(sock, msg, messageData, args) {
        const prompt = resolveCommandText(args, messageData);

        if (!prompt) {
            return await sock.sendMessage(messageData.from, {
                text: '❌ *Usage:* .gemini <message>\n\n*Example:* .gemini Write a short poem about the ocean'
            }, { quoted: msg });
        }

        if (!config.GEMINI_API_KEY) {
            return await sock.sendMessage(messageData.from, {
                text: '❌ GEMINI_API_KEY is not set in .env'
            }, { quoted: msg });
        }

        try {
            await sock.sendMessage(messageData.from, {
                text: '✨ Thinking...'
            }, { quoted: msg });

            const url = `https://generativelanguage.googleapis.com/v1beta/models/${config.GEMINI_MODEL}:generateContent?key=${config.GEMINI_API_KEY}`;
            const response = await axios.post(url, {
                contents: [
                    {
                        role: 'user',
                        parts: [{ text: prompt }]
                    }
                ]
            });

            const reply = response.data?.candidates?.[0]?.content?.parts?.[0]?.text;
            if (!reply) {
                throw new Error('Empty response from Gemini');
            }

            await sock.sendMessage(messageData.from, {
                text: reply.trim()
            }, { quoted: msg });
        } catch (error) {
            const detail = error.response?.data?.error?.message || error.message;
            await sock.sendMessage(messageData.from, {
                text: `❌ Gemini error: ${detail}`
            }, { quoted: msg });
        }
    }
};
