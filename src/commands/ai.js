import config from '../config/config.js';
import { createChatCompletion } from '../services/openai.js';
import { resolveCommandText } from '../utils/messageText.js';

const memory = new Map();
const MAX_TURNS = 6;

function getHistoryKey(messageData) {
    return messageData.sender;
}

function trimHistory(history) {
    const maxMessages = MAX_TURNS * 2;
    if (history.length <= maxMessages) return history;
    return history.slice(history.length - maxMessages);
}

export default {
    name: 'ai',
    aliases: [],
    description: 'AI conversation assistant (memory enabled)',
    category: 'ai',
    prefix: '.',

    async execute(sock, msg, messageData, args) {
        const prompt = resolveCommandText(args, messageData);

        if (!prompt) {
            return await sock.sendMessage(messageData.from, {
                text: '❌ *Usage:* .ai <message>\n\n*Example:* .ai Explain promises in JavaScript'
            }, { quoted: msg });
        }

        if (!config.OPENAI_API_KEY) {
            return await sock.sendMessage(messageData.from, {
                text: '❌ OPENAI_API_KEY is not set in .env'
            }, { quoted: msg });
        }

        const key = getHistoryKey(messageData);
        const history = memory.get(key) || [];
        const messages = [
            { role: 'system', content: 'You are a concise, helpful WhatsApp assistant. Keep replies short and clear.' },
            ...history,
            { role: 'user', content: prompt }
        ];

        try {
            await sock.sendMessage(messageData.from, {
                text: '🤖 Thinking...'
            }, { quoted: msg });

            const reply = await createChatCompletion({
                messages,
                model: config.OPENAI_TEXT_MODEL,
                temperature: 0.7,
                maxTokens: 700
            });

            const updatedHistory = trimHistory([
                ...history,
                { role: 'user', content: prompt },
                { role: 'assistant', content: reply }
            ]);

            memory.set(key, updatedHistory);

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
