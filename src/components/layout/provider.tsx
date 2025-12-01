"use client";

import Header from "./header";
import { DIT_Config } from "@/config";
import React, { useEffect, useState } from "react";
import PushNotification from "../PushNotification/PushNotification";
import {
  __isMobile,
  getDeviceId,
  getDeviceInfo,
  getLocalStorage,
  isFromApp,
  setCookie,
} from "@/factory/DIT";
import Footer from "../footer";
import { useDataStore } from "@/api/store/store";
import { useParams, usePathname, useSearchParams } from "next/navigation";
import MobileOverlayHeader from "../singleLineHeader";
import StickyMobileMenu from "../stickyMobileMenu";

type ProviderProps = {
  children: React.ReactNode;
};

const Provider = (props: ProviderProps) => {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const { name, slug } = useParams();
  const isMobile = __isMobile();
  const [deviceInfo, setDeviceInfo] = useState(null);
  const orderDelivery = useDataStore((store) => store?.OrderDeliveryType);
  const tabId = searchParams.get("tabId");
  const allowedPaths = ["/", "/myaccount"];
  const showBottomMenu = isMobile && allowedPaths.includes(pathname);
  const isHomePage = pathname === "/";
  const isSearchPage = pathname === "/search";
  const isB2B = getLocalStorage(DIT_Config.IS_B2B);

  const getMobileHeaderTitle = () => {
    if (pathname === "/myaccount") {
      switch (tabId) {
        case "1":
          return "My Orders";
        case "2":
          return "My Wishlist";
        case "3":
          return "My Outlets";
        case "4":
          return isB2B === "true" ? "My Business" : "My Profile";
        case "5":
          return "Request New Product";
        case "6":
          return "Support";
        default:
          return "Account Setting";
      }
    } else if (pathname === "/wallet") return "My Wallet";
    else if (pathname === "/privacy-policy") return "Privacy Policy";
    else if (pathname === "/about-us") return "About Us";
    else if (pathname === "/terms-conditions") return "Terms & Conditions";
    else if (pathname === "/faq") return "faq";
    else if (pathname === "/wishlist") return "My Wishlist";
    else if (pathname === "/ordersuccess") return "Order Success";
    else if (pathname === "/contact-us") return "Contact Us";
    else if (pathname === "/cart") return "Your Cart";
    else if (pathname === "/checkout") return "Checkout";
    else if (pathname === "/notification") return "Notification";
    else if (pathname.startsWith("/plp")) return "Category List";
    else if (pathname.startsWith("/prd")) return "Product Details";
    else if (pathname.startsWith("/ordersummary")) return "Order Summary";
    else if (pathname.startsWith("/onboard")) return "Account Setup";
    else if (pathname.startsWith("/collection")) return `${name}`;
    return null;
  };

  const mobileHeaderTitle = getMobileHeaderTitle();
  const showMobileHeader = !!mobileHeaderTitle && isMobile;

  useEffect(() => {
    (async () => {
      const id = await getDeviceId();
      setCookie(DIT_Config.DEVICE_ID, id);
    })();

    if (typeof window !== "undefined") {
      setDeviceInfo(getDeviceInfo(window.navigator.userAgent));
    }
  }, []);

  const renderBehindGradient = () => {
    if (pathname === "/") {
      if (orderDelivery === DIT_Config.ORDER_TYPE?.STANDARD)
        return "standardDeliveryType";
      else return "quickDeliveryType";
    } else if (pathname === "/ordersuccess") return "orderSuccessGradient";
    else return "";
  };

  return (
    <div id="__next">
      {isHomePage || isSearchPage ? (
        <>{!isFromApp() && (!showMobileHeader || !isMobile) && <Header />} </>
      ) : (
        <div className={isMobile && "d-none"}>{!isFromApp() && <Header />}</div>
      )}
      {!isFromApp() && showMobileHeader && (
        <MobileOverlayHeader title={mobileHeaderTitle} />
      )}
      <div
        className={
          showMobileHeader ? "view-container-overlay" : "view-container"
        }
      >
        <div className={renderBehindGradient()}></div>
        {props.children}
      </div>
      {["Windows", "Android"].includes(deviceInfo?.name) && (
        <PushNotification />
      )}
      {!isFromApp() && pathname !== "/signup" && !pathname.startsWith("/onboard") && <Footer />}
      {showBottomMenu && <StickyMobileMenu />}
    </div>
  );
};

export default Provider;
