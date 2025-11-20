"use client";

import { useEffect, useState } from "react";
import {
  useParams,
  usePathname,
  useRouter,
  useSearchParams,
} from "next/navigation";
import { GetAllCategoryApi } from "@/api/setting";
import { useDataStore } from "@/api/store/store";
import {
  convertName,
  showErrorPopup,
  getCookie,
  getImage,
  __isMobile,
  setLocalStorage,
  getLocalStorage,
} from "@/factory/DIT";
import { DIT_Config } from "@/config";
import Image from "next/image";
import styles from "./scss/singleLineHeader.module.scss";
import HeaderCartIcon from "../layout/header/headerCartIcon";
import HeaderSearchIcon from "../layout/header/headerSearchIcon";
import StandardAndQuickTab from "../layout/header/StandardAndQuickTab/standardAndQuickTab";
import DeleteAccountPopUp from "../deleteAccountPopUp";
import { trackEvent } from "@/factory/webengage/webengage";
import { eventName } from "@/factory/webengage/eventNameConstants";

const MobileOverlayHeader = ({ title }) => {
  const pathname = usePathname();
  const { cate_id } = useParams();
  const searchParams = useSearchParams();
  const router = useRouter();
  const [overlayOpen, setOverlayOpen] = useState(false);
  const [show, setShow] = useState(false);
  const [categoryList, setCategoryList] = useState([]);
  const [activeCategory, setActiveCategory] = useState(title);
  const token = getCookie(DIT_Config.TOKEN_NAME);
  const orderDelivery = useDataStore((store) => store?.OrderDeliveryType);
  const isCategoryPage = pathname.startsWith("/plp");
  const isProductDetailsPage = pathname.startsWith("/prd");
  const isOrderSummaryPage = pathname.startsWith("/ordersummary");
  const isCollectionPage = pathname.startsWith("/collection");
  const isWishlistPage = pathname === "/wishlist";
  const isCartPage = pathname === "/cart";
  const isCheckoutPage = pathname === "/checkout";
  const isOrderSuccessPage = pathname === "/ordersuccess";
  const tabId = searchParams.get("tabId");
  const isOutletPage = pathname === "/myaccount" && tabId === "3";
  const isProfilePage = pathname === "/myaccount" && tabId === "4";
  const isMobile = __isMobile();
  const isB2B = getLocalStorage(DIT_Config.IS_B2B);
  const warehouseId = useDataStore((store) => store?.WarehouseId);

  const showBackButton =
    pathname === "/wallet" ||
    pathname === "/privacy-policy" ||
    pathname === "/about-us" ||
    pathname === "/terms-conditions" ||
    pathname === "/faq" ||
    isWishlistPage ||
    isCartPage ||
    isCheckoutPage ||
    pathname === "/myaccount" ||
    pathname === "/contact-us" ||
    pathname === "/notification" ||
    isCollectionPage ||
    isCategoryPage ||
    isProductDetailsPage ||
    isOrderSummaryPage;

  useEffect(() => {
    if (warehouseId?.data?.warehouseId && cate_id) {
      const payload = {
        status: 1,
        warehouseId: warehouseId?.data?.warehouseId,
      };
      GetAllCategoryApi(payload)
        .then((res) => {
          setCategoryList(res?.data || []);
        })
        .catch(() => {
          showErrorPopup();
        });
    }
  }, [warehouseId]);

  useEffect(() => {
    if (categoryList?.length > 0 && cate_id) {
      const current = categoryList.find(
        (cat) => String(cat.id) === String(cate_id)
      );
      if (current) {
        setActiveCategory(current.name);
      }
    }
  }, [cate_id, categoryList]);

  const handleCategoryClick = (cat) => {
    setActiveCategory(cat.name);
    setOverlayOpen(false);
    router.push(`/plp/${cat.id}/${convertName(cat.name)}/all`);
  };

  const handleClose = () => setShow(false);

  return (
    <>
      <div
        className={`${styles["header-parent"]} ${
          overlayOpen ? styles["overlay-expanded"] : ""
        } ${isCartPage || isCheckoutPage ? styles["cart-page-header"] : ""} ${
          token &&
          isCartPage &&
          orderDelivery === DIT_Config.ORDER_TYPE?.STANDARD
            ? styles["cart-gradient-standard"]
            : ""
        } ${
          token &&
          isCartPage &&
          orderDelivery === DIT_Config.ORDER_TYPE?.QUICK_DELIVERY
            ? styles["cart-gradient-quick"]
            : ""
        }`}
      >
        <div className={styles["header-container"]}>
          {showBackButton && (
            <div
              className={styles["back-button"]}
              onClick={() => router.back()}
            >
              <svg width="8" height="14" viewBox="0 0 8 14" fill="none">
                <path
                  d="M2.78328 7.71079C2.69677 7.61783 2.62809 7.50723 2.58123 7.38537C2.53437 7.26351 2.51024 7.13281 2.51024 7.00079C2.51024 6.86878 2.53437 6.73808 2.58123 6.61622C2.62809 6.49436 2.69677 6.38376 2.78328 6.29079L7.02021 1.71079C7.10673 1.61783 7.1754 1.50723 7.22226 1.38537C7.26913 1.26351 7.29325 1.1328 7.29325 1.00079C7.29325 0.868781 7.26913 0.738075 7.22226 0.616216C7.1754 0.494357 7.10673 0.383756 7.02021 0.290792C6.84726 0.104542 6.6133 0 6.36944 0C6.12558 0 5.89162 0.104542 5.71867 0.290792L1.48175 4.88079C0.963159 5.44329 0.671875 6.20579 0.671875 7.00079C0.671875 7.7958 0.963159 8.55829 1.48175 9.12079L5.71867 13.7108C5.8906 13.8955 6.12266 13.9997 6.36482 14.0008C6.48631 14.0016 6.60673 13.9763 6.7192 13.9266C6.83166 13.8768 6.93396 13.8035 7.02021 13.7108C7.10673 13.6178 7.1754 13.5072 7.22226 13.3854C7.26913 13.2635 7.29325 13.1328 7.29325 13.0008C7.29325 12.8688 7.26913 12.7381 7.22226 12.6162C7.1754 12.4944 7.10673 12.3838 7.02021 12.2908L2.78328 7.71079Z"
                  fill="#626262"
                />
              </svg>
            </div>
          )}

          <div className={styles["header-title"]}>
            {/* {!token || isOrderSuccessPage ? (
              <Image
                src={getImage("/logo.svg")}
                alt="logo"
                width={46}
                height={40}
              />
            ) : ( */}
            <div aria-label="Search">
              {isCategoryPage ? activeCategory : title}
            </div>
            {/* )} */}

            {isCategoryPage && (
              <div
                className={styles["changeCategoryContainer"]}
                onClick={() => setOverlayOpen(true)}
              >
                <div>
                  <p className={styles["changeCategoryText"]}>
                    Change Category
                  </p>
                </div>
                <div className={styles["topIconWrapper"]}>
                  <Image
                    src={getImage(
                      overlayOpen
                        ? "/singleLineHeader/topIcon.svg"
                        : "/singleLineHeader/dropIcon.svg"
                    )}
                    alt="Toggle Icon"
                    width={10}
                    height={7}
                  />
                </div>
              </div>
            )}
          </div>
        </div>

        {isProductDetailsPage && <HeaderCartIcon isMobile={isMobile} />}

        {(isCategoryPage || isCollectionPage || isWishlistPage) && (
          <div className={styles["rightContainer"]}>
            <HeaderSearchIcon />
            <HeaderCartIcon isMobile={isMobile} />
          </div>
        )}

        {token && (isCartPage || isCheckoutPage) && (
          <div className={styles["cart-tab-container"]}>
            <StandardAndQuickTab />
          </div>
        )}

        {isB2B !== "null" && isOutletPage && (
          <button
            className={styles["new-outlet-btn"]}
            role="button"
            onClick={() => {
              trackEvent(eventName.newOutletClicked, {
                Origin: "from outlet tab",
                "Account Type": isB2B === "true" ? "business" : "individual",
              });
              setLocalStorage(DIT_Config.PAGE_NAME, DIT_Config.NEW);
              router.push(`/onboard/add`);
            }}
          >
            <Image
              src={getImage("/myAccount/myOutlets/addIcon.svg")}
              alt="Add Icon"
              width={14}
              height={14}
            />
            <span>{isB2B === "true" ? "New Outlet" : "New Address"}</span>
          </button>
        )}

        {/* {isProfilePage && (
          <button
            className={styles["delete-account-btn"]}
            role="button"
            onClick={() => setShow(true)}
          >
            <Image
              src={getImage("myAccount/myOutlets/deleteIcon.svg")}
              alt="Delete Icon"
              width={16}
              height={16}
            />
            <span>Delete Account</span>
          </button>
        )} */}

        {isCategoryPage && overlayOpen && (
          <div className={styles["overlay"]}>
            <div className={styles["overlay-body"]}>
              {categoryList?.map((cat) => (
                <div
                  key={cat.id}
                  className={styles["categoryContainer"]}
                  onClick={() => handleCategoryClick(cat)}
                >
                  {cat?.Image && (
                    <div className={styles["imageContainer"]}>
                      <Image
                        src={cat?.Image?.includes("http") ? cat?.Image : ""}
                        alt={cat?.name}
                        width={64}
                        height={64}
                        className={styles["itemImage"]}
                      />
                    </div>
                  )}
                  {cat?.name && (
                    <div className={styles["categoryName"]}>{cat.name}</div>
                  )}
                </div>
              ))}
            </div>
            <div
              className={styles["overlay-footer"]}
              onClick={() => setOverlayOpen(false)}
            >
              <span className={styles["see-less-text"]}>See less</span>
              <Image
                src={getImage("/singleLineHeader/greenTopIcon.svg")}
                alt="Up Icon"
                width={10}
                height={7}
              />
            </div>
          </div>
        )}
      </div>
      {show && (
        <DeleteAccountPopUp
          show={show}
          setShow={setShow}
          handleClose={handleClose}
        />
      )}
    </>
  );
};

export default MobileOverlayHeader;
