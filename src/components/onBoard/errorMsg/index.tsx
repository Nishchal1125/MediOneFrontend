import { ErrorMessage } from "formik";
import styles from "../formIndividual/scss/formIndividual.module.scss";

type FormErrorProps = {
  name: string;
};

const FormError = ({ name }: FormErrorProps) => (
  <ErrorMessage
    name={name}
    component="div"
    className={styles["errorText"]}
  />
);

export default FormError;
