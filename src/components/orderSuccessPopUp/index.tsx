import Image from "next/image";
import styles from "./scss/orderSuccessPopUp.module.scss";
import Modal from "@/factory/genericAssets/Modal/modal";
import { getImage } from "@/factory/DIT";

const OrderSuccessPopUp = ({ orderId, pageName }) => {
  return (
    <Modal isOpen={true} onClose={() => {}} className="modal" closeBtn={false}>
      <div className={styles["popContainer"]}>
        <div>
          <Image
            src={getImage("order_success.gif")}
            alt=""
            width={150}
            height={150}
          />
        </div>
        <div className={styles["heading"]}>
          {pageName === "orderSummary"
            ? "Payment Successful"
            : "Order Placed Successfully"}
        </div>
        {orderId ? <p className={styles["msg"]}>Order Id {orderId}</p> : <></>}
      </div>
    </Modal>
  );
};

export default OrderSuccessPopUp;
