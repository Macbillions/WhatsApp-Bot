import { handleDownloadCommand } from '../utils/downloadCommand.js';

export default {
    name: 'mediafire',
    aliases: ['mfire'],
    description: 'Download files from MediaFire links',
    category: 'download',
    prefix: '.',

    async execute(sock, msg, messageData, args) {
        await handleDownloadCommand({
            provider: 'mediafire',
            format: 'file',
            sock,
            msg,
            messageData,
            args,
            usage: '.mediafire <file url>',
            example: '.mediafire https://www.mediafire.com/file/abc123/file.zip'
        });
    }
};
