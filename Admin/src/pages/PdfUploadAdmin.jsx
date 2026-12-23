import { useState } from 'react';
import { useToast } from '../context/useToast';
import { API_BASE_URL, getAdminHeaders } from '../config/api';

const BASE = API_BASE_URL;

export default function PdfUploadAdmin() {
  const { toast } = useToast();
  const [file, setFile] = useState(null);
  const [uploading, setUploading] = useState(false);

  const handleFileChange = (e) => {
    if (e.target.files && e.target.files.length > 0) {
      setFile(e.target.files[0]);
    }
  };

  const handleUpload = async (e) => {
    e.preventDefault();
    if (!file) {
      toast.error('Error', 'Please select a PDF file first.');
      return;
    }

    setUploading(true);
    const formData = new FormData();
    formData.append('pdf', file);

    try {
      const res = await fetch(`${BASE}/admin/upload-pdf`, {
        method: 'POST',
        headers: getAdminHeaders(),
        body: formData,
      });
      
      const data = await res.json();
      
      if (!res.ok) {
        throw new Error(data.message || data.error || 'Failed to upload PDF');
      }

      toast.success('Uploaded!', 'PDF successfully processed and added to RAG model.');
      setFile(null);
      // Reset input field
      e.target.reset();
    } catch (err) {
      toast.error('Upload Error', err.message);
    } finally {
      setUploading(false);
    }
  };

  return (
    <>
      <div className="admin-page-header">
        <h1>Upload PDF for RAG</h1>
        <p>Seed the model with external data by uploading PDF documents.</p>
      </div>

      <div className="admin-card">
        <form onSubmit={handleUpload}>
          <div className="form-field">
            <label>Select PDF File</label>
            <input 
              type="file" 
              accept="application/pdf" 
              onChange={handleFileChange} 
              disabled={uploading} 
            />
          </div>

          <div className="btn-row" style={{ marginTop: '20px' }}>
            <button 
              type="submit" 
              className="btn-primary" 
              disabled={!file || uploading}
            >
              {uploading ? '⏳ Uploading...' : '📤 Upload & Parse PDF'}
            </button>
          </div>
        </form>
      </div>
    </>
  );
}
