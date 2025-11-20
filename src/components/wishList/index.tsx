"use client";
import React, { useEffect, useState } from "react";
import styles from "./scss/wishlist.module.scss";
import Image from "next/image";
import { __isMobile, getCookie, getImage, showErrorPopup } from "@/factory/DIT";
import { useDataStore } from "@/api/store/store";
import { DIT_Config } from "@/config";
import { GetWishlistApi } from "@/api/setting";
import ProductCard from "../common/productCard";
import { useLoading } from "@/factory/genericAssets/Loader/loadingContext";
import WishlistLoading from "@/app/(routes)/(other)/wishlist/loading";
import { useRouter } from "next/navigation";
import { trackEvent } from "@/factory/webengage/webengage";
import { eventName } from "@/factory/webengage/eventNameConstants";

const WishListPage = () => {
  const [firstLoad, setFirstLoad] = useState(true);
  const deviceId = getCookie(DIT_Config.DEVICE_ID);
  const OrderDelivery = useDataStore((store) => store?.OrderDeliveryType);
  const latLong = useDataStore((store) => store.latLong);
  const [wishListProduct, setWishlistProduct] = useState([]);
  // const [categoryDetails, setCategoryDetails] = useState([]);
  const [categoryId, setCategoryId] = useState(0);
  const isMobile = __isMobile();
  const { push } = useRouter();
  // const warehouseId = getLocalStorage(DIT_Config.WAREHOUSE_ID);
  const warehouseId = useDataStore((store) => store?.WarehouseId);

  const params = {
    deviceId: deviceId,
    order_delivery_type: OrderDelivery,
    // lat: latLong?.lat,
    // long: latLong?.lng,
    warehouseId: warehouseId?.data?.warehouseId,
  };

  useEffect(() => {
    if (warehouseId?.data?.warehouseId) {
      fetchWishlistData();
    }
    if (window && typeof window !== "undefined") {
      window.scrollTo({
        top: 0,
        behavior: "smooth",
      });
    }
  }, [deviceId, OrderDelivery, warehouseId]);

  // useEffect(() => {
  //   if (firstLoad) setFirstLoad(true);
  //   setLoading(true);
  //   if (latLong?.lat && latLong?.lng) {
  //     GetAllCategoryApi(params)
  //       .then((res) => {
  //         if (res?.status_code === 1) {
  //           const data = res?.data;
  //           setCategoryDetails([
  //             {
  //               id: 0,
  //               name: "All",
  //               Image: "assets/images/wishList/allWishListProduct.svg",
  //             },
  //             ...data,
  //           ]);
  //         } else {
  //           showErrorPopup(res?.message || "Something went wrong");
  //           setCategoryDetails(null);
  //         }
  //       })
  //       .catch(() => {
  //         showErrorPopup();
  //       })
  //       .finally(() => {
  //         setLoading(false);
  //         if (firstLoad) setFirstLoad(false);
  //       });
  //   }
  // }, [deviceId, OrderDelivery, latLong]);

  const fetchWishlistData = () => {
    if (firstLoad) setFirstLoad(true);
    if (deviceId && warehouseId?.data?.warehouseId) {
      GetWishlistApi(params)
        .then((res) => {
          if (res?.status_code == 1) {
            setWishlistProduct(res?.data);
            trackEvent(eventName.wishlistViewed, {
              "Product Details": res?.data,
              Quantity: res?.data?.length,
            });
          } else {
            setWishlistProduct([]);
            showErrorPopup();
          }
        })
        .catch(() => {
          showErrorPopup();
        })
        .finally(() => {
          if (firstLoad) setFirstLoad(false);
        });
    }
  };

  const handleWishlistUpdate = (productId, isRemoved) => {
    if (isRemoved) {
      setWishlistProduct((prevProducts) =>
        prevProducts.filter((product) => product.id !== productId)
      );
    }
  };

  // const wishListProduct = (wishListProduct || []).filter(
  //   (list) => categoryId === 0 || list.category_details.id === categoryId
  // );

  if (firstLoad) {
    return <WishlistLoading />;
  }

  return (
    <>
      {wishListProduct?.length > 0 ? (
        <div className="position-relative">
          <div className="container g-0">
            <div className="row g-0">
              {!isMobile && (
                <div className="col-sm-12 col-md-12 col-lg-12 mb-3">
                  <h1 className={styles["wishlistText"]}>Wishlist</h1>
                </div>
              )}
              {!isMobile ? (
                <>
                  {/* <div className="col-sm-12 col-md-12 col-lg-3 pe-lg-2">
                    <div className={styles["catLeftSection"]}>
                      <h2 className={styles["subHeading"]}>Explore Products</h2>
                      <div className={styles["categoryContainer"]}>
                        <div className={styles["itemsContainer"]}>
                          {categoryDetails.map((item, i) => (
                            <div
                              onClick={() => {
                                setCategoryId(item.id);
                              }}
                              key={i}
                              className={`${styles["item"]} ${
                                categoryId === item.id ? styles["active"] : ""
                              }`}
                            >
                              <div className={styles["imgWrapper"]}>
                                <Image
                                  src={item?.Image}
                                  alt={item?.name}
                                  quality={100}
                                  priority
                                  width={24}
                                  height={24}
                                  className={styles["itemImage"]}
                                />
                              </div>
                              <p className={styles["itemName"]}>{item.name}</p>
                            </div>
                          ))}
                        </div>
                      </div>
                    </div>
                    <div className={styles["leftBannerContainer"]}>
                      <Link
                        href={
                          "https://play.google.com/store/apps/details?id=app.deliverIt&pli=1"
                        }
                        target="_blank"
                      >
                        <Image
                          src={getImage("/productListingPage/leftBanner.png")}
                          alt="Banner"
                          width={260}
                          height={260}
                          className={styles["img"]}
                        />
                      </Link>
                    </div>
                  </div> */}
                  <div className="col-sm-12 col-md-12 col-lg-12 ps-lg-2">
                    <div className="row g-2">
                      {wishListProduct?.length > 0 ? (
                        wishListProduct
                          .filter(
                            (list) =>
                              categoryId === 0 ||
                              list.category_details.id === categoryId
                          )
                          .map((item, index) => (
                            <div
                              key={item?.id || index}
                              className="col-sm-12 col-md-6 col-lg-3"
                            >
                              <ProductCard
                                productData={item}
                                onWishlistUpdate={handleWishlistUpdate}
                              />
                            </div>
                          ))
                      ) : (
                        <></>
                      )}
                    </div>
                  </div>
                </>
              ) : (
                <div className="col-12">
                  {/* <div className={styles["mobileSidebar"]}>
                    <div className={styles["subCategoryContainer"]}>
                      <div className={styles["itemsContainer"]}>
                        {categoryDetails.map((item, i) => (
                          <div
                            onClick={() => {
                              setCategoryId(item.id);
                            }}
                            key={i}
                            className={
                              categoryId === item.id
                                ? styles["active"]
                                : styles["productContainer"]
                            }
                          >
                            <Image
                              src={item?.Image}
                              alt={item?.name}
                              quality={100}
                              priority
                              width={32}
                              height={32}
                            />
                            <p className={styles["itemName"]}>{item?.name}</p>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div> */}
                  <div className={`${styles["mobileProducts"]}`}>
                    <div className="row g-3">
                      {wishListProduct?.length > 0 ? (
                        wishListProduct.map((item, index) => (
                          <div key={item?.id || index} className="col-12">
                            <ProductCard
                              productData={item}
                              onWishlistUpdate={handleWishlistUpdate}
                            />
                          </div>
                        ))
                      ) : (
                        <></>
                      )}
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      ) : (
        <>
          <div className="text-center mt-5">
            <Image
              src={getImage("wishList/wishlistEmpty.svg")}
              alt="no wishlist"
              width={100}
              height={120}
            />
            <h2 className={styles["head"]}>Your wishlist is empty</h2>
            <p className={styles["msg"]}>
              Add your favorite items to your wishlist!
            </p>
            <button
              className={styles["continue-shop"]}
              onClick={() => push("/")}
            >
              Continue Shopping
            </button>
          </div>
        </>
      )}
    </>
  );
};

export default WishListPage;
