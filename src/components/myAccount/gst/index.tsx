import { __isMobile, getImage } from "@/factory/DIT";
import styles from "./scss/gst.module.scss";
import Image from "next/image";

const GstPopUp = ({ handleGstClose, showTax }) => {
  const isMobile = __isMobile();

  return (
    <div className={styles["supportPopupContainer"]}>
      <div className={styles["supportContainer"]}>
        <Image
          src={getImage("myAccount/gstImg.svg")}
          alt="Gst Image"
          width={!isMobile ? 287 : 210}
          height={!isMobile ? 200 : 146}
          className={styles["supportImage"]}
        />
        {Boolean(showTax) ? (
          <h4 className={styles["supportHeading"]}>
            You&apos;ll will see the product prices including GST now
          </h4>
        ) : (
          <h4 className={styles["supportHeading"]}>
            You&apos;ll see the product prices excluding GST now
          </h4>
        )}
        <div className={styles["chatButton"]} onClick={handleGstClose}>
          Got it
        </div>
      </div>
    </div>
  );
};

export default GstPopUp;
