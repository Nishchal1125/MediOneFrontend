import styles from "../requestPopup/scss/requestPopup.module.scss";
import { __isMobile, getImage } from "@/factory/DIT";
import Image from "next/image";

const RequestPopUp = () => {
  const isMobile = __isMobile();

  return (
    <div className={styles["popupContainer"]}>
      <div className={styles["contentContainer"]}>
        <div className={styles["imageContainer"]}>
          {!isMobile ? (
            <Image
              src={getImage("myAccount/requestNewProduct/submittedImage.png")}
              width={225}
              height={200}
              alt="Submitted Image"
              className="submittedImage"
            />
          ) : (
            <Image
              src={getImage(
                "myAccount/requestNewProduct/submittedImageMobile.png"
              )}
              width={169}
              height={150}
              alt="Submitted Image"
              className="submittedImage"
            />
          )}
        </div>
        <div className={styles["textContainer"]}>
          <h5 className={styles["submittedHeading"]}>Request Submitted!</h5>
          <p className={styles["thanksText"]}>
            Thanks for sharing your suggestion. Our team will review your
            request and let you know once it&apos;s available.
          </p>
        </div>
      </div>
    </div>
  );
};

export default RequestPopUp;
