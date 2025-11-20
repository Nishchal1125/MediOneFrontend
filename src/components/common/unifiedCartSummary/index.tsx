"use client";

import { __isMobile, formatPrice, getImage } from "@/factory/DIT";
import Image from "next/image";
import styles from "./scss/unifiedCartSummary.module.scss";
import { usePathname } from "next/navigation";
import { ReactNode } from "react";

interface CartSummary {
  deliveryCharges: number;
  totalTaxAmount: number;
  finalCartTotalAmount: number;
  totalMRPAfterDiscountAmount: number;
  smallCartCharges: number;
  cartDiscountAlreadyAppliedMessage: string;
  couponDiscountAmount?: number;
  cartDiscountAmountResult?: number;
}

interface UnifiedCartSummaryProps {
  cartSummary: CartSummary;
  showCheckoutButton?: boolean;
  checkoutButtonText?: string;
  onCheckoutClick?: () => void;
  customButton?: ReactNode;
  handleCheckout?: () => void;
}

const UnifiedCartSummary = ({
  cartSummary,
  showCheckoutButton = true,
  checkoutButtonText = "Checkout",
  onCheckoutClick,
  customButton,
  handleCheckout,
}: UnifiedCartSummaryProps) => {
  const isMobile = __isMobile();
  const pathname = usePathname();

  const {
    deliveryCharges,
    totalTaxAmount,
    finalCartTotalAmount,
    totalMRPAfterDiscountAmount,
    smallCartCharges,
    cartDiscountAlreadyAppliedMessage,
    couponDiscountAmount,
    cartDiscountAmountResult,
  } = cartSummary;

  const isCheckoutDisabled = finalCartTotalAmount <= 0;

  const isCheckoutPage = pathname === "/checkout";

  const renderDiscountMessage = () => {
    if (!cartDiscountAlreadyAppliedMessage) return null;

    if (isCheckoutPage) {
      return (
        <div
          className={styles["couponsApplied"]}
          dangerouslySetInnerHTML={{
            __html: cartDiscountAlreadyAppliedMessage,
          }}
        />
      );
    }

    return (
      <div className={styles["savingContainer"]}>
        <p className={styles["savingText"]}>
          {cartDiscountAlreadyAppliedMessage}
        </p>
      </div>
    );
  };

  const renderButton = () => {
    if (customButton) {
      return customButton;
    }

    if (!showCheckoutButton || isMobile || isCheckoutPage) return null;

    if (isCheckoutDisabled) {
      return (
        <div
          className={`${styles["checkoutBtnContainer"]} ${styles["checkoutBtnDisabled"]}`}
        >
          <span className={styles["checkoutBtn"]}>{checkoutButtonText}</span>
        </div>
      );
    }

    if (onCheckoutClick) {
      return (
        <div
          className={styles["checkoutBtnContainer"]}
          onClick={onCheckoutClick}
        >
          <span className={styles["checkoutBtn"]}>{checkoutButtonText}</span>
        </div>
      );
    }

    return (
      <div className={styles["checkoutBtnContainer"]} onClick={handleCheckout}>
        <span className={styles["checkoutBtn"]}>{checkoutButtonText}</span>
      </div>
    );
  };

  return (
    <div className={styles["checkoutContainer"]}>
      <div className={styles["checkoutTop"]}>
        <div className={styles["checkoutHeaderContainer"]}>
          <div className={styles["amountIcon"]}>
            <Image
              src={getImage(
                isCheckoutPage ? "/checkout/cash.svg" : "/cart/amount.svg"
              )}
              alt="Amount Icon"
              width={isCheckoutPage ? 20 : 22}
              height={isCheckoutPage ? 19 : 16}
            />
          </div>
          <p className={styles["totalAmountText"]}>Total Amount</p>
        </div>

        {isCheckoutPage ? renderDiscountMessage() : null}

        <div className={styles["priceCalcContainer"]}>
          {totalMRPAfterDiscountAmount > 0 ? (
            <div className={styles["priceCalcFlexRow"]}>
              <p className={styles["priceType"]}>Sub Total</p>
              <p className={styles["priceAmount"]}>
                ₹ {formatPrice(totalMRPAfterDiscountAmount)}
              </p>
            </div>
          ) : (
            <></>
          )}

          {isCheckoutPage &&
          couponDiscountAmount &&
          couponDiscountAmount > 0 ? (
            <div className={styles["priceCalcFlexRow"]}>
              <p className={styles["priceType"]}>Coupon Discount</p>
              <p className={styles["priceAmount"]}>
                -₹{formatPrice(couponDiscountAmount)}
              </p>
            </div>
          ) : (
            <></>
          )}

          {isCheckoutPage &&
          cartDiscountAmountResult &&
          cartDiscountAmountResult > 0 ? (
            <div className={styles["priceCalcFlexRow"]}>
              <p className={styles["priceType"]}>Cart Discount</p>
              <p className={styles["priceAmount"]}>
                ₹{formatPrice(cartDiscountAmountResult)}
              </p>
            </div>
          ) : (
            <></>
          )}

          {totalTaxAmount > 0 ? (
            <div className={styles["priceCalcFlexRow"]}>
              <p className={styles["priceType"]}>GST</p>
              <p className={styles["priceAmount"]}>
                ₹ {formatPrice(totalTaxAmount)}
              </p>
            </div>
          ) : (
            <></>
          )}

          <div className={styles["priceCalcFlexRow"]}>
            <p className={styles["priceType"]}>Delivery Charges</p>
            <p
              className={`${styles["priceAmount"]} ${
                deliveryCharges === 0 ? styles["freeDelivery"] : ""
              }`}
            >
              {deliveryCharges === 0
                ? "FREE"
                : `₹ ${formatPrice(deliveryCharges)}`}
            </p>
          </div>

          {smallCartCharges > 0 ? (
            <div className={styles["priceCalcFlexRow"]}>
              <p className={styles["priceType"]}>Small Cart Charges</p>
              <p
                className={`${styles["priceAmount"]} ${
                  smallCartCharges === 0 ? styles["freeDelivery"] : ""
                }`}
              >
                {smallCartCharges === 0
                  ? "FREE"
                  : `₹ ${formatPrice(smallCartCharges)}`}
              </p>
            </div>
          ) : (
            <></>
          )}

          <div
            className={`${styles["priceCalcFlexRow"]} ${styles["totalAmountContainer"]}`}
          >
            <p className={styles["priceType"]}>Total Amount</p>
            <p className={styles["priceAmount"]}>
              ₹ {formatPrice(finalCartTotalAmount)}
            </p>
          </div>
        </div>
      </div>

      {renderButton()}
    </div>
  );
};

export default UnifiedCartSummary;
