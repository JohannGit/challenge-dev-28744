# Backend - Firebase Functions

Firebase Cloud Function to convert a PDF into Google slides.

## Installation

```bash
cd functions
npm install
```

The functions are written in TypeScript (`src/`) and compiled to JavaScript (`lib/`) before running or deploying.

## Scripts

- `npm run build` - Compile TypeScript sources (`src/`) to `lib/`
- `npm run serve` - Compile then start Firebase emulators
- `npm run deploy` - Compile then deploy functions to Firebase

## Configuration

Configure Firebase CLI:
```bash
firebase login
firebase init
```

### Environment Variables

Create a `.env` file in `backend/functions/`:
```
OPENAI_API_KEY=your-api-key
```
