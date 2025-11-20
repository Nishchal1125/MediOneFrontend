import React, { useEffect } from "react";
import { __isMobile } from "@/factory/DIT";
import styles from "./scss/modal.module.scss";
import Image from "next/image";

type ModalProps = {
  isOpen: boolean;
  onClose: () => void;
  isCenter: boolean;
  isCloseActive: boolean;
  maxWidthClass?: string;
  overlayClass?: string;
  backdrop?: boolean;
  children: React.ReactNode;
};

const Modal = ({
  isOpen,
  onClose,
  isCenter,
  isCloseActive,
  backdrop,
  maxWidthClass,
  overlayClass = null,
  children,
}: ModalProps) => {
  useEffect(() => {
    if (isOpen) {
      document.body.classList.add("hide-scrollbar");
    } else {
      document.body.classList.remove("hide-scrollbar");
    }

    return () => {
      document.body.classList.remove("hide-scrollbar");
    };
  }, [isOpen]);

  if (!isOpen) return null; // Don't render the modal if it's not open

  return (
    <div
      className={
        overlayClass
          ? `${styles["modal-overlay"]} ${styles[overlayClass]}`
          : styles["modal-overlay"]
      }
      onClick={backdrop ? null : onClose}
    >
      <div
        className={
          __isMobile()
            ? !isCenter
              ? `${styles["modal-content"]} ${styles[maxWidthClass]}`
              : styles["modal-content-bottom"]
            : `${styles["modal-content"]} ${styles[maxWidthClass]}`
        }
        onClick={(e) => e.stopPropagation()}
      >
        {/* <h2 className={styles["modal-header"]}>{title}</h2> */}
        {isCloseActive && !backdrop ? (
          <button
            onClick={onClose}
            className={styles["modal-close"]}
            type="button"
          >
            <Image
              src="/assets/images/myAccount/support/crossIcon.svg"
              alt="Close"
              width={14}
              height={14}
            />
          </button>
        ) : (
          <></>
        )}
        {/* Content Section */}
        <div>{children}</div>
        {/* {isFooterActive ? (
          <div className={styles["modal-footer"]}>{footer}</div>
        ) : (
          <></>
        )} */}
      </div>
    </div>
  );
};

export default Modal;
