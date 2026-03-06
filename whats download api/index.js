import 'dotenv/config';
import express from 'express';
import axios from 'axios';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

const PORT = Number(process.env.PORT || 4000);
const API_KEY = process.env.API_KEY || '';
const DOWNLOAD_DIR = process.env.DOWNLOAD_DIR || 'downloads';
const PUBLIC_BASE_URL = process.env.PUBLIC_BASE_URL || '';
const MAX_FILE_MB = Number(process.env.MAX_FILE_MB || 0);

const app = express();
app.use(express.json({ limit: '1mb' }));

const downloadsPath = path.join(__dirname, DOWNLOAD_DIR);
if (!fs.existsSync(downloadsPath)) {
    fs.mkdirSync(downloadsPath, { recursive: true });
}

function requireApiKey(req, res, next) {
    if (!API_KEY) return next();
    const authHeader = req.headers.authorization || '';
    const token = authHeader.replace(/^Bearer\s+/i, '');
    if (token !== API_KEY) {
        return res.status(401).json({ error: { message: 'Unauthorized' } });
    }
    return next();
}

function isHttpUrl(value) {
    try {
        const parsed = new URL(value);
        return parsed.protocol === 'http:' || parsed.protocol === 'https:';
    } catch {
        return false;
    }
}

function sanitizeFileName(name) {
    return name.replace(/[^a-zA-Z0-9._-]/g, '_');
}

function buildPublicUrl(req, fileName) {
    if (PUBLIC_BASE_URL) {
        return `${PUBLIC_BASE_URL.replace(/\/$/, '')}/files/${encodeURIComponent(fileName)}`;
    }
    return `${req.protocol}://${req.get('host')}/files/${encodeURIComponent(fileName)}`;
}

app.get('/health', (_req, res) => {
    res.json({ status: 'ok' });
});

app.post('/download', requireApiKey, async (req, res) => {
    const { input, type, format } = req.body || {};

    if (!input) {
        return res.status(400).json({ error: { message: 'Missing input' } });
    }

    if (type !== 'url') {
        return res.status(400).json({ error: { message: 'Only direct URLs are supported' } });
    }

    if (!isHttpUrl(input)) {
        return res.status(400).json({ error: { message: 'Invalid URL' } });
    }

    try {
        const response = await axios.get(input, { responseType: 'stream' });
        const contentLength = Number(response.headers['content-length'] || 0);
        const mimeType = response.headers['content-type'] || 'application/octet-stream';

        if (MAX_FILE_MB > 0 && contentLength > MAX_FILE_MB * 1024 * 1024) {
            return res.status(413).json({ error: { message: 'File exceeds size limit' } });
        }

        const urlPath = new URL(input).pathname;
        const baseName = path.basename(urlPath) || `file-${Date.now()}`;
        const ext = format === 'mp3' ? '.mp3' : format === 'mp4' ? '.mp4' : '';
        const rawName = ext ? `${path.parse(baseName).name}${ext}` : baseName;
        const fileName = sanitizeFileName(rawName);
        const filePath = path.join(downloadsPath, fileName);

        const writer = fs.createWriteStream(filePath);
        response.data.pipe(writer);

        writer.on('error', (err) => {
            return res.status(500).json({ error: { message: err.message } });
        });

        writer.on('finish', () => {
            const fileUrl = buildPublicUrl(req, fileName);
            return res.json({
                fileUrl,
                fileName,
                mimeType,
                sizeBytes: contentLength
            });
        });
    } catch (error) {
        const status = error.response?.status || 500;
        const detail = error.response?.data?.error?.message || error.message;
        return res.status(status).json({ error: { message: detail } });
    }
});

app.use('/files', express.static(downloadsPath));

app.listen(PORT, () => {
    console.log(`Downloader API running on port ${PORT}`);
});
