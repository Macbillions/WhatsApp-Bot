import { handleDownloadCommand } from '../utils/downloadCommand.js';

export default {
    name: 'pinterestdl',
    aliases: ['pinterest'],
    description: 'Download media from a Pinterest link',
    category: 'download',
    prefix: '.',

    async execute(sock, msg, messageData, args) {
        await handleDownloadCommand({
            provider: 'pinterest',
            format: 'file',
            sock,
            msg,
            messageData,
            args,
            usage: '.pinterestdl <pin url>',
            example: '.pinterestdl https://www.pinterest.com/pin/123'
        });
    }
};
