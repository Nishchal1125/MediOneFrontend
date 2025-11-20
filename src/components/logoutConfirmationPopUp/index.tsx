import styles from "../logoutConfirmationPopUp/scss/logoutConfirmationPopUp.module.scss";
import {
  __isMobile,
  deleteFromLocalStorage,
  getImage,
  removeCookie,
} from "@/factory/DIT";
import Image from "next/image";
import { DIT_Config } from "@/config";
import { useLoading } from "@/factory/genericAssets/Loader/loadingContext";
import { logoutWebengage } from "@/factory/webengage/webengage";

const LogoutConfirmationPopUp = ({ onClose }) => {
  const isMobile = __isMobile();
  const { setLoading } = useLoading();

  const logout = () => {
    setLoading(true);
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
    deleteFromLocalStorage(DIT_Config.ACCOUNT_MANAGER_ID);
    deleteFromLocalStorage(DIT_Config.PAGE_NAME);
    deleteFromLocalStorage(DIT_Config.IS_B2B);
    deleteFromLocalStorage(DIT_Config.PRICE_WITH_TAX);
    deleteFromLocalStorage(DIT_Config.OUTLET_ADDRESS_SELECTED);
    deleteFromLocalStorage(DIT_Config.OUTLET_NAME);
    deleteFromLocalStorage(DIT_Config.PREFERRED_DELIVERY_SLOT);
    deleteFromLocalStorage(DIT_Config.WAREHOUSE_ID);
    deleteFromLocalStorage(DIT_Config.USER_TYPE);
    logoutWebengage();
    window.location.href = "/";
  };

  return (
    <>
      <div className={styles["mainContainer"]}>
        <div className={styles["img"]}>
          {!isMobile ? (
            <Image
              src={getImage("myAccount/logOutConfirm.svg")}
              alt="Logout"
              width={48}
              height={48}
            />
          ) : (
            <Image
              src={getImage("myAccount/mobile_logOutConfirm.svg")}
              alt="Logout"
              width={32}
              height={32}
            />
          )}
        </div>
        <div>
          <p className={styles["question"]}>Do you want to logout</p>
        </div>
        <div>
          <p className={styles["message"]}>
            You will be logged out from here. You can log in again to access
            your account.
          </p>
        </div>
        <button className={styles["cancelButton"]} onClick={onClose}>
          No, I want to stay
        </button>
        <button className={styles["confirmButton"]} onClick={() => logout()}>
          Yes, I want to logout
        </button>
      </div>
    </>
  );
};

export default LogoutConfirmationPopUp;
