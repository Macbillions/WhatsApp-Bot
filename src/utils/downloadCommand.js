import { resolveCommandText } from './messageText.js';
import { isDownloaderConfigured, requestDownload } from '../services/downloader.js';

function isHttpUrl(value) {
    try {
        const parsed = new URL(value);
        return parsed.protocol === 'http:' || parsed.protocol === 'https:';
    } catch {
        return false;
    }
}

function buildMediaPayload({ format, fileUrl, mimeType, fileName, caption }) {
    if (format === 'mp3') {
        return {
            audio: { url: fileUrl },
            mimetype: mimeType || 'audio/mpeg',
            fileName: fileName || 'audio.mp3'
        };
    }

    if (format === 'mp4') {
        return {
            video: { url: fileUrl },
            mimetype: mimeType || 'video/mp4',
            caption: caption || undefined
        };
    }

    return {
        document: { url: fileUrl },
        mimetype: mimeType || 'application/octet-stream',
        fileName: fileName || 'file',
        caption: caption || undefined
    };
}

export async function handleDownloadCommand({
    provider,
    format,
    sock,
    msg,
    messageData,
    args,
    usage,
    example,
    allowSearch = false
}) {
    const input = resolveCommandText(args, messageData);

    if (!input) {
        const usageText = example ? `${usage}\n\n*Example:* ${example}` : usage;
        return await sock.sendMessage(messageData.from, {
            text: `❌ *Usage:* ${usageText}`
        }, { quoted: msg });
    }

    const isUrl = isHttpUrl(input);
    if (!isUrl && !allowSearch) {
        return await sock.sendMessage(messageData.from, {
            text: '❌ Please provide a valid URL. Search is not configured.'
        }, { quoted: msg });
    }

    if (!isDownloaderConfigured()) {
        return await sock.sendMessage(messageData.from, {
            text: '❌ Downloader API is not configured. Set DOWNLOAD_API_URL in .env'
        }, { quoted: msg });
    }

    try {
        await sock.sendMessage(messageData.from, {
            text: '⏳ Processing download...'
        }, { quoted: msg });

        const data = await requestDownload({ provider, input, isUrl, format });
        const result = data?.data || data?.result || data || {};

        const fileUrl = result.fileUrl || result.url || result.downloadUrl;
        if (!fileUrl) {
            throw new Error('Downloader API response is missing a file URL');
        }

        const payload = buildMediaPayload({
            format,
            fileUrl,
            mimeType: result.mimeType,
            fileName: result.fileName,
            caption: result.caption || result.title
        });

        await sock.sendMessage(messageData.from, payload, { quoted: msg });
    } catch (error) {
        await sock.sendMessage(messageData.from, {
            text: `❌ ${error.message}`
        }, { quoted: msg });
    }
}
