import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import chalk from 'chalk';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

export class CommandLoader {
    constructor() {
        this.commands = new Map();
    }

    async loadCommands() {
        const commandsPath = path.join(__dirname);
        const commandFiles = fs.readdirSync(commandsPath)
            .filter(file => file.endsWith('.js') && file !== 'commandLoader.js');

        for (const file of commandFiles) {
            try {
                const filePath = path.join(commandsPath, file);
                const commandModule = await this.dynamicImport(filePath);
                
                if (commandModule.default && commandModule.default.name) {
                    const command = commandModule.default;
                    this.commands.set(command.name, command);
                    
                    // Register aliases
                    if (command.aliases) {
                        command.aliases.forEach(alias => {
                            this.commands.set(alias, command);
                        });
                    }
                }
            } catch (error) {
                console.error(chalk.red(`✗ Failed to load ${file}:`), error.message);
            }
        }

        return this.commands;
    }

    async dynamicImport(filePath) {
        // Use file:// protocol for Windows compatibility
        const fileUrl = `file:///${filePath.replace(/\\/g, '/')}`;
        return import(fileUrl);
    }
}
