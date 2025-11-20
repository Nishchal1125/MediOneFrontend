import {
  __isMobile,
  deleteFromLocalStorage,
  getImage,
  removeCookie,
  showErrorPopup,
} from "@/factory/DIT";
import Modal from "@/factory/genericAssets/Modal/modal";
import styles from "./scss/deleteAccountPopUp.module.scss";
import Image from "next/image";
import { DIT_Config } from "@/config";
import { deleteOutletUserApi } from "@/api/setting";
import { useLoading } from "@/factory/genericAssets/Loader/loadingContext";
import { useRouter } from "next/navigation";

const DeleteAccountPopUp = (props) => {
  const isMobile = __isMobile();
  const { setLoading } = useLoading();
  const { push } = useRouter();

  const handleDelete = () => {
    setLoading(true);
    deleteOutletUserApi()
      .then((res) => {
        if (res?.status_code === 1) {
          //   Cookies.remove("DLRITDT");
          removeCookie(DIT_Config.COUNTRY_CODE);
          removeCookie(DIT_Config.MOBILE);
          removeCookie(DIT_Config.VERIFY);
          removeCookie(DIT_Config.TOKEN_NAME);
          removeCookie(DIT_Config.FCM_TOKEN);
          removeCookie(DIT_Config.DEVICE_ID);
          removeCookie(DIT_Config.LAT);
          removeCookie(DIT_Config.LONG);
          removeCookie(DIT_Config.CUSTOMER_ORG_ID);
          removeCookie(DIT_Config.CUSTOMER_OUTLET_ID);
          removeCookie(DIT_Config.CUSTOMER_OUTLET_NAME);
          removeCookie(DIT_Config.CUSTOMER_ORG_NAME);
          removeCookie(DIT_Config.CUSTOMER_TYPE_ID);
          deleteFromLocalStorage(DIT_Config.PAGE_NAME);
          deleteFromLocalStorage(DIT_Config.ACCOUNT_MANAGER_ID);
          deleteFromLocalStorage(DIT_Config.IS_B2B);
          deleteFromLocalStorage(DIT_Config.PRICE_WITH_TAX);
          deleteFromLocalStorage(DIT_Config.OUTLET_ADDRESS_SELECTED);
          deleteFromLocalStorage(DIT_Config.OUTLET_NAME);
          deleteFromLocalStorage(DIT_Config.PREFERRED_DELIVERY_SLOT);
          deleteFromLocalStorage(DIT_Config.WAREHOUSE_ID);
          push("/");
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
              src={getImage("myAccount/accountDelete.svg")}
              alt="Account Delete"
              width={isMobile ? 86 : 108}
              height={isMobile ? 80 : 100}
            />
          </div>
          <div>
            <p className={styles["question"]}>Are you sure?</p>
          </div>
          <div>
            <p className={styles["message"]}>
              Deleting your account will remove all your information and
              settings permanently.
            </p>
          </div>
          <div className={styles["buttonCntr"]}>
            <button className={styles["cancelButton"]} onClick={handleDelete}>
              Delete Account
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

export default DeleteAccountPopUp;
