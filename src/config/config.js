import 'dotenv/config';

const config = {
    // Bot Identity
    BOT_NAME: process.env.BOT_NAME || 'MACBIILIONS_BOT',
    PREFIX: process.env.PREFIX || '!',
    OWNER_NUMBER: process.env.OWNER_NUMBER || '',
    OWNER_NAME: process.env.OWNER_NAME || 'Owner',

    // Bot Mode
    MODE: process.env.MODE || 'public', // 'public' or 'private'

    // Features - Disabled by default for better performance
    AUTO_READ: process.env.AUTO_READ === 'true' ? true : false,
    AUTO_TYPING: process.env.AUTO_TYPING === 'true' ? true : false,
    ALWAYS_ONLINE: process.env.ALWAYS_ONLINE === 'true' ? true : false,

    // API Keys (optional)
    OPENAI_API_KEY: process.env.OPENAI_API_KEY || '',
    OPENAI_BASE_URL: process.env.OPENAI_BASE_URL || 'https://api.openai.com/v1',
    OPENAI_TEXT_MODEL: process.env.OPENAI_TEXT_MODEL || 'gpt-4o-mini',
    OPENAI_IMAGE_MODEL: process.env.OPENAI_IMAGE_MODEL || 'dall-e-3',
    GEMINI_API_KEY: process.env.GEMINI_API_KEY || '',
    GEMINI_MODEL: process.env.GEMINI_MODEL || 'gemini-1.5-flash-002',
    REMINI_API_URL: process.env.REMINI_API_URL || '',
    REMINI_API_KEY: process.env.REMINI_API_KEY || '',

    // Downloader API (optional)
    DOWNLOAD_API_URL: process.env.DOWNLOAD_API_URL || '',
    DOWNLOAD_API_KEY: process.env.DOWNLOAD_API_KEY || '',
    DOWNLOAD_API_TIMEOUT_MS: Number(process.env.DOWNLOAD_API_TIMEOUT_MS) || 20000,

    // System
    NODE_ENV: process.env.NODE_ENV || 'production',
    PORT: process.env.PORT || 3000
};

export default config;
