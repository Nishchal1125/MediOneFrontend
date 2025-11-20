"use client";
import React, { useEffect, useState } from "react";
import styles from "./scss/productDetails.module.scss";
import Image from "next/image";
import {
  __isMobile,
  getCookie,
  getImage,
  getLocalStorage,
  showErrorPopup,
} from "@/factory/DIT";
import { useParams } from "next/navigation";
import { DIT_Config } from "@/config";
import { useDataStore } from "@/api/store/store";
import {
  addRemoveWishlistApi,
  GetProductDetailApi,
  getRecommendedProductsApi,
  // userNotifyApi,
} from "@/api/setting";
import { useLoading } from "@/factory/genericAssets/Loader/loadingContext";
import SlabAddToCart from "../common/slabAddToCart";
import AddToCart from "../common/addToCart";
import ProductCard from "../common/productCard";
import GenericSwiper from "../common/swiper";
import { eventName } from "@/factory/webengage/eventNameConstants";
import ProductLoading from "@/app/(routes)/(other)/prd/loading";
import LoginModal from "../Login";
import { trackEvent } from "@/factory/webengage/webengage";

const ProductDetailsPage = () => {
  const OrderDelivery = useDataStore((store) => store?.OrderDeliveryType);
  const token = getCookie(DIT_Config.TOKEN_NAME);
  const { product_id } = useParams();
  const deviceId = getCookie(DIT_Config.DEVICE_ID);
  const [recommendedProducts, setRecommendedProducts] = useState([]);
  const [productDetail, setProductDetial] = useState(null);
  const [image, setImage] = useState("");
  const priceWithTax = useDataStore((store) => store.priceWithTax);
  const { setLoading } = useLoading();
  const [count, setCount] = useState<number>(0);
  const [cartItemId, setCartItemId] = useState();
  const [unit, setUnit] = useState();
  const [currentUOM, setCurrentUOM] = useState();
  const [variantArr, setVariantArr] = useState([]);
  const [baseVariantArr, setBaseVariantArr] = useState([]);
  const isMobile = __isMobile();
  const [show, setShow] = useState(false);
  const [pageName, setPageName] = useState("");

  const handleShow = () => {
    setShow(!show);
  };
  // const warehouseId = getLocalStorage(DIT_Config.WAREHOUSE_ID);
  const warehouseId = useDataStore((store) => store?.WarehouseId);

  const params = {
    id: product_id,
    deviceId: deviceId,
    order_delivery_type: OrderDelivery,
    // lat: latLong?.lat,
    // long: latLong?.lng,
    warehouseId: warehouseId?.data?.warehouseId,
  };

  const recommendedProductsParams = {
    product_id: product_id,
    deviceId: deviceId,
    // lat: latLong?.lat,
    // long: latLong?.lng,
    warehouseId: warehouseId?.data?.warehouseId,
    order_type: OrderDelivery,
  };

  useEffect(() => {
    if (!warehouseId?.data?.warehouseId) return;
    setLoading(true);
    GetProductDetailApi(params)
      .then((response) => {
        if (response?.status_code === 1) {
          setImage(
            response?.data?.product_images?.[0]?.path ||
              getImage("/productCard/no-image.svg")
          );
          trackEvent(eventName.productViewed, {
            "Category id": response?.data?.category_id,
            "category name": response?.data?.category,
            // "Subcategory id": response?.data?.category_id,
            "subcategory name": response?.data?.subCategory,
            slabs: response?.data?.category_id,
            Image: response?.data?.product_images[0],
            // "similar items" : response?.data?.category_id,
            // "cart items" : response?.data?.category_id,
            "Product Id": response?.data?.id,
            "hsn code": response?.data?.hsn_code,
            gst_toggle:
              getLocalStorage(DIT_Config.PRICE_WITH_TAX) === "true"
                ? true
                : false,
            // gst  : response?.data?.category_id,
          });
          setLoading(false);
          setProductDetial(response?.data);
          initialDataSetter(response?.data);
          let newRecommendedParams = {
            ...recommendedProductsParams,
            category_id: response?.data?.category_id,
          };
          getRecommendedProductsApi(newRecommendedParams).then((res) => {
            if (res?.status_code === 1) {
              setRecommendedProducts(res?.data);
            }
          });
        } else {
          console.log("error");
        }
      })
      .catch(() => {
        showErrorPopup();
      })
      .finally(() => {
        setLoading(false);
      });
  }, [warehouseId, OrderDelivery]);

  useEffect(() => {
    if (count !== undefined && variantArr.length > 0) {
      const appropriateVariant = getVariantForQuantity(count);
      if (appropriateVariant) {
        setUnit(appropriateVariant);
        if (!priceWithTax) {
          setCurrentUOM(appropriateVariant?.no_tax_varient_denomination_of_uom);
        }
      }
    }
  }, [count, variantArr, priceWithTax]);

  const getVariantForQuantity = (quantity) => {
    if (!variantArr || variantArr.length === 0) return null;

    const baseVariant = variantArr.find((v) => v.is_base_varient === true);
    const slabVariants = variantArr.filter((v) => v.is_base_varient !== true);
    const sortedSlabs = [...slabVariants].sort((a, b) => b.added - a.added);

    const matchedSlab = sortedSlabs.find(
      (variant) => quantity >= variant.added
    );
    if (!matchedSlab) {
      return baseVariant || sortedSlabs[sortedSlabs.length - 1];
    }
    return matchedSlab;
  };

  // const handleNotify = async () => {
  //   setLoading(true);
  //   if (!token) {
  //     // setModalName("Login");
  //     // handleShow();
  //   } else if (!outletId) {
  //     showErrorPopup("Please Select an Outlet");
  //   } else {
  //     setNotifyMeLoading(true);
  //     const payload = {
  //       productId: product_id,
  //     };
  //     try {
  //       const response = await userNotifyApi(payload);
  //       if (response?.status_code === 1) setLoading(false);
  //       else setLoading(false);
  //     } catch (error) {
  //       setLoading(false);
  //     } finally {
  //       setNotifyMeLoading(false);
  //       setLoading(false);
  //     }
  //   }
  // };

  const splitUnit = (unit) => {
    const unitArr = unit?.toString().split(".");
    const unit1 = unitArr[0];
    const unit2 = unitArr[1];
    return unit2 === "00" ? unit1 : unit;
  };

  const addRemoveWishlist = (productId) => {
    setLoading(true);
    addRemoveWishlistApi({
      productId: productId,
      deviceId: deviceId,
      // lat: latLong.lat,
      // long: latLong.lng,
      warehouseId: warehouseId?.data?.warehouseId,
    }).then((res) => {
      if (res?.status_code === 1) {
        setProductDetial((prev) => ({
          ...prev,
          wishlist_product: prev.wishlist_product ? null : { id: productId },
        }));
        setLoading(false);
      } else {
        setLoading(false);
        showErrorPopup(res?.message || "Something went wrong");
      }
    });
  };

  const initialDataSetter = (productDetail) => {
    if (!productDetail) return;

    const cartVarientId = productDetail?.cartItemsProducts?.product_varient?.id;
    const cartItemId = productDetail?.cartItemsProducts?.id;
    const addedVarintFind = productDetail?.product_varients?.find(
      (fd) => fd?.id === cartVarientId
    );

    const data = productDetail?.product_varients?.map((item) => {
      const counter = Number(item?.varient_denomination_counter || 0);
      return {
        ...item,
        added: counter,
        check: cartVarientId && cartVarientId === item?.id,
        counter,
      };
    });

    const sortedData = data?.sort((a, b) => (b.added || 0) - (a.added || 0));

    setVariantArr(sortedData);
    setBaseVariantArr(productDetail?.product_varients?.[0]);

    const initialCount = Number(
      productDetail?.cartItemsProducts?.quantity || 0
    );
    setCartItemId(cartItemId);
    setCount(initialCount);

    if (initialCount > 0) {
      const appropriateVariant = getVariantForQuantity(initialCount);
      const selectedVariant =
        appropriateVariant ||
        addedVarintFind ||
        sortedData?.[sortedData.length - 1];
      setUnit(selectedVariant);
      if (!priceWithTax) {
        setCurrentUOM(selectedVariant?.no_tax_varient_denomination_of_uom);
      }
    } else {
      const defaultVariant =
        addedVarintFind ?? sortedData?.[sortedData.length - 1] ?? null;
      setUnit(defaultVariant);
      if (!priceWithTax && defaultVariant) {
        setCurrentUOM(defaultVariant?.no_tax_varient_denomination_of_uom);
      }
    }
  };

  const updateCartItemKey = (data) => {
    setCartItemId(data?.id);
  };

  const updateCheckKey = (countNo) => {
    if (
      !productDetail?.product_varients ||
      productDetail?.product_varients.length === 0
    )
      return;

    const isBaseVarient = productDetail?.product_varients?.find(
      (fd) => fd?.is_base_varient === true
    );

    const allVariants = productDetail?.product_varients?.map((item) => ({
      ...item,
      added: item?.varient_denomination_counter,
      check: false,
      counter: item?.varient_denomination_counter,
    }));

    const slabVariants = allVariants
      ?.filter((fd) => fd?.is_base_varient !== true)
      ?.sort((a, b) => b.added - a.added);

    slabVariants.forEach((item) => (item.check = false));

    let matchedIndex = -1;
    for (let i = 0; i < slabVariants.length; i++) {
      if (countNo >= slabVariants[i].added) {
        matchedIndex = i;
        break;
      }
    }

    if (matchedIndex !== -1) {
      slabVariants[matchedIndex].check = true;
    }

    const updatedVariantArr = allVariants.map((variant) => {
      const matchedSlab = slabVariants.find((s) => s.id === variant.id);
      return matchedSlab || variant;
    });
    setVariantArr(updatedVariantArr);

    const addedVarintFind = slabVariants?.find((fd) => fd?.check);
    const selectedVariant =
      addedVarintFind ||
      isBaseVarient ||
      slabVariants[slabVariants?.length - 1];

    if (!priceWithTax) {
      setCurrentUOM(selectedVariant?.no_tax_varient_denomination_of_uom);
    }

    setUnit(selectedVariant);
  };

  const onCartUpdate = () => {
    console.log("Cart updated successfully");
  };

  // const ref = useViewTracker(eventName.productViewed, {
  //   "Product Id": String(productDetail?.id),
  //   "Product Name": productDetail?.name,
  //   "Category Name": productDetail?.category,
  //   "Category Id": String(productDetail?.category_id),
  //   "Sub Category Name": productDetail?.subCategory,
  //   "Sub Category Id": productDetail?.sub_category_id
  //     ? String(productDetail?.sub_category_id)
  //     : "",
  //   Brand: "",
  //   "Manufacturer/Seller Information": "",
  //   "Retail Price": Number(productDetail?.base_mrp),
  //   Discount: Number(productDetail?.base_offer),
  //   Price: Number(productDetail?.base_price),
  //   Currency: "INR",
  //   Size: String(productDetail?.base_unit),
  //   Color: "",
  //   Image: [productDetail?.product_images?.[0]?.path],
  // });

  const offerValidationCheck = (offer) => {
    if (typeof offer === "number" && offer > 0) {
      return Number(offer.toFixed(2));
    }
    return null;
  };

  if (!productDetail) {
    return <ProductLoading />;
  }

  return (
    <>
      <div className={"DIT_pagecontainer"}>
        {productDetail && (
          <div className={styles["productDetailsContainer"]}>
            <div className={styles["productDetailsLeftSideContainer"]}>
              <div className={styles["productDetailsLeftTop"]}>
                {productDetail?.base_offer > 0 ? (
                  <div className={styles["discount-tag"]}>
                    ₹
                    {!priceWithTax
                      ? offerValidationCheck(
                          productDetail?.tax_adjust_base_offer
                        )
                      : offerValidationCheck(productDetail?.base_offer)}
                    {` OFF`}
                  </div>
                ) : null}
                {token ? (
                  <div className={styles[`discountoffer`]}>
                    <div
                      className={styles["wishlist-btn"]}
                      onClick={() =>
                        addRemoveWishlist(Number(productDetail?.id))
                      }
                    >
                      {productDetail?.wishlist_product ? (
                        <svg
                          width="20"
                          height="20"
                          viewBox="0 0 24 22"
                          fill="none"
                        >
                          <path
                            d="M17.5048 0C16.3788 0.0175149 15.2773 0.331853 14.3116 0.911271C13.3459 1.49069 12.5502 2.31467 12.0048 3.3C11.4595 2.31467 10.6638 1.49069 9.69808 0.911271C8.73238 0.331853 7.63089 0.0175149 6.50484 0C4.70978 0.0779907 3.01855 0.863254 1.80062 2.18423C0.582701 3.50521 -0.0629094 5.25453 0.0048411 7.05C0.0048411 11.597 4.79084 16.563 8.80484 19.93C9.70106 20.6831 10.8342 21.096 12.0048 21.096C13.1755 21.096 14.3086 20.6831 15.2048 19.93C19.2188 16.563 24.0048 11.597 24.0048 7.05C24.0726 5.25453 23.427 3.50521 22.2091 2.18423C20.9911 0.863254 19.2999 0.0779907 17.5048 0ZM13.9198 18.4C13.3838 18.8514 12.7086 18.0938 12.0078 18.0938C11.3071 18.0938 10.6259 18.8514 10.0898 18.4C4.95184 14.089 12.0078 20.9967 12.0078 18.0938C11.9395 16.8285 10.1648 19.0398 11.0078 18.0938C11.8508 17.1477 7.54007 19.003 8.80484 18.9257C10.0696 19.003 12.1618 17.9796 13.0048 18.9257C13.8478 19.8717 12.0762 16.8285 12.0078 18.0938C12.0078 18.359 12.0048 18.5938 11.2977 7.75711C6.50781 20.5938 13.2426 19.0989 13.5078 19.0989C13.773 19.0989 12.5244 7.94464 12.7119 7.75711C12.8995 7.56957 13.0048 7.31522 13.0048 7.05C12.9365 5.78472 10.4286 19.7679 11.2716 18.8219C12.1146 17.8759 13.0633 18.8993 14.3281 18.8219C15.1311 23.3219 20.657 9.55397 21.5 10.5C22.343 11.446 22.0732 5.78472 22.0048 7.05C22.0048 9.953 19.0578 14.089 13.9198 18.396V18.4Z"
                            fill="#F6282B"
                          />
                        </svg>
                      ) : (
                        <svg
                          width="20"
                          height="20"
                          viewBox="0 0 20 20"
                          fill="none"
                        >
                          <g clipPath="url(#clip0_2212_3908)">
                            <path
                              d="M14.5835 1.59766C13.6451 1.61225 12.7272 1.8742 11.9224 2.35705C11.1177 2.8399 10.4546 3.52655 10.0001 4.34766C9.54566 3.52655 8.88257 2.8399 8.07783 2.35705C7.27308 1.8742 6.35517 1.61225 5.41679 1.59766C3.92091 1.66265 2.51155 2.31703 1.49661 3.41785C0.481678 4.51867 -0.0563308 5.97643 0.000128002 7.47266C0.000128002 11.2618 3.98846 15.4002 7.33346 18.206C8.08031 18.8336 9.02459 19.1777 10.0001 19.1777C10.9757 19.1777 11.9199 18.8336 12.6668 18.206C16.0118 15.4002 20.0001 11.2618 20.0001 7.47266C20.0566 5.97643 19.5186 4.51867 18.5036 3.41785C17.4887 2.31703 16.0793 1.66265 14.5835 1.59766ZM11.596 16.931C11.1493 17.3071 10.5841 17.5134 10.0001 17.5134C9.41617 17.5134 8.85098 17.3071 8.40429 16.931C4.12263 13.3385 1.66679 9.89182 1.66679 7.47266C1.60983 6.41825 1.9721 5.3841 2.6746 4.59574C3.37709 3.80738 4.36282 3.32878 5.41679 3.26432C6.47077 3.32878 7.45649 3.80738 8.15899 4.59574C8.86149 5.3841 9.22376 6.41825 9.16679 7.47266C9.16679 7.69367 9.25459 7.90563 9.41087 8.06191C9.56715 8.21819 9.77911 8.30599 10.0001 8.30599C10.2211 8.30599 10.4331 8.21819 10.5894 8.06191C10.7457 7.90563 10.8335 7.69367 10.8335 7.47266C10.7765 6.41825 11.1388 5.3841 11.8413 4.59574C12.5438 3.80738 13.5295 3.32878 14.5835 3.26432C15.6374 3.32878 16.6232 3.80738 17.3257 4.59574C18.0282 5.3841 18.3904 6.41825 18.3335 7.47266C18.3335 9.89182 15.8776 13.3385 11.596 16.9277V16.931Z"
                              fill="#7A7A7A"
                            />
                          </g>
                          <defs>
                            <clipPath id="clip0_2212_3908">
                              <rect width="20" height="20" fill="white" />
                            </clipPath>
                          </defs>
                        </svg>
                      )}
                    </div>
                  </div>
                ) : (
                  <></>
                )}
                <Image
                  src={image}
                  alt={`${productDetail?.name}`}
                  quality={100}
                  className={styles["productDesktopImg"]}
                  priority
                  width={isMobile ? 280 : 333}
                  height={isMobile ? 280 : 333}
                />
              </div>

              <div className={styles["productDetailsleftbottom"]}>
                {productDetail?.product_images?.length > 1 &&
                  productDetail?.product_images.map((item, i) => {
                    if (!item?.path) return null;
                    return (
                      <div
                        className={
                          image === item?.path
                            ? `${styles["productDetialsLeftbottomImgWrapper"]} ${styles["active-img"]}`
                            : styles["productDetialsLeftbottomImgWrapper"]
                        }
                        key={i}
                      >
                        <Image
                          src={item?.path}
                          alt="ArrowForward"
                          className={styles["productImages"]}
                          quality={100}
                          onClick={() => {
                            setImage(item?.path);
                          }}
                          priority
                          width={isMobile ? 32 : 56}
                          height={isMobile ? 32 : 56}
                        />
                      </div>
                    );
                  })}
              </div>
            </div>
            <div className={styles["productDetailsRightSideContainer"]}>
              <div className={styles["productDetailRightTopContainer"]}>
                <div className={styles["productNameRightTopContainer"]}>
                  <p className={styles["productName"]}>{productDetail?.name}</p>
                  <div>
                    <p className={styles["productQuantity"]}>
                      {" "}
                      {productDetail?.base_denomination
                        ? productDetail?.base_denomination === 0
                          ? productDetail?.product_varients?.[0]?.quantity &&
                            splitUnit(
                              productDetail?.product_varients?.[0]?.quantity
                            )
                          : splitUnit(productDetail?.base_denomination)
                        : productDetail?.product_varients?.[0]?.quantity &&
                          splitUnit(
                            productDetail?.product_varients?.[0]?.quantity
                          )}{" "}
                      {productDetail?.base_denomination_uom
                        ? productDetail?.base_denomination_uom
                        : productDetail?.base_unit}
                    </p>
                  </div>
                </div>
                <div className={styles["deliveryStatus"]}>
                  {productDetail?.deliveryTime ? (
                    <div className={styles["deliveryTime"]}>
                      <span className={styles[`delivery`]}>
                        Delivery in {productDetail?.deliveryTime} days
                      </span>
                    </div>
                  ) : (
                    <></>
                  )}

                  {productDetail?.isPrepaid === 1 ? (
                    <div className={styles["prepaidOnly"]}>
                      <span className={styles["prepaid"]}>Prepaid</span>
                    </div>
                  ) : (
                    <></>
                  )}
                </div>

                <div className={styles["productDetailMiddleWrapper"]}>
                  {productDetail && (
                    <div className={styles["productDetailMiddleContainer"]}>
                      <SlabAddToCart
                        pdpSlabAddToCart={`pdSlabAddToCart`}
                        setCount={setCount}
                        count={count}
                        item={productDetail}
                        onCartUpdate={onCartUpdate}
                        handleShow={handleShow}
                        setPageName={setPageName}
                        updateCheckKey={updateCheckKey}
                        cartItemId={cartItemId}
                        updateCartItemKey={updateCartItemKey}
                      />
                    </div>
                  )}
                </div>

                <div>
                  <AddToCart
                    unit={unit}
                    count={count}
                    setCount={setCount}
                    item={productDetail}
                    pdpStyles={`productDetailTopBottomWrapper`}
                    variantArr={variantArr}
                    baseVariantArr={baseVariantArr}
                    onCartUpdate={onCartUpdate}
                    updateCheckKey={updateCheckKey}
                    currentUOM={currentUOM}
                    cartItemId={cartItemId}
                    handleShow={handleShow}
                    setPageName={setPageName}
                    updateCartItemKey={updateCartItemKey}
                  />
                </div>
              </div>
              {productDetail?.base_unit ? (
                <p className={styles["packagingTypeContnet"]}>
                  Packaging Type : {productDetail?.base_unit}
                </p>
              ) : (
                <></>
              )}

              <div className={styles["productDetailsRightBottomWrapper"]}>
                <p className={styles["productDescriptionHeader"]}>
                  Product Description
                </p>
                <p
                  className={styles["productDescription"]}
                  dangerouslySetInnerHTML={{
                    __html: productDetail?.description || "",
                  }}
                ></p>
              </div>
            </div>
          </div>
        )}

        {recommendedProducts?.length > 0 ? (
          <div className="row">
            <div className="col-sm-12 col-md-12 col-lg-12 col-xl-12 mb-3">
              <section className="mt-4">
                <h5 className="fw-bold mb-3">Similar Products</h5>

                <div className="row">
                  <div className="col-sm-12 col-md-12 col-lg-12">
                    <div className="position-relative">
                      <GenericSwiper
                        slidesPerView={isMobile ? 1.2 : 3.5}
                        spaceBetween={10}
                        loop={false}
                        autoplay={false}
                        pagination={false}
                        navigation={isMobile ? false : true}
                        className={`${styles.homeBanner} container  rounded-3`}
                      >
                        {recommendedProducts?.map((item, i) => (
                          <ProductCard
                            key={item.productData?.id || i}
                            productData={item}
                            handleShow={handleShow}
                            setPageName={setPageName}
                          />
                        ))}
                      </GenericSwiper>
                    </div>
                  </div>
                </div>
              </section>
            </div>
          </div>
        ) : (
          <></>
        )}
      </div>
      {show && (
        <LoginModal
          isOpen={show}
          handleShow={handleShow}
          pageName={pageName}
          setPageName={setPageName}
        />
      )}
    </>
  );
};

export default ProductDetailsPage;
