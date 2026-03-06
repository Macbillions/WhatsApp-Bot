import chalk from 'chalk';
import { Boom } from '@hapi/boom';
import { DisconnectReason } from '@whiskeysockets/baileys';

export class ConnectionHandler {
    constructor(sock, bot) {
        this.sock = sock;
        this.bot = bot;
    }

    async handle(update) {
        const { connection, lastDisconnect } = update;

        if (connection === 'close') {
            const statusCode = lastDisconnect?.error?.output?.statusCode;
            const disconnectReasonMap = {
                [DisconnectReason.connectionClosed]: 'Connection closed',
                [DisconnectReason.connectionLost]: 'Connection lost',
                [DisconnectReason.connectionReplaced]: 'Connection replaced (another login)',
                [DisconnectReason.timedOut]: 'Connection timed out',
                [DisconnectReason.loggedOut]: 'Logged out',
                [DisconnectReason.badSession]: 'Bad session',
                [DisconnectReason.restartRequired]: 'Restart required',
                [DisconnectReason.multideviceMismatch]: 'Multi-device mismatch'
            };

            const shouldReconnect = 
                (lastDisconnect?.error instanceof Boom) &&
                statusCode !== DisconnectReason.loggedOut &&
                statusCode !== DisconnectReason.connectionReplaced;

            const reasonText = disconnectReasonMap[statusCode] || `Unknown (${statusCode ?? 'n/a'})`;

            console.log(
                chalk.yellow('🔌 Connection closed! Reconnecting: ' + (shouldReconnect ? 'Yes' : 'No'))
            );
            console.log(chalk.yellow(`ℹ️ Disconnect reason: ${reasonText}`));

            if (shouldReconnect) {
                console.log(chalk.yellow('⏳ Attempting to reconnect...\n'));
                this.bot.restart();
            } else {
                if (statusCode === DisconnectReason.connectionReplaced) {
                    console.log(chalk.red('\n❌ Session replaced by another active login. Close other bot/device sessions, then start again.\n'));
                } else {
                    console.log(chalk.red('\n❌ Logged out. Please restart and scan QR code again.\n'));
                }
                process.exit(0);
            }
        } else if (connection === 'open') {
            console.log('\n' + chalk.green.bold('╔═══════════════════════════════════════╗'));
            console.log(chalk.green.bold('║      ✅ CONNECTED SUCCESSFULLY!       ║'));
            console.log(chalk.green.bold('╚═══════════════════════════════════════╝\n'));
            console.log(chalk.cyan('📱 Bot User:'), this.sock.user?.name || 'Unknown');
            console.log(chalk.cyan('📞 Number:'), this.sock.user?.id?.split(':')[0] || 'Unknown');
            console.log(chalk.green('\n🚀 Bot is ready! Type commands with prefix: !'));
            console.log(chalk.gray('━'.repeat(50) + '\n'));
        }
    }
}
