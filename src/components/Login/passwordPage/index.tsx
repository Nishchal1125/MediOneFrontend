"use client";
import styles from "./scss/passwordPage.module.scss";
import { __isMobile, getImage } from "@/factory/DIT";
import { useFormik } from "formik";
import Image from "next/image";
import { useState } from "react";
import * as Yup from "yup";
import { useLoading } from "@/factory/genericAssets/Loader/loadingContext";
import { useToast } from "@/factory/genericAssets/Toast";
import { useRouter } from "next/navigation";

const PasswordPage = ({ setPageName, phoneNumber, handleShow, userData }) => {
  const isMobile = __isMobile();
  const { setLoading } = useLoading();
  const showToast = useToast();
  const router = useRouter();

  const formik = useFormik({
    initialValues: {
      password: "",
    },
    validationSchema: Yup.object({
      password: Yup.string()
        .required("Please enter your password")
        .min(6, "Password must be at least 6 characters"),
    }),
    onSubmit: (values) => {
      setLoading(true);
      //  password login API call 
      setTimeout(() => {
        setLoading(false);
        showToast("Login successful!", "success");
        handleShow();
        router.push("/signup");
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
        <p className="fs-5 fw-semibold">Enter Your Password</p>
        <p className={styles["msg"]}>
          You are logging for <strong>{phoneNumber}</strong>
        </p>

        <div className={styles["inputContainer"]}>
          <input
            type="password"
            name="password"
            className={styles["input"]}
            placeholder="Enter your password"
            onChange={formik.handleChange}
            onBlur={formik.handleBlur}
            value={formik.values.password}
          />
        </div>

        {formik.errors.password && (
          <div className={styles["err"]}>{formik.errors.password}</div>
        )}

        <button type="submit" className={styles["continuebtn"]}>
          Verify
        </button>

        <div className={styles["linkContainer"]}>
          <button
            type="button"
            className={styles["linkBtn"]}
            onClick={() => setPageName("ForgotPassword")}
          >
            Forgot Password?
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

export default PasswordPage;