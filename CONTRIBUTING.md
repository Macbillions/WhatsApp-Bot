# Contributing to WhatsApp Bot

Thank you for considering contributing to this project!

## How to Contribute

### Adding New Commands

1. Create a new file in `src/commands/`
2. Follow the command structure:

```javascript
export default {
    name: 'commandname',
    aliases: ['alias1', 'alias2'],
    description: 'What your command does',
    category: 'general', // general, fun, utility, converter, etc.
    
    async execute(sock, msg, messageData, args) {
        // Your code here
    }
};
```

3. Test your command
4. Submit a Pull Request

### Code Style

- Use ES6+ features
- Use async/await instead of promises
- Add error handling with try-catch
- Add helpful error messages for users
- Comment complex logic
- Keep functions small and focused

### Testing

Before submitting, make sure:
- [ ] Command works in private chats
- [ ] Command works in groups
- [ ] Error handling works properly
- [ ] No console errors
- [ ] Code is clean and commented

### Pull Request Process

1. Fork the repository
2. Create your feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit your changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to the branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

## Ideas for Contribution

- [ ] YouTube downloader command
- [ ] TikTok downloader
- [ ] AI integration (ChatGPT, Gemini)
- [ ] Image processing (filters, effects)
- [ ] Games (trivia, quiz, etc.)
- [ ] Database integration
- [ ] Admin panel
- [ ] Better error handling
- [ ] Rate limiting
- [ ] User permissions system

## Questions?

Feel free to open an issue or discussion!
