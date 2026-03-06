# MACBIILIONS_BOT - Modern WhatsApp Bot

A production-ready WhatsApp bot built with **Baileys** library. Clean code, modular structure, and easy to extend.

## 🌟 Features

- ✅ **QR Code Authentication** - Easy setup, scan and go
- ✅ **Auto-Reconnection** - Handles disconnections automatically
- ✅ **Modular Commands** - Easy to add new commands
- ✅ **Session Management** - No need to re-scan QR
- ✅ **Clean Architecture** - Organized and maintainable code
- ✅ **Error Handling** - Graceful error management
- ✅ **TypeScript Ready** - Can be easily converted to TS

## 📁 Project Structure

```
MACBIILIONS_BOT/
├── index.js                 # Main entry point
├── package.json             # Dependencies
├── .env                     # Configuration (create from .env.example)
├── .env.example             # Example configuration
├── session/                 # WhatsApp session data (auto-generated)
│
├── src/
│   ├── config/
│   │   └── config.js        # Bot configuration
│   │
│   ├── handlers/
│   │   ├── connectionHandler.js   # Connection events
│   │   └── messageHandler.js      # Message processing
│   │
│   └── commands/
│       ├── commandLoader.js       # Auto-loads all commands
│       ├── ping.js               # Example: Ping command
│       ├── menu.js               # Example: Menu command
│       ├── alive.js              # Example: Status command
│       ├── owner.js              # Example: Owner contact
│       ├── echo.js               # Example: Echo command
│       ├── sticker.js            # Example: Sticker maker
│       └── weather.js            # Example: Weather API
│
└── README.md                # This file
```

## 🚀 Quick Start

### 1. Install Dependencies

```bash
npm install
```

### 2. Configure Bot

```bash
# Copy example config
cp .env.example .env

# Edit .env file with your settings
```

**Minimum required config:**
```env
BOT_NAME=MyBot
PREFIX=!
OWNER_NUMBER=1234567890
```

### 3. Run the Bot

```bash
# Development (with auto-reload)
npm run dev

# Production
npm start

# With PM2 (recommended for 24/7)
npm run pm2
```

### 4. Scan QR Code

Open WhatsApp on your phone → **Settings** → **Linked Devices** → **Link Device** → Scan the QR code shown in terminal.

## 📱 Usage

Once the bot is running and connected:

### Basic Commands:
```
!ping          - Check bot response time
!menu          - Show all commands
!alive         - Check bot status
!owner         - Get owner contact
!echo <text>   - Repeat your message
!weather <city> - Get weather info
```

### Create Sticker:
1. Send/forward an image or video
2. Reply to it with: `!sticker`

## 🛠️ Adding New Commands

Create a new file in `src/commands/`:

```javascript
// src/commands/mycommand.js

export default {
    name: 'mycommand',
    aliases: ['mc', 'mycmd'],
    description: 'My awesome command',
    category: 'general',
    
    async execute(sock, msg, messageData, args) {
        // Your command logic here
        await sock.sendMessage(messageData.from, {
            text: 'Hello from my command!'
        }, { quoted: msg });
    }
};
```

The command will be **automatically loaded** - no need to register it anywhere!

## 📚 Command Structure

Each command file exports an object with:

| Property | Type | Required | Description |
|----------|------|----------|-------------|
| `name` | string | ✅ Yes | Command name (used with prefix) |
| `aliases` | array | ❌ No | Alternative command names |
| `description` | string | ❌ No | What the command does |
| `category` | string | ❌ No | For organizing in menu |
| `execute` | function | ✅ Yes | The command logic |

### Execute Function Parameters:

```javascript
async execute(sock, msg, messageData, args)
```

- **sock**: Baileys socket instance (send messages, etc.)
- **msg**: Raw message object from Baileys
- **messageData**: Parsed message data:
  - `body`: Message text
  - `from`: Chat JID
  - `sender`: Sender JID
  - `isGroup`: Boolean
  - `pushName`: Sender's name
  - `messageType`: Type of message
  - `quoted`: Quoted message info
- **args**: Array of command arguments

## 🎨 Available Message Types

```javascript
// Send text
await sock.sendMessage(jid, { text: 'Hello!' });

// Send image
await sock.sendMessage(jid, { 
    image: { url: 'https://...' },
    caption: 'Image caption'
});

// Send video
await sock.sendMessage(jid, { 
    video: { url: 'https://...' },
    caption: 'Video caption'
});

// Send audio
await sock.sendMessage(jid, { 
    audio: { url: 'https://...' },
    mimetype: 'audio/mp4'
});

// Send document
await sock.sendMessage(jid, { 
    document: { url: 'https://...' },
    fileName: 'file.pdf',
    mimetype: 'application/pdf'
});

// Send sticker
await sock.sendMessage(jid, { 
    sticker: buffer
});

// Send contact
await sock.sendMessage(jid, {
    contacts: {
        displayName: 'Name',
        contacts: [{ vcard }]
    }
});

// Send location
await sock.sendMessage(jid, {
    location: {
        degreesLatitude: 24.121231,
        degreesLongitude: 55.1121221
    }
});
```

## ⚙️ Configuration Options

**.env file:**

```env
# Bot Identity
BOT_NAME=MyBot
PREFIX=!
OWNER_NUMBER=1234567890
OWNER_NAME=MACBILLIONS_YOUNG

# Bot Mode
MODE=public              # 'public' or 'private'

# Features
AUTO_READ=false          # Auto-read messages
AUTO_TYPING=false        # Show typing indicator
ALWAYS_ONLINE=false      # Always show online

# API Keys (optional)
OPENAI_API_KEY=
GEMINI_API_KEY=
OPENAI_BASE_URL=https://api.openai.com/v1
OPENAI_TEXT_MODEL=gpt-4o-mini
OPENAI_IMAGE_MODEL=dall-e-3
GEMINI_MODEL=gemini-1.5-flash-002
REMINI_API_URL=
REMINI_API_KEY=

# Downloader API (optional)
DOWNLOAD_API_URL=
DOWNLOAD_API_KEY=
DOWNLOAD_API_TIMEOUT_MS=20000
```

## 🔒 Private Mode

Set `MODE=private` in `.env` to make the bot only respond to the owner.

## 📦 Adding External APIs

Example with Axios:

```javascript
import axios from 'axios';

export default {
    name: 'joke',
    description: 'Get a random joke',
    category: 'fun',
    
    async execute(sock, msg, messageData, args) {
        try {
            const { data } = await axios.get('https://api.jokes.com/random');
            
            await sock.sendMessage(messageData.from, {
                text: `😂 ${data.joke}`
            }, { quoted: msg });
        } catch (error) {
            await sock.sendMessage(messageData.from, {
                text: `❌ Error: ${error.message}`
            }, { quoted: msg });
        }
    }
};
```

## 🚀 Deployment

### PM2 (Recommended)

```bash
# Start
npm run pm2

# Stop
npm run pm2:stop

# Restart
npm run pm2:restart

# View logs
npm run pm2:logs
```

### Heroku / Railway / Render

1. Create `Procfile`:
```
worker: node index.js
```

2. Push to your platform
3. Scan QR code from logs
4. Session will be saved automatically

## 🐛 Troubleshooting

### QR Code not showing?
- Check if terminal supports QR codes
- Check console for errors
- Delete `session/` folder and restart

### Bot not responding?
- Check if PREFIX is correct
- Check logs for errors
- Verify MODE setting (public/private)

### Connection issues?
- Check internet connection
- Delete `session/` folder and re-scan
- Check Baileys library version

## 📝 Best Practices

1. **Error Handling**: Always wrap commands in try-catch
2. **Validation**: Check arguments before processing
3. **Feedback**: Send status messages to users
4. **Logging**: Use console.log for debugging
5. **Rate Limiting**: Avoid spamming WhatsApp API

## 🔧 Advanced Features Ideas

- Rate limiting per user
- Database integration (MongoDB, PostgreSQL)
- User permissions system
- Command cooldowns
- Multi-language support
- Analytics and logging
- Webhook support
- Admin panel

## 📄 License

MIT License - feel free to use and modify!

## 🤝 Contributing

PRs welcome! Feel free to add new features or improve existing ones.

## 📞 Support

Having issues? Check the [Baileys documentation](https://github.com/WhiskeySockets/Baileys) or open an issue.

---

**Made with ❤️ for learning and fun!**
