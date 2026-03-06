import { handleDownloadCommand } from '../utils/downloadCommand.js';

export default {
    name: 'video',
    aliases: [],
    description: 'Search YouTube and download video',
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
            usage: '.video <video title or youtube url>',
            example: '.video Funny cats',
            allowSearch: true
        });
    }
};
