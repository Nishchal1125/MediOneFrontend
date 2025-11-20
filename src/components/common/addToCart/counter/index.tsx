import Image from "next/image";
import styles from "./scss/counter.module.scss";
import { getImage } from "@/factory/DIT";
import { useDataStore } from "@/api/store/store";
import { useEffect, useState } from "react";
import { trackEvent } from "@/factory/webengage/webengage";
import { eventName } from "@/factory/webengage/eventNameConstants";
import { useToast } from "@/factory/genericAssets/Toast";

const CartUpdateCounter = ({
  count,
  productId,
  handleAddCart,
  variantArr,
  item,
  updateCheckKey,
  disableQtyUpdate,
  setDisableQtyUpdate,
}) => {
  const showToast = useToast();
  const [inputCartUpdate, setInputCartUpdate] = useState(
    count || item?.cartItemsProducts?.quantity || item?.quantity
  );
  const OrderDelivery = useDataStore((store) => store?.OrderDeliveryType);

  useEffect(() => {
    setInputCartUpdate(
      count || item?.cartItemsProducts?.quantity || item?.quantity
    );
  }, [count, item?.cartItemsProducts?.quantity, item?.quantity]);

  const addIteQty = (qty) => {
    if (!variantArr || variantArr.length === 0) return null;
    const sortedVariants = [...variantArr].sort((a, b) => b.added - a.added);
    const findAddCartObject = sortedVariants.find((fd) => qty >= fd?.added);
    return (
      findAddCartObject?.id || sortedVariants[sortedVariants.length - 1]?.id
    );
  };

  const addQuantity = () => {
    setDisableQtyUpdate(true);
    setInputCartUpdate(Number(count) + 1);
    trackEvent(eventName.cart_Item_Quantity_Updated, {
      "Product Id": item?.id,
      "Total Amount": "",
      "Product Details": item,
    });
    handleAddCart(
      productId,
      Number(count) + 1,
      addIteQty(Number(count) + 1),
      item?.id
    );
  };

  const subtractQuantity = () => {
    setDisableQtyUpdate(true);
    setInputCartUpdate(Number(count) - 1);
    trackEvent(eventName.cart_Item_Quantity_Updated, {
      "Product Id": item?.id,
      "Total Amount": "",
      "Product Details": item,
    });
    handleAddCart(
      productId,
      Number(count) - 1,
      addIteQty(Number(count) - 1),
      item?.id
    );
  };

  const qtyInputOnChange = (e) => {
    addIteQty(e.target.value.replace(/\D/g, ""));
    setInputCartUpdate(e.target.value.replace(/\D/g, ""));
  };

  const updateQtyOnBlur = () => {
    if (count === inputCartUpdate) return null;
    handleAddCart(
      productId,
      inputCartUpdate,
      addIteQty(Number(inputCartUpdate)),
      item?.id
    );
  };

  const handleBlur = () => {
    if (typeof updateCheckKey === "function") updateCheckKey(count);
    if (
      Number(
        item?.productDetails?.product_inventory_stock?.total_stock ||
          item?.total_stock
      ) >= Number(count)
    )
      updateQtyOnBlur();
    else showToast("Sorry! We have only limited quantity in stock.");
  };

  const addToCart = () => {
    if (
      Number(
        item?.productDetails?.product_inventory_stock?.total_stock ||
          item?.total_stock
      ) <
      Number(count) + 1
    ) {
      showToast("Sorry! We have only limited quantity in stock.");
    } else if (
      (OrderDelivery === 1
        ? Number(item?.max_quantity_standard) ||
          item?.productDetails?.max_quantity_standard
        : Number(item?.max_quantity_quick) ||
          item?.productDetails?.max_quantity_standard) <
      Number(count) + 1
    ) {
      showToast("Sorry! We have limited quantity available for this item.");
    } else addQuantity();
  };

  return (
    <div className={styles["cartUpdateCounter"]}>
      <div
        className={
          disableQtyUpdate
            ? `${styles["minusAction"]} ${styles["disabledQtyUpdte"]}`
            : styles["minusAction"]
        }
        onClick={() => subtractQuantity()}
      >
        <Image
          src={getImage("/productCard/minus.svg")}
          alt=""
          quality={100}
          priority
          width={12}
          height={2}
          className="object-fit-contain"
          role="button"
        />
      </div>
      <div className={styles["inputAction"]}>
        <input
          type="text"
          value={inputCartUpdate === 0 ? 1 : inputCartUpdate}
          onBlur={handleBlur}
          onChange={(e) => {
            if (
              Number(
                item?.productDetails?.product_inventory_stock?.total_stock ||
                  item?.total_stock
              ) < Number(e.target.value.replace(/\D/g, ""))
            ) {
              showToast("Sorry! We have only limited quantity in stock.");
            } else if (
              (OrderDelivery === 1
                ? Number(item?.max_quantity_standard)
                : Number(item?.max_quantity_quick)) <
              Number(e.target.value.replace(/\D/g, ""))
            ) {
              showToast(
                "Sorry! We have limited quantity available for this item."
              );
            } else qtyInputOnChange(e);
          }}
        />
      </div>
      <div
        className={
          disableQtyUpdate
            ? `${styles["minusAction"]} ${styles["disabledQtyUpdte"]}`
            : styles["minusAction"]
        }
        onClick={() => addToCart()}
      >
        <Image
          src={getImage("/productCard/plus.svg")}
          alt=""
          quality={100}
          priority
          width={12}
          height={12}
          className="object-fit-contain"
          role="button"
        />
      </div>
    </div>
  );
};

export default CartUpdateCounter;
