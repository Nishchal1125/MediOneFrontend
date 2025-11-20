"use client";

import React, { useState } from "react";
import Image from "next/image";
import styles from "../formIndividual/scss/formIndividual.module.scss";
import { __isMobile, getImage, validateImage } from "@/factory/DIT";
import FormError from "../errorMsg";
import { useToast } from "@/factory/genericAssets/Toast";

type FileUploadFieldProps = {
  label: string;
  name: string;
  setFieldValue: (field: string, value: any) => void;
  accept?: string;
  required?: boolean;
  initialUrl;
};

const FileUploadField: React.FC<FileUploadFieldProps> = ({
  label,
  name,
  setFieldValue,
  accept = ".jpg,.png,.pdf",
  required,
  initialUrl,
}) => {
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(
    initialUrl || null
  );
  const isMobile = __isMobile();
  const showToast = useToast();

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.currentTarget.files?.[0];
    const validated = validateImage(file);

    if (!validated) {
      showToast("Please select a valid file (JPG, PNG, PDF) under 50MB.");
      event.target.value = "";
      return;
    }

    setSelectedFile(validated);
    setPreviewUrl(URL.createObjectURL(validated));
    setFieldValue(name, validated);
  };

  const handleRemove = () => {
    setSelectedFile(null);
    setPreviewUrl(null);
    setFieldValue(name, null);
  };

  return (
    <div className={styles["formFieldContainer"]}>
      <label className={styles["form-label"]}>
        {label}
        {required && <span className={styles["asterisk"]}>*</span>}
      </label>

      {!previewUrl ? (
        <>
          <label htmlFor={name} className={styles["uploadBox"]}>
            <div className={styles["uploadContent"]}>
              <Image
                src={getImage("onboard/uploadFile.svg")}
                alt="Upload"
                width={isMobile ? 40 : 50}
                height={isMobile ? 40 : 50}
              />
              <div className={styles["uploadMsg"]}>
                <span className={styles["click"]}>
                  Click here to upload your {label}
                </span>
                <small className={styles["supported-text"]}>
                  Supported Format: JPG, PNG, PDF
                </small>
              </div>
            </div>
          </label>

          <input
            id={name}
            name={name}
            type="file"
            accept={accept}
            onChange={handleFileChange}
            className={styles["hiddenInput"]}
          />
        </>
      ) : (
        <>
          <label
            htmlFor={name}
            className={`${styles["uploadBox"]} ${styles["uploadContentView"]}`}
          >
            <div className={styles["uploadContent"]}>
              <div className={styles["uploadMsg"]}>
                <div className={styles["uploadCmpt"]}>
                  {selectedFile?.type === "application/pdf" ||
                  previewUrl?.toLowerCase().endsWith(".pdf") ? (
                    <div
                      className={styles["previewPdfContainer"]}
                    >
                      {/* <embed
                        src={previewUrl + "#page=1&zoom=100"}
                        type="application/pdf"
                        className={styles["previewPdf"]}
                      /> */}
                      <Image
                        src={getImage("onboard/pdfIcon.svg")}
                        alt="Logo"
                        width={isMobile ? 60 : 130}
                        height={isMobile ? 86 : 125}
                        onClick={() => window.open(previewUrl || "", "_blank")}
                        style={{ cursor: "pointer" }}
                      />
                    </div>
                  ) : (
                    <img
                      src={previewUrl}
                      alt={`${label} Preview`}
                      className={styles["previewImage"]}
                    />
                  )}
                </div>
              </div>
            </div>
          </label>
          <div className={styles["uploadremove"]}>
            <span className={styles["click"]}>
              {selectedFile ? selectedFile.name : label}
            </span>
            <button
              type="button"
              className={styles["removeBtn"]}
              onClick={handleRemove}
            >
              <u>Remove</u>
            </button>
          </div>
        </>
      )}
      {required && <FormError name={name} />}
    </div>
  );
};

export default FileUploadField;
