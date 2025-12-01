"use client";

import React, { useState } from "react";
import FormInput from "../shared/FormInput";
import FormSelect from "../shared/FormSelect";
import FileUpload from "../shared/FileUpload";
import styles from "./scss/signupPage.module.scss";

interface BusinessDetailsData {
  businessName: string;
  businessType: string;
  drugLicense: File | null;
  drugLicenseNumber: string;
  dlExpirationDate: string;
  shopImage: File | null;
}

interface SignupPageProps {
  setStep: (step: number) => void;
  formData?: BusinessDetailsData;
  onDataChange?: (data: BusinessDetailsData) => void;
}

const SignupPage: React.FC<SignupPageProps> = ({ setStep, formData, onDataChange }) => {
  const [data, setData] = useState<BusinessDetailsData>(formData || {
    businessName: "",
    businessType: "",
    drugLicense: null,
    drugLicenseNumber: "",
    dlExpirationDate: "",
    shopImage: null,
  });

  const [errors, setErrors] = useState<Record<string, string>>({});

  const businessTypeOptions = [
    { value: "pharmacy", label: "Pharmacy" },
    { value: "medical_store", label: "Medical Store" },
    { value: "clinic", label: "Clinic" },
    { value: "hospital", label: "Hospital" },
    { value: "wholesale", label: "Wholesale Distributor" },
  ];

  const updateField = <K extends keyof BusinessDetailsData>(
    field: K,
    value: BusinessDetailsData[K]
  ) => {
    const newData = { ...data, [field]: value };
    setData(newData);
    onDataChange?.(newData);
    
    // Clear error for this field
    if (errors[field]) {
      setErrors({ ...errors, [field]: "" });
    }
  };

  const validateForm = (): boolean => {
    const newErrors: Record<string, string> = {};

    // if (!data.businessType) {
    //   newErrors.businessType = "Please select business type";
    // }

    // if (!data.drugLicenseNumber.trim()) {
    //   newErrors.drugLicenseNumber = "Drug license number is required";
    // }

    // if (!data.dlExpirationDate) {
    //   newErrors.dlExpirationDate = "DL expiration date is required";
    // }

    // if (!data.drugLicense) {
    //   newErrors.drugLicense = "Please upload drug license";
    // }

    // if (!data.shopImage) {
    //   newErrors.shopImage = "Please upload shop image";
    // }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleProceed = () => {
    if (validateForm()) {
      setStep(2);
    }
  };

  return (
    <div className={styles["signup-page"]}>
      {/* <h3 className={styles["page-title"]}>Business Details</h3> */}

      <div className={styles["form-content"]}>
        <FormSelect
          placeholder="Business Type"
          value={data.businessType}
          onChange={(value) => updateField("businessType", value)}
          options={businessTypeOptions}
          error={errors.businessType}
          // required
        />
        
        <div className={styles["section-label"]}>Drug License</div>
        <FormInput
          placeholder="Drug License Number"
          value={data.drugLicenseNumber}
          onChange={(value) => updateField("drugLicenseNumber", value)}
          error={errors.drugLicenseNumber}
          // required
        />
        
        <FormInput
          placeholder="DL Expiration Date"
          value={data.dlExpirationDate}
          onChange={(value) => updateField("dlExpirationDate", value)}
          error={errors.dlExpirationDate}
          type="date"
          // required
        />
        
        <FileUpload
          label="Upload Drug License"
          accept="image/*,.pdf"
          onFileSelect={(file) => updateField("drugLicense", file)}
          error={errors.drugLicense}
          uploadedFileName={data.drugLicense?.name}
          // required
        />

        <div className={styles["section-label"]}>Shop Image</div>
        <FileUpload
          label="Upload Shop Image"
          accept="image/*"
          onFileSelect={(file) => updateField("shopImage", file)}
          error={errors.shopImage}
          uploadedFileName={data.shopImage?.name}
          // required
        />
      </div>

      <button className={styles["proceed-btn"]} onClick={handleProceed}>
        Proceed
      </button>
    </div>
  );
};

export default SignupPage;
