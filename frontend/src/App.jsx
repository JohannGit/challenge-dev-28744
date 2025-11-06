import { useState } from 'react';
import PdfUploader from './components/PdfUploader';

function App() {
    const [selectedFile, setSelectedFile] = useState(null);

    const handleFileSelect = (file) => {
        setSelectedFile(file);
    };

    const handleGenerate = async () => {
        // TODO: waiting for API key
    };

    return (
        <div className="min-h-screen bg-[#F0F4FA] w-full">
            <div className="max-w-md mx-auto px-4 py-6">
                <div className="w-full flex justify-center mb-8">
                    <h1 className="text-2xl font-bold text-gray-900">
                        PDF to Slides
                    </h1>
                </div>

                <div className="flex flex-col gap-6">
                    <PdfUploader
                        onFileSelect={handleFileSelect}
                        selectedFile={selectedFile}
                    />

                    <button
                        onClick={handleGenerate}
                        disabled={!selectedFile}
                        className={`
                            w-full max-w-[280px] mx-auto py-3 px-6 rounded-full font-semibold text-sm
                            flex items-center justify-center gap-2
                            transition-all duration-200 relative
                            ${selectedFile
                                ? 'purple-pink-gradient text-white hover:opacity-90 cursor-pointer shadow-lg shadow-purple-400/60 hover:shadow-lg hover:shadow-purple-500/60 grainy-gradient'
                                : 'bg-gradient-to-r from-purple-100 to-pink-100 text-purple-400 border-2 border-purple-200 cursor-not-allowed opacity-70'
                            }
                        `}
                    >
                        <span className="material-icons text-lg relative z-20">
                            auto_awesome
                        </span>
                        <span className="relative z-20">Generate Slide Deck</span>
                    </button>
                </div>
            </div>
        </div>
    );
}

export default App;