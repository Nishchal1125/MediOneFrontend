"use client";
import { __isMobile, getImage } from "@/factory/DIT";
import styles from "./scss/emptyCart.module.scss";
import Image from "next/image";
import Link from "next/link";
const EmptyCart = () => {
  return (
    <div className={styles["emptyCartContainer"]}>
      {!__isMobile() ? (
        <Image
          src={getImage("/cart/cartDesktop.svg")}
          alt="Cart Image"
          height={300}
          width={218}
          className={styles["cartImage"]}
        />
      ) : (
        <Image
          src={getImage("/cart/cartMobile.svg")}
          alt="Cart Image"
          height={200}
          width={145}
          className={styles["cartImage"]}
        />
      )}
      <p className={styles["messageText"]}>There are no items in your cart.</p>
      <Link href="/" className={styles["homeBtn"]}>
        Go back to homepage
      </Link>
    </div>
  );
};

export default EmptyCart;
