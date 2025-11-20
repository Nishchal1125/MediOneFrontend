/* eslint-disable no-unused-vars */
import React, { useEffect, useState } from "react";
import styles from "./scss/slabAddToCart.module.scss";
import Image from "next/image";
import { getCookie, getLocalStorage, showErrorPopup } from "@/factory/DIT";
import { DIT_Config } from "@/config";
import { useDataStore } from "@/api/store/store";
import { AddToCartApi, GetCartDetailApi } from "@/api/setting";
import { useLoading } from "@/factory/genericAssets/Loader/loadingContext";
import { useToast } from "@/factory/genericAssets/Toast";

interface ProductVariant {
  id: number;
  is_base_varient: boolean;
  varient_denomination_counter: number;
  base_price?: number;
}

interface CartItemsProducts {
  product_varient?: {
    id: number;
  };
}

interface SlabAddToCartProps {
  item: {
    id: number;
    cartItemsProducts?: CartItemsProducts;
    product_varients: ProductVariant[];
    base_denomination: number;
    total_stock: number;
    base_denomination_uom: string;
    max_quantity_standard: number;
    max_quantity_quick: number;
  };
  setCount: React.Dispatch<React.SetStateAction<number>>;
  count: number;
  pdpSlabAddToCart?: string;
  onCartUpdate?: () => void;
  updateCheckKey?: (countNo: number) => void;
  setPageName?: React.Dispatch<React.SetStateAction<string>>;
  handleShow?: () => void;
  cartItemId: number;
  updateCartItemKey: (data: any) => void;
}

interface VariantWithFlags extends ProductVariant {
  added: number;
  check: boolean;
  counter: number;
  no_tax_varient_denomination_of_uom: number;
  varient_denomination_of_uom: number;
}

const SlabAddToCart: React.FC<SlabAddToCartProps> = ({
  item,
  setCount,
  pdpSlabAddToCart,
  count,
  onCartUpdate,
  updateCheckKey,
  setPageName,
  handleShow,
  cartItemId,
  updateCartItemKey,
}) => {
  const token = getCookie(DIT_Config.TOKEN_NAME);
  const deviceIdData = getCookie(DIT_Config.DEVICE_ID);
  const { setLoading } = useLoading();
  const showToast = useToast();
  const [varientArr, setVarientArr] = useState<VariantWithFlags[]>([]);
  const { setCartCount } = useDataStore();
  const priceWithTax = useDataStore((store) => store.priceWithTax);
  const OrderDelivery = useDataStore((store) => store?.OrderDeliveryType);
  const latLong = useDataStore((store) => store.latLong);
  // const warehouseId = getLocalStorage(DIT_Config.WAREHOUSE_ID);
  const warehouseId = useDataStore((store) => store?.WarehouseId);

  useEffect(() => {
    initialSetter();
  }, [item.cartItemsProducts?.product_varient?.id]);

  useEffect(() => {
    if (count !== undefined && varientArr.length > 0) {
      updateSlabChecks(count);
    }
  }, [count]);

  const containsBaseVariant =
    item?.product_varients?.length > 0 &&
    item?.product_varients?.some((variant) => variant.is_base_varient === true);

  const isSlabsAvailable = containsBaseVariant
    ? varientArr?.filter((fd) => fd?.is_base_varient !== true)
    : varientArr?.slice(0, item?.product_varients?.length - 1);

  const initialSetter = () => {
    const cartVarientId = item?.cartItemsProducts?.product_varient?.id;

    const data: VariantWithFlags[] = item?.product_varients?.map((variant) => {
      return {
        ...variant,
        added: variant.varient_denomination_counter,
        check: cartVarientId === variant?.id,
        counter: variant.varient_denomination_counter,
      };
    });

    const sortedData = data?.sort((a, b) => b.added - a.added);
    setVarientArr(sortedData);
  };

  const updateSlabChecks = (currentCount: number) => {
    setVarientArr((prevVariants) => {
      const updatedVariants = prevVariants.map((variant) => ({
        ...variant,
        check: false,
      }));
      const sortedVariants = [...updatedVariants]
        .filter((fd) => fd?.is_base_varient !== true)
        .sort((a, b) => b.added - a.added);
      const matchedVariant = sortedVariants.find(
        (variant) => currentCount >= variant.added
      );
      if (matchedVariant) {
        const variantIndex = updatedVariants.findIndex(
          (v) => v.id === matchedVariant.id
        );
        if (variantIndex !== -1) {
          updatedVariants[variantIndex].check = true;
        }
      }
      return updatedVariants;
    });
  };

  const AddToCart = async (productId, quantity) => {
    setLoading(true);
    // updateCheckKey(quantity);
    try {
      const res = await AddToCartApi({
        productId: productId,
        quantity: quantity,
        order_delivery_type: OrderDelivery,
        ...(cartItemId ? { cartItemId: cartItemId } : null),
        // lat: latLong?.lat,
        // long: latLong?.lng,
        warehouseId: warehouseId?.data?.warehouseId,
      });

      if (res?.status_code === 1) {
        updateCartItemKey(res?.data?.exist_cart);
        // const cartDetailRes = await GetCartDetailApi({
        //   deviceId: deviceIdData,
        //   order_type: OrderDelivery,
        //   // lat: latLong?.lat,
        //   // long: latLong?.lng,
        //   warehouseId: warehouseId?.data?.warehouseId,
        //   ...(getLocalStorage(DIT_Config.COUPON_ID)
        //     ? { couponId: getLocalStorage(DIT_Config.COUPON_ID) }
        //     : null),
        // });
        setCartCount(res?.data?.exist_cart?.productCount);
        setCount(quantity);
        updateSlabChecks(quantity);
        if (onCartUpdate) {
          onCartUpdate();
        }
      } else {
        showErrorPopup();
      }
    } catch (err) {
      console.log(err);
      showErrorPopup();
    } finally {
      setLoading(false);
    }
  };

  const handleAddSlabVariant = (variant) => {
    if (!token) {
      setPageName("Login");
      handleShow();
    } else {
      if (Number(item?.total_stock) < Number(variant?.added)) {
        showToast("Sorry! We have only limited quantity in stock.");
        return;
      }

      if (
        (OrderDelivery === 1
          ? Number(item?.max_quantity_standard)
          : Number(item?.max_quantity_quick)) < Number(variant?.added)
      ) {
        showToast("Sorry! We have limited quantity available for this item.");
      } else {
        AddToCart(item?.id, variant?.added);
        // setCount(variant?.added);
      }
    }
  };

  return (
    <>
      {varientArr?.length > 0 && isSlabsAvailable?.length > 0 ? (
        <div
          className={`${item?.total_stock <= 0 ? styles["oos-slabs"] : ""} ${
            pdpSlabAddToCart
              ? styles["bulk-add-Pdpcontainer"]
              : styles["bulk-add-container"]
          }`}
        >
          <div className={styles["variants-list"]}>
            {(containsBaseVariant
              ? varientArr?.filter((fd) => fd?.is_base_varient !== true)
              : varientArr?.slice(0, item?.product_varients?.length - 1)
            )?.map((variant, index) => (
              <div key={`vari_${index}`} className={styles["variant-item"]}>
                <div className={styles["variant-info"]}>
                  <span className={styles["variant-price"]}>
                    {`₹${
                      !priceWithTax
                        ? variant?.no_tax_varient_denomination_of_uom
                        : variant?.varient_denomination_of_uom
                    } for ${
                      variant?.varient_denomination_counter *
                      item.base_denomination
                    } ${item.base_denomination_uom}s+`}
                  </span>
                </div>
                {variant?.check ? (
                  <Image
                    src={"/assets/images/productCard/greenCheck.svg"}
                    alt=""
                    width={18}
                    height={18}
                    className="object-fit-contain"
                  />
                ) : (
                  <button
                    className={`${styles["bulk-add-btn"]}`}
                    onClick={() => handleAddSlabVariant(variant)}
                  >
                    ADD
                  </button>
                )}
              </div>
            ))}
          </div>
        </div>
      ) : (
        <></>
      )}
    </>
  );
};

export default SlabAddToCart;
