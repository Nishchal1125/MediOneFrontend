import React from "react";
import styles from "./scss/FormInput.module.scss";

interface FormInputProps {
  placeholder: string;
  value: string;
  onChange: (value: string) => void;
  error?: string;
  required?: boolean;
  type?: "text" | "email" | "tel" | "date";
  disabled?: boolean;
}

const FormInput: React.FC<FormInputProps> = ({
  placeholder,
  value,
  onChange,
  error,
  required = false,
  type = "text",
  disabled = false
}) => {
  return (
    <div className={styles["input-container"]}>
      <input
        type={type}
        placeholder={placeholder}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className={`${styles["form-input"]} ${error ? styles["error"] : ""}`}
        required={required}
        disabled={disabled}
      />
      {error && <span className={styles["error-text"]}>{error}</span>}
    </div>
  );
};

export default FormInput;