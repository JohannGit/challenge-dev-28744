const { onRequest } = require('firebase-functions/v2/https');
const { PDFParse } = require('pdf-parse');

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
    return generateSlidesLocally(pdfText);
}

function generateSlidesLocally(pdfText) {
    console.log('Generating slides locally (test only)');
    
    const maxChars = 15000;
    const truncatedText = pdfText.length > maxChars
        ? pdfText.substring(0, maxChars) + '...'
        : pdfText;

    const paragraphs = truncatedText
        .split(/\n\s*\n/)
        .map(p => p.trim())
        .filter(p => p.length > 50);

    if (paragraphs.length === 0) {
        return [
            {
                title: "Introduction",
                content: `• Document analysé\n• ${pdfText.length} caractères extraits\n• Contenu prêt pour présentation`,
            }
        ];
    }

    const slides = [];
    const targetSlideCount = Math.min(Math.max(5, Math.ceil(paragraphs.length / 2)), 15);
    const paragraphsPerSlide = Math.ceil(paragraphs.length / targetSlideCount);

    slides.push({
        title: "Introduction",
        content: `• Présentation basée sur le document PDF\n• ${paragraphs.length} sections identifiées\n• Contenu structuré pour présentation`,
    });

    for (let i = 0; i < paragraphs.length && slides.length < targetSlideCount; i += paragraphsPerSlide) {
        const slideParagraphs = paragraphs.slice(i, i + paragraphsPerSlide);
        
        const firstParagraph = slideParagraphs[0];
        const firstSentence = firstParagraph.split(/[.!?]/)[0].trim();
        const title = firstSentence.length > 60 
            ? firstSentence.substring(0, 57) + '...'
            : firstSentence || `Section ${slides.length}`;

        const content = slideParagraphs.map((para, _) => {
            const sentences = para.split(/[.!?]/).filter(s => s.trim().length > 20);
            const keyPoints = sentences.slice(0, 2).map(s => s.trim());
            
            if (keyPoints.length > 0) {
                return `• ${keyPoints[0]}`;
            }
            return `• ${para.substring(0, 100)}${para.length > 100 ? '...' : ''}`;
        }).join('\n');

        slides.push({
            title: title,
            content: content,
        });
    }

    if (slides.length < targetSlideCount) {
        slides.push({
            title: "Conclusion",
            content: `• Résumé des points clés\n• ${slides.length - 1} sections présentées\n• Document converti avec succès`,
        });
    }

    console.log(`Generated ${slides.length} slides locally`);
    return slides;
}

// Ping function
exports.ping = onRequest((req, res) => {
    res.json({
        message: 'Pong !',
        timestamp: new Date().toISOString()
    });
});