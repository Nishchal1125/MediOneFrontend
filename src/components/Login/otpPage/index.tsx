"use client";
import { deviceFCMTokenApi, LoginApi, OTPVerificationApi } from "@/api/setting";
import { useFormik } from "formik";
import { useEffect, useState } from "react";
import OtpInput from "react-otp-input";
import * as Yup from "yup";
import { DIT_Config } from "@/config";
import styles from "../scss/otpVerify.module.scss";
import {
  __isMobile,
  getCookie,
  getImage,
  removeCookie,
  setCookie,
  showErrorPopup,
} from "@/factory/DIT";
import Image from "next/image";
import { useLoading } from "@/factory/genericAssets/Loader/loadingContext";
import {
  setUserAttributes,
  setUserLogin,
  trackEvent,
} from "@/factory/webengage/webengage";
import {
  eventName,
  userAttributes,
} from "@/factory/webengage/eventNameConstants";
import { useRouter } from "next/navigation";

const OTPPage = ({ handleShow, setPageName, phoneNumber }) => {
  const [seconds, setSeconds] = useState(30);
  const isMobile = __isMobile();
  const { setLoading } = useLoading();
  const router = useRouter();
  const FMCToken = getCookie(DIT_Config.FCM_TOKEN);
  const deviceId = getCookie(DIT_Config.DEVICE_ID);
  const code = getCookie(DIT_Config.COUNTRY_CODE);
  const mobile = getCookie(DIT_Config.MOBILE);

  useEffect(() => {
    if (seconds > 0) {
      setTimeout(() => {
        setSeconds(seconds - 1);
      }, 1000);
    }
  }, [seconds]);

  const resendCode = () => {
    setLoading(true);
    LoginApi({
      country_code: code,
      mobile: mobile,
      login_from: 1,
    })
      .then((res) => {
        if (res?.status_code === 1) {
          // toast.success(res?.message);
        } else {
          // toast.error(res?.message);
        }
      })
      .finally(() => {
        setLoading(false);
      });
  };

  const initialValues = {
    otp: "",
  };

  const formik = useFormik({
    initialValues: initialValues,
    enableReinitialize: true,
    onSubmit: (values) => {
      if (!values.otp) {
        formik.setFieldError("otp", "OTP Required");
        return;
      }
      const payload = {
        otp: values.otp,
      };
      onSubmt(payload);
    },
  });

  const onSubmt = (payload) => {
    setLoading(true);
    OTPVerificationApi(payload)
      .then((res) => {
        if (res?.status_code === 1) {
          if (FMCToken)
            deviceFCMTokenApi({
              deviceId: deviceId,
              deviceType: "W",
              deviceToken: FMCToken,
            });
          setCookie(DIT_Config.TOKEN_NAME, res?.data?.token);
          setCookie(DIT_Config.REFRESH_TOKEN_NAME, res?.data?.refreshToken);
          setUserLogin(`+91${mobile}`);
          setUserAttributes({
            [userAttributes.mobile]: mobile,
          });
          setUserAttributes({
            [userAttributes.fullName]: res?.data?.userInfo?.name?.split(" ")[0],
          });
          setUserAttributes({
            [userAttributes.email]: res?.data?.userInfo?.email,
          });
          trackEvent(eventName.loginClicked, {
            "Mobile no.": Number(mobile),
            OTP: Number(payload?.otp),
            // ref_code: referralCode || "",
          });
          handleShow();
          router.push("/signup");
        } else if (res?.message?.toLowerCase() === "invalid otp") {
          formik.setFieldError("otp", "Invalid OTP");
        } else {
          showErrorPopup();
          // trackEvent(eventName.otpVerify, {
          //   verified: false,
          // });
        }
      })
      .catch((err) => {
        console.log(err);
        showErrorPopup();
      })
      .finally(() => setLoading(false));
  };

  const edit = () => {
    setPageName("Login");
  };

  return (
    <>
      <form
        className={styles["formStyle-otp-cntnr"]}
        onSubmit={formik.handleSubmit}
      >
        <div className={styles["otp-form-innr"]}>
          {!isMobile && (
            <div className={styles["top"]}>
              <Image
                src={getImage("logo.svg")}
                alt="logo"
                width={74}
                height={64}
              />
              <p className={styles["log"]}>Log In</p>
            </div>
          )}
          <div className={styles["middle"]}>
            {isMobile ? (
              <p className={styles["secndry-header"]}>Enter OTP</p>
            ) : (
              <p className={styles["secndry-header"]}>
                Enter the Verification Code Number
              </p>
            )}
            <div className={styles["supportive"]}>
              <div className={styles["supportive-text"]}>
                We have sent you a 6 digit OTP on +91 {phoneNumber}
                {isMobile && (
                  <span className={styles["edit"]} onClick={() => edit()}>
                    {" "}
                    Edit
                    <Image
                      src={getImage("login/editt.svg")}
                      alt="edit"
                      width={15}
                      height={15}
                      className={styles["pencilIcon"]}
                    />
                  </span>
                )}
              </div>
              {!isMobile && (
                <p className={styles["edit"]} onClick={() => edit()}>
                  {" "}
                  Edit{" "}
                  <Image
                    src={getImage("login/editt.svg")}
                    alt="edit"
                    width={15}
                    height={15}
                    className={styles["pencilIcon"]}
                  />
                </p>
              )}
            </div>
          </div>
          <div className={styles["otp-input-prnt"]}>
            <OtpInput
              containerStyle={styles["passcodeWrappr"]}
              value={formik.values.otp}
              onChange={(val) => {
                formik.setFieldValue("otp", val);
                if (val?.length === 6) {
                  onSubmt({ otp: val });
                }
              }}
              inputStyle={
                formik.errors.otp && formik.touched.otp
                  ? `${styles["otpInput"]} ${styles["otp_input_error"]}`
                  : styles["otpInput"]
              }
              numInputs={6}
              separator={<span> </span>}
              keyboardType={"number"}
              shouldAutoFocus={true}
              inputType="tel"
              renderInput={(props) => <input {...props} />}
            />
            {formik.errors.otp && (
              <div className={`text-danger-error ${styles["centerieee"]}`}>
                {" "}
                {formik.errors.otp}
              </div>
            )}
          </div>
        </div>
        <div className={styles["timer-prnt-div"]}>
          <p className={styles["otp-timing"]}>
            <span>00:{seconds > 9 ? seconds : `0${seconds}`}</span>
            <span> sec</span>
          </p>
        </div>
        {!isMobile && (
          <div className={styles["didnot-text-div"]}>
            <p>
              Didn&apos;t receive the OTP?{" "}
              <span
                className={
                  seconds === 0
                    ? styles["ren"]
                    : `${styles["ren"]} ${styles["d-none"]}`
                }
                onClick={() => {
                  resendCode();
                  setSeconds(30);
                }}
              >
                Resend now
              </span>
            </p>
          </div>
        )}
        <div className={styles["btn-top-verify"]}>
          <button className={styles["verify-btn"]} type="submit">
            Continue
          </button>
        </div>
        {isMobile && (
          <div className={styles["didnot-text-div"]}>
            <span
              className={
                seconds === 0
                  ? styles["ren"]
                  : `${styles["ren"]} ${styles["d-none"]}`
              }
              onClick={() => {
                resendCode();
                setSeconds(30);
              }}
            >
              Resend OTP
            </span>
          </div>
        )}
      </form>
    </>
  );
};

export default OTPPage;
