export function getQuotedText(quoted) {
    if (!quoted || !quoted.quotedMessage) return '';

    const message = quoted.quotedMessage;

    if (message.conversation) return message.conversation;
    if (message.extendedTextMessage?.text) return message.extendedTextMessage.text;
    if (message.imageMessage?.caption) return message.imageMessage.caption;
    if (message.videoMessage?.caption) return message.videoMessage.caption;

    return '';
}

export function resolveCommandText(args, messageData) {
    if (args.length > 0) return args.join(' ');
    return getQuotedText(messageData.quoted).trim();
}
