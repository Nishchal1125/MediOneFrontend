import { __isMobile, getImage } from "@/factory/DIT";
import styles from "./scss/support.module.scss";
import Link from "next/link";
import Image from "next/image";
import { trackEvent } from "@/factory/webengage/webengage";
import { eventName } from "@/factory/webengage/eventNameConstants";

const Support = () => {
  const isMobile = __isMobile();

  return (
    <div className={styles["supportPopupContainer"]}>
      <div className={styles["supportContainer"]}>
        <h3 className={styles["helpHeading"]}>How can we help you today?</h3>
        {!isMobile ? (
          <Image
            src={getImage("myAccount/support/support.png")}
            alt="Support Image"
            width={231}
            height={200}
            className={styles["supportImage"]}
          />
        ) : (
          <Image
            src={getImage("myAccount/support/supportMobile.png")}
            alt="Support Image"
            width={173}
            height={150}
            className={styles["supportImage"]}
          />
        )}
        <h4 className={styles["supportHeading"]}>
          Customer Support
        </h4>
        <p className={styles["callText"]}>Call the support team directly.</p>
        <Link
          href="/contact-us"
          // target="_blank"
          rel="noopener noreferrer"
          className={styles["chatButton"]}
          onClick={()=>{
            trackEvent(eventName.supportClicked, {});
          }}
        >
          Contact Us
        </Link>
      </div>
    </div>
  );
};

export default Support;
