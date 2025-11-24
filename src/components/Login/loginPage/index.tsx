/* eslint-disable no-unused-vars */
"use client";

import styles from "./scss/loginPage.module.scss";
import { LoginApi } from "@/api/setting";
import { DIT_Config } from "@/config";
import { __isMobile, getImage, setCookie, showErrorPopup } from "@/factory/DIT";
import { useLoading } from "@/factory/genericAssets/Loader/loadingContext";
import { useToast } from "@/factory/genericAssets/Toast";
import { eventName } from "@/factory/webengage/eventNameConstants";
import { trackEvent } from "@/factory/webengage/webengage";
import { useFormik } from "formik";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, useEffect } from "react";
import * as Yup from "yup";

const LoginPage = ({ setPageName, setPhoneNumber, handleShow }) => {
  const [showReferral, setShowReferral] = useState(false);
  const [captcha, setCaptcha] = useState("");
  const [captchaError, setCaptchaError] = useState("");
  const [captchaVerified, setCaptchaVerified] = useState(false);
  const [register, setRegister] = useState(false);
  const isMobile = __isMobile();
  const { push } = useRouter();
  const { setLoading } = useLoading();
  const showToast = useToast();

  const generateCaptcha = () => {
    const chars = "ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnpqrstuvwxyz123456789";
    let result = "";
    for (let i = 0; i < 6; i++) {
      result += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    setCaptcha(result);
    setCaptchaError("");
    setCaptchaVerified(false);
  };

  useEffect(() => {
    generateCaptcha();
  }, []);

  const loginAPICheck = (phone, country) => {
    setLoading(true);
    const payload = {
      country_code: country,
      mobile: phone,
      login_from: 1,
    };
    LoginApi(payload)
      .then((res) => {
        if (!res?.data?.register) {
          setShowReferral(true);
          setRegister(false);
          // setLocalStorage(DIT_Config.NEW_USER, "true");
        } else {
          setCookie(DIT_Config.COUNTRY_CODE, country);
          setCookie(DIT_Config.MOBILE, phone);
          setCookie(DIT_Config.VERIFY, res?.data?.token);
          setShowReferral(false);
          setRegister(true);
          trackEvent(eventName.mobileEntered, {
            "Mobile no.": phone,
            "existing user/new user": res?.data?.register,
          });
          // if (res?.status_code === 1) {
          // }
        }
      })
      .catch(() => showErrorPopup())
      .finally(() => setLoading(false));
  };

  const formik = useFormik({
    initialValues: {
      countryCode: "+91",
      mobile: "",
      referral: "",
      consent: true,
      captchaInput: "",
    },
    validationSchema: Yup.object({
      mobile: Yup.string()
        .required("Please enter a valid mobile number first.")
        .matches(/^[0-9]{10}$/, "Please enter a valid 10-digit mobile number"),
      // captchaInput: Yup.string().required("Enter captcha."),
    }),
    onSubmit: (values) => {
      // if (!captchaVerified) {
      // setCaptchaError("Please verify captcha before continuing.");
      // return;
      // }

      const payload = {
        country_code: values.countryCode,
        mobile: values.mobile,
        login_from: 1,
        referral_code: values.referral || null,
      };

      if (!values.consent) {
        showToast("Please accept the T&C's to continue");
        return null;
      }

      if (register) {
        setPhoneNumber(values.mobile);
        setPageName("OTP");
      } else {
        setLoading(true);
        LoginApi(payload)
          .then((res) => {
            if (res?.status_code === 1) {
              setCookie(DIT_Config.COUNTRY_CODE, values.countryCode);
              setCookie(DIT_Config.MOBILE, values.mobile);
              setCookie(DIT_Config.VERIFY, res?.data?.token);
              setPageName("OTP");
              setPhoneNumber(values.mobile);
            } else if (res?.status_code === 0) {
              showErrorPopup(res?.message || "Invalid Referral Code");
            }
          })
          .catch(() => showErrorPopup())
          .finally(() => setLoading(false));
      }
    },
    validateOnChange: false,
    validateOnBlur: false,
  });

  const handleVerifyCaptcha = async () => {
    await formik.validateField("mobile");

    if (!formik.values.mobile || formik.errors.mobile) {
      formik.setFieldError(
        "mobile",
        "Please enter a valid mobile number first."
      );
      return;
    }

    if (formik.values.captchaInput === captcha) {
      setCaptchaVerified(true);
      setCaptchaError("");
      if (showReferral && !formik.values.referral) {
        formik.setFieldValue("referral", "");
        setShowReferral(false);
      }
    } else {
      setCaptchaVerified(false);
      setCaptchaError("Invalid Captcha");
    }
  };

  return (
    <form className="formStyle" onSubmit={formik.handleSubmit}>
      {!isMobile && (
        <div className={styles["top"]}>
          <Image src={getImage("logo.svg")} alt="" width={74} height={64} />
          <p className={styles["log"]}>Log In</p>
        </div>
      )}

      <div className={styles["middle"]}>
        <p className="fs-5 fw-semibold">Enter Mobile Number</p>
        <p className={styles["msg"]}>
          OTP will be sent to this number for verification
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

              if (value && value.startsWith("91") && value.length > 10) {
                value = value.slice(-10);
              }

              if (value && value.length > 10) {
                value = value.slice(0, 10);
              }

              formik.setFieldValue("mobile", value);

              if (value.length === 10) {
                loginAPICheck(value, "+91");
              } else {
                setShowReferral(false);
                setRegister(false);
              }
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
            disabled={captchaVerified}
            value={formik.values.mobile}
          />
        </div>

        {formik.errors.mobile && (
          <div className={styles["err"]}>{formik.errors.mobile}</div>
        )}
        {/*
{!showReferral && !captchaVerified && (
<div className={styles["refferal"]}>
<p
className={styles["referaltext"]}
onClick={() => setShowReferral(true)}
>
Have a referral code?
</p>
</div>
)} */}

        {showReferral && (
          <div className={styles["referralCntr"]}>
            <label className={styles["referralCode"]}>Referral Code</label>
            <input
              type="text"
              name="referral"
              className={styles["inputRefr"]}
              placeholder="Enter referral code"
              onChange={formik.handleChange}
              onBlur={formik.handleBlur}
              disabled={captchaVerified}
              value={formik.values.referral}
            />
          </div>
        )}

        {/* {!captchaVerified ? (
<div className={styles["captchaContainer"]}>
<div className={styles["captcha-refresh-box"]}>
<div className={styles["captchaBox"]}>{captcha}</div>
<p className={styles["refresh"]} onClick={generateCaptcha}>
<span>
<Image
src={getImage("login/refresh.svg")}
alt=""
width={12}
height={15}
/>
</span>
Refresh
</p>
</div>
<div className={styles["verify-box"]}>
<div className={styles["verify-input-error"]}>
<input
type="text"
name="captchaInput"
className={styles["captchaInput"]}
placeholder="Enter Captcha"
onChange={formik.handleChange}
onBlur={formik.handleBlur}
value={formik.values.captchaInput}
/>
{captchaError && (
<div className={styles["error-div"]}>
<Image
src={getImage("login/error.svg")}
alt=""
width={16}
height={16}
/>
<div className="text-danger">{captchaError}</div>
</div>
)}
</div>
<button
type="button"
className={styles["verifyBtn"]}
disabled={!formik.values.mobile || !!formik.errors.mobile}
onClick={handleVerifyCaptcha}
>
Verify
</button>
</div>
</div>
) : (
<div className={styles["tick"]}>
<Image
src={getImage("login/tickk.svg")}
alt=""
width={18}
height={18}
/>
<div className="text-success">Captcha verified successfully</div>
</div>
)} */}

        <div className={styles["consent"]}>
          <input
            type="checkbox"
            id="consent"
            className={styles["consent-tick"]}
            checked={formik.values.consent}
            onChange={formik.handleChange}
          />
          <label htmlFor="consent" className={styles["consent-text"]}>
            I accept that I have read & understood the{" "}
            <Link href="/terms-conditions">T&C&apos;s</Link> and{" "}
            <Link href="/privacy-policy">Privacy Policy</Link>.
          </label>
        </div>

        <button type="submit" className={styles["continuebtn"]}>
          Login with Otp
        </button>
        
        <div className={styles["linkContainer"]}>
          <button
            type="button"
            className={styles["linkBtn"]}
            onClick={() => {
              if (formik.values.mobile && !formik.errors.mobile) {
                setPhoneNumber(formik.values.mobile);
                setPageName("Password");
              } else {
                formik.setFieldError("mobile", "Please enter a valid mobile number first");
              }
            }}
          >
            Login with Password
          </button>
        </div>
        {isMobile && (
          <button
            className={styles["skipbtn"]}
            type="button"
            onClick={() => {
              handleShow();
              trackEvent(eventName.loginSkip, {});
              // push("/");
            }}
          >
            Skip
          </button>
        )}
      </div>
    </form>
  );
};

export default LoginPage;
