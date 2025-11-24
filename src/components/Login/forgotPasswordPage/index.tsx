"use client";
import styles from "./scss/forgotPasswordPage.module.scss";
import { __isMobile, getImage } from "@/factory/DIT";
import { useFormik } from "formik";
import Image from "next/image";
import { useState } from "react";
import * as Yup from "yup";
import { useLoading } from "@/factory/genericAssets/Loader/loadingContext";
import { useToast } from "@/factory/genericAssets/Toast";

const ForgotPasswordPage = ({ setPageName, handleShow, setPhoneNumber }) => {
  const isMobile = __isMobile();
  const { setLoading } = useLoading();
  const showToast = useToast();

  const formik = useFormik({
    initialValues: {
      mobile: "",
    },
    validationSchema: Yup.object({
      mobile: Yup.string()
        .required("Please enter a valid mobile number")
        .matches(/^[0-9]{10}$/, "Please enter a valid 10-digit mobile number"),
    }),
    onSubmit: (values) => {
      setLoading(true);
      // api all for  forgot password 
      setTimeout(() => {
        setLoading(false);
        setPhoneNumber(values.mobile);
        setPageName("CreatePassword");
        showToast("OTP sent successfully!", "success");
      }, 2000);
    },
  });

  return (
    <form className="formStyle" onSubmit={formik.handleSubmit}>
      {!isMobile && (
        <div className={styles["top"]}>
          <Image src={getImage("logo.svg")} alt="" width={74} height={64} />
          <p className={styles["log"]}>Log In</p>
        </div>
      )}

      <div className={styles["middle"]}>
        <p className="fs-5 fw-semibold">Forgot Password?</p>
        <p className={styles["msg"]}>
          If you have forgotten your password, please enter your mobile number to reset it
        </p>

        <div className={styles["inputContainer"]}>
          <span className={styles["icon"]}>
            <Image
              src={getImage("login/phone.svg")}
              alt=""
              width={24}
              height={24}
            />
            <span className={styles["countryCode"]}>+91</span>
          </span>
          <input
            type="text"
            name="mobile"
            className={styles["input"]}
            placeholder="Enter mobile number"
            onChange={(e) => {
              let value = e.target.value.replace(/\D/g, "");
              if (value && value.length > 10) {
                value = value.slice(0, 10);
              }
              formik.setFieldValue("mobile", value);
            }}
            pattern="[0-9]*"
            inputMode="numeric"
            onKeyPress={(e) => {
              if (!/[0-9]/.test(e.key)) {
                e.preventDefault();
              }
              if (formik.values.mobile.length >= 10) {
                e.preventDefault();
              }
            }}
            onBlur={formik.handleBlur}
            value={formik.values.mobile}
          />
        </div>

        {formik.errors.mobile && (
          <div className={styles["err"]}>{formik.errors.mobile}</div>
        )}

        <button type="submit" className={styles["continuebtn"]}>
          Verify
        </button>

        <div className={styles["linkContainer"]}>
          <button
            type="button"
            className={styles["linkBtn"]}
            onClick={() => setPageName("Login")}
          >
            Back to Login
          </button>
        </div>

        {isMobile && (
          <button
            className={styles["skipbtn"]}
            type="button"
            onClick={() => {
              handleShow();
            }}
          >
            Skip
          </button>
        )}
      </div>
    </form>
  );
};

export default ForgotPasswordPage;