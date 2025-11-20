"use client";
import {
  unreadCountCustomerNotificationsApi,
  walletHistoryApi,
} from "@/api/setting";
import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import { DIT_Config } from "@/config";
import styles from "../scss/profile.module.scss";
import { getCookie, getImage, showErrorPopup } from "@/factory/DIT";
import LoginModal from "@/components/Login";
import SignupModal from "@/components/Signup";

import Modal from "@/factory/genericAssets/Modal/modal";
import LogoutConfirmationPopUp from "@/components/logoutConfirmationPopUp";
import HeaderCartIcon from "../headerCartIcon";
import Support from "@/components/myAccount/support";
import { useDataStore } from "@/api/store/store";
import { trackEvent } from "@/factory/webengage/webengage";
import { eventName } from "@/factory/webengage/eventNameConstants";

type ProfileTypeProps = {
  isMobile: boolean;
};

const Profile = ({ isMobile }: ProfileTypeProps) => {
  const deviceId = getCookie(DIT_Config.DEVICE_ID);
  const token = getCookie(DIT_Config.TOKEN_NAME);
  const outletId = getCookie(DIT_Config.CUSTOMER_OUTLET_ID);
  const [show, setShow] = useState(false);
  const [walletCount, setWalletCount] = useState(false);
  const [profileDropdown, setProfileDropdown] = useState(false);
  const [modalName, setModalName] = useState("");
  const [pageName, setPageName] = useState("");
  const notificationCount = useDataStore((store) => store?.NotificationCounter);
  const { setNotificationCount } = useDataStore();

  const handleShow = () => {
    setShow(false);
  };

  useEffect(() => {
    if (token && outletId) {
      walletHistoryApi({})
        .then((res) => {
          if (res?.status_code === 1 && res?.data?.wallet?.balance > 0)
            setWalletCount(true);
          else setWalletCount(false);
        })
        .catch((err) => {
          console.log(err);
          setWalletCount(false);
        });

      unreadCountCustomerNotificationsApi()
        .then((res) => {
          if (res?.status_code === 1) {
            setNotificationCount(res?.data);
          }
        })
        .catch(() => showErrorPopup());
    }
  }, [token, deviceId, outletId]);

  return (
    <>
      <div className={styles["flexing-profile_items"]}>
        <HeaderCartIcon isMobile={isMobile} />
        {token && !isMobile ? (
          <Link
            href={"/wallet"}
            className={styles["profile_position-relative"]}
            onClick={() => trackEvent(eventName.walletClicked, {})}
          >
            {walletCount ? (
              <Image
                src={getImage("header/walletFilled.svg")}
                alt=""
                quality={100}
                priority
                width={50}
                height={50}
              />
            ) : (
              <Image
                src={getImage("header/walletUnFilled.svg")}
                alt=""
                quality={100}
                priority
                width={50}
                height={50}
              />
            )}
          </Link>
        ) : (
          <></>
        )}
        
        {!isMobile ? (
          <>
            {!token ? (
              <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
    {/* LOGIN */}
    <div
      className={styles["loginBtn1"]}
      onClick={() => {
        setModalName("Login");
        setPageName("Login");
        setShow(true);
      }}
      role="button"
    >
      <button className={styles["login-btn-desk"]}>
        <div className={styles["login-icon"]}>
          <Image
            src={getImage("header/loginIcon.svg")}
            alt=""
            quality={100}
            priority
            width={16}
            height={16}
          />
        </div>
        <span className={styles["whiteText"]}>Login</span>
      </button>
    </div>

    {/* SIGNUP */}
    <div
      className={styles["loginBtn1"]}
      onClick={() => {
        setModalName("Signup");

        setShow(true);
      }}
      role="button"
    >
      <button className={styles["login-btn-desk"]}>
        <div className={styles["login-icon"]}>
          <Image
            src={getImage("header/loginIcon.svg")}
            alt=""
            quality={100}
            priority
            width={16}
            height={16}
          />
        </div>
        <span className={styles["whiteText"]}>Signup</span>
      </button>
    </div>
  </div>
            ) : (
              <>
                <div
                  className={styles["profile_position-drop"]}
                  onMouseEnter={() => {
                    setProfileDropdown(true);
                  }}
                  onMouseLeave={() => setProfileDropdown(false)}
                >
                  <div className={styles["profileBtn"]}>
                    <div className={styles["button_user_profile"]}>
                      <div>
                        <Image
                          src={getImage("header/loginIcon.svg")}
                          alt=""
                          quality={100}
                          priority
                          width={16}
                          height={16}
                          className="d-block"
                        />
                      </div>
                      User
                      <div>
                        <svg
                          width="12"
                          height="7"
                          viewBox="0 0 12 7"
                          fill="none"
                          className="d-block"
                        >
                          <path
                            d="M6.59168 4.17199C6.51421 4.2501 6.42204 4.31209 6.32049 4.3544C6.21894 4.39671 6.11002 4.41849 6.00001 4.41849C5.89 4.41849 5.78108 4.39671 5.67953 4.3544C5.57798 4.31209 5.48581 4.2501 5.40834 4.17199L1.59168 0.346991C1.51421 0.268885 1.42204 0.206889 1.32049 0.164581C1.21894 0.122274 1.11002 0.100493 1.00001 0.100493C0.889999 0.100493 0.781078 0.122274 0.679528 0.164581C0.577979 0.206889 0.485812 0.268885 0.408342 0.346992C0.253133 0.503127 0.166015 0.714337 0.166015 0.934492C0.166015 1.15465 0.253133 1.36586 0.408342 1.52199L4.23334 5.34699C4.70209 5.81516 5.33751 6.07812 6.00001 6.07812C6.66251 6.07812 7.29792 5.81516 7.76668 5.34699L11.5917 1.52199C11.7456 1.36677 11.8324 1.15727 11.8333 0.938658C11.834 0.828986 11.813 0.720266 11.7715 0.618735C11.73 0.517204 11.6689 0.424858 11.5917 0.346991C11.5142 0.268884 11.422 0.206888 11.3205 0.164581C11.2189 0.122273 11.11 0.100492 11 0.100492C10.89 0.100492 10.7811 0.122273 10.6795 0.164581C10.578 0.206888 10.4858 0.268884 10.4083 0.346991L6.59168 4.17199Z"
                            fill="#111111"
                          />
                        </svg>
                      </div>
                    </div>
                  </div>

                  {profileDropdown && (
                    <div className={styles["profile-dropdown"]}>
                      <Link
                        href="/myaccount"
                        className={styles["profile-flexing"]}
                      >
                        <div className={styles["myacc_items_img"]}>
                          <Image
                            src={getImage("header/myProfile/myAccount.svg")}
                            alt=""
                            quality={100}
                            priority
                            width={16}
                            height={16}
                          />
                        </div>
                        <div className={styles["myacc_items"]}>My Account</div>
                      </Link>
                      <Link
                        href="/wishlist"
                        className={styles["profile-flexing"]}
                        onClick={() =>
                          trackEvent(eventName.wishlistClicked, {})
                        }
                      >
                        <div className={styles["myacc_items_img"]}>
                          <Image
                            src={getImage("header/myProfile/wishlist.svg")}
                            alt=""
                            quality={100}
                            priority
                            width={16}
                            height={16}
                          />
                        </div>
                        <div className={styles["myacc_items"]}>Wishlist</div>
                      </Link>
                      <Link
                        href="/notification"
                        className={`${styles["profile-flexing"]}`}
                      >
                        <div
                          className={`${styles["profile_position-relative"]} ${styles["myacc_items_img"]}`}
                        >
                          <Image
                            src={getImage("notification.svg")}
                            alt="notification"
                            quality={100}
                            priority
                            width={24}
                            height={24}
                          />
                          {notificationCount > 0 ? (
                            <span className={styles["notiCount"]}>
                              {notificationCount > 9 ? "9+" : notificationCount}
                            </span>
                          ) : (
                            <></>
                          )}
                        </div>
                        <div className={styles["myacc_items"]}>
                          Notifications
                        </div>
                      </Link>
                      <div
                        className={styles["profile-flexing"]}
                        onClick={() => {
                          setModalName("logOut");
                          setShow(true);
                        }}
                      >
                        <div className={styles["myacc_items_img"]}>
                          <Image
                            src={getImage("header/myProfile/logout.svg")}
                            alt=""
                            quality={100}
                            priority
                            width={16}
                            height={16}
                          />
                        </div>
                        <div className={styles["myacc_items"]}>Logout</div>
                      </div>
                    </div>
                  )}
                </div>
              </>
            )}
          </>
        ) : (
          <></>
        )}
      </div>
      {show && modalName === "Login" && (
        <LoginModal
          isOpen={show}
          handleShow={handleShow}
          pageName={pageName}
          setPageName={setPageName}
        />
      )}

      {show && modalName === "Signup" && (
  <SignupModal
    isOpen={show}
    handleShow={handleShow}
  />
)}
      {/* {show && modalName === "delete account" && (
        <DeleteAccount
          show={show}
          handleShow={handleShow}
          setModalName={setModalName}
          deviceId={deviceId}
        />
      )} */}
      {show && modalName === "open chat" && <Support />}
      {show && modalName === "logOut" && (
        <Modal
          isOpen={show}
          onClose={handleShow}
          isCloseActive={true}
          maxWidthClass="modal-content-variable-width"
          isCenter={false}
        >
          <LogoutConfirmationPopUp onClose={handleShow} />
        </Modal>
      )}
    </>
  );
};

export default Profile;
