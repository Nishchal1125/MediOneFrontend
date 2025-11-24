"use client";
import styles from "./scss/login.module.scss";
import Modal from "@/factory/genericAssets/Modal/modal";
import { __isMobile, getImage } from "@/factory/DIT";
import Image from "next/image";
import LoginPage from "./loginPage";
import OTPPage from "./otpPage";
import PasswordPage from "./passwordPage/index";
import ForgotPasswordPage from "./forgotPasswordPage/index";
import CreatePasswordPage from "./createPasswordPage/index";
import { useState } from "react";

const LoginModal = ({ isOpen, handleShow, pageName, setPageName }) => {
  const [phoneNumber, setPhoneNumber] = useState();
  const [userData, setUserData] = useState({});
  const isMobile = __isMobile();

  return (
    <>
      <Modal
        isOpen={isOpen}
        onClose={handleShow}
        isCloseActive={isMobile ? false : true}
        maxWidthClass="modal-content-login-width"
        isCenter={false}
      >
        <div className={isMobile ? styles["mweb-login-handle"] : ""}>
          {isMobile ? (
            <Image
              src={getImage("login/mweb_login.svg")}
              alt=""
              fill
              className="position-relative w-100"
            />
          ) : (
            <></>
          )}
          <div className={styles["loginForm-cntnr"]}>
            <div className={styles["login-innr"]}>
              {!isMobile && (
                <Image
                  src={getImage("login/login.svg")}
                  alt=""
                  width={390}
                  height={520}
                  className="position-relative"
                />
              )}

              {pageName === "Login" ? (
                <LoginPage
                  setPageName={setPageName}
                  handleShow={handleShow}
                  setPhoneNumber={setPhoneNumber}
                />
              ) : pageName === "OTP" ? (
                <OTPPage
                  handleShow={handleShow}
                  setPageName={setPageName}
                  phoneNumber={phoneNumber}
                />
              ) : pageName === "Password" ? (
                <PasswordPage
                  setPageName={setPageName}
                  handleShow={handleShow}
                  phoneNumber={phoneNumber}
                  userData={userData}
                />
              ) : pageName === "ForgotPassword" ? (
                <ForgotPasswordPage
                  setPageName={setPageName}
                  handleShow={handleShow}
                  setPhoneNumber={setPhoneNumber}
                />
              ) : pageName === "CreatePassword" ? (
                <CreatePasswordPage
                  setPageName={setPageName}
                  handleShow={handleShow}
                  phoneNumber={phoneNumber}
                />
              ) : (
                <></>
              )}
            </div>
          </div>
        </div>
      </Modal>
    </>
  );
};

export default LoginModal;