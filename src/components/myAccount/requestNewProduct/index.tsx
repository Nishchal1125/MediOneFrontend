"use client";
import { useFormik } from "formik";
import * as Yup from "yup";
import styles from "./scss/requestNewProduct.module.scss";
import { newProductRequestApi } from "@/api/setting";
import { trackEvent } from "@/factory/webengage/webengage";
import { eventName } from "@/factory/webengage/eventNameConstants";
import { __isMobile, showErrorPopup } from "@/factory/DIT";
import Modal from "@/factory/genericAssets/Modal/modal";
import { useState } from "react";
import RequestPopUp from "./requestPopup";
import { useLoading } from "@/factory/genericAssets/Loader/loadingContext";

const RequestNewProduct = () => {
  const [show, setShow] = useState(false);
  const [hasSubmitted, setHasSubmitted] = useState(false);
  const { setLoading } = useLoading();

  const isMobile = __isMobile();

  const initialValues = {
    productName: "",
    about: "",
  };

  const handleClose = () => {
    setShow(false);
    formik.resetForm();
    setHasSubmitted(false);
  };

  const formik = useFormik({
    initialValues: initialValues,
    validationSchema: Yup.object({
      productName: Yup.string().required("Required"),
    }),
    enableReinitialize: true,
    onSubmit: (values) => {
      if (hasSubmitted) return;
      setHasSubmitted(true);
      setLoading(true);
      const payload = {
        product_name: values.productName,
        description: values.about,
      };

      newProductRequestApi(payload)
        .then((res) => {
          if (res?.status_code === 1) {
            trackEvent(eventName.requestNewProduct, {
              "Product Name": values.productName || "",
              Details: values.about || "",
            });
            setShow(true);
          } else {
            showErrorPopup("Unable to request new product");
            setHasSubmitted(false);
          }
        })
        .catch(() => {
          showErrorPopup();
          setHasSubmitted(false);
        })
        .finally(() => setLoading(false));
    },
  });

  const isDisabled = formik.values.productName === "" || hasSubmitted;

  return (
    <div className={styles["formContainer"]}>
      <div>
        <h3 className={styles["formHeading"]}>Request New Product</h3>
        <p className={styles["formDesc"]}>
          Tell us if you can&apos;t found a product and we will add it to the
          shop as soon as possible.
        </p>
      </div>
      <form onSubmit={formik.handleSubmit}>
        <div>
          <label className={styles["formLabel"]}>
            Product Name<span className={styles["requiredSign"]}>*</span>
          </label>
        </div>
        <div className={styles["formGroup"]}>
          <input
            type="text"
            placeholder="Eg. Amul Cheese"
            className={styles["formInput"]}
            {...formik.getFieldProps("productName")}
          />
          {/* {formik.errors.productName && formik.touched.productName && (
            <div className="text-danger">{formik.errors.productName}</div>
          )} */}
        </div>
        <div>
          <label className={styles["formLabel"]}>
            Tell us more about the product (Optional)
          </label>
        </div>
        <div>
          <input
            type="text"
            placeholder="Add Brand name, Package Size, Price"
            className={styles["formInput"]}
            {...formik.getFieldProps("about")}
          />
        </div>
        {isMobile ? (
          <div className={styles["btn-container"]}>
            <button
              type="submit"
              disabled={isDisabled}
              className={`${styles["submitButton"]} ${
                isDisabled ? styles["buttonDisabled"] : styles["buttonActive"]
              }`}
            >
              Submit Request
            </button>
          </div>
        ) : (
          <button
            type="submit"
            disabled={isDisabled}
            className={`${styles["submitButton"]} ${
              isDisabled ? styles["buttonDisabled"] : styles["buttonActive"]
            }`}
          >
            Submit Request
          </button>
        )}

        {show && (
          <Modal
            isOpen={show}
            onClose={handleClose}
            isCloseActive={true}
            maxWidthClass="modal-content-variable-width"
            isCenter={false}
          >
            <RequestPopUp />
          </Modal>
        )}
      </form>
    </div>
  );
};

export default RequestNewProduct;
