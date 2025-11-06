# Google Apps Script Integration

## Workflow to view the interface in Google Slides

### 1. Build the React application

```bash
cd frontend
npm run build:apps-script
```

This command will:
- Build the React application with Vite
- Generate a `Sidebar.html` file in the `apps-script/` folder
- Inline all CSS and JS into the HTML

### 2. Copy to Google Apps Script

1. Open your Google Apps Script project
2. Create a `Sidebar.html` file (if it doesn't exist)
3. Copy the content of `apps-script/Sidebar.html` into this file
4. Save

### 3. Test in Google Slides

1. Create a new test deployment in Apps Script
2. Open Google Slides
3. Click on Extensions > PDF to Slides > Open
4. The sidebar should display with your React interface

## File Structure

```
apps-script/
├── Sidebar.html          # Automatically generated file (do not modify manually)
└── README.md            # This file

frontend/
├── scripts/
│   └── build-for-apps-script.js  # Script that generates Sidebar.html
└── ...
```

## Important Notes

- The `Sidebar.html` file is automatically generated, do not modify it manually
- After each React code modification, run `npm run build:apps-script` again
- The script inlines all CSS and JS so everything works in Google Apps Script
