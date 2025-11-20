"use client";
import { useDataStore } from "@/api/store/store";
import Image from "next/image";
import styles from "./scss/home.module.scss";
import { useRouter } from "next/navigation";
import React, { useEffect, useRef, useState } from "react";
import { eventName } from "@/factory/webengage/eventNameConstants";
import {
  __isMobile,
  convertName,
  getCookie,
  getImage,
  setLocalStorage,
  showErrorPopup,
} from "@/factory/DIT";
import { DIT_Config } from "@/config";
import ProductsInCarousel from "../common/productsInCarousel";
import StickyMobileMenu from "../stickyMobileMenu";
import GenericSwiper from "../common/swiper";
import {
  // CatProdApi,
  collectionApiData,
  // GetAllCategoryApi,
  homeDataApi,
  widgetCollectionSubCatProductApi,
} from "@/api/setting";
import { useLoading } from "@/factory/genericAssets/Loader/loadingContext";
import Link from "next/link";
import { trackEvent } from "@/factory/webengage/webengage";

type Banner = {
  red_category_id: number | null;
  red_sub_category_id: number | null;
  red_product_id: number | null;
  category_name: string;
  product_name: string;
  sub_category_name: string;
};

const Home = () => {
  const { push } = useRouter();
  const { setLoading } = useLoading();
  const isMobile = __isMobile();
  const [bannerData, setBannerData] = useState(null);
  const [pageSections, setPageSections] = useState([]);
  // const [allCMSData, setAllCMSData] = useState(posts);
  // const [homePageWidgets, setHomePageWidgets] = useState(null);
  const showMenu = useDataStore((state) => state.showMenu);
  const hideMenu = useDataStore((state) => state.hideMenu);
  const deviceIdDada = getCookie(DIT_Config.DEVICE_ID);
  const [firstLoad, setFirstLoad] = useState(true);
  const viewedBanners = useRef<Set<number>>(new Set());
  // const warehouseId = getLocalStorage(DIT_Config.WAREHOUSE_ID);
  const warehouseId = useDataStore((store) => store?.WarehouseId);
  const OrderDeliveryType = useDataStore((store) => store.OrderDeliveryType);

  const params = {
    deviceId: deviceIdDada,
    delivery_type: OrderDeliveryType,
    warehouseId: warehouseId?.data?.warehouseId,
  };

  // const ref = useViewTracker(eventName.categoryViewed, {
  //   "Category Id": "",
  //   "Category Name": "",
  //   "Item Count": "",
  // });

  useEffect(() => {
    showMenu();
    return () => {
      hideMenu();
    };
  }, []);

  useEffect(() => {
    if (deviceIdDada && warehouseId?.data?.warehouseId) fetchHomePageBanner();
  }, [deviceIdDada, OrderDeliveryType, warehouseId]);

  useEffect(() => {
    if (warehouseId?.data?.warehouseId) {
      fetchPageCMS();
    }
  }, [warehouseId]);

  const fetchHomePageBanner = () => {
    if (firstLoad) setFirstLoad(true);
    setLoading(true);
    if (
      warehouseId?.message?.toLowerCase() ===
        DIT_Config.NON_SERVICABLE_MESSAGE &&
      warehouseId?.status_code === 0
    ) {
      setLoading(false);
    } else {
      homeDataApi(params)
        .then((res) => {
          if (res.status_code === 1) {
            setBannerData(res.data);
            if (
              warehouseId?.message?.toLowerCase() ===
                DIT_Config.NON_SERVICABLE_MESSAGE &&
              warehouseId?.status_code === 0
            ) {
              setLoading(false);
            }
            // fetchHomePageWidgets();
          } else {
            setLoading(false);
            showErrorPopup();
          }
        })
        .catch((err) => {
          console.log(err);
          setLoading(false);
          showErrorPopup();
        })
        .finally(() => {
          if (firstLoad) setFirstLoad(false);
        });
    }
  };

  // const fetchHomePageWidgets = () => {
  //   let params = {
  //     deviceId: deviceIdDada,
  //     delivery_type: OrderDeliveryType,
  //     warehouseId: warehouseId?.data?.warehouseId,
  //   };
  //   if (
  //     warehouseId?.message?.toLowerCase() ===
  //       DIT_Config.NON_SERVICABLE_MESSAGE &&
  //     warehouseId?.status_code === 0
  //   ) {
  //     setLoading(false);
  //   } else {
  //     CatProdApi(params)
  //       .then((res) => {
  //         if (res.status_code === 1) {
  //           setHomePageWidgets(res);
  //         } else showErrorPopup();
  //       })
  //       .catch((err) => {
  //         console.log(err);
  //         showErrorPopup();
  //       })
  //       .finally(() => {
  //         setLoading(false);
  //       });
  //   }
  // };

  const handleDynamicProductWidgets = async (sections) => {
    const widgetsNeedingData = sections.filter(
      (s) =>
        s?.referenceConfigName?.toLowerCase() === DIT_Config.COLLECTION &&
        s?.referenceConfigData?.isApiCallRequired
    );

    const fetchedData = await Promise.all(
      widgetsNeedingData.map(async (widget) => {
        try {
          const params = {
            referenceConfigName: "collection",
            collectionSlug: widget?.referenceConfigData?.data?.[0]?.value,
            collectionId: widget?.referenceConfigData?.collectionId,
            subcategoryId: null,
            order_delivery_type: OrderDeliveryType,
          };

          const res = await widgetCollectionSubCatProductApi(params);

          if (res?.status_code === 1) {
            return {
              identifier:
                widget?.referenceConfigData?.collectionId ||
                widget?.id ||
                widget?.name,
              updatedWidget: {
                ...widget,
                referenceConfigData: {
                  ...widget.referenceConfigData,
                  productData: res.data || [],
                },
              },
            };
          }

          return {
            identifier:
              widget?.referenceConfigData?.collectionId ||
              widget?.id ||
              widget?.name,
            updatedWidget: widget,
          };
        } catch (err) {
          console.error("Error loading widget:", widget.name, err);
          return {
            identifier:
              widget?.referenceConfigData?.collectionId ||
              widget?.id ||
              widget?.name,
            updatedWidget: widget,
          };
        }
      })
    );

    const widgetMap = new Map(
      fetchedData.map((item) => [
        String(item.identifier).toLowerCase(),
        item.updatedWidget,
      ])
    );

    const finalSections = sections.map((section) => {
      const key =
        section?.referenceConfigData?.collectionId ||
        section?.id ||
        section?.name;

      const updated = widgetMap.get(String(key).toLowerCase());
      return updated ? updated : section;
    });

    setPageSections(finalSections);
  };

  const fetchPageCMS = async () => {
    if (
      warehouseId?.message?.toLowerCase() ===
        DIT_Config.NON_SERVICABLE_MESSAGE &&
      warehouseId?.status_code === 0
    ) {
      setLoading(false);
    } else {
      try {
        setLoading(true);
        let params = {
          pageId: "Web_Home_Page",
          warehouseId: warehouseId?.data?.warehouseId,
        };
        const res = await collectionApiData(params);
        if (res.status_code === 1) {
          const sections =
            res.data?.cmsData?.pages?.[0]?.pageConfiguration?.sections || [];
          await handleDynamicProductWidgets(sections);
        } else {
          showErrorPopup();
        }
      } catch (err) {
        console.log(err);
        showErrorPopup();
      } finally {
        setLoading(false);
      }
    }
  };

  const generateBannerUrl = (banner: Banner): string => {
    const categoryId = banner.red_category_id;
    const subCategoryId = banner.red_sub_category_id;
    const productId = banner.red_product_id;
    const categoryName = banner.category_name;
    const productName = banner.product_name;
    const subCategoryName = banner.sub_category_name;

    if (productId) {
      return `/prd/${categoryName}/${productId}/${productName}`;
    } else if (categoryId && subCategoryId) {
      return `/plp/${categoryId}/${subCategoryName}/${subCategoryId}`;
    } else if (categoryId) {
      return `/plp/${categoryId}/${categoryName}/all`;
    } else {
      return "/";
    }
  };

  if (firstLoad) {
    return (
      <div className={isMobile ? "" : "DIT_pagecontainer"}>
        <div className={styles.skeletonWrapper}>
          <div className={styles.banner}></div>

          <section className={styles.section}>
            {Array.from({ length: 2 }).map((_, i) => (
              <div key={i} className={styles.productBlock}>
                <div className={styles.sectionHead}></div>
                <div className={styles.productRow}>
                  {Array.from({ length: 7 }).map((_, j) => (
                    <div key={j} className={styles.productCard}>
                      <div className={styles.productImg}></div>
                      <div className={styles.productText}></div>
                      {/* <div className={styles.productTextSmall}></div> */}
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </section>
        </div>
      </div>
    );
  }

  const handleBannerView = (index: number) => {
    const banner = bannerData?.banner?.[index];
    if (!banner || viewedBanners.current.has(index)) return;

    trackEvent(eventName.bannerViewed, {
      "Banner Name": banner?.title,
      "Banner Category": banner?.category_name,
      "cms image name": banner?.image,
    });

    viewedBanners.current.add(index);
  };

  const renderPageWidgets = (sections) => {
    if (sections?.referenceConfigName.toLowerCase() === DIT_Config.BANNER) {
      return (
        <></>
        // <div className={`position-relative ${styles.sectionWrapper}`} key={i}>
        //   <GenericSwiper
        //     slidesPerView={1}
        //     spaceBetween={10}
        //     loop={true}
        //     autoplay={true}
        //     pagination={true}
        //     className={`${styles.homeBanner} container rounded-3`}
        //   >
        //     {section?.referenceConfigData?.data?.map((banner, index) => {
        //       return (
        //         <React.Fragment key={index}>
        //           {banner.red_category_id ||
        //           banner.red_product_id ||
        //           banner.red_sub_category_id ? (
        //             <Link href={generateBannerUrl(banner)}>
        //               <Image
        //                 src={banner.image}
        //                 alt={banner.name || `Banner ${index + 1}`}
        //                 layout="responsive"
        //                 width={1400}
        //                 height={400}
        //                 quality={100}
        //                 priority
        //               />
        //             </Link>
        //           ) : (
        //             <div
        //               key={banner.id || index}
        //               className="position-relative  rounded-3"
        //             >
        //               <Image
        //                 src={banner.image || "/assets/images/banner.png"}
        //                 alt={banner.title || `Banner ${index + 1}`}
        //                 layout="responsive"
        //                 width={1400}
        //                 height={400}
        //                 quality={100}
        //                 priority
        //               />
        //             </div>
        //           )}
        //         </React.Fragment>
        //       );
        //     })}
        //   </GenericSwiper>
        // </div>
      );
    }
    if (sections?.referenceConfigName.toLowerCase() === DIT_Config.CATEGORY) {
      return (
        <div className={styles.categorySection}>
          <div
            className={`${isMobile ? "" : "DIT_pagecontainer"} ${
              styles.sectionWrapper
            }`}
          >
            <div className={styles.categoryHeadSection}>
              <h2 className={`${styles.categoryHead}`}>{sections?.name}</h2>
            </div>
            <div className={styles.categoryBodySection}>
              {sections?.referenceConfigData?.data?.map((item, i) => (
                <>
                  <div className={isMobile ? "" : "row"}>
                    <div
                      className={
                        isMobile ? "" : "col-sm-12 col-md-12 col-lg-12"
                      }
                    >
                      <div
                        className={styles.categoryItemBody}
                        key={i}
                        onClick={() => {
                          setLocalStorage(DIT_Config.CATEGORY_NAME, item?.name);
                          push(
                            `/plp/${item?.id}/${convertName(item?.name)}/all`
                          );
                        }}
                        role="button"
                      >
                        <div className={styles.catBoxBG}>
                          <Image
                            src={
                              item?.image ||
                              "/assets/images/productCard/no-image.svg"
                            }
                            alt=""
                            quality={100}
                            priority
                            width={80}
                            height={80}
                          />
                        </div>
                        {item?.name && (
                          <div className={styles["catName"]}>{item?.label}</div>
                        )}
                      </div>
                    </div>
                  </div>
                </>
              ))}
            </div>
          </div>
        </div>
      );
    }
    if (
      sections?.referenceConfigName.toLowerCase() === DIT_Config.COLLECTION &&
      !sections?.referenceConfigData?.isApiCallRequired
    ) {
      return (
        <section
          className="section_divide"
          style={{
            // backgroundImage: `url(/assets/images/brandbanner.png)`,
            backgroundImage: `url(${
              isMobile ? sections?.mobileBgImage : sections?.bgImage
            })`,
            backgroundRepeat: "no-repeat",
            backgroundPosition: "center",
            backgroundSize: "cover",
          }}
        >
          <div
            className={`${isMobile ? "" : "DIT_pagecontainer"} ${
              styles.sectionWrapper
            }`}
          >
            <div className={isMobile ? "" : "row"}>
              <div className={isMobile ? "" : "col-sm-12 col-md-12 col-lg-12"}>
                <div>
                  <h2 className={`${styles.collectionHead}`}>
                    {sections?.name}
                  </h2>
                </div>
                <div className={styles.collectionBody}>
                  {sections?.referenceConfigData?.data?.map((item, i) => (
                    <>
                      <div
                        className={styles.categoryItemBody}
                        key={i}
                        onClick={() => {
                          push(`/collection/${item?.name}/${item?.value}`);
                        }}
                        role="button"
                      >
                        <Image
                          src={
                            item?.thumbnail ||
                            "/assets/images/productCard/no-image.svg"
                          }
                          alt=""
                          quality={100}
                          priority
                          width={isMobile ? 100 : 176}
                          height={isMobile ? 100 : 210}
                        />
                      </div>
                    </>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </section>
      );
    }
    if (
      sections?.referenceConfigName.toLowerCase() === DIT_Config.COLLECTION &&
      sections?.referenceConfigData?.isApiCallRequired
    ) {
      return (
        <section className="section_divide">
          <div
            className={`${isMobile ? "" : "DIT_pagecontainer"} ${
              styles.sectionWrapper
            }`}
          >
            <div className={isMobile ? "" : "row"}>
              <div className={isMobile ? "" : "col-sm-12 col-md-12 col-lg-12"}>
                <div className={styles.collectionBody}>
                  <ProductsInCarousel
                    productData={sections?.referenceConfigData?.productData}
                    pageTitle={sections?.name || ""}
                  />
                </div>
              </div>
            </div>
          </div>
        </section>
      );
    }
  };

  return (
    <>
      {bannerData?.banner?.length > 0 ? (
        <div className="position-relative">
          <GenericSwiper
            slidesPerView={1}
            spaceBetween={10}
            loop={true}
            autoplay={true}
            pagination={true}
            className={`${styles.homeBanner} container rounded-3`}
            onSlideChange={(swiper) => handleBannerView(swiper.realIndex)}
          >
            {bannerData?.banner?.map((banner, index) => {
              return (
                <React.Fragment key={index}>
                  {banner.red_category_id ||
                  banner.red_product_id ||
                  banner.red_sub_category_id ? (
                    <Link href={generateBannerUrl(banner)}>
                      <Image
                        src={isMobile ? banner.mobile_image : banner.image}
                        alt={banner.title || `Banner ${index + 1}`}
                        layout="responsive"
                        width={1400}
                        height={400}
                        quality={100}
                        priority
                        onClick={() =>
                          trackEvent(eventName.bannerClicked, {
                            "Banner Name": banner?.title,
                            "Banner Category": banner?.category_name,
                            "cms image name": banner?.image,
                            "redirect cta if any": generateBannerUrl(banner),
                          })
                        }
                      />
                    </Link>
                  ) : (
                    <div
                      key={banner.id || index}
                      className="position-relative  rounded-3"
                    >
                      <Image
                        src={banner.image || "/assets/images/banner.png"}
                        alt={banner.title || `Banner ${index + 1}`}
                        layout="responsive"
                        width={1400}
                        height={400}
                        quality={100}
                        priority
                      />
                    </div>
                  )}
                </React.Fragment>
              );
            })}
          </GenericSwiper>
        </div>
      ) : (
        <></>
      )}

      <section className="section_divide">
        {pageSections?.map((section, i) => (
          <React.Fragment key={i}>{renderPageWidgets(section)}</React.Fragment>
        ))}
      </section>

      {/* <section>
        {homePageWidgets?.data?.length > 0 &&
          homePageWidgets?.data?.map((itm, i) => {
            if (itm?.products?.length === 0) return null;
            return (
              <div className="section_divide" key={`prod${i}`}>
                <ProductsInCarousel
                  productData={itm.products}
                  pageTitle={itm.name || ""}
                />
              </div>
            );
          })}
      </section> */}
      {isMobile ? (
        <Link
          href={
            "https://play.google.com/store/apps/details?id=app.deliverIt&pli=1"
          }
          target="_blank"
        >
          <Image
            src={getImage("mwebBottomBanner.svg")}
            alt="bannr"
            fill
            className={`position-relative ${styles["deskBottmBanner"]}`}
          />
        </Link>
      ) : (
        <div className="">
          <Link
            href={
              "https://play.google.com/store/apps/details?id=app.deliverIt&pli=1"
            }
            target="_blank"
          >
            <Image
              src={getImage("homeBottomBanner.svg")}
              alt="bannr"
              fill
              className={`position-relative ${styles["deskBottmBanner"]}`}
            />
          </Link>
        </div>
      )}
      <StickyMobileMenu />
    </>
  );
};

export default Home;
