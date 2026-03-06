# Whats Download API

This is a simple direct-URL downloader API for the WhatsApp bot.
It only supports direct file URLs you own or are authorized to access.

## Setup

1. Install dependencies

```
npm install
```

2. Create `.env`

```
cp .env.example .env
```

3. Start server

```
npm start
```

## Endpoint

POST `/download`

Request body:

```json
{
  "provider": "youtube",
  "format": "mp3",
  "input": "https://example.com/file.mp3",
  "type": "url"
}
```

Response:

```json
{
  "fileUrl": "https://your-host/files/file.mp3",
  "fileName": "file.mp3",
  "mimeType": "audio/mpeg",
  "sizeBytes": 123456
}
```
