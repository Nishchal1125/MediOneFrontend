import { __isMobile, getImage, showErrorPopup } from "@/factory/DIT";
import Modal from "@/factory/genericAssets/Modal/modal";
import styles from "./scss/outletDeletePopUp.module.scss";
import Image from "next/image";
import { deleteOutlet } from "@/api/setting";
import { useLoading } from "@/factory/genericAssets/Loader/loadingContext";

const OutletDeleteConfirmationPopUp = (props) => {
  const isMobile = __isMobile();
  const { setLoading } = useLoading();

  const handleDelete = () => {
    setLoading(true);
    deleteOutlet(props.outlet?.id)
      .then((res) => {
        if (res?.status_code === 1) {
          props.setShow(false);
        }
      })
      .catch(() => showErrorPopup())
      .finally(() => setLoading(false));
  };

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
              src={getImage("myOutlet/outletDelete.svg")}
              alt="Outlet Delete"
              width={isMobile ? 80 : 120}
              height={isMobile ? 80 : 120}
            />
          </div>
          <div>
            <p className={styles["question"]}>
              Do you want to delete this outlet?
            </p>
          </div>
          <div>
            <p className={styles["message"]}>{props.outlet?.address}</p>
          </div>
          <div className={styles["buttonCntr"]}>
            <button className={styles["cancelButton"]} onClick={handleDelete}>
              Delete Outlet
            </button>
            <button
              className={styles["confirmButton"]}
              onClick={() => props.setShow(false)}
            >
              Cancel
            </button>
          </div>
        </div>
      </Modal>
    </>
  );
};

export default OutletDeleteConfirmationPopUp;
