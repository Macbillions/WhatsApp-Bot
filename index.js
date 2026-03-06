import 'dotenv/config';
import makeWASocket, { 
    DisconnectReason, 
    useMultiFileAuthState,
    fetchLatestBaileysVersion,
    makeCacheableSignalKeyStore
} from '@whiskeysockets/baileys';
import pino from 'pino';
import qrcode from 'qrcode-terminal';
import chalk from 'chalk';
import { Boom } from '@hapi/boom';
import fs from 'fs';
import path from 'path';

// Import handlers
import { MessageHandler } from './src/handlers/messageHandler.js';
import { ConnectionHandler } from './src/handlers/connectionHandler.js';
import config from './src/config/config.js';

// Silent logger for better performance
const logger = pino({ level: 'silent' });
let isQRDisplayed = false;

class WhatsAppBot {
    constructor() {
        this.sock = null;
        this.messageHandler = null;
        this.isStarting = false;
        this.reconnectTimeout = null;
    }

    async start() {
        if (this.isStarting) {
            return;
        }

        this.isStarting = true;

        try {
            console.log('\n' + chalk.cyan.bold('╔════════════════════════════════════════╗'));
            console.log(chalk.cyan.bold('║                                        ║'));
            console.log(chalk.cyan.bold('║       🤖 MACBIILIONS_BOT v1.0.0       ║'));
            console.log(chalk.cyan.bold('║   Modern WhatsApp Bot Framework        ║'));
            console.log(chalk.cyan.bold('║                                        ║'));
            console.log(chalk.cyan.bold('╚════════════════════════════════════════╝\n'));
            
            console.log(chalk.green('⏳ Initializing...\n'));

            // Ensure session directory exists
            const sessionDir = './session';
            if (!fs.existsSync(sessionDir)) {
                fs.mkdirSync(sessionDir, { recursive: true });
            }

            // Get auth state
            const { state, saveCreds } = await useMultiFileAuthState(sessionDir);
            
            // Get latest Baileys version
            const { version, isLatest } = await fetchLatestBaileysVersion();
            console.log(chalk.green(`📱 Using WhatsApp v${version.join('.')}, isLatest: ${isLatest}\n`));

            // Clean up listeners from previous socket before creating a new one
            if (this.sock?.ev) {
                this.sock.ev.removeAllListeners('connection.update');
                this.sock.ev.removeAllListeners('creds.update');
                this.sock.ev.removeAllListeners('messages.upsert');
            }

            // Create socket connection
            this.sock = makeWASocket({
                version,
                logger,
                printQRInTerminal: false,
                auth: {
                    creds: state.creds,
                    keys: makeCacheableSignalKeyStore(state.keys, logger)
                },
                browser: [config.BOT_NAME, 'Chrome', '3.0'],
                markOnlineOnConnect: config.ALWAYS_ONLINE,
                getMessage: async (key) => {
                    return { conversation: 'Message not found' };
                }
            });

            // Initialize handlers
            this.messageHandler = new MessageHandler(this.sock);
            await this.messageHandler.initialize();
            const connectionHandler = new ConnectionHandler(this.sock, this);

            // Handle connection updates and QR code generation
            this.sock.ev.on('connection.update', async (update) => {
                const { qr, connection, lastDisconnect } = update;
                
                // Display QR code for scanning (only once)
                if (qr && !isQRDisplayed) {
                    isQRDisplayed = true;
                    console.log('\n' + chalk.yellow.bold('╔═══════════════════════════════════════╗'));
                    console.log(chalk.yellow.bold('║      📱 SCAN QR CODE TO LOGIN        ║'));
                    console.log(chalk.yellow.bold('╚═══════════════════════════════════════╝\n'));
                    qrcode.generate(qr, { small: true });
                    console.log(chalk.cyan('\n👉 Open WhatsApp → Settings → Linked Devices → Link Device\n'));
                    console.log(chalk.yellow.bold('╔═══════════════════════════════════════╗\n'));
                }

                if (connection === 'open') {
                    isQRDisplayed = false;
                }
                
                // Handle connection updates
                await connectionHandler.handle(update);
            });

            this.sock.ev.on('creds.update', saveCreds);

            this.sock.ev.on('messages.upsert', async (m) => {
                try {
                    await this.messageHandler.handle(m);
                } catch (error) {
                    console.error(chalk.red('Error in message handler:'), error.message);
                }
            });

        } catch (error) {
            console.error(chalk.red('❌ Error starting bot:'), error);
            process.exit(1);
        } finally {
            this.isStarting = false;
        }
    }

    restart(delayMs = 3000) {
        if (this.reconnectTimeout) {
            return;
        }

        this.reconnectTimeout = setTimeout(async () => {
            this.reconnectTimeout = null;
            await this.start();
        }, delayMs);
    }
}

// Start the bot
const bot = new WhatsAppBot();
bot.start();

// Handle process termination
process.on('SIGINT', () => {
    console.log(chalk.yellow('\n\n👋 Bot shutting down...'));
    process.exit(0);
});

process.on('uncaughtException', (err) => {
    console.error(chalk.red('❌ Uncaught Exception:'), err);
});

process.on('unhandledRejection', (err) => {
    console.error(chalk.red('❌ Unhandled Rejection:'), err);
});
