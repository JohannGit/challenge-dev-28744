const { onRequest } = require('firebase-functions/v2/https');
const { PDFParse } = require('pdf-parse');
const OpenAI = require('openai');

let openaiClient = null;

function getOpenAI() {
    if (openaiClient) return openaiClient;

    const apiKey = process.env.OPENAI_API_KEY;
    if (!apiKey) {
        throw new Error("OPENAI_API_KEY is not set in environment variables");
    }

    openaiClient = new OpenAI({ apiKey });
    return openaiClient;
}

exports.convertPdfToSlides = onRequest(
    {
        timeoutSeconds: 60, // 1 min
        memory: '1GiB',
        cors: true,
    },
    async (req, res) => {
        if (req.method !== 'POST') {
            return res.status(405).json({ error: 'Method not allowed' });
        }

        res.set('Access-Control-Allow-Origin', '*');

        try {
            console.log('Received PDF conversion request');

            const { pdfBase64 } = req.body;

            if (!pdfBase64) {
                return res.status(400).json({ error: 'No PDF data provided' });
            }

            console.log('Converting base64 to buffer...');
            const pdfBuffer = Buffer.from(pdfBase64, 'base64');

            console.log('Extracting text from PDF...');
            const pdfData = new PDFParse({ data: pdfBuffer });
            const pdfText = (await pdfData.getText()).text;

            console.log(`Extracted ${pdfText.length} characters from PDF`);
            if (!pdfText || pdfText.trim().length === 0) {
                return res.status(400).json({
                    error: 'PDF appears to be empty or contains only images'
                });
            }

            console.log('Generating slides...');
            const slides = await generateSlides(pdfText);

            console.log(`Generated ${slides.length} slides`);

            // Retourner les slides
            return res.status(200).json({
                success: true,
                slidesCount: slides.length,
                slides: slides
            });

        } catch (error) {
            console.error('Error:', error);
            return res.status(500).json({
                error: error.message || 'Internal server error',
                details: error.toString()
            });
        }
    }
);

async function generateSlides(pdfText) {
    // Limit text size to avoid timeout
    const maxChars = 15000;
    const truncatedText = pdfText.length > maxChars
        ? pdfText.substring(0, maxChars) + '...'
        : pdfText;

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

FORMAT DE RÉPONSE (JSON strict) :
{
  "slides": [
    {
      "title": "Titre de la slide",
      "content": "• Point 1\\n• Point 2\\n• Point 3"
    }
  ]
}

TEXTE DU PDF :
${truncatedText}

Réponds UNIQUEMENT avec le JSON, sans texte avant ou après.`;

    try {
        const openai = getOpenAI();
        const completion = await openai.chat.completions.create({
            model: "gpt-4o-mini",
            messages: [
                {
                    role: "system",
                    content: "Tu es un assistant expert en création de présentations. Tu réponds TOUJOURS en JSON valide."
                },
                {
                    role: "user",
                    content: prompt
                }
            ],
            temperature: 0.7,
            max_tokens: 800
        });

        const responseText = completion.choices[0].message.content.trim();

        // Clean response (remove markdown or blocks if exists
        let cleanedResponse = responseText
            .replace(/```json\n?/g, '')
            .replace(/```\n?/g, '')
            .trim();

        const result = JSON.parse(cleanedResponse);

        if (!result.slides || !Array.isArray(result.slides)) {
            throw new Error('Invalid response format from OpenAI');
        }

        return result.slides;

    } catch (error) {
        console.error('OpenAI API Error:', error);
        console.log('Falling back to local artificial generation');
    }
}

// Ping function
exports.ping = onRequest((req, res) => {
    res.json({
        message: 'Pong !',
        timestamp: new Date().toISOString()
    });
});