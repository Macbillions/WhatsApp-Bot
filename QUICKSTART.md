# Quick Start Guide

## Setup in 5 Minutes

### 1. Install Node.js
Download from: https://nodejs.org/ (LTS version)

### 2. Clone/Download Project
```bash
cd C:\Users\User\OneDrive\Desktop\whabot
```

### 3. Install Dependencies
```bash
npm install
```

### 4. Configure
Create `.env` file:
```bash
cp .env.example .env
```

Edit `.env`:
```env
BOT_NAME=MACBIILIONS_BOT
PREFIX=!
OWNER_NUMBER=1234567890
OWNER_NAME=MACBILLIONS_YOUNG
MODE=public
```

### 5. Start Bot
```bash
npm start
```

### 6. Scan QR Code
- Open WhatsApp on phone
- Go to Settings → Linked Devices
- Tap "Link Device"
- Scan the QR code shown in terminal

✅ **Done! Bot is now running!**

## How to Use the Bot

1. Open WhatsApp and chat with the number that is linked.
2. Type commands using the `PREFIX` from your `.env` (default `!`).
3. Start with `!menu` to see available commands.
4. Use `!ping` to verify the bot is online.
5. Use `!alive` to check uptime and status.

Command format:
```
<PREFIX><command> [args]
```

Examples:
```
!weather London
!echo Hello World
```

## Test Commands

Try these in WhatsApp:
```
!ping
!menu
!alive
!weather London
!echo Hello World
```

## Keep Running 24/7

### Option 1: PM2 (Recommended)
```bash
npm run pm2
pm2 save
pm2 startup
```

### Option 2: Screen (Linux)
```bash
screen -S whatsapp-bot
npm start
# Press Ctrl+A then D to detach
```

### Option 3: VPS Hosting
Deploy to:
- Railway.app
- Render.com  
- DigitalOcean
- Heroku

## Common Issues

**QR Code not showing?**
- Make sure terminal supports it
- Try: `npm install qrcode-terminal`

**Bot not responding?**
- Check PREFIX in .env
- Check MODE setting
- Look for errors in console

**Connection lost?**
- Bot will auto-reconnect
- If fails, delete `session/` folder and restart

## Next Steps

1. ✅ Bot working? Great!
2. 📖 Read [README.md](README.md) for full docs
3. 🛠️ Add custom commands in `src/commands/`
4. 🚀 Deploy to VPS for 24/7 uptime

## Need Help?

- Check [README.md](README.md) for detailed docs
- Read [CONTRIBUTING.md](CONTRIBUTING.md) to add features
- Open an issue on GitHub

**Happy coding! 🎉**
