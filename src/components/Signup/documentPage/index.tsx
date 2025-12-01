"use client";

import React, { useState } from "react";
import FormInput from "../shared/FormInput";
import FormSelect from "../shared/FormSelect";
import FileUpload from "../shared/FileUpload";
import styles from "./scss/documentPage.module.scss";

interface DocumentData {
  firmShopType: string;
  firmShopName: string;
  firmShopContactNo: string;
  firmShopEmail: string;
  ownerName: string;
  panNo: string;
  hasGst: string;
  gstNo?: string;
  gstCertificate: File | null;
}

interface DocumentPageProps {
  setStep: (step: number) => void;
  formData?: DocumentData;
  onDataChange?: (data: DocumentData) => void;
  onComplete?: () => void;
}

const DocumentPage: React.FC<DocumentPageProps> = ({ setStep, formData, onDataChange, onComplete }) => {
  const [data, setData] = useState<DocumentData>(formData || {
    firmShopType: "",
    firmShopName: "",
    firmShopContactNo: "",
    firmShopEmail: "",
    ownerName: "",
    panNo: "",
    hasGst: "",
    gstNo: "",
    gstCertificate: null,
  });

  const [errors, setErrors] = useState<Record<string, string>>({});

  const firmShopTypeOptions = [
    { value: "proprietor", label: "Proprietor" },
    { value: "partner", label: "Partner" },
    { value: "pvt_ltd", label: "Pvt Ltd." },
  ];

  const gstOptions = [
    { value: "yes", label: "Yes" },
    { value: "no", label: "No" },
  ];

  const updateField = <K extends keyof DocumentData>(
    field: K,
    value: DocumentData[K]
  ) => {
    const newData = { ...data, [field]: value };
    setData(newData);
    onDataChange?.(newData);
    
    // Clear error for this field
    if (errors[field]) {
      setErrors({ ...errors, [field]: "" });
    }
  };

  const validateEmail = (email: string): boolean => {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
  };

  const validatePhone = (phone: string): boolean => {
    const phoneRegex = /^[6-9]\d{9}$/;
    return phoneRegex.test(phone);
  };

  const validatePAN = (pan: string): boolean => {
    const panRegex = /^[A-Z]{5}[0-9]{4}[A-Z]{1}$/;
    return panRegex.test(pan);
  };

  const validateGST = (gst: string): boolean => {
    const gstRegex = /^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z]{1}[1-9A-Z]{1}Z[0-9A-Z]{1}$/;
    return gstRegex.test(gst);
  };

  const validateForm = (): boolean => {
    const newErrors: Record<string, string> = {};

    // if (!data.firmShopType) {
    //   newErrors.firmShopType = "Please select firm/shop type";
    // }

    // if (!data.firmShopName.trim()) {
    //   newErrors.firmShopName = "Firm/Shop name is required";
    // }

    // if (!data.firmShopContactNo.trim()) {
    //   newErrors.firmShopContactNo = "Contact number is required";
    // } else if (!validatePhone(data.firmShopContactNo)) {
    //   newErrors.firmShopContactNo = "Please enter a valid 10-digit mobile number";
    // }

    // if (!data.firmShopEmail.trim()) {
    //   newErrors.firmShopEmail = "Email is required";
    // } else if (!validateEmail(data.firmShopEmail)) {
    //   newErrors.firmShopEmail = "Please enter a valid email address";
    // }

    // if (!data.ownerName.trim()) {
    //   newErrors.ownerName = "Owner name is required";
    // }

    // if (!data.panNo.trim()) {
    //   newErrors.panNo = "PAN number is required";
    // } else if (!validatePAN(data.panNo.toUpperCase())) {
    //   newErrors.panNo = "Please enter a valid PAN number (e.g., ABCDE1234F)";
    // }

    // if (!data.hasGst) {
    //   newErrors.hasGst = "Please select GST option";
    // }

    // if (data.hasGst === "yes") {
    //   if (!data.gstNo?.trim()) {
    //     newErrors.gstNo = "GST number is required";
    //   } else if (!validateGST(data.gstNo.toUpperCase())) {
    //     newErrors.gstNo = "Please enter a valid GST number";
    //   }

    //   if (!data.gstCertificate) {
    //     newErrors.gstCertificate = "Please upload GST certificate";
    //   }
    // }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleFinish = () => {
    if (validateForm()) {
      onComplete?.();
    }
  };

  return (
    <div className={styles["document-page"]}>
      {/* <h3 className={styles["page-title"]}>Add Documents</h3> */}

      <div className={styles["form-content"]}>
        <div className={styles["section"]}>
          <h4 className={styles["section-title"]}>Select Firm/Shop Type</h4>
          <div className={styles["radio-group"]}>
            {firmShopTypeOptions.map((option) => (
              <label key={option.value} className={styles["radio-option"]}>
                <input
                  type="radio"
                  name="firmShopType"
                  value={option.value}
                  checked={data.firmShopType === option.value}
                  onChange={(e) => updateField("firmShopType", e.target.value)}
                />
                <span className={styles["radio-label"]}>{option.label}</span>
              </label>
            ))}
          </div>
          {errors.firmShopType && (
            <span className={styles["error-text"]}>{errors.firmShopType}</span>
          )}
        </div>

        <FormInput
          placeholder="Firm/Shop Name"
          value={data.firmShopName}
          onChange={(value) => updateField("firmShopName", value)}
          error={errors.firmShopName}
          required
        />

        <FormInput
          placeholder="Firm/Shop Contact No"
          value={data.firmShopContactNo}
          onChange={(value) => updateField("firmShopContactNo", value)}
          error={errors.firmShopContactNo}
          type="tel"
          required
        />

        <FormInput
          placeholder="Firm/Shop Email"
          value={data.firmShopEmail}
          onChange={(value) => updateField("firmShopEmail", value)}
          error={errors.firmShopEmail}
          type="email"
          required
        />

        <FormInput
          placeholder="Owner Name"
          value={data.ownerName}
          onChange={(value) => updateField("ownerName", value)}
          error={errors.ownerName}
          required
        />

        <FormInput
          placeholder="PAN No."
          value={data.panNo}
          onChange={(value) => updateField("panNo", value.toUpperCase())}
          error={errors.panNo}
          required
        />

        <div className={styles["section"]}>
          <h4 className={styles["section-title"]}>Do you have a GST Number?</h4>
          <div className={styles["radio-group"]}>
            {gstOptions.map((option) => (
              <label key={option.value} className={styles["radio-option"]}>
                <input
                  type="radio"
                  name="hasGst"
                  value={option.value}
                  checked={data.hasGst === option.value}
                  onChange={(e) => updateField("hasGst", e.target.value)}
                />
                <span className={styles["radio-label"]}>{option.label}</span>
              </label>
            ))}
          </div>
          {errors.hasGst && (
            <span className={styles["error-text"]}>{errors.hasGst}</span>
          )}
        </div>

        {data.hasGst === "yes" && (
          <>
            <FormInput
              placeholder="GST No."
              value={data.gstNo || ""}
              onChange={(value) => updateField("gstNo", value.toUpperCase())}
              error={errors.gstNo}
              required
            />

            <FileUpload
              label="Upload GST Certificate"
              accept="image/*,.pdf"
              onFileSelect={(file) => updateField("gstCertificate", file)}
              error={errors.gstCertificate}
              uploadedFileName={data.gstCertificate?.name}
              required
            />
          </>
        )}
      </div>

      <button className={styles["proceed-btn"]} onClick={handleFinish}>
        Proceed
      </button>
    </div>
  );
};

export default DocumentPage;
