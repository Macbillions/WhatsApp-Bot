import { handleDownloadCommand } from '../utils/downloadCommand.js';

export default {
    name: 'tiktok',
    aliases: ['tt'],
    description: 'Download TikTok video from a link',
    category: 'download',
    prefix: '.',

    async execute(sock, msg, messageData, args) {
        await handleDownloadCommand({
            provider: 'tiktok',
            format: 'mp4',
            sock,
            msg,
            messageData,
            args,
            usage: '.tiktok <video url>',
            example: '.tiktok https://www.tiktok.com/@user/video/123'
        });
    }
};
