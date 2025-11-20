import { __isMobile, getImage } from "@/factory/DIT";
import styles from "./scss/clearCartPopup.module.scss";
import Image from "next/image";

const ClearCartPopUp = ({ onClose, clearCart, cartData }) => {
  const isMobile = __isMobile();

  return (
    <>
      <div className={styles["mainContainer"]}>
        <div className={styles["img"]}>
          {!isMobile ? (
            <Image
              src={getImage("cart/clearCartDesktop.svg")}
              alt="clear cart"
              width={50}
              height={50}
            />
          ) : (
            <Image
              src={getImage("cart/clearCartMobile.svg")}
              alt="clear cart"
              width={29}
              height={29}
            />
          )}
        </div>
        <div>
          <p className={styles["question"]}>
            Are you sure you want to clear your cart?
          </p>
        </div>
        <div>
          <p className={styles["message"]}>
            All items scheduled for delivery in this section will be removed.
            This action cannot be undone.
          </p>
        </div>
        <button className={styles["cancelButton"]} onClick={onClose}>
          No, Keep cart
        </button>
        <button
          className={styles["confirmButton"]}
          onClick={() => {
            clearCart(cartData);
            onClose();
          }}
        >
          Yes, Clear cart
        </button>
      </div>
    </>
  );
};

export default ClearCartPopUp;
