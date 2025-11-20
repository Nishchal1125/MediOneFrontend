"use client";
import { useEffect, useState } from "react";
import styles from "./scss/productCard.module.scss";
import ProductDetail from "./productDetails";
import SlabAddToCart from "../slabAddToCart";
import AddToCart from "../addToCart";
import {
  convertName,
  getCookie,
  getLocalStorage,
  showErrorPopup,
} from "@/factory/DIT";
import { DIT_Config } from "@/config";
import { useDataStore } from "@/api/store/store";
import { addRemoveWishlistApi } from "@/api/setting";
import { useRouter } from "next/navigation";
import { useLoading } from "@/factory/genericAssets/Loader/loadingContext";
import { eventName } from "@/factory/webengage/eventNameConstants";
import { trackEvent } from "@/factory/webengage/webengage";

const ProductCard = ({
  productData,
  wishListCart,
  handleShow,
  setPageName,
  onCartUpdate,
  onWishlistUpdate,
}) => {
  const router = useRouter();
  const deviceIdDada = getCookie(DIT_Config.DEVICE_ID);
  const [unit, setUnit] = useState();
  const [count, setCount] = useState();
  const [cartItemId, setCartItemId] = useState();
  const [currentUOM, setCurrentUOM] = useState();
  const [variantArr, setVariantArr] = useState([]);
  const [baseVariantArr, setBaseVariantArr] = useState([]);
  const [localProductData, setLocalProductData] = useState(null);
  const priceWithTax = useDataStore((store) => store.priceWithTax);
  const { setLoading } = useLoading();
  const warehouseId = useDataStore((store) => store?.WarehouseId);

  useEffect(() => {
    const deepCopyProductData = JSON.parse(JSON.stringify(productData));
    setLocalProductData(deepCopyProductData);
    initialDataSetter();
  }, [productData]);

  useEffect(() => {
    if (count && variantArr.length > 0) {
      const appropriateVariant = getVariantForQuantity(count);
      if (appropriateVariant) {
        setUnit(appropriateVariant);
      }
    }
  }, [count, variantArr]);

  const getVariantForQuantity = (quantity) => {
    if (!variantArr || variantArr.length === 0) return null;
    const sortedVariants = [...variantArr].sort((a, b) => b.added - a.added);
    const matchedVariant = sortedVariants.find(
      (variant) => quantity >= variant.added
    );

    return matchedVariant || sortedVariants[sortedVariants.length - 1];
  };

  const initialDataSetter = () => {
    const cartVarientId = productData?.cartItemsProducts?.product_varient?.id;
    const cartItemId = productData?.cartItemsProducts?.id;
    const addedVarintFind = productData?.product_varients?.find(
      (fd) => fd?.id === cartVarientId
    );

    const data = productData?.product_varients?.map((item) => {
      return {
        ...item,
        added: item?.varient_denomination_counter,
        check: cartVarientId && cartVarientId === item?.id,
        counter: item?.varient_denomination_counter,
      };
    });
    const sortedData = data?.sort((a, b) => b.added - a.added);
    setVariantArr(sortedData);
    setBaseVariantArr(productData?.product_varients?.[0]);

    const initialCount = productData?.cartItemsProducts?.quantity || 0;
    setCount(initialCount);
    setCartItemId(cartItemId);

    if (initialCount > 0) {
      const appropriateVariant = getVariantForQuantity(initialCount);
      setUnit(
        appropriateVariant ||
          addedVarintFind ||
          sortedData?.[sortedData.length - 1]
      );
    } else {
      setUnit(addedVarintFind ?? sortedData?.[sortedData.length - 1] ?? null);
    }
  };

  const updateCartItemKey = (data) => {
    setCartItemId(data?.id);
  };

  const updateCheckKey = (countNo: number) => {
    if (
      !productData?.product_varients ||
      productData?.product_varients.length === 0
    ) {
      console.error("Product variants are empty or undefined");
      return;
    }
    const isBaseVarient = productData?.product_varients?.find(
      (fd) => fd?.is_base_varient === true
    );
    const data = productData?.product_varients?.map((item) => ({
      ...item,
      added: item?.varient_denomination_counter,
      check: false,
      counter: item?.varient_denomination_counter,
    }));
    const sortedData = [...data]
      ?.filter((fd) => fd?.is_base_varient !== true)
      ?.sort((a, b) => b.added - a.added);

    sortedData.forEach((item) => (item.check = false));
    let matchedIndex = -1;
    for (let i = 0; i < sortedData.length; i++) {
      if (countNo >= sortedData[i].added) {
        matchedIndex = i;
        break;
      }
    }
    if (matchedIndex !== -1) {
      sortedData[matchedIndex].check = true;
    }
    setVariantArr([...sortedData]);

    const addedVarintFind = sortedData?.find((fd) => fd?.check);
    if (!priceWithTax) {
      setCurrentUOM(
        addedVarintFind
          ? addedVarintFind?.no_tax_varient_denomination_of_uom
          : isBaseVarient?.no_tax_varient_denomination_of_uom
      );
    }
    setUnit(
      addedVarintFind
        ? addedVarintFind
        : isBaseVarient?.base_price
        ? isBaseVarient
        : sortedData[sortedData?.length - 1]
    );
  };

  const addRemoveWishlist = (productId, e, item) => {
    e.stopPropagation();
    setLoading(true);
    const isWishlisted = localProductData?.wishlist_product !== null;
    addRemoveWishlistApi({
      productId: productId,
      deviceId: deviceIdDada,
      warehouseId: warehouseId?.data?.warehouseId,
    })
      .then((res) => {
        if (res?.status_code === 1) {
          const updatedProductData = { ...localProductData };
          if (isWishlisted) {
            updatedProductData.wishlist_product = null;
            setLocalProductData(updatedProductData);
            onWishlistUpdate?.(productId, true);
            trackEvent(eventName.removeFromWishlist, {
              "Product Details": item,
              "Category Name": item?.category_details?.name,
              "Category Id": item?.category_details?.id,
              "Sub Category Name": item?.sub_category_details?.name,
              "Sub Category Id": item?.sub_category_details?.id,
              "Retail Price":
                getLocalStorage(DIT_Config.PRICE_WITH_TAX) === "true"
                  ? item?.base_price
                  : item?.no_tax_base_price,
              Image: item?.product_images,
            });
            trackEvent(eventName.updateWishlist, {
              "Product Details": item,
            });
          } else {
            updatedProductData.wishlist_product = { id: productId };
            setLocalProductData(updatedProductData);
            onWishlistUpdate?.(productId, false);
            trackEvent(eventName.addToWishlist, {
              "Product Details": item,
              "Category Name": item?.category_details?.name,
              "Category Id": item?.category_details?.id,
              "Sub Category Name": item?.sub_category_details?.name,
              "Sub Category Id": item?.sub_category_details?.id,
              "Retail Price":
                getLocalStorage(DIT_Config.PRICE_WITH_TAX) === "true"
                  ? item?.base_price
                  : item?.no_tax_base_price,
              Image: item?.product_images,
            });
            trackEvent(eventName.updateWishlist, {
              "Product Details": item,
            });
          }
          setLocalProductData(updatedProductData);
        } else {
          showErrorPopup(res?.message || "Something went wrong");
        }
      })
      .catch(() => {
        showErrorPopup();
      })
      .finally(() => {
        setLoading(false);
      });
  };

  const handleProductClick = () => {
    router.push(
      `/prd/${convertName(productData?.category_details?.name)}/${
        productData?.id
      }/${convertName(productData?.name)}`
    );
  };

  if (!localProductData) {
    return null;
  }

  return (
    <div className={styles["product-card"]}>
      <ProductDetail
        item={localProductData}
        unit={unit}
        addRemoveWishlist={addRemoveWishlist}
        onClick={handleProductClick}
      />
      <div className={styles["separator-line"]}></div>
      <section className={styles["bulkAll"]}>
        <SlabAddToCart
          setCount={setCount}
          count={count}
          item={productData}
          onCartUpdate={onCartUpdate}
          updateCheckKey={updateCheckKey}
          setPageName={setPageName}
          handleShow={handleShow}
          cartItemId={cartItemId}
          updateCartItemKey={updateCartItemKey}
        />
      </section>

      <div className={styles["product-footer"]}>
        <AddToCart
          wishListCart={wishListCart}
          unit={unit}
          setCount={setCount}
          cartItemId={cartItemId}
          updateCartItemKey={updateCartItemKey}
          count={count}
          baseVariantArr={baseVariantArr}
          variantArr={variantArr}
          item={productData}
          handleShow={handleShow}
          setPageName={setPageName}
          onCartUpdate={onCartUpdate}
          currentUOM={currentUOM}
          updateCheckKey={updateCheckKey}
        />
      </div>
    </div>
  );
};

export default ProductCard;
