import { handleDownloadCommand } from '../utils/downloadCommand.js';

export default {
    name: 'ytmp3',
    aliases: ['yta'],
    description: 'Download YouTube audio as MP3',
    category: 'download',
    prefix: '.',

    async execute(sock, msg, messageData, args) {
        await handleDownloadCommand({
            provider: 'youtube',
            format: 'mp3',
            sock,
            msg,
            messageData,
            args,
            usage: '.ytmp3 <youtube url>',
            example: '.ytmp3 https://youtu.be/dQw4w9WgXcQ'
        });
    }
};
