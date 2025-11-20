"use client";
import { __isMobile, getImage } from "@/factory/DIT";
import { useState } from "react";
import { Modal, Button } from "react-bootstrap";
import Image from "next/image";
import styles from "./scss/errorModal.module.scss";

type ModalState = {
  show: boolean;
  message: string;
  showTitle: boolean;
};
// eslint-disable-next-line no-unused-vars
let setModalStateFn: ((state: ModalState) => void) | null = null;

export const showErrorModal = (message: string = "", showTitle: boolean) => {
  if (setModalStateFn) {
    setModalStateFn({ show: true, message, showTitle });
  } else {
    console.error("ErrorModal not mounted yet");
  }
};

export default function ErrorModal() {
  const isMobile = __isMobile();
  const [modalState, setModalState] = useState({
    show: false,
    message: "",
    showTitle: false,
  });

  // Store reference to update function
  setModalStateFn = setModalState;

  return (
    <Modal
      show={modalState.show}
      onHide={() =>
        setModalState({
          show: false,
          message: "",
          showTitle: false,
        })
      }
      centered
      dialogClassName={styles.customModal}
    >
      <Modal.Header closeButton className={"border-0"}>
        {modalState.showTitle && (
          <Modal.Title className="text-danger">
            Something Went Wrong
          </Modal.Title>
        )}
      </Modal.Header>
      <Modal.Body className={styles['modal_body_contr']}>
        <div className={styles["errorContainer"]}>
          {!isMobile ? (
            <Image
              src={getImage("modal/somethingWentWrong.png")}
              alt="Something went wrong Image"
              width={147}
              height={150}
              className="warningImage"
            />
          ) : (
            <Image
              src={getImage("modal/somethingWentWrongMobile.png")}
              alt="Something went wrong Image"
              width={118}
              height={120}
              className="warningImage"
            />
          )}
          <h3 className={styles["primaryError"]}>Something Went Wrong</h3>
          <p className={styles["secondaryError"]}>{modalState.message}</p>
        </div>
      </Modal.Body>
      <Modal.Footer className={"border-0 d-flex justify-content-center"}>
        <Button
          className={styles["btn"]}
          onClick={() =>
            setModalState({
              show: false,
              message: "",
              showTitle: false,
            })
          }
        >
          Close
        </Button>
      </Modal.Footer>
    </Modal>
  );
}
