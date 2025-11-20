"use client";
import Image from "next/image";
import styles from "./scss/stickyMobileMenu.module.scss";
import { __isMobile, getCookie, getImage } from "@/factory/DIT";
import { useDataStore } from "@/api/store/store";
import { useRouter } from "next/navigation";
import LoginModal from "../Login";
import { useState } from "react";
import { DIT_Config } from "@/config";
import { trackEvent } from "@/factory/webengage/webengage";
import { eventName } from "@/factory/webengage/eventNameConstants";

const StickyMobileMenu = () => {
  const isMobile = __isMobile();
  const router = useRouter();
  const [show, setShow] = useState(false);
  const [pageName, setPageName] = useState("");
  const token = getCookie(DIT_Config.TOKEN_NAME);
  const isVisible = useDataStore((state) => state.isVisible);
  if (!isMobile || !isVisible) return null;

  const handleShow = () => {
    setShow(!show);
  };

  const handleTabClick = (id: number) => {
    if (id === 1) router.push("/");
    else if (id === 2) {
      if (isMobile && !token) {
        setPageName("Login");
        setShow(true);
      } else {
        router.push("/myaccount?tabId=1");
      }
    } else if (id === 3) {
      if (isMobile && !token) {
        setPageName("Login");
        setShow(true);
      } else {
        router.push("/wishlist");
      }
    } else if (id === 4) {
      if (isMobile && !token) {
        setPageName("Login");
        setShow(true);
      } else {
        router.push("/wallet");
      }
    } else if (id === 5) {
      if (isMobile && !token) {
        setPageName("Login");
        setShow(true);
      } else {
        router.push("/myaccount");
      }
    } else router.push("/");
  };

  return (
    <>
      <div className={styles["stickyMenuContainer"]}>
        <div className={styles["itemContainer"]}>
          <div
            className={styles["iconContainer"]}
            onClick={() => {
              handleTabClick(1);
              trackEvent(eventName.homeClicked,{});
            }}
          >
            <Image
              src={getImage("/stickyMobileMenu/deliverit_logo.svg")}
              alt="Home"
              width={28}
              height={24}
              className={styles["ditLogo"]}
            />
          </div>
          <p className={styles["itemName"]}>Home</p>
        </div>
        <div
          className={styles["itemContainer"]}
          onClick={() => handleTabClick(2)}
        >
          <div className={styles["iconContainer"]}>
            <Image
              src={getImage("/stickyMobileMenu/orders.svg")}
              alt="Orders"
              width={20}
              height={20}
              className={styles["icon"]}
            />
          </div>
          <p className={styles["itemName"]}>Orders</p>
        </div>
        <div
          className={styles["itemContainer"]}
          onClick={() => {
            handleTabClick(3);
            trackEvent(eventName.wishlistClicked, {});
          }}
        >
          <div className={styles["iconContainer"]}>
            <Image
              src={getImage("/stickyMobileMenu/wishlist.svg")}
              alt="Wishlist"
              width={20}
              height={20}
              className={styles["icon"]}
            />
          </div>
          <p className={styles["itemName"]}>Wishlist</p>
        </div>
        <div className={styles["itemContainer"]}>
          <div
            className={styles["iconContainer"]}
            onClick={() => handleTabClick(4)}
          >
            <Image
              src={getImage("/stickyMobileMenu/wallet.svg")}
              alt="Wallet"
              width={20}
              height={20}
              className={styles["icon"]}
            />
          </div>
          <p className={styles["itemName"]}>Wallet</p>
        </div>
        <div
          className={styles["itemContainer"]}
          onClick={() => handleTabClick(5)}
        >
          <div className={styles["iconContainer"]}>
            <Image
              src={getImage("/stickyMobileMenu/account.svg")}
              alt="Account"
              width={20}
              height={20}
              className={styles["icon"]}
            />
          </div>
          <p className={styles["itemName"]}>Account</p>
        </div>
      </div>
      {show && (
        <LoginModal
          isOpen={show}
          handleShow={handleShow}
          pageName={pageName}
          setPageName={setPageName}
        />
      )}
    </>
  );
};
export default StickyMobileMenu;
