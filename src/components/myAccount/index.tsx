"use client";
import styles from "./scss/myAccount.module.scss";
import Image from "next/image";
import {
  __isMobile,
  getCookie,
  getImage,
  getLocalStorage,
  setLocalStorage,
  showErrorPopup,
} from "@/factory/DIT";
import MyOrderComponent from "@/components/myAccount/myOrder";
import React, { useEffect, useState } from "react";
import RequestNewProduct from "@/components/myAccount/requestNewProduct";
import MyOutlets from "./myOutlets";
import Modal from "@/factory/genericAssets/Modal/modal";
import Support from "./support";
import MyOutlet from "./myOutlets/newOutletForm";
import MyProfile from "./myProfile";
import StickyMobileMenu from "../stickyMobileMenu";
import { useDataStore } from "@/api/store/store";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import LogoutConfirmationPopUp from "../logoutConfirmationPopUp";
import GstPopUp from "./gst";
import Link from "next/link";
import { DIT_Config } from "@/config";
import LoginModal from "../Login";
import { getOrgDetails, getTradeCreditStatus } from "@/api/setting";
import { useLoading } from "@/factory/genericAssets/Loader/loadingContext";
import TradeCreditBanner from "./tradeCreditBanner";
import { trackEvent } from "@/factory/webengage/webengage";
import { eventName } from "@/factory/webengage/eventNameConstants";

type MyAccountItem = {
  id: number;
  name: string;
  path: string | false;
  icon: string;
  iconHover: string;
  component: React.ReactNode;
};

const MyAccount = () => {
  const router = useRouter();
  const isMobile = __isMobile();
  const pathName = usePathname();
  const searchParams = useSearchParams();
  let tabId = Number(searchParams.get("tabId"));
  const token = getCookie(DIT_Config.TOKEN_NAME);
  const isMobileTabView = isMobile && tabId > 0;
  const [showSupport, setShowSupport] = useState(false);
  const [logoutShow, setLogoutShow] = useState(false);
  const [loginShow, setLoginShow] = useState(false);
  const [requestNewOutletForm, setRequestNewOutletForm] = useState(false);
  const [pageName, setPageName] = useState("");
  const [bnplData, setBnplData] = useState<any>(null);
  const [formData, setFormData] = useState();
  const showMenu = useDataStore((state) => state.showMenu);
  const hideMenu = useDataStore((state) => state.hideMenu);
  const { setLoading } = useLoading();
  const [showTax, setShowTax] = useState(
    getLocalStorage(DIT_Config.PRICE_WITH_TAX) === "true"
  );
  const [taxModalShow, setTaxModalShow] = useState(null);
  const { setPriceWithTax } = useDataStore();
  const isB2B = getLocalStorage(DIT_Config.IS_B2B);
  const orgId = getCookie(DIT_Config.CUSTOMER_ORG_ID);

  const isMyAccountPage = pathName === "/myaccount";
  const shouldShowTradeCreditBanner =
    isMobile && isMyAccountPage && (!tabId || tabId === 0);

  useEffect(() => {
    showMenu();
    return () => hideMenu();
  }, []);

  useEffect(() => {
    setPriceWithTax(showTax);
  }, [showTax]);

  useEffect(() => {
    if (tabId) {
      if (tabId === 6) setShowSupport(true);
    }
  }, [tabId]);

  useEffect(() => {
    fetchTradeCredit();
  }, []);

  const fetchTradeCredit = () => {
    setLoading(true);
    getTradeCreditStatus()
      .then((res) => {
        setBnplData(res?.data);
      })
      .catch(() => {
        showErrorPopup();
      })
      .finally(() => {
        setLoading(false);
      });
      getOrgDetails(orgId)
        .then((res) => {
          if (res?.status_code === 1) {
            setFormData(res?.data);
          }
        })
        .catch(() => {
          showErrorPopup();
        })
        .finally(() => {
          setLoading(false);
        });
  };

  if (!tabId || isNaN(tabId)) {
    if (!isMobile) {
      router.replace("/myaccount?tabId=1");
      return null;
    } else {
      tabId = 0;
    }
  }

  const MyAccountData: MyAccountItem[] = [
    {
      id: 1,
      name: "My Orders",
      path: "/myaccount?tabId=1",
      icon: "/myAccount/arrowForwardBlack.svg",
      iconHover: "/myAccount/arrowForwardWhite.svg",
      component: <MyOrderComponent />,
    },
    {
      id: 2,
      name: "My Wishlist",
      path: false,
      icon: "/myAccount/arrowForwardBlack.svg",
      iconHover: "/myAccount/arrowForwardWhite.svg",
      component: <></>,
    },
    isB2B === "true"
      ? {
          id: 3,
          name: "My Outlets",
          path: "/myaccount?tabId=3",
          icon: "/myAccount/arrowForwardBlack.svg",
          iconHover: "/myAccount/arrowForwardWhite.svg",
          component: requestNewOutletForm ? (
            <MyOutlet setRequestNewOutletForm={setRequestNewOutletForm} />
          ) : (
            <MyOutlets setRequestNewOutletForm={setRequestNewOutletForm} />
          ),
        }
      : {
          id: 3,
          name: "My Address",
          path: "/myaccount?tabId=3",
          icon: "/myAccount/arrowForwardBlack.svg",
          iconHover: "/myAccount/arrowForwardWhite.svg",
          component: requestNewOutletForm ? (
            <MyOutlet setRequestNewOutletForm={setRequestNewOutletForm} />
          ) : (
            <MyOutlets setRequestNewOutletForm={setRequestNewOutletForm} />
          ),
        },
    isB2B === "true"
      ? {
          id: 4,
          name: "My Business",
          path: "/myaccount?tabId=4",
          icon: "/myAccount/arrowForwardBlack.svg",
          iconHover: "/myAccount/arrowForwardWhite.svg",
          component: (
            <MyProfile
              bnplData={bnplData}
              fetchTradeCredit={fetchTradeCredit}
            />
          ),
        }
      : {
          id: 4,
          name: "My Profile",
          path: "/myaccount?tabId=4",
          icon: "/myAccount/arrowForwardBlack.svg",
          iconHover: "/myAccount/arrowForwardWhite.svg",
          component: <MyProfile bnplData={bnplData} />,
        },
    {
      id: 7,
      name: "Notification",
      path: false,
      icon: "/myAccount/arrowForwardBlack.svg",
      iconHover: "/myAccount/arrowForwardWhite.svg",
      component: <></>,
    },
    {
      id: 5,
      name: "Request New Product",
      path: "/myaccount?tabId=5",
      icon: "/myAccount/arrowForwardBlack.svg",
      iconHover: "/myAccount/arrowForwardWhite.svg",
      component: <RequestNewProduct />,
    },
    {
      id: 6,
      name: "Support",
      path: false,
      icon: "/myAccount/arrowForwardBlack.svg",
      iconHover: "/myAccount/arrowForwardWhite.svg",
      component: <></>,
    },
  ];

  const activeTab = MyAccountData.find((item) => item.id === tabId);

  const handleTabClick = (id: number, path: string | false) => {
    if (id === 6) {
      setShowSupport(true);
    } else if (id === 2) {
      router.push("/wishlist");
    } else if (id === 7) {
      router.push("/notification");
    } else if (path) {
      router.push(path);
    }
  };

  const handleClose = () => {
    setTaxModalShow(false);
  };

  const handleLoginShow = () => {
    setLoginShow(false);
  };

  return (
    <>
      {shouldShowTradeCreditBanner && isB2B === "true" && (
        <TradeCreditBanner bnplData={bnplData} formData={formData} />
      )}
      {isMobileTabView ? (
        <div className={styles["rightside"]}>
          {activeTab?.component}
          <StickyMobileMenu />
        </div>
      ) : (
        <>
          {!isMobile && <h5 className="fw-bold mb-3">My Account</h5>}
          {/* {isMobile && !token ? (
            <div className={styles["notLogin"]}>
              <Image
                src={getImage("login/notLogin.svg")}
                alt=""
                width={154}
                height={200}
              />
              <div
                className={styles["btnContainer"]}
                onClick={() => {
                  setPageName("Login");
                  setLoginShow(true);
                }}
              >
                <button className={styles["btn"]}>Login to Proceed</button>
              </div>
            </div>
          ) : ( */}
          <div className={styles["myAccountWrappper"]}>
            <div className={styles["sidebarWrapper"]}>
              <div className={styles["sidebarContainer"]}>
                {MyAccountData.map((item) =>
                  item.path ? (
                    <Link
                      key={item.id}
                      href={item.path}
                      onClick={() => handleTabClick(item.id, item.path)}
                      className={`${styles["sidebarItems"]} ${
                        tabId === item.id ? styles["active"] : ""
                      }`}
                    >
                      <span className={styles["sidebarItemsText"]}>
                        {item.name}
                      </span>
                      <div className={styles["itemArrawIcon"]}>
                        <Image
                          src={getImage(item.icon)}
                          alt="ArrowForward"
                          quality={100}
                          priority
                          width={16}
                          height={16}
                        />
                      </div>
                      <div className={styles["itemArrawIconhide"]}>
                        <Image
                          src={getImage(item.iconHover)}
                          alt="ArrowForward"
                          quality={100}
                          priority
                          width={16}
                          height={16}
                        />
                      </div>
                    </Link>
                  ) : (
                    <>
                      {!isMobile && item.id === 7 ? (
                        <></>
                      ) : (
                        <button
                          key={item.id}
                          onClick={() => handleTabClick(item.id, false)}
                          className={`${styles["sidebarItems"]} ${
                            tabId === item.id ? styles["active"] : ""
                          }`}
                        >
                          <span className={styles["sidebarItemsText"]}>
                            {item.name}
                          </span>
                          <div className={styles["itemArrawIcon"]}>
                            <Image
                              src={getImage(item.icon)}
                              alt="ArrowForward"
                              quality={100}
                              priority
                              width={16}
                              height={16}
                            />
                          </div>
                          <div className={styles["itemArrawIconhide"]}>
                            <Image
                              src={getImage(item.iconHover)}
                              alt="ArrowForward"
                              quality={100}
                              priority
                              width={16}
                              height={16}
                            />
                          </div>
                        </button>
                      )}
                    </>
                  )
                )}
              </div>

              <div className={styles["gstContainer"]}>
                <div className={styles["gstBtn"]}>
                  Show me prices inclusive{!isMobile && <br />}of GST
                </div>
                <Image
                  src={
                    showTax
                      ? getImage("/myAccount/onBtn.svg")
                      : getImage("/myAccount/offBtn.svg")
                  }
                  alt="toggle GST"
                  width={44}
                  height={24}
                  className={styles["offBtn"]}
                  onClick={() => {
                    trackEvent(eventName.gstToggle, {
                      "toggle on/off":
                        getLocalStorage(DIT_Config.PRICE_WITH_TAX) === "true"
                          ? false
                          : true,
                    });
                    const newValue = !showTax;
                    setShowTax(newValue);
                    setTaxModalShow(true);
                    setLocalStorage(
                      DIT_Config.PRICE_WITH_TAX,
                      String(newValue)
                    );
                    setPriceWithTax(newValue);
                  }}
                />
              </div>

              <div
                className={styles["logOutContainer"]}
                onClick={() => setLogoutShow(true)}
              >
                <button className={styles["logoutBtn"]}>
                  <Image
                    src={getImage("/myAccount/logout.svg")}
                    alt="Logout Icon"
                    width={20}
                    height={20}
                    className={styles["logoutIcon"]}
                  />
                  <span className={styles["logout"]}>Logout</span>
                </button>
              </div>
            </div>

            <div className={styles["rightside"]}>
              {activeTab && activeTab.component}
            </div>

            {isMobile && <StickyMobileMenu />}
          </div>
          {/* )} */}
        </>
      )}
      {taxModalShow && (
        <Modal
          isOpen={taxModalShow}
          onClose={() => handleClose()}
          isCloseActive={true}
          maxWidthClass="modal-content-variable-width"
          isCenter={false}
        >
          <GstPopUp handleGstClose={() => handleClose()} showTax={showTax} />
        </Modal>
      )}

      {showSupport && (
        <Modal
          isOpen={showSupport}
          onClose={() => setShowSupport(false)}
          isCloseActive={true}
          maxWidthClass="modal-content-variable-width"
          isCenter={false}
        >
          <Support />
        </Modal>
      )}

      {logoutShow && (
        <Modal
          isOpen={logoutShow}
          onClose={() => setLogoutShow(false)}
          isCloseActive={true}
          maxWidthClass="modal-content-variable-width"
          isCenter={false}
        >
          <LogoutConfirmationPopUp onClose={() => setLogoutShow(false)} />
        </Modal>
      )}

      {loginShow && (
        <LoginModal
          isOpen={loginShow}
          handleShow={handleLoginShow}
          pageName={pageName}
          setPageName={setPageName}
        />
      )}
    </>
  );
};

export default MyAccount;
