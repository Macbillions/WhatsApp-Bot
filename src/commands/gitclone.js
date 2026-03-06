import { handleDownloadCommand } from '../utils/downloadCommand.js';

export default {
    name: 'gitclone',
    aliases: ['git'],
    description: 'Download a GitHub repository as a zip',
    category: 'download',
    prefix: '.',

    async execute(sock, msg, messageData, args) {
        await handleDownloadCommand({
            provider: 'gitclone',
            format: 'file',
            sock,
            msg,
            messageData,
            args,
            usage: '.gitclone <github repo url>',
            example: '.gitclone https://github.com/user/repo'
        });
    }
};
