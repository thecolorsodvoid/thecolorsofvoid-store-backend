# Telegram File Storage Backend

A professional backend service for storing and retrieving files using Telegram as storage.

## Architecture

### Design Patterns Used
- **Singleton Pattern**: Config management
- **Repository Pattern**: Data access abstraction
- **Service Pattern**: Business logic separation
- **Dependency Injection**: Loose coupling
- **Factory Pattern**: App creation

### Folder Structure
```
src/
├── config/          # Configuration management
├── types/           # TypeScript type definitions
├── utils/           # Utility functions
├── services/        # Business logic services
├── repositories/    # Data access layer
├── controllers/     # Request handlers
├── routes/          # Route definitions
└── middlewares/     # Middleware functions
```

## Features
- ✅ Clean Architecture
- ✅ Type-safe with TypeScript
- ✅ Environment validation with Zod
- ✅ Structured logging
- ✅ Error handling
- ✅ CORS enabled
- ✅ File persistence
- ✅ Telegram sync

## Setup

1. Install dependencies:
```bash
bun install
```

2. Copy `.env.example` to `.env` and configure:
```bash
cp .env.example .env
```

3. Run in development:
```bash
bun run dev
```

4. Run in production:
```bash
bun start
```

## API Endpoints

### Health Check
```
GET /health
```

### Upload Files
```
POST /api/upload
Content-Type: multipart/form-data

Body: files[] (multiple files)
```

### Get All Files
```
GET /api/files
```

### Download File
```
GET /api/download/:fileId
```

## Environment Variables
- `TELEGRAM_BOT_TOKEN`: Your Telegram bot token
- `TELEGRAM_CHAT_ID`: Your Telegram channel ID
- `PORT`: Server port (default: 3000)
- `NODE_ENV`: Environment (development/production)
- `STORAGE_FILE`: Path to JSON storage file