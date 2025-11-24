"use client";
import styles from "./scss/createPasswordPage.module.scss";
import { __isMobile, getImage } from "@/factory/DIT";
import { useFormik } from "formik";
import Image from "next/image";
import { useState } from "react";
import * as Yup from "yup";
import { useLoading } from "@/factory/genericAssets/Loader/loadingContext";
import { useToast } from "@/factory/genericAssets/Toast";

const CreatePasswordPage = ({ setPageName, phoneNumber, handleShow }) => {
  const isMobile = __isMobile();
  const { setLoading } = useLoading();
  const showToast = useToast();

  const formik = useFormik({
    initialValues: {
      password: "",
      confirmPassword: "",
    },
    validationSchema: Yup.object({
      password: Yup.string()
        .required("Please enter new password")
        .min(6, "Password must be at least 6 characters"),
      confirmPassword: Yup.string()
        .required("Please confirm your password")
        .oneOf([Yup.ref("password")], "Passwords must match"),
    }),
    onSubmit: (values) => {
      setLoading(true);
      // api calls  create password 
      setTimeout(() => {
        setLoading(false);
        showToast("Password created successfully!", "success");
        setPageName("Login");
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
        <p className="fs-5 fw-semibold">Create New Password</p>
        <p className={styles["msg"]}>
          Create a new password for your account
        </p>

        <div className={styles["inputContainer"]}>
          <input
            type="password"
            name="password"
            className={styles["input"]}
            placeholder="Enter new password"
            onChange={formik.handleChange}
            onBlur={formik.handleBlur}
            value={formik.values.password}
          />
        </div>

        {formik.errors.password && (
          <div className={styles["err"]}>{formik.errors.password}</div>
        )}

        <div className={styles["inputContainer"]} style={{ marginTop: "16px" }}>
          <input
            type="password"
            name="confirmPassword"
            className={styles["input"]}
            placeholder="Confirm new password"
            onChange={formik.handleChange}
            onBlur={formik.handleBlur}
            value={formik.values.confirmPassword}
          />
        </div>

        {formik.errors.confirmPassword && (
          <div className={styles["err"]}>{formik.errors.confirmPassword}</div>
        )}

        <button type="submit" className={styles["continuebtn"]}>
          Verify
        </button>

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

export default CreatePasswordPage;