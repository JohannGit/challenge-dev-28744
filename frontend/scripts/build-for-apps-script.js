import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const distDir = path.join(__dirname, '../dist');
const outputFile = path.join(__dirname, '../../apps-script/Sidebar.html');

const indexHtmlPath = path.join(distDir, 'index.html');
if (!fs.existsSync(indexHtmlPath)) {
  console.error('Le dossier dist/ n\'existe pas.');
  process.exit(1);
}

const htmlContent = fs.readFileSync(indexHtmlPath, 'utf-8');

const appsScriptDir = path.dirname(outputFile);
if (!fs.existsSync(appsScriptDir)) {
    console.error('Le dossier apps-script/ n\'existe pas. Création...');
    fs.mkdirSync(appsScriptDir, { recursive: true });
}

fs.writeFileSync(outputFile, htmlContent, 'utf-8');
console.log(`\nFichier généré: ${outputFile}`);

