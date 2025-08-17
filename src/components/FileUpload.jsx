import { useState, useRef } from 'react';
import { Button } from '../ui/button';
import { Upload, FileText, X } from 'lucide-react';

export function FileUpload({ onUpload, onBack }) {
  const [isDragging, setIsDragging] = useState(false);
  const [uploadedFiles, setUploadedFiles] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const fileInputRef = useRef(null);

  const handleDragOver = (e) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = (e) => {
    e.preventDefault();
    setIsDragging(false);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setIsDragging(false);
    const files = Array.from(e.dataTransfer.files);
    handleFileSelection(files);
  };

  const handleFileInputChange = (e) => {
    const files = Array.from(e.target.files);
    handleFileSelection(files);
  };

  const handleFileSelection = (files) => {
    const pdfFiles = files.filter(file => file.type === 'application/pdf');
    const nonPdfFiles = files.filter(file => file.type !== 'application/pdf');
    
    if (nonPdfFiles.length > 0) {
      alert(`Skipped ${nonPdfFiles.length} non-PDF file(s). Only PDF files are supported.`);
    }
    
    if (pdfFiles.length > 0) {
      setUploadedFiles(prev => [...prev, ...pdfFiles]);
    }
  };

  const removeFile = (index) => {
    setUploadedFiles(prev => prev.filter((_, i) => i !== index));
  };

  const handleProcess = () => {
    if (uploadedFiles.length === 0) return;
    
    setIsLoading(true);
    // Simulate processing delay
    setTimeout(() => {
      onUpload(uploadedFiles);
      setIsLoading(false);
    }, 1000);
  };

  const handleUploadClick = () => {
    fileInputRef.current?.click();
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#0D0D0D] to-[#1A1A1A] flex items-center justify-center p-4">
      <div className="w-full max-w-2xl">
        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold text-white mb-4">Upload PDF Documents</h1>
          <p className="text-gray-300 text-lg">
            Drag and drop your PDF files or click to browse
          </p>
        </div>

        {/* Upload Area */}
        <div
          className={`relative border-2 border-dashed rounded-xl p-8 text-center transition-all duration-300 ${
            isDragging 
              ? 'border-[#FF2E2E] bg-[#FF2E2E]/10' 
              : 'border-gray-600 hover:border-gray-500'
          }`}
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
          onDrop={handleDrop}
        >
          <input
            ref={fileInputRef}
            type="file"
            multiple
            accept=".pdf"
            onChange={handleFileInputChange}
            className="hidden"
          />
          
          <div className="space-y-4">
            <Upload className="mx-auto h-12 w-12 text-gray-400" />
            <div>
              <p className="text-lg font-medium text-white">
                {isDragging ? 'Drop files here' : 'Drag & drop PDF files here'}
              </p>
              <p className="text-gray-400 mt-2">or</p>
              <Button 
                variant="brand" 
                onClick={handleUploadClick}
                className="mt-4"
              >
                Browse Files
              </Button>
            </div>
          </div>
        </div>

        {/* File List */}
        {uploadedFiles.length > 0 && (
          <div className="mt-8">
            <h3 className="text-lg font-semibold text-white mb-4">
              Selected Files ({uploadedFiles.length})
            </h3>
            <div className="space-y-3">
              {uploadedFiles.map((file, index) => (
                <div 
                  key={index}
                  className="flex items-center justify-between p-4 bg-[#1F1F1F] rounded-lg border border-gray-700"
                >
                  <div className="flex items-center space-x-3">
                    <FileText className="h-5 w-5 text-[#FF2E2E]" />
                    <div>
                      <p className="text-white font-medium">{file.name}</p>
                      <p className="text-gray-400 text-sm">
                        {(file.size / 1024 / 1024).toFixed(2)} MB
                      </p>
                    </div>
                  </div>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => removeFile(index)}
                    className="text-gray-400 hover:text-red-400"
                  >
                    <X className="h-4 w-4" />
                  </Button>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Action Buttons */}
        <div className="mt-8 flex justify-center space-x-4">
          {onBack && (
            <Button 
              variant="outline" 
              onClick={onBack}
              className="border-gray-600 text-gray-300 hover:bg-gray-700"
            >
              Back
            </Button>
          )}
          <Button 
            variant="brand" 
            onClick={handleProcess}
            disabled={uploadedFiles.length === 0 || isLoading}
            className="min-w-[120px]"
          >
            {isLoading ? 'Processing...' : 'Process PDFs'}
          </Button>
        </div>
      </div>
    </div>
  );
}
