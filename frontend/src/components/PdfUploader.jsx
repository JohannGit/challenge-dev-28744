import { useRef } from 'react';

function PdfUploader({ onFileSelect, selectedFile, disabled = false }) {
    const fileInputRef = useRef(null);

    const handleFileChange = (event) => {
        const file = event.target.files[0];
        if (file) {
            if (file.type !== 'application/pdf') {
                alert('Please select a PDF file');
                return;
            }
            onFileSelect(file);
        }
    };

    const handleDrop = (event) => {
        event.preventDefault();
        if (disabled) return;

        const file = event.dataTransfer.files[0];
        if (file && file.type === 'application/pdf') {
            onFileSelect(file);
        } else {
            alert('Please drop a PDF file');
        }
    };

    const handleDragOver = (event) => {
        event.preventDefault();
    };

    const handleClick = () => {
        if (!disabled) {
            fileInputRef.current?.click();
        }
    };

    return (
        <div className="w-full max-w-[280px] mx-auto border-2 border-gray-400 rounded-2xl p-3">
            <div
                className={`
                    border-2 border-dashed rounded-lg py-16 px-6
                    flex items-center justify-center
                    bg-[#E8EDF5] transition-colors
                    ${!disabled 
                        ? 'cursor-pointer border-gray-400 hover:border-gray-600 hover:bg-[#E0E8F0]' 
                        : 'cursor-not-allowed opacity-60 border-gray-300'
                    }
                `}
                onDrop={handleDrop}
                onDragOver={handleDragOver}
                onClick={handleClick}
            >
                <input
                    ref={fileInputRef}
                    type="file"
                    accept=".pdf,application/pdf"
                    onChange={handleFileChange}
                    disabled={disabled}
                    className="hidden"
                />
                
                <div className="flex items-center gap-2">
                    <span className="material-symbols-outlined text-gray-600 text-4xl">
                        upload
                    </span>
                    <p className="text-gray-800 font-semibold text-base">
                        Upload PDF
                    </p>
                </div>
            </div>
        </div>
    );
}

export default PdfUploader;

