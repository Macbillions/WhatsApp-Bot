# Advanced Command Examples

This document shows advanced patterns for building powerful commands.

## 1. Command with Media Download

```javascript
// src/commands/download.js
import axios from 'axios';
import fs from 'fs';

export default {
    name: 'download',
    aliases: ['dl'],
    description: 'Download media from URL',
    category: 'downloader',
    
    async execute(sock, msg, messageData, args) {
        if (args.length === 0) {
            return await sock.sendMessage(messageData.from, {
                text: '❌ Usage: !download <url>'
            }, { quoted: msg });
        }

        const url = args[0];

        try {
            await sock.sendMessage(messageData.from, {
                text: '⏳ Downloading...'
            }, { quoted: msg });

            const response = await axios.get(url, {
                responseType: 'arraybuffer'
            });

            const buffer = Buffer.from(response.data);

            await sock.sendMessage(messageData.from, {
                document: buffer,
                fileName: 'download.file',
                mimetype: response.headers['content-type']
            }, { quoted: msg });

        } catch (error) {
            await sock.sendMessage(messageData.from, {
                text: `❌ Error: ${error.message}`
            }, { quoted: msg });
        }
    }
};
```

## 2. Command with API Integration (AI)

```javascript
// src/commands/ai.js
import axios from 'axios';
import config from '../config/config.js';

export default {
    name: 'ai',
    aliases: ['gpt', 'ask'],
    description: 'Chat with AI',
    category: 'ai',
    
    async execute(sock, msg, messageData, args) {
        if (!config.OPENAI_API_KEY) {
            return await sock.sendMessage(messageData.from, {
                text: '❌ OpenAI API key not configured'
            }, { quoted: msg });
        }

        if (args.length === 0) {
            return await sock.sendMessage(messageData.from, {
                text: '❌ Usage: !ai <question>'
            }, { quoted: msg });
        }

        const question = args.join(' ');

        try {
            await sock.sendMessage(messageData.from, {
                text: '🤖 Thinking...'
            }, { quoted: msg });

            const response = await axios.post(
                'https://api.openai.com/v1/chat/completions',
                {
                    model: 'gpt-3.5-turbo',
                    messages: [
                        { role: 'user', content: question }
                    ]
                },
                {
                    headers: {
                        'Authorization': `Bearer ${config.OPENAI_API_KEY}`,
                        'Content-Type': 'application/json'
                    }
                }
            );

            const answer = response.data.choices[0].message.content;

            await sock.sendMessage(messageData.from, {
                text: `🤖 *AI Response:*\n\n${answer}`
            }, { quoted: msg });

        } catch (error) {
            await sock.sendMessage(messageData.from, {
                text: `❌ Error: ${error.message}`
            }, { quoted: msg });
        }
    }
};
```

## 3. Command with Admin Check

```javascript
// src/commands/kick.js
export default {
    name: 'kick',
    aliases: ['remove'],
    description: 'Kick member from group (Admin only)',
    category: 'admin',
    
    async execute(sock, msg, messageData, args) {
        if (!messageData.isGroup) {
            return await sock.sendMessage(messageData.from, {
                text: '❌ This command can only be used in groups!'
            }, { quoted: msg });
        }

        try {
            // Get group metadata
            const groupMetadata = await sock.groupMetadata(messageData.from);
            const participants = groupMetadata.participants;
            
            // Check if sender is admin
            const senderIsAdmin = participants.find(
                p => p.id === messageData.sender && p.admin
            );

            if (!senderIsAdmin) {
                return await sock.sendMessage(messageData.from, {
                    text: '❌ You must be an admin to use this command!'
                }, { quoted: msg });
            }

            // Check if bot is admin
            const botJid = sock.user.id;
            const botIsAdmin = participants.find(
                p => p.id === botJid && p.admin
            );

            if (!botIsAdmin) {
                return await sock.sendMessage(messageData.from, {
                    text: '❌ I need to be an admin to kick members!'
                }, { quoted: msg });
            }

            // Get user to kick (from mention or reply)
            let userToKick;
            
            if (msg.message?.extendedTextMessage?.contextInfo?.mentionedJid?.[0]) {
                userToKick = msg.message.extendedTextMessage.contextInfo.mentionedJid[0];
            } else if (msg.message?.extendedTextMessage?.contextInfo?.participant) {
                userToKick = msg.message.extendedTextMessage.contextInfo.participant;
            }

            if (!userToKick) {
                return await sock.sendMessage(messageData.from, {
                    text: '❌ Mention or reply to the user you want to kick!'
                }, { quoted: msg });
            }

            // Kick user
            await sock.groupParticipantsUpdate(
                messageData.from,
                [userToKick],
                'remove'
            );

            await sock.sendMessage(messageData.from, {
                text: `✅ User kicked successfully!`
            }, { quoted: msg });

        } catch (error) {
            await sock.sendMessage(messageData.from, {
                text: `❌ Error: ${error.message}`
            }, { quoted: msg });
        }
    }
};
```

## 4. Command with Database (Example Structure)

```javascript
// src/commands/setlang.js
import NodeCache from 'node-cache';

// In production, use real database (MongoDB, PostgreSQL, etc.)
const userPreferences = new NodeCache({ stdTTL: 0 });

export default {
    name: 'setlang',
    aliases: ['language'],
    description: 'Set your preferred language',
    category: 'settings',
    
    async execute(sock, msg, messageData, args) {
        const userId = messageData.sender;
        const supportedLangs = ['en', 'es', 'fr', 'de', 'pt'];

        if (args.length === 0) {
            const currentLang = userPreferences.get(userId) || 'en';
            
            return await sock.sendMessage(messageData.from, {
                text: `🌐 *Language Settings*\n\n` +
                      `Current: ${currentLang}\n` +
                      `Available: ${supportedLangs.join(', ')}\n\n` +
                      `Usage: !setlang <code>`
            }, { quoted: msg });
        }

        const lang = args[0].toLowerCase();

        if (!supportedLangs.includes(lang)) {
            return await sock.sendMessage(messageData.from, {
                text: `❌ Language '${lang}' not supported!\n` +
                      `Available: ${supportedLangs.join(', ')}`
            }, { quoted: msg });
        }

        userPreferences.set(userId, lang);

        await sock.sendMessage(messageData.from, {
            text: `✅ Language set to: ${lang}`
        }, { quoted: msg });
    }
};
```

## 5. Command with Rate Limiting

```javascript
// src/commands/heavycommand.js
import NodeCache from 'node-cache';

const cooldowns = new NodeCache({ stdTTL: 60 }); // 60 seconds cooldown

export default {
    name: 'heavycommand',
    description: 'A command with rate limiting',
    category: 'utility',
    cooldown: 60, // seconds
    
    async execute(sock, msg, messageData, args) {
        const userId = messageData.sender;
        
        // Check cooldown
        const lastUsed = cooldowns.get(userId);
        
        if (lastUsed) {
            const timeLeft = Math.ceil((lastUsed - Date.now()) / 1000);
            return await sock.sendMessage(messageData.from, {
                text: `⏰ Cooldown active! Wait ${timeLeft}s`
            }, { quoted: msg });
        }

        try {
            // Do the heavy operation
            await sock.sendMessage(messageData.from, {
                text: '✅ Command executed!'
            }, { quoted: msg });

            // Set cooldown
            cooldowns.set(userId, Date.now() + (this.cooldown * 1000));

        } catch (error) {
            await sock.sendMessage(messageData.from, {
                text: `❌ Error: ${error.message}`
            }, { quoted: msg });
        }
    }
};
```

## 6. Command with Progress Updates

```javascript
// src/commands/longprocess.js
export default {
    name: 'longprocess',
    description: 'Command with progress updates',
    category: 'utility',
    
    async execute(sock, msg, messageData, args) {
        // Send initial message
        const progressMsg = await sock.sendMessage(messageData.from, {
            text: '⏳ Processing... 0%'
        }, { quoted: msg });

        try {
            // Simulate long process with updates
            for (let i = 0; i <= 100; i += 25) {
                await new Promise(resolve => setTimeout(resolve, 1000));
                
                await sock.sendMessage(messageData.from, {
                    text: `⏳ Processing... ${i}%`,
                    edit: progressMsg.key
                });
            }

            // Final result
            await sock.sendMessage(messageData.from, {
                text: '✅ Process completed!',
                edit: progressMsg.key
            });

        } catch (error) {
            await sock.sendMessage(messageData.from, {
                text: `❌ Error: ${error.message}`,
                edit: progressMsg.key
            });
        }
    }
};
```

## 7. Command with Media Processing

```javascript
// src/commands/filter.js
import { downloadMediaMessage } from '@whiskeysockets/baileys';
import sharp from 'sharp'; // npm install sharp

export default {
    name: 'filter',
    aliases: ['blur', 'grayscale'],
    description: 'Apply filter to image (Reply to image)',
    category: 'image',
    
    async execute(sock, msg, messageData, args) {
        const quotedMsg = msg.message?.extendedTextMessage?.contextInfo;
        
        if (!quotedMsg?.quotedMessage?.imageMessage) {
            return await sock.sendMessage(messageData.from, {
                text: '❌ Reply to an image!\n\nUsage: !filter <blur|grayscale>'
            }, { quoted: msg });
        }

        const filter = args[0]?.toLowerCase() || 'grayscale';

        try {
            await sock.sendMessage(messageData.from, {
                text: '⏳ Processing image...'
            }, { quoted: msg });

            // Download image
            const buffer = await downloadMediaMessage(
                { message: quotedMsg.quotedMessage },
                'buffer',
                {}
            );

            let processed;

            // Apply filter
            if (filter === 'blur') {
                processed = await sharp(buffer)
                    .blur(10)
                    .toBuffer();
            } else if (filter === 'grayscale') {
                processed = await sharp(buffer)
                    .grayscale()
                    .toBuffer();
            } else {
                processed = buffer;
            }

            // Send result
            await sock.sendMessage(messageData.from, {
                image: processed,
                caption: `✨ Filter applied: ${filter}`
            }, { quoted: msg });

        } catch (error) {
            await sock.sendMessage(messageData.from, {
                text: `❌ Error: ${error.message}`
            }, { quoted: msg });
        }
    }
};
```

## Best Practices

1. **Always validate input**: Check args, mentions, quotes
2. **Use try-catch**: Handle errors gracefully
3. **Give feedback**: Let users know what's happening
4. **Check permissions**: For group commands, verify admin status
5. **Rate limit**: Prevent abuse of heavy commands
6. **Test thoroughly**: Try in groups and private chats

## Testing Your Commands

```javascript
// Test checklist:
// ✅ Works in private chat
// ✅ Works in group chat
// ✅ Handles missing arguments
// ✅ Handles invalid input
// ✅ Shows helpful error messages
// ✅ No console errors
// ✅ Proper permission checks (if applicable)
```
