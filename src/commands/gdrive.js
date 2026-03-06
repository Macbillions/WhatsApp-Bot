import { handleDownloadCommand } from '../utils/downloadCommand.js';

export default {
    name: 'gdrive',
    aliases: ['drive'],
    description: 'Download a file from Google Drive',
    category: 'download',
    prefix: '.',

    async execute(sock, msg, messageData, args) {
        await handleDownloadCommand({
            provider: 'gdrive',
            format: 'file',
            sock,
            msg,
            messageData,
            args,
            usage: '.gdrive <file url>',
            example: '.gdrive https://drive.google.com/file/d/FILE_ID/view'
        });
    }
};
