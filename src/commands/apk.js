import { handleDownloadCommand } from '../utils/downloadCommand.js';

export default {
    name: 'apk',
    aliases: ['apkdl'],
    description: 'Download an Android APK from a link',
    category: 'download',
    prefix: '.',

    async execute(sock, msg, messageData, args) {
        await handleDownloadCommand({
            provider: 'apk',
            format: 'file',
            sock,
            msg,
            messageData,
            args,
            usage: '.apk <apk link>',
            example: '.apk https://example.com/app.apk'
        });
    }
};
