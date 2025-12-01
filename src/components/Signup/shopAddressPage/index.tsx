"use client";

import React, { useState } from "react";
import FormInput from "../shared/FormInput";
import FormSelect from "../shared/FormSelect";
import styles from "./scss/shopAddressPage.module.scss";

interface ShopAddressData {
  addressLine1: string;
  addressLine2: string;
  pincode: string;
  state: string;
  city: string;
}

interface ShopAddressPageProps {
  setStep: (step: number) => void;
  formData?: ShopAddressData;
  onDataChange?: (data: ShopAddressData) => void;
}

const ShopAddressPage: React.FC<ShopAddressPageProps> = ({ setStep, formData, onDataChange }) => {
  const [data, setData] = useState<ShopAddressData>(formData || {
    addressLine1: "",
    addressLine2: "",
    pincode: "",
    state: "",
    city: "",
  });

  const [errors, setErrors] = useState<Record<string, string>>({});

  const stateOptions = [
    { value: "delhi", label: "Delhi" },
    { value: "maharashtra", label: "Maharashtra" },
    { value: "gujarat", label: "Gujarat" },
    { value: "rajasthan", label: "Rajasthan" },
    { value: "karnataka", label: "Karnataka" },
    { value: "tamil_nadu", label: "Tamil Nadu" },
    { value: "uttar_pradesh", label: "Uttar Pradesh" },
    { value: "west_bengal", label: "West Bengal" },
  ];

  const updateField = <K extends keyof ShopAddressData>(
    field: K,
    value: ShopAddressData[K]
  ) => {
    const newData = { ...data, [field]: value };
    setData(newData);
    onDataChange?.(newData);
    
    // Clear error for this field
    if (errors[field]) {
      setErrors({ ...errors, [field]: "" });
    }
  };

  const validatePincode = (pincode: string): boolean => {
    const pincodeRegex = /^[1-9][0-9]{5}$/;
    return pincodeRegex.test(pincode);
  };

  const validateForm = (): boolean => {
    const newErrors: Record<string, string> = {};

    // if (!data.addressLine1.trim()) {
    //   newErrors.addressLine1 = "Address Line 1 is required";
    // }

    // if (!data.pincode.trim()) {
    //   newErrors.pincode = "Pincode is required";
    // } else if (!validatePincode(data.pincode)) {
    //   newErrors.pincode = "Please enter a valid 6-digit pincode";
    // }

    // if (!data.state) {
    //   newErrors.state = "Please select state";
    // }

    // if (!data.city.trim()) {
    //   newErrors.city = "City is required";
    // }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleProceed = () => {
    if (validateForm()) {
      setStep(3);
    }
  };

  return (
    <div className={styles["address-page"]}>
      {/* <h3 className={styles["page-title"]}>Shop Address</h3> */}

      <div className={styles["form-content"]}>
        <FormInput
          placeholder="Address Line 1"
          value={data.addressLine1}
          onChange={(value) => updateField("addressLine1", value)}
          error={errors.addressLine1}
          required
        />

        <FormInput
          placeholder="Address Line 2 (Optional)"
          value={data.addressLine2}
          onChange={(value) => updateField("addressLine2", value)}
        />

        <FormInput
          placeholder="Pincode"
          value={data.pincode}
          onChange={(value) => updateField("pincode", value)}
          error={errors.pincode}
          required
        />

        <FormSelect
          placeholder="Select State"
          value={data.state}
          onChange={(value) => updateField("state", value)}
          options={stateOptions}
          error={errors.state}
          required
        />

        <FormInput
          placeholder="City"
          value={data.city}
          onChange={(value) => updateField("city", value)}
          error={errors.city}
          required
        />
      </div>

      <button className={styles["proceed-btn"]} onClick={handleProceed}>
        Proceed
      </button>
    </div>
  );
};

export default ShopAddressPage;
