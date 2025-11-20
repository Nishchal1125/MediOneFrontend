"use client";

import styles from "./scss/searchPage.module.scss";
import Image from "next/image";
import ProductCard from "../common/productCard";
import { useDataStore } from "@/api/store/store";
import { DIT_Config } from "@/config";
import { useSearchParams, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { trackEvent } from "@/factory/webengage/webengage";
import { eventName } from "@/factory/webengage/eventNameConstants";
import { useLoading } from "@/factory/genericAssets/Loader/loadingContext";
import { __isMobile, getCookie, getImage, showErrorPopup, getLocalStorage, } from "@/factory/DIT";
import {
  getAllBrand,
  GetAllCategoryApi,
  saveSearchHistoryApi,
  SearchProductApi,
  suggestSearchApi,
} from "@/api/setting";
import { useDebounce } from "@/factory/genericAssets/Debounce";
import SearchLoading from "@/app/(routes)/(other)/search/loading";
import LoginModal from "../Login";
import SearchFilter from "../common/searchFilter";

const SearchPage = () => {
  const [firstLoad, setFirstLoad] = useState(true);
  const searchParams = useSearchParams();
  const q = searchParams.get("q") || "";
  const { push } = useRouter();
  const { setLoading } = useLoading();
  const isMobile = __isMobile();
  const deviceIdData = getCookie(DIT_Config.DEVICE_ID);
  const OrderDelivery = useDataStore((store) => store?.OrderDeliveryType);
  const warehouseId = useDataStore((store) => store?.WarehouseId);
  const [searchData, setSearchData] = useState({
    products: [],
    recent_searches: [],
  });
  const debouncedQuery = useDebounce(q, 800);
  const [show, setShow] = useState(false);
  const [pageName, setPageName] = useState("");
  const [brandList, setBrandList] = useState(null);
  const [categoryList, setCategoryList] = useState(null);
  const [cat, setCat] = useState(null);
  const [brand, setBrand] = useState(null);
  const [brandFilter, setBrandFilter] = useState<string[]>([]);
  const [categoryFilter, setCategoryFilter] = useState<string[]>([]);
  const [subCategoryFilter, setSubCategoryFilter] = useState<string[]>([]);
  const [priceFilter, setPriceFilter] = useState<string>("");
  // const [showDropdown, setShowDropdown] = useState(false);
  // const [suggestList, setSuggestList] = useState(null);

  const handleShow = () => {
    setShow(!show);
  };

  const params = {
    page: 1,
    search: debouncedQuery,
    delivery_type: OrderDelivery,
    warehouse_id: warehouseId?.data?.warehouseId,
    ...(brandFilter?.length && { brand_ids: brandFilter.join(",") }),
    ...(categoryFilter?.length && { category_ids: categoryFilter.join(",") }),
    ...(subCategoryFilter?.length && {
      subcategory_ids: subCategoryFilter.join(","),
    }),
    ...(priceFilter && { price: priceFilter }),
  };

  useEffect(() => {
    if (debouncedQuery && debouncedQuery.trim().length > 1) {
      push(`/search?q=${debouncedQuery.trim()}`);
    } else if (!debouncedQuery) {
      push(`/search`);
      setFirstLoad(true);
    }
  }, [debouncedQuery]);

  // useEffect(() => {
  //   const body = document.body;

  //   if (showDropdown) {
  //     const scrollY = window.scrollY;
  //     body.style.position = "fixed";
  //     body.style.top = `-${scrollY}px`;
  //     body.style.width = "100%";
  //   } else {
  //     const scrollY = body.style.top;
  //     body.style.position = "";
  //     body.style.top = "";
  //     body.style.width = "";
  //     window.scrollTo(0, parseInt(scrollY || "0") * -1);
  //   }

  //   return () => {
  //     body.style.position = "";
  //     body.style.top = "";
  //     body.style.width = "";
  //   };
  // }, [showDropdown]);

  useEffect(() => {
    if (deviceIdData && debouncedQuery !== undefined && warehouseId)
      getProducts();
  }, [
    debouncedQuery,
    deviceIdData,
    OrderDelivery,
    warehouseId,
    priceFilter,
    brandFilter,
    categoryFilter,
    subCategoryFilter,
  ]);

  //   useEffect(() => {
  //   if (debouncedQuery?.trim().length > 0) {
  //     suggestSearchApi({ search: debouncedQuery }).then((res) => {
  //       if (res?.https_status === 200 && res?.data?.length > 0) {
  //         setSuggestList(res?.data);
  //         setShowDropdown(true);
  //       } else {
  //         setSuggestList([]);
  //         setShowDropdown(false);
  //       }
  //     });
  //   } else {
  //     setSuggestList([]);
  //     setShowDropdown(false);
  //   }
  // }, [debouncedQuery]);

  useEffect(() => {
    if (warehouseId) {
      GetAllCategoryApi({
        status: 1,
        warehouseId: warehouseId?.data?.warehouseId,
      })
        .then((res) => {
          if (res.status_code === 1) {
            setCategoryList(res?.data || []);
          } else showErrorPopup();
        })
        .catch(() => showErrorPopup())
        .finally(() => setLoading(false));
      getAllBrand()
        .then((res) => {
          if (res.status_code === 1) {
            setBrandList(res?.data || []);
          } else showErrorPopup();
        })
        .catch(() => showErrorPopup())
        .finally(() => setLoading(false));
    }
  }, [warehouseId]);

  const getProducts = () => {
    if (firstLoad) setFirstLoad(true);
    setLoading(true);
    SearchProductApi(params)
      .then((res) => {
        if (res?.http_status === 200) {
          setBrand(res?.data?.brands || []);
          setCat(res?.data?.categories || []);
          setSearchData({
            products: res?.data?.products || [],
            recent_searches: res?.data?.recent_searches || [],
          });
          trackEvent(eventName.searchString, {
            "Search Keyword": params?.search,
            "Item Count": res?.data?.products?.length || 0,
            "GST Toggle":
              getLocalStorage(DIT_Config.PRICE_WITH_TAX) === "true"
                ? true
                : false,
          });
        } else {
          setSearchData({ products: [], recent_searches: [] });
        }
      })
      .catch(() => {
        showErrorPopup();
        setSearchData({ products: [], recent_searches: [] });
      })
      .finally(() => {
        setLoading(false);
        setFirstLoad(false);
      });
  };

  const saveSearchHistory = (name: string) => {
    setLoading(true);
    saveSearchHistoryApi({ search: name, deviceId: deviceIdData })
      .then((res) => {
        if (res?.status_code === 1) {
          setSearchData({ products: [], recent_searches: [] });

          SearchProductApi({ ...params, search: name })
            .then((res) => {
              if (res?.http_status === 200) {
                setSearchData({
                  products: res?.data?.products || [],
                  recent_searches: res?.data?.recent_searches || [],
                });
              }
            })
            .catch(() => {
              showErrorPopup();
              setSearchData({ products: [], recent_searches: [] });
            })
            .finally(() => setLoading(false));
        }
      })
      .then(() => {
        showErrorPopup();
      })
      .finally(() => setLoading(false));
  };

  if (firstLoad) {
    return <SearchLoading isMobile={isMobile} />;
  }

  return (
    <>
      <div className={styles["searchContainer"]}>
        {/* {showDropdown && (
          <>
            <div
              className={styles["dropdownOverlay"]}
              onClick={() => setShowDropdown(false)}
            />
            <div className={styles["customeDropDown"]}>
              <div className={styles["content"]}>
                {suggestList?.length > 0 &&
                  suggestList?.map((item, i) => {
                    return (
                      <div
                        key={i}
                        className={styles["timing"]}
                        onClick={() => {
                          push(`/search?q=${item.name}`);
                          setShowDropdown(false);
                        }}
                      >
                        <div>
                          <Image
                            src={getImage("/search/search.svg")}
                            alt="search"
                            width={16}
                            height={16}
                          />
                        </div>
                        <div>
                          <p className={styles["time"]}>{item.name}</p>
                        </div>
                      </div>
                    );
                  })}
              </div>
            </div>
          </>
        )} */}
        {searchData?.recent_searches?.length > 0 && !q ? (
          <div className={styles["top"]}>
            {searchData?.recent_searches?.length > 0 && (
              <div className={styles["recent"]}>
                <div>
                  <h4 className={styles["heading"]}>Recent searches</h4>
                </div>
                <div>
                  <p>Clear All</p>
                </div>
              </div>
            )}

            <div className={styles["recentItems"]}>
              {searchData?.recent_searches?.map((item, i) => (
                <div key={i}>
                  <div
                    className={styles["search"]}
                    role="button"
                    onClick={() => {
                      // const itemCount = searchData?.products?.length || 0;
                      // trackEvent(eventName.recentSearch, {
                      //   "Search Keyword": item?.name,
                      //   "Item Count": itemCount,
                      // });
                      saveSearchHistory(item?.name);
                      push(`/search?q=${item?.name}`);
                    }}
                  >
                    <Image
                      src={getImage("search/search.svg")}
                      alt="search"
                      width={16}
                      height={16}
                    />
                    <p>{item?.name}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        ) : (
          <></>
        )}

        <SearchFilter
          brandList={brandList}
          categoryList={categoryList}
          setPriceFilter={setPriceFilter}
          setBrandFilter={setBrandFilter}
          cat={cat}
          brand1={brand}
          setCategoryFilter={setCategoryFilter}
          setSubCategoryFilter={setSubCategoryFilter}
        />

        {searchData?.products?.length > 0 ? (
          <>
            <div className={styles["bottom"]}>
              <div className={styles["trend"]}>
                <h4 className={styles["trending"]}>
                  {!q ? "Trending searches" : `Showing Results for "${q}"`}
                </h4>
              </div>
              <div className="row">
                {searchData?.products?.map((item) => (
                  <div
                    key={item?.id}
                    className="col-sm-6 col-md-6 col-lg-3 col-xl-3 mb-3"
                  >
                    <ProductCard
                      productData={item}
                      handleShow={handleShow}
                      setPageName={setPageName}
                    />
                  </div>
                ))}
              </div>
            </div>
          </>
        ) : q ||
          brandFilter.length > 0 ||
          categoryFilter.length > 0 ||
          subCategoryFilter.length > 0 ||
          priceFilter ? (
          <div className={styles["noProduct"]}>
            <Image
              src={getImage("search/no_product.svg")}
              alt=""
              width={isMobile ? 103 : 150}
              height={isMobile ? 103 : 150}
              className="object-fit-contain"
            />
            <div className="fs-2 fw-normal">
              No result{" "}
              {q && (
                <>
                  for{" "}
                  <span className="fs-2 fw-semibold">
                    <q>{q}</q>
                  </span>
                </>
              )}
            </div>
            <div className={styles["requestBtnContainer"]}>
              <button
                className={styles["requestBtn"]}
                onClick={() => push("/myaccount?tabId=5")}
              >
                Request New Product
              </button>
            </div>
          </div>
        ) : (
          <>{/* <SearchPageSkeleton isMobile={isMobile} /> */}</>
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

export default SearchPage;
