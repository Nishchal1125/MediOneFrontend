"use client";

import styles from "./scss/tradeCreditBanner.module.scss";
import { __isMobile, getImage } from "@/factory/DIT";
import Link from "next/link";
import Image from "next/image";
import { trackEvent } from "@/factory/webengage/webengage";
import { eventName } from "@/factory/webengage/eventNameConstants";

const TradeCreditBanner = ({ formData, bnplData, handleEditClick }) => {
  const isMobile = __isMobile();

  if (
    !bnplData ||
    !bnplData?.title ||
    !bnplData?.systemStatus ||
    !bnplData?.description ||
    !bnplData?.backgroundWebImgUrl ||
    !bnplData?.backgroundMobImgUrl
  ) {
    return null;
  }

  const {
    title,
    systemStatus,
    backgroundMobImgUrl,
    backgroundWebImgUrl,
    description,
    ctaText,
    redirectUrl,
  } = bnplData;

  const backgroundImage = isMobile ? backgroundMobImgUrl : backgroundWebImgUrl;

  const formatString = (str) => {
    if (str.includes("_")) {
      return str
        .split("_")
        .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
        .join(" ");
    }
    return str;
  };

  return (
    <div
      className={styles["BNPLContainer"]}
      style={{
        backgroundImage: `url(${backgroundImage})`,
        backgroundRepeat: "no-repeat",
        backgroundPosition: "top",
        backgroundSize: "cover",
      }}
      onClick={() => {
        trackEvent(eventName.bnplBannerClicked, {
          "bnpl status": bnplData?.systemStatus || "",
          "banner id": bnplData?.id || "",
          "banner name": bnplData?.title || "",
          "cms image name": bnplData?.backgroundWebImgUrl,
          mobile: formData?.mobile,
          "pan no.": formData?.panNumber,
          name: formData?.name,
        });
      }}
    >
      {isMobile ? (
        <>
          <div className={styles["mobile-top"]}>
            <div className={styles["title"]}>
              <Image
                src={getImage("/tradeCredit/creditWallet.svg")}
                alt="Credit Wallet"
                width={26}
                height={26}
              />
              <p>{title}</p>
            </div>
            {bnplData?.id === 5 || bnplData?.id === 6 || bnplData?.id === 8 ? (
              <div className={styles["status"]}>
                <div
                  className={`${styles["status-dot"]} ${
                    systemStatus.toLowerCase() === "active"
                      ? styles["status-dot--active"]
                      : styles["status-dot--suspended"]
                  }`}
                ></div>
                <p className={styles["status_txt"]}>
                  {formatString(systemStatus)}
                </p>
              </div>
            ) : (
              <></>
            )}
          </div>
          <div className={styles["mobile-bottom"]}>
            <div className={styles["description"]}>
              <p className="descriptionText">{description}</p>
            </div>
            {redirectUrl && ctaText ? (
              <div className={styles["cta-wrapper"]}>
                <Link
                  href={redirectUrl}
                  target="_blank"
                  className={styles["btn"]}
                >
                  {ctaText}
                </Link>
              </div>
            ) : (
              <></>
            )}
          </div>
        </>
      ) : (
        <>
          <div className={styles["left"]}>
            <div className={styles["top"]}>
              <div className={styles["title"]}>
                <Image
                  src={getImage("/tradeCredit/creditWallet.svg")}
                  alt="Credit Wallet"
                  width={26}
                  height={26}
                />
                <p>{title}</p>
              </div>
              {bnplData?.id === 5 ||
              bnplData?.id === 6 ||
              bnplData?.id === 8 ? (
                <div className={styles["status"]}>
                  <div
                    className={`${styles["status-dot"]} ${
                      systemStatus.toLowerCase() === "active"
                        ? styles["status-dot--active"]
                        : styles["status-dot--suspended"]
                    }`}
                  ></div>
                  <p className={styles["status_txt"]}>
                    {formatString(systemStatus)}
                  </p>
                </div>
              ) : (
                <></>
              )}
            </div>
            <div className={styles["bottom"]}>
              <p>{description}</p>
            </div>
          </div>
          {!redirectUrl && bnplData?.id === 1 ? (
            <div className={styles["right"]}>
              <div className={styles["btn"]} onClick={() => handleEditClick()}>
                {ctaText}
              </div>
            </div>
          ) : (
            <></>
          )}
          {redirectUrl && ctaText ? (
            <div className={styles["right"]}>
              <Link
                href={redirectUrl}
                target="_blank"
                className={styles["btn"]}
              >
                {ctaText}
              </Link>
            </div>
          ) : (
            <></>
          )}
        </>
      )}
    </div>
  );
};

export default TradeCreditBanner;
