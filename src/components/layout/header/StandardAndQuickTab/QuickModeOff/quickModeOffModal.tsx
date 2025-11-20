"use client";
import { __isMobile, getImage } from "@/factory/DIT";
import Modal from "@/factory/genericAssets/Modal/modal";
import Image from "next/image";
import styles from "./scsss/quickModeOffModal.module.scss";

type QuickModeOffModalProps = {
  show: boolean;
  handleShow: () => void;
  msg: string;
};

const QuickModeOffModal = (props: QuickModeOffModalProps) => {
  const isMobile = __isMobile();
  return (
    <>
      <Modal
        isOpen={props.show}
        onClose={props.handleShow}
        isCenter={true}
        isCloseActive={true}
        maxWidthClass="modal-content-variable-width"
      >
        {/* <div className="text-center py-40 px-16px"> */}
        <div className={styles["popupWrapper"]}>
          <div className={styles["popupContainer"]}>
            <div className={styles["topContainer"]}>
              <p className={styles["heading"]}>Quick Delivery Closed</p>
            </div>
            {!isMobile ? (
              <Image
                src={getImage("/quickDelivery/quickDeliveryClosedPopup.svg")}
                alt={`prdImage`}
                quality={100}
                className={styles["bottomImgSection"]}
                priority
                width={320}
                height={200}
              />
            ) : (
              <Image
                src={getImage("/quickDelivery/quickDeliveryClosedPopup.svg")}
                alt={`prdImage`}
                quality={100}
                className={styles["bottomImgSection"]}
                priority
                width={262}
                height={150}
              />
            )}

            <p className={styles["switch"]}>Swtich to standard mode</p>
            {/* <p>{props.msg}</p> */}
            <p className={styles["quickText"]}>{props.msg}</p>
            {/* <button
              className={styles["switchBtn"]}
              onClick={() => {
                props.handleShow();
              }}
            >
              Switch To Standard Mode
            </button> */}
          </div>
        </div>

        {/* </div> */}
      </Modal>
    </>
  );
};

export default QuickModeOffModal;
