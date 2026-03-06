import axios from 'axios';
import config from '../config/config.js';

function buildHeaders() {
    if (!config.OPENAI_API_KEY) {
        throw new Error('OPENAI_API_KEY is not set in .env');
    }

    return {
        Authorization: `Bearer ${config.OPENAI_API_KEY}`,
        'Content-Type': 'application/json'
    };
}

function buildUrl(path) {
    return `${config.OPENAI_BASE_URL.replace(/\/$/, '')}${path}`;
}

export async function createChatCompletion({ messages, model, temperature = 0.7, maxTokens = 600 }) {
    try {
        const response = await axios.post(
            buildUrl('/chat/completions'),
            {
                model,
                messages,
                temperature,
                max_tokens: maxTokens
            },
            { headers: buildHeaders() }
        );

        const choice = response.data?.choices?.[0]?.message?.content;
        if (!choice) {
            throw new Error('Empty response from OpenAI');
        }

        return choice.trim();
    } catch (error) {
        const status = error.response?.status;
        const detail = error.response?.data?.error?.message || error.message;
        const suffix = status ? ` (${status})` : '';
        throw new Error(`OpenAI API error${suffix}: ${detail}`);
    }
}

export async function createImage({ prompt, model, size = '1024x1024' }) {
    try {
        const response = await axios.post(
            buildUrl('/images/generations'),
            {
                model,
                prompt,
                size,
                n: 1,
                response_format: 'url'
            },
            { headers: buildHeaders() }
        );

        const imageUrl = response.data?.data?.[0]?.url;
        if (!imageUrl) {
            throw new Error('Empty image response from OpenAI');
        }

        return imageUrl;
    } catch (error) {
        const status = error.response?.status;
        const detail = error.response?.data?.error?.message || error.message;
        const suffix = status ? ` (${status})` : '';
        throw new Error(`OpenAI API error${suffix}: ${detail}`);
    }
}
