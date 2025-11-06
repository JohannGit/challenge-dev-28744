# Backend - Firebase Functions

Firebase Cloud Function to convert a PDF into Google slides.

## Installation

```bash
cd functions
npm install
```

## Scripts

- `npm run serve` - Start Firebase emulators
- `npm run deploy` - Deploy functions to Firebase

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
