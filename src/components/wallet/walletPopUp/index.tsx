import styles from "../walletPopUp/scss/walletPopup.module.scss";
import { __isMobile, getImage } from "@/factory/DIT";
import Image from "next/image";

const WalletPopUp = ({amountAdded}) => {
  const isMobile = __isMobile();

  return (
    <div className={styles["popupContainer"]}>
      <div className={styles["contentContainer"]}>
        <div className={styles["imageContainer"]}>
          {!isMobile ? (
            <Image
              src={getImage("wallet/tick_wallet.svg")}
              width={221}
              height={92}
              alt="success Image"
            />
          ) : (
            <Image
              src={getImage(
                "wallet/mobile_wallet_star.svg"
              )}
              width={221}
              height={92}
              alt="success Image"
            />
          )}
        </div>
        <div className={styles["moneyAdded"]}>Money Added</div>
        <div className={styles["amount"]}>₹ {amountAdded}</div>
        <div className={styles["msg"]}>Added to your wallet successfully.</div>
      </div>
    </div>
  );
};

export default WalletPopUp;
