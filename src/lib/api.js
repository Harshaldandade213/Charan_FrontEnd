const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000';

// API Service class with working upload and processing logic from HARSHALADOBE
class ApiService {
  constructor() {
    this.baseUrl = API_BASE_URL;
  }

  // Upload PDFs with persona and job context (from HARSHALADOBE)
  async uploadPDFs(files, persona = '', jobToBeDone = '') {
    const formData = new FormData();
    
    // Add files
    files.forEach(file => {
      formData.append('files', file);
    });
    
    // Add context if provided
    if (persona) {
      formData.append('persona', persona);
    }
    if (jobToBeDone) {
      formData.append('job_to_be_done', jobToBeDone);
    }

    try {
      const response = await fetch(`${this.baseUrl}/upload-pdfs`, {
        method: 'POST',
        body: formData,
      });

      if (!response.ok) {
        throw new Error(`Upload failed: ${response.statusText}`);
      }

      const result = await response.json();
      return result;
    } catch (error) {
      console.error('Upload error:', error);
      throw error;
    }
  }

  // Get document insights (from HARSHALADOBE)
  async getDocumentInsights(documentId, persona = '', jobToBeDone = '') {
    try {
      const params = new URLSearchParams();
      if (persona) params.append('persona', persona);
      if (jobToBeDone) params.append('job_to_be_done', jobToBeDone);

      const response = await fetch(`${this.baseUrl}/document/${documentId}/insights?${params}`);
      
      if (!response.ok) {
        throw new Error(`Failed to get insights: ${response.statusText}`);
      }

      return await response.json();
    } catch (error) {
      console.error('Insights error:', error);
      throw error;
    }
  }

  // Generate podcast from document (from HARSHALADOBE)
  async generatePodcast(documentId, options = {}) {
    try {
      const response = await fetch(`${this.baseUrl}/document/${documentId}/podcast`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(options),
      });

      if (!response.ok) {
        throw new Error(`Podcast generation failed: ${response.statusText}`);
      }

      return await response.json();
    } catch (error) {
      console.error('Podcast generation error:', error);
      throw error;
    }
  }

  // Get highlights for document (from HARSHALADOBE)
  async getHighlights(documentId) {
    try {
      const response = await fetch(`${this.baseUrl}/document/${documentId}/highlights`);
      
      if (!response.ok) {
        throw new Error(`Failed to get highlights: ${response.statusText}`);
      }

      return await response.json();
    } catch (error) {
      console.error('Highlights error:', error);
      throw error;
    }
  }

  // Get reading progress (from HARSHALADOBE)
  async getReadingProgress(documentId) {
    try {
      const response = await fetch(`${this.baseUrl}/document/${documentId}/progress`);
      
      if (!response.ok) {
        throw new Error(`Failed to get progress: ${response.statusText}`);
      }

      return await response.json();
    } catch (error) {
      console.error('Progress error:', error);
      throw error;
    }
  }

  // Simulate upload progress for UI feedback
  simulateUploadProgress(files, onProgress) {
    return new Promise((resolve) => {
      const totalFiles = files.length;
      let completedFiles = 0;
      
      files.forEach((file, index) => {
        // Simulate individual file upload
        let progress = 0;
        const interval = setInterval(() => {
          progress += Math.random() * 15 + 5; // Random progress increment
          
          if (progress >= 100) {
            progress = 100;
            completedFiles++;
            clearInterval(interval);
            
            onProgress({
              file: file.name,
              progress: 100,
              status: 'completed'
            });
            
            if (completedFiles === totalFiles) {
              resolve();
            }
          } else {
            onProgress({
              file: file.name,
              progress: Math.round(progress),
              status: 'uploading'
            });
          }
        }, 200 + Math.random() * 300); // Random interval
      });
    });
  }
}

// Create and export singleton instance
export const apiService = new ApiService();

