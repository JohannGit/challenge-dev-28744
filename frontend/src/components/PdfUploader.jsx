import { useRef, useState } from 'react';

function PdfUploader({ onFileSelect, selectedFile, disabled = false }) {
    const fileInputRef = useRef(null);
    const [isDragging, setIsDragging] = useState(false);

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
        setIsDragging(false);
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
        if (!disabled) {
            setIsDragging(true);
        }
    };

    const handleDragLeave = (event) => {
        event.preventDefault();
        setIsDragging(false);
    };

    const handleClick = () => {
        if (!disabled) {
            fileInputRef.current?.click();
        }
    };

    const handleRemove = (event) => {
        event.stopPropagation();
        onFileSelect(null);
        if (fileInputRef.current) {
            fileInputRef.current.value = '';
        }
    };

    return (
        <div className="w-full max-w-[280px] mx-auto">
            <div
                className={`
                    relative group
                    border-2 border-dashed rounded-2xl
                    transition-all duration-300 ease-out
                    ${selectedFile 
                        ? 'border-blue-300 bg-gradient-to-br from-blue-50/50 to-cyan-50/50 shadow-lg shadow-blue-100/50' 
                        : isDragging
                            ? 'border-blue-400 bg-gradient-to-br from-blue-50 to-cyan-50 shadow-xl shadow-blue-200/60 scale-[1.02]'
                            : 'border-gray-300 bg-white hover:border-blue-300 hover:shadow-lg hover:shadow-blue-100/40'
                    }
                    ${!disabled 
                        ? 'cursor-pointer' 
                        : 'cursor-not-allowed opacity-50'
                    }
                `}
                onDrop={handleDrop}
                onDragOver={handleDragOver}
                onDragLeave={handleDragLeave}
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
                
                {selectedFile ? (
                    <div className="p-4 flex flex-col items-center gap-2">
                        <div className="relative">
                            <div className="w-16 h-16 rounded-xl bg-gradient-to-br from-blue-500 to-cyan-500 flex items-center justify-center shadow-lg shadow-blue-200/50">
                                <span className="material-symbols-outlined text-white text-3xl">
                                    description
                                </span>
                            </div>
                            <button
                                onClick={handleRemove}
                                className="absolute -top-2 -right-2 w-7 h-7 rounded-full bg-white border-2 border-red-200 flex items-center justify-center p-3 hover:bg-red-50 hover:border-red-300 transition-colors shadow-sm"
                                aria-label="Remove file"
                            >
                                <span className="material-symbols-outlined text-red-500 text-[8px] leading-none">
                                    close
                                </span>
                            </button>
                        </div>
                        <div className="text-center">
                            <p className="text-sm font-semibold text-gray-800 mb-0.5 truncate max-w-[200px]">
                                {selectedFile.name}
                            </p>
                            <p className="text-xs text-gray-500">
                                {(selectedFile.size / 1024).toFixed(1)} KB
                            </p>
                        </div>
                        <p className="text-xs text-blue-600 font-medium mt-0.5">
                            Click to change
                        </p>
                    </div>
                ) : (
                    <div className="p-4 flex flex-col items-center gap-2">
                        <div className={`
                            w-14 h-14 rounded-2xl flex items-center justify-center
                            transition-all duration-300
                            ${isDragging 
                                ? 'bg-gradient-to-br from-blue-500 to-cyan-500 scale-110 shadow-lg shadow-blue-200/50' 
                                : 'bg-gradient-to-br from-gray-100 to-gray-50 group-hover:from-blue-100 group-hover:to-cyan-100'
                            }
                        `}>
                            <span className={`
                                material-symbols-outlined text-3xl transition-all duration-300
                                ${isDragging ? 'text-white scale-110' : 'text-gray-400 group-hover:text-blue-500'}
                            `}>
                                cloud_upload
                            </span>
                        </div>
                        <div className="text-center">
                            <p className={`
                                text-sm font-semibold mb-0.5 transition-colors duration-300
                                ${isDragging ? 'text-blue-600' : 'text-gray-700 group-hover:text-gray-900'}
                            `}>
                                {isDragging ? 'Drop your PDF' : 'Drag and drop or click'}
                            </p>
                            <p className="text-xs text-gray-500">
                                PDF format only
                            </p>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
}

export default PdfUploader;

