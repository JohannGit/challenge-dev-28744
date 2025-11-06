import { useState } from 'react';
import PdfUploader from './components/PdfUploader';

function App() {
    const [selectedFile, setSelectedFile] = useState(null);
    const [isGenerating, setIsGenerating] = useState(false);

    const handleFileSelect = (file) => {
        setSelectedFile(file);
    };

    const handleGenerate = async () => {
        if (!selectedFile) return;

        setIsGenerating(true);
        try {
            const pdfBase64 = await new Promise((resolve, reject) => {
                const reader = new FileReader();
                reader.onload = () => {
                    const base64 = reader.result.split(',')[1];
                    resolve(base64);
                };
                reader.onerror = reject;
                reader.readAsDataURL(selectedFile);
            });

            const firebaseFunctionUrl = import.meta.env.VITE_FIREBASE_FUNCTION_URL;
            
            if (!firebaseFunctionUrl || firebaseFunctionUrl.includes('your-project')) {
                throw new Error('URL de la fonction Firebase non configurée. Veuillez définir VITE_FIREBASE_FUNCTION_URL dans votre fichier .env');
            }
            
            const response = await fetch(firebaseFunctionUrl, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({ pdfBase64 }),
            });

            if (!response.ok) {
                throw new Error(`Erreur HTTP: ${response.status}`);
            }

            const data = await response.json();

            if (!data.success || !data.slides) {
                throw new Error('Erreur lors de la génération des slides');
            }

            // Call Google Apps Script updateUserDocument
            if (window.google && window.google.script && window.google.script.run) {
                window.google.script.run
                    .withSuccessHandler(() => {
                        setIsGenerating(false);
                        alert(`✅ ${data.slidesCount} slides créés avec succès !`);
                    })
                    .withFailureHandler((error) => {
                        setIsGenerating(false);
                        console.error('Erreur Google Apps Script:', error);
                        alert(`Erreur lors de la création des slides: ${error.message || error}`);
                    })
                    .updateUserDocument(data.slides);
            } else {
                // Outside GAS
                setIsGenerating(false);
                alert(`${data.slidesCount} slides générés`);
            }
        } catch (error) {
            setIsGenerating(false);
            console.error('Erreur lors de la génération:', error);
            alert(`Erreur: ${error.message || 'Une erreur est survenue'}`);
        }
    };

    return (
        <div className="min-h-screen bg-bg-custom w-full">
            <div className="max-w-md mx-auto px-4 py-3">
                <div className="w-full flex justify-center mb-4">
                    <h1 className="text-2xl font-bold text-gray-900">
                        PDF to Slides
                    </h1>
                </div>

                <div className="flex flex-col gap-3">
                    <PdfUploader
                        onFileSelect={handleFileSelect}
                        selectedFile={selectedFile}
                    />

                    <button
                        onClick={handleGenerate}
                        disabled={!selectedFile || isGenerating}
                        className={`
                            w-full max-w-[280px] mx-auto py-3 px-6 rounded-full font-semibold text-sm
                            flex items-center justify-center gap-2
                            transition-all duration-200 relative
                            ${selectedFile && !isGenerating
                                ? 'blue-cyan-gradient text-white hover:opacity-90 cursor-pointer shadow-lg shadow-blue-400/40 hover:shadow-lg hover:shadow-blue-500/50 grainy-gradient'
                                : 'bg-gray-200 text-gray-400 border-2 border-gray-300 cursor-not-allowed opacity-50'
                            }
                        `}
                    >
                        {isGenerating ? (
                            <>
                                <span className="material-icons text-lg relative z-20 animate-spin">
                                    hourglass_empty
                                </span>
                                <span className="relative z-20">Génération en cours...</span>
                            </>
                        ) : (
                            <>
                                <span className="material-icons text-lg relative z-20">
                                    auto_awesome
                                </span>
                                <span className="relative z-20">Generate Slide Deck</span>
                            </>
                        )}
                    </button>
                </div>
            </div>
        </div>
    );
}

export default App;