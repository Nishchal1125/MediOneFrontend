import React from "react";
import styles from "./scss/FormSelect.module.scss";

interface FormSelectProps {
  placeholder: string;
  value: string;
  onChange: (value: string) => void;
  options: { value: string; label: string }[];
  error?: string;
  required?: boolean;
  disabled?: boolean;
}

const FormSelect: React.FC<FormSelectProps> = ({
  placeholder,
  value,
  onChange,
  options,
  error,
  required = false,
  disabled = false
}) => {
  return (
    <div className={styles["select-container"]}>
      <select
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className={`${styles["form-select"]} ${error ? styles["error"] : ""}`}
        required={required}
        disabled={disabled}
      >
        <option value="" disabled>
          {placeholder}
        </option>
        {options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
      {error && <span className={styles["error-text"]}>{error}</span>}
    </div>
  );
};

export default FormSelect;