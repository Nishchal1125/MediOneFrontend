import React, { useRef, useState } from "react";
import styles from "./scss/FileUpload.module.scss";

interface FileUploadProps {
  label: string;
  accept?: string;
  onFileSelect: (file: File | null) => void;
  error?: string;
  required?: boolean;
  uploadedFileName?: string;
}

const FileUpload: React.FC<FileUploadProps> = ({
  label,
  accept = "image/*",
  onFileSelect,
  error,
  required = false,
  uploadedFileName
}) => {
  const [dragActive, setDragActive] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      onFileSelect(e.dataTransfer.files[0]);
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    e.preventDefault();
    if (e.target.files && e.target.files[0]) {
      onFileSelect(e.target.files[0]);
    }
  };

  const onButtonClick = () => {
    fileInputRef.current?.click();
  };

  return (
    <div className={styles["upload-container"]}>
      <div 
        className={`${styles["upload-area"]} ${dragActive ? styles["drag-active"] : ""} ${error ? styles["error"] : ""}`}
        onDragEnter={handleDrag}
        onDragLeave={handleDrag}
        onDragOver={handleDrag}
        onDrop={handleDrop}
        onClick={onButtonClick}
      >
        <input
          ref={fileInputRef}
          type="file"
          className={styles["file-input"]}
          onChange={handleChange}
          accept={accept}
          required={required}
        />
        
        {uploadedFileName ? (
          <div className={styles["uploaded-file"]}>
            <span className={styles["file-icon"]}>📄</span>
            <span className={styles["file-name"]}>{uploadedFileName}</span>
          </div>
        ) : (
          <div className={styles["upload-content"]}>
            <div className={styles["upload-icon"]}>📤</div>
            <span className={styles["upload-text"]}>{label}</span>
            <span className={styles["upload-subtext"]}>Click to browse or drag & drop</span>
          </div>
        )}
      </div>
      
      {error && <span className={styles["error-text"]}>{error}</span>}
    </div>
  );
};

export default FileUpload;