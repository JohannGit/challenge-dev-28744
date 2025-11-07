import { onRequest } from 'firebase-functions/v2/https';
const { PDFParse } = require('pdf-parse') as typeof import('pdf-parse');
import OpenAI from 'openai';

type GeneratedSlide = {
  title: string;
  content: string;
  imagePrompt?: string | null;
  imageUrl?: string | null;
  imageSourceUrl?: string | null;
};

type SlideImageData = {
  url: string;
  sourceUrl: string;
};

let openaiClient: OpenAI | null = null;

function getOpenAI(): OpenAI {
  if (openaiClient) return openaiClient;

  const apiKey = process.env.OPENAI_API_KEY;
  if (!apiKey) {
    throw new Error('OPENAI_API_KEY is not set in environment variables');
  }

  openaiClient = new OpenAI({ apiKey });
  return openaiClient;
}

export const convertPdfToSlides = onRequest(
  {
    timeoutSeconds: 60,
    memory: '1GiB',
    cors: true
  },
  async (req, res) => {
    if (req.method !== 'POST') {
      res.status(405).json({ error: 'Method not allowed' });
      return;
    }

    res.set('Access-Control-Allow-Origin', '*');

    try {
      console.log('Received PDF conversion request');

      const { pdfBase64 } = req.body as { pdfBase64?: string };

      if (!pdfBase64) {
        res.status(400).json({ error: 'No PDF data provided' });
        return;
      }

      console.log('Converting base64 to buffer...');
      const pdfBuffer = Buffer.from(pdfBase64, 'base64');

      console.log('Extracting text from PDF...');
      const pdfData = new PDFParse({ data: pdfBuffer });
      const pdfTextResult = await pdfData.getText();
      const pdfText = pdfTextResult.text;

      console.log(`Extracted ${pdfText.length} characters from PDF`);
      if (!pdfText || pdfText.trim().length === 0) {
        res.status(400).json({
          error: 'PDF appears to be empty or contains only images'
        });
        return;
      }

      console.log('Generating slides...');
      const slides = await generateSlides(pdfText);

      console.log(`Generated ${slides.length} slides`);

      res.status(200).json({
        success: true,
        slidesCount: slides.length,
        slides
      });
    } catch (error) {
      console.error('Error:', error);
      res.status(500).json({
        error: error instanceof Error ? error.message : 'Internal server error',
        details: String(error)
      });
    }
  }
);

async function generateSlides(pdfText: string): Promise<GeneratedSlide[]> {
  const maxChars = 15000;
  const truncatedText =
    pdfText.length > maxChars ? `${pdfText.substring(0, maxChars)}...` : pdfText;

  const prompt = `Tu es un expert en création de présentations. Analyse le texte suivant extrait d'un PDF et propose une présentation structurée qui respecte strictement les contraintes suivantes.

RÈGLES IMPORTANTES :
1. Crée entre 5 et 15 slides maximum.
2. La première slide doit être une slide de présentation (titre du sujet du diaporama + points clés de contexte).
3. La deuxième slide doit être un sommaire synthétique qui liste les sections principales sous forme de puces.
4. La dernière slide doit être une conclusion ou un récapitulatif qui synthétise les messages clés et propose une ouverture/action.
5. Les slides intermédiaires doivent couvrir les sections majeures du document source dans un ordre logique.
6. Le contenu de chaque slide doit être concis (3 à 5 éléments maximum) et peut combiner bullet points, phrases courtes ou mini-paragraphes selon ce qui sert le mieux l'information ; n'utilise pas le même format sur toutes les slides.
7. N'invente pas de contenu hors sujet : base-toi uniquement sur le texte fourni. Si une information est incertaine, reste général.
8. Utilise un ton professionnel en français.
9. Pour chaque slide, propose également une suggestion de requête d'image en anglais (2 à 4 mots maximum) permettant de trouver un visuel pertinent. Laisse ce champ vide pour la slide 1 (couverture), la slide 2 (sommaire) et la dernière slide (conclusion).
10. Les suggestions d'image doivent rester génériques, sans noms propres, sans chiffres, sans termes sensibles.

FORMAT DE RÉPONSE (JSON strict) :
{
  "slides": [
    {
      "title": "Titre de la slide",
      "content": "• Point 1\\n• Point 2\\n• Point 3",
      "imagePrompt": "abstract business concept"
    }
  ]
}

TEXTE DU PDF :
${truncatedText}

Réponds UNIQUEMENT avec le JSON, sans texte avant ou après.`;

  const openai = getOpenAI();
  const completion = await openai.chat.completions.create({
    model: 'gpt-4o-mini',
    messages: [
      {
        role: 'system',
        content:
          'Tu es un assistant expert en création de présentations. Tu réponds TOUJOURS en JSON valide.'
      },
      {
        role: 'user',
        content: prompt
      }
    ],
    temperature: 0.7,
    max_tokens: 800
  });

  const responseText = completion.choices[0]?.message?.content?.trim() ?? '';
  const cleanedResponse = responseText
    .replace(/```json\n?/g, '')
    .replace(/```\n?/g, '')
    .trim();

  const parsed = JSON.parse(cleanedResponse) as { slides: GeneratedSlide[] };

  if (!Array.isArray(parsed.slides)) {
    throw new Error('Invalid response format from OpenAI');
  }

  return attachStockImages(parsed.slides);
}

async function attachStockImages(slides: GeneratedSlide[]): Promise<GeneratedSlide[]> {
  if (!Array.isArray(slides)) return slides;

  return Promise.all(
    slides.map(async (slide, index) => {
      if (!slide) return slide;

      const isImageAllowed = index > 1 && index < slides.length - 1;
      const prompt =
        isImageAllowed && typeof slide.imagePrompt === 'string'
          ? slide.imagePrompt.trim()
          : '';

      if (!prompt) {
        return { ...slide, imageUrl: null, imageSourceUrl: null };
      }

      const imageData = await searchOpenVerse(prompt);

      return {
        ...slide,
        imageUrl: imageData?.url ?? null,
        imageSourceUrl: imageData?.sourceUrl ?? null
      };
    })
  );
}

async function searchOpenVerse(query: string): Promise<SlideImageData | null> {
  const searchUrl = new URL('https://api.openverse.engineering/v1/images/');
  searchUrl.searchParams.set('q', query);
  searchUrl.searchParams.set('page_size', '1');
  searchUrl.searchParams.set('extension', 'jpg,png,webp');
  searchUrl.searchParams.set('aspect_ratio', 'square,tall,wide');
  searchUrl.searchParams.set('mature', 'false');

  try {
    const response = await fetch(searchUrl, {
      headers: {
        'User-Agent': 'docnote-slide-generator/1.0'
      }
    });

    if (!response.ok) {
      console.warn(`OpenVerse image search failed for "${query}" with status ${response.status}`);
      return null;
    }

    const data: { results?: Array<{ url?: string; foreign_landing_url?: string }> } =
      await response.json();

    const first = data.results?.[0];
    if (!first?.url) return null;

    return {
      url: first.url,
      sourceUrl: first.foreign_landing_url ?? first.url
    };
  } catch (error) {
    console.warn(`Error while getting OpenVerse img for "${query}":`, error);
    return null;
  }
}

export const ping = onRequest((_, res) => {
  res.json({
    message: 'Pong !',
    timestamp: new Date().toISOString()
  });
});

