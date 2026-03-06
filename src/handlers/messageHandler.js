import chalk from 'chalk';
import config from '../config/config.js';
import { CommandLoader } from '../commands/commandLoader.js';

export class MessageHandler {
    constructor(sock) {
        this.sock = sock;
        this.commandLoader = new CommandLoader();
        this.commands = new Map();
        this.messageCache = new Map();
    }

    async initialize() {
        this.commands = await this.commandLoader.loadCommands();
        console.log(chalk.green(`✅ Loaded ${this.commands.size} commands\n`));
    }

    async handle(messageUpdate) {
        try {
            const msg = messageUpdate.messages[0];
            
            // Ignore if no message or from status broadcast
            if (!msg.message || msg.key.remoteJid === 'status@broadcast') return;
            
            // Ignore own messages
            if (msg.key.fromMe) return;

            // Parse message
            const messageData = this.parseMessage(msg);
            
            if (!messageData) return;

            const hasConfigPrefix = messageData.body.startsWith(config.PREFIX);
            const hasDotPrefix = messageData.body.startsWith('.') && config.PREFIX !== '.';

            // Only log command execution, not every message
            if (hasConfigPrefix || hasDotPrefix) {
                const prefixUsed = hasConfigPrefix ? config.PREFIX : '.';
                console.log(chalk.blue(`⚡ Command: ${messageData.body.split(' ')[0].toLowerCase()}`));
                await this.handleCommand(msg, messageData, prefixUsed);
            }

        } catch (error) {
            console.error(chalk.red('Error handling message:'), error.message);
        }
    }

    parseMessage(msg) {
        try {
            const messageType = Object.keys(msg.message)[0];
            let body = '';

            // Extract message body based on type
            if (messageType === 'conversation') {
                body = msg.message.conversation;
            } else if (messageType === 'extendedTextMessage') {
                body = msg.message.extendedTextMessage.text;
            } else if (messageType === 'imageMessage') {
                body = msg.message.imageMessage.caption || '';
            } else if (messageType === 'videoMessage') {
                body = msg.message.videoMessage.caption || '';
            }

            return {
                body: body.trim(),
                from: msg.key.remoteJid,
                sender: msg.key.participant || msg.key.remoteJid,
                isGroup: msg.key.remoteJid.endsWith('@g.us'),
                pushName: msg.pushName || 'Unknown',
                messageType,
                quoted: msg.message?.extendedTextMessage?.contextInfo || null,
                key: msg.key
            };
        } catch (error) {
            console.error(chalk.red('Error parsing message:'), error);
            return null;
        }
    }

    async handleCommand(msg, messageData, prefixUsed) {
        try {
            // Parse command and arguments
            const args = messageData.body.slice(prefixUsed.length).trim().split(/ +/);
            const commandName = args.shift().toLowerCase();

            // Check if command exists
            const command = this.commands.get(commandName);
            
            if (!command) return; // Command not found, ignore silently

            // Enforce command-specific prefixes (e.g., dot commands)
            if (prefixUsed === '.' && config.PREFIX !== '.' && command.prefix !== '.') return;
            if (command.prefix && command.prefix !== prefixUsed) return;

            // Check permissions
            if (config.MODE === 'private' && !this.isOwner(messageData.sender)) {
                await this.sock.sendMessage(messageData.from, {
                    text: '❌ This bot is in private mode. Only the owner can use commands.'
                }, { quoted: msg });
                return;
            }

            // Execute command
            await command.execute(this.sock, msg, messageData, args);

        } catch (error) {
            console.error(chalk.red('Error executing command:'), error.message);
            
            await this.sock.sendMessage(messageData.from, {
                text: `❌ Error: ${error.message}`
            }, { quoted: msg });
        }
    }

    isOwner(jid) {
        const number = jid.split('@')[0];
        return number === config.OWNER_NUMBER;
    }
}
