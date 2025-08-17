import { useState, useEffect, useRef } from 'react';
import { Button } from '../ui/button';
import { ArrowLeft, FileText, Settings, Download } from 'lucide-react';

export function PDFViewer({ files, onBack }) {
  const [currentFileIndex, setCurrentFileIndex] = useState(0);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [zoom, setZoom] = useState(100);
  const iframeRef = useRef(null);

  const currentFile = files[currentFileIndex];

  useEffect(() => {
    if (currentFile) {
      // Create object URL for the PDF
      const objectUrl = URL.createObjectURL(currentFile);
      
      // Clean up previous object URL
      return () => {
        URL.revokeObjectURL(objectUrl);
      };
    }
  }, [currentFile]);

  const handlePreviousFile = () => {
    if (currentFileIndex > 0) {
      setCurrentFileIndex(currentFileIndex - 1);
      setCurrentPage(1);
    }
  };

  const handleNextFile = () => {
    if (currentFileIndex < files.length - 1) {
      setCurrentFileIndex(currentFileIndex + 1);
      setCurrentPage(1);
    }
  };

  const handleZoomIn = () => {
    setZoom(prev => Math.min(prev + 25, 200));
  };

  const handleZoomOut = () => {
    setZoom(prev => Math.max(prev - 25, 50));
  };

  const handleDownload = () => {
    const link = document.createElement('a');
    link.href = URL.createObjectURL(currentFile);
    link.download = currentFile.name;
    link.click();
  };

  return (
    <div className="h-screen bg-[#0D0D0D] flex flex-col">
      {/* Header */}
      <div className="bg-[#1F1F1F] border-b border-gray-700 p-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-4">
            <Button 
              variant="ghost" 
              onClick={onBack}
              className="text-gray-300 hover:text-white"
            >
              <ArrowLeft className="h-5 w-5" />
            </Button>
            <div className="flex items-center space-x-2">
              <FileText className="h-5 w-5 text-[#FF2E2E]" />
              <span className="text-white font-medium">
                {currentFile?.name}
              </span>
            </div>
          </div>
          
          <div className="flex items-center space-x-2">
            <span className="text-gray-400 text-sm">
              {currentFileIndex + 1} of {files.length}
            </span>
            <Button
              variant="ghost"
              size="sm"
              onClick={handleDownload}
              className="text-gray-300 hover:text-white"
            >
              <Download className="h-4 w-4" />
            </Button>
          </div>
        </div>
      </div>

      {/* Toolbar */}
      <div className="bg-[#1F1F1F] border-b border-gray-700 p-2">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <Button
              variant="outline"
              size="sm"
              onClick={handlePreviousFile}
              disabled={currentFileIndex === 0}
              className="border-gray-600 text-gray-300 hover:bg-gray-700"
            >
              Previous
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={handleNextFile}
              disabled={currentFileIndex === files.length - 1}
              className="border-gray-600 text-gray-300 hover:bg-gray-700"
            >
              Next
            </Button>
          </div>
          
          <div className="flex items-center space-x-2">
            <Button
              variant="outline"
              size="sm"
              onClick={handleZoomOut}
              className="border-gray-600 text-gray-300 hover:bg-gray-700"
            >
              -
            </Button>
            <span className="text-gray-300 text-sm min-w-[60px] text-center">
              {zoom}%
            </span>
            <Button
              variant="outline"
              size="sm"
              onClick={handleZoomIn}
              className="border-gray-600 text-gray-300 hover:bg-gray-700"
            >
              +
            </Button>
          </div>
        </div>
      </div>

      {/* PDF Viewer */}
      <div className="flex-1 bg-gray-900 relative">
        {currentFile && (
          <iframe
            ref={iframeRef}
            src={`${URL.createObjectURL(currentFile)}#toolbar=0&navpanes=0&scrollbar=0`}
            className="w-full h-full"
            style={{ transform: `scale(${zoom / 100})`, transformOrigin: 'top left' }}
            title={currentFile.name}
          />
        )}
        
        {!currentFile && (
          <div className="flex items-center justify-center h-full">
            <div className="text-center">
              <FileText className="h-16 w-16 text-gray-600 mx-auto mb-4" />
              <p className="text-gray-400 text-lg">No PDF file selected</p>
            </div>
          </div>
        )}
      </div>

      {/* Status Bar */}
      <div className="bg-[#1F1F1F] border-t border-gray-700 p-2">
        <div className="flex items-center justify-between text-sm text-gray-400">
          <span>Page {currentPage} of {totalPages}</span>
          <span>Zoom: {zoom}%</span>
        </div>
      </div>
    </div>
  );
}
