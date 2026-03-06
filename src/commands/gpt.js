import config from '../config/config.js';
import { createChatCompletion } from '../services/openai.js';
import { resolveCommandText } from '../utils/messageText.js';

export default {
    name: 'gpt',
    aliases: ['chatgpt'],
    description: 'ChatGPT-style response (no memory)',
    category: 'ai',
    prefix: '.',

    async execute(sock, msg, messageData, args) {
        const prompt = resolveCommandText(args, messageData);

        if (!prompt) {
            return await sock.sendMessage(messageData.from, {
                text: '❌ *Usage:* .gpt <message>\n\n*Example:* .gpt Summarize the French Revolution'
            }, { quoted: msg });
        }

        if (!config.OPENAI_API_KEY) {
            return await sock.sendMessage(messageData.from, {
                text: '❌ OPENAI_API_KEY is not set in .env'
            }, { quoted: msg });
        }

        try {
            await sock.sendMessage(messageData.from, {
                text: '🧠 Thinking...'
            }, { quoted: msg });

            const reply = await createChatCompletion({
                messages: [
                    { role: 'system', content: 'You are ChatGPT. Answer clearly and helpfully.' },
                    { role: 'user', content: prompt }
                ],
                model: config.OPENAI_TEXT_MODEL,
                temperature: 0.6,
                maxTokens: 700
            });

            await sock.sendMessage(messageData.from, {
                text: reply
            }, { quoted: msg });
        } catch (error) {
            await sock.sendMessage(messageData.from, {
                text: `❌ ${error.message}`
            }, { quoted: msg });
        }
    }
};
