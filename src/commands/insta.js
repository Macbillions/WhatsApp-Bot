import { handleDownloadCommand } from '../utils/downloadCommand.js';

export default {
    name: 'insta',
    aliases: ['instagram', 'ig'],
    description: 'Download Instagram media from a link',
    category: 'download',
    prefix: '.',

    async execute(sock, msg, messageData, args) {
        await handleDownloadCommand({
            provider: 'instagram',
            format: 'mp4',
            sock,
            msg,
            messageData,
            args,
            usage: '.insta <post/reel url>',
            example: '.insta https://www.instagram.com/reel/abc123'
        });
    }
};
