import axios from 'axios';
import config from '../config/config.js';

export function isDownloaderConfigured() {
    return Boolean(config.DOWNLOAD_API_URL);
}

export async function requestDownload({ provider, input, isUrl, format }) {
    if (!isDownloaderConfigured()) {
        throw new Error('Downloader API is not configured. Set DOWNLOAD_API_URL in .env');
    }

    const headers = {
        'Content-Type': 'application/json'
    };

    if (config.DOWNLOAD_API_KEY) {
        headers.Authorization = `Bearer ${config.DOWNLOAD_API_KEY}`;
    }

    const payload = {
        provider,
        format,
        input,
        type: isUrl ? 'url' : 'query'
    };

    try {
        const response = await axios.post(config.DOWNLOAD_API_URL, payload, {
            headers,
            timeout: config.DOWNLOAD_API_TIMEOUT_MS
        });

        return response.data;
    } catch (error) {
        const status = error.response?.status;
        const detail = error.response?.data?.error?.message || error.message;
        const suffix = status ? ` (${status})` : '';
        throw new Error(`Downloader API error${suffix}: ${detail}`);
    }
}
