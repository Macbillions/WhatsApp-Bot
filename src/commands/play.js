import { handleDownloadCommand } from '../utils/downloadCommand.js';

export default {
    name: 'play',
    aliases: [],
    description: 'Search YouTube and download audio',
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
            usage: '.play <song name or youtube url>',
            example: '.play Blinding Lights',
            allowSearch: true
        });
    }
};
