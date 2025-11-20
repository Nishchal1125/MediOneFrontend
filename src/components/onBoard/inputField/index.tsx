import { Field } from "formik";
import styles from "../formIndividual/scss/formIndividual.module.scss";
import FormError from "../errorMsg";

const ValueField = ({ value, id, placeholder, required}) => {
  return (
    <>
      <div className={styles["formFieldContainer"]}>
        <label className={styles["form-label"]}>
          {value}
          {required && <span className={styles["asterisk"]}>*</span>}
        </label>
        <Field
          type="text"
          name={id}
          placeholder={placeholder}
          className={styles["formInput"]}
        />
        <FormError name={id} />
      </div>
    </>
  );
};

export default ValueField;
