import { handleDownloadCommand } from '../utils/downloadCommand.js';

export default {
    name: 'facebook',
    aliases: ['fb'],
    description: 'Download Facebook video from a link',
    category: 'download',
    prefix: '.',

    async execute(sock, msg, messageData, args) {
        await handleDownloadCommand({
            provider: 'facebook',
            format: 'mp4',
            sock,
            msg,
            messageData,
            args,
            usage: '.facebook <video url>',
            example: '.facebook https://www.facebook.com/watch?v=123'
        });
    }
};
