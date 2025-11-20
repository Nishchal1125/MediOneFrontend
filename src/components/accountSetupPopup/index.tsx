import { __isMobile, getImage } from "@/factory/DIT";
import Modal from "@/factory/genericAssets/Modal/modal";
import styles from "./scss/accountSetupPopup.module.scss";
import Image from "next/image";

const AccountSetupSuccessPopup = (props) => {
  const isMobile = __isMobile();

  return (
    <>
      <Modal
        isOpen={props.show}
        onClose={() => props.setShow(false)}
        isCloseActive={true}
        maxWidthClass="modal-content-variable-width"
        isCenter={false}
      >
        <div className={styles["mainContainer"]}>
          <div className={styles["img"]}>
            <Image
              src={getImage("accountSetup.gif")}
              alt="Outlet Delete"
              width={isMobile ? 80 : 100}
              height={isMobile ? 80 : 100}
            />
          </div>
          <div>
            <p className={styles["question"]}>
              Account Setup Completed Successfully!
            </p>
          </div>
          <div>
            <p className={styles["message"]}>
              You&apos;re all set! Start browsing to place your first order.
            </p>
          </div>
        </div>
      </Modal>
    </>
  );
};

export default AccountSetupSuccessPopup;
