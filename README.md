# PDF to Slides

Add-on to convert PDF files into Google Slides presentations.

## Architecture

The project consists of three main parts:

- **Frontend**: React + Vite interface for uploading and managing PDFs
- **Backend**: Firebase Cloud Functions for PDF text extraction and slide generation
- **Apps Script**: Google Apps Script integration to create slides in Google Slides

## Workflow

1. User selects a PDF via the React interface
2. PDF is converted to base64 and sent to the Firebase function
3. The function extracts text from the PDF and generates structured slides
4. Slides are created in Google Slides via the Apps Script API

## Installation

### Frontend

```bash
cd frontend
npm install
```

Create a `.env` file:
```
VITE_FIREBASE_FUNCTION_URL=https://your-firebase-function.cloudfunctions.net/convertPdfToSlides
```

### Backend

```bash
cd backend/functions
npm install
```

Configure Firebase:
```bash
firebase login
firebase init
```

Create a `.env` file in `backend/functions/`:
```
OPENAI_API_KEY=your-api-key
```

For deployment, set environment variables in Firebase Console.

### Apps Script

1. Create a new Google Apps Script project
2. Copy the content of `apps-script/Code.gs` into the editor
3. Build and copy the frontend (see next section)

## Development

### Frontend

```bash
cd frontend
npm run dev          # Development server
npm run build        # Production build
npm run build:apps-script  # Build for Google Apps Script
```

### Backend

```bash
cd backend/functions
npm run serve        # Local Firebase emulators
npm run deploy       # Deploy to Firebase
```

## Google Apps Script Integration

### Build and deployment

1. Build the frontend for Apps Script:
```bash
cd frontend
npm run build:apps-script
```

2. The `apps-script/Sidebar.html` file is automatically generated

3. In Google Apps Script:
   - Open your Apps Script project
   - Create/update the `Sidebar.html` file with the generated content
   - Create a new test deployment

4. In Google Slides:
   - Open a Slides document
   - Menu: Extensions > PDF to Slides > Open
   - The sidebar displays with the React interface

## Project Structure

```
.
├── frontend/          # React application
│   ├── src/
│   └── scripts/
├── backend/           # Firebase Functions
│   └── functions/
└── apps-script/       # Google Apps Script integration
    ├── Code.gs
    └── Sidebar.html   # Automatically generated
```

## Documentation

- [Frontend README](frontend/README.md)
- [Backend README](backend/README.md)
- [Apps Script README](apps-script/README.md)

## License

This project is proprietary and confidential. All rights reserved. See [LICENSE](LICENSE) for details.
