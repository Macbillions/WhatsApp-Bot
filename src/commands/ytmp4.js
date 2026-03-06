import { handleDownloadCommand } from '../utils/downloadCommand.js';

export default {
    name: 'ytmp4',
    aliases: ['ytv'],
    description: 'Download YouTube video as MP4',
    category: 'download',
    prefix: '.',

    async execute(sock, msg, messageData, args) {
        await handleDownloadCommand({
            provider: 'youtube',
            format: 'mp4',
            sock,
            msg,
            messageData,
            args,
            usage: '.ytmp4 <youtube url>',
            example: '.ytmp4 https://youtu.be/dQw4w9WgXcQ'
        });
    }
};
