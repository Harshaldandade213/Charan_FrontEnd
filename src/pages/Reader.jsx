import { useState } from 'react';
import { FileUpload } from '../components/FileUpload';
import { PDFViewer } from '../components/PDFViewer';

export default function Reader() {
  const [uploadedFiles, setUploadedFiles] = useState([]);
  const [isViewing, setIsViewing] = useState(false);

  const handleFileUpload = (files) => {
    setUploadedFiles(files);
    setIsViewing(true);
  };

  const handleBack = () => {
    setIsViewing(false);
    setUploadedFiles([]);
  };

  if (isViewing && uploadedFiles.length > 0) {
    return (
      <PDFViewer 
        files={uploadedFiles}
        onBack={handleBack}
      />
    );
  }

  return (
    <FileUpload 
      onUpload={handleFileUpload}
      onBack={() => window.history.back()}
    />
  );
}

