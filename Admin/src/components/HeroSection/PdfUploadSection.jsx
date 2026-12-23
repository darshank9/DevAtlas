import { useState } from "react";
import { useToast } from "../../context/useToast";
import { API_BASE_URL, getAdminHeaders } from "../../config/api";
import "../../styling/Home.css";

const BASE = API_BASE_URL;

const PdfUploadSection = () => {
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
      toast.error("Error", "Please select a PDF file first.");
      return;
    }

    setUploading(true);
    const formData = new FormData();
    formData.append("pdf", file);

    try {
      const res = await fetch(`${BASE}/admin/upload-pdf`, {
        method: "POST",
        headers: getAdminHeaders(),
        body: formData,
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.message || data.error || "Failed to upload PDF");
      }

      toast.success("AI Trained!", "PDF processed and added to DevBot knowledge base.");
      setFile(null);
      e.target.reset();
    } catch (err) {
      toast.error("Upload Error", err.message);
    } finally {
      setUploading(false);
    }
  };

  return (
    <section className="explore" style={{ paddingBottom: "20px" }}>
      <div className="explore-container">
        <div 
          style={{
            background: "linear-gradient(135deg, rgba(99, 102, 241, 0.1) 0%, rgba(168, 85, 247, 0.1) 100%)",
            border: "1px solid rgba(139, 92, 246, 0.3)",
            borderRadius: "16px",
            padding: "32px",
            textAlign: "center",
            boxShadow: "0 8px 32px rgba(0, 0, 0, 0.15)",
            marginBottom: "30px"
          }}
        >
          <h2 style={{ fontSize: "1.8rem", color: "#fff", marginBottom: "8px" }}>
            🤖 Live AI Chatbot Training
          </h2>
          <p style={{ color: "#a1a1aa", maxWidth: "600px", margin: "0 auto 24px auto", fontSize: "0.95rem" }}>
            Upload custom PDF manuals, tutorials, or reference docs right here. DevBot will read, extract, and learn them in real-time.
          </p>

          <form onSubmit={handleUpload} style={{ display: "flex", flexWrap: "wrap", gap: "12px", justifyContent: "center", alignItems: "center" }}>
            <input
              type="file"
              accept="application/pdf"
              onChange={handleFileChange}
              disabled={uploading}
              style={{
                background: "rgba(255, 255, 255, 0.05)",
                border: "1px dashed rgba(255, 255, 255, 0.2)",
                padding: "10px 16px",
                borderRadius: "8px",
                color: "#fff",
                cursor: "pointer",
                maxWidth: "320px"
              }}
            />
            <button
              type="submit"
              disabled={!file || uploading}
              style={{
                background: uploading ? "#4f46e5" : "linear-gradient(135deg, #6366f1 0%, #8b5cf6 100%)",
                color: "#fff",
                border: "none",
                padding: "12px 24px",
                borderRadius: "8px",
                fontWeight: "600",
                cursor: (!file || uploading) ? "not-allowed" : "pointer",
                opacity: (!file || uploading) ? 0.6 : 1,
                transition: "all 0.2s"
              }}
            >
              {uploading ? "⏳ Training DevBot..." : "⚡ Train DevBot with PDF"}
            </button>
          </form>
        </div>
      </div>
    </section>
  );
};

export default PdfUploadSection;
