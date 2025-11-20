"use client";

import { GetCartDetailApi } from "@/api/setting";
import { useDataStore } from "@/api/store/store";
import { DIT_Config } from "@/config";
import { getCookie, getImage, getLocalStorage } from "@/factory/DIT";
import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import styles from "../scss/headerCartIcon.module.scss";
import LoginModal from "@/components/Login";

const HeaderCartIcon = ({ isMobile }) => {
  const OrderDelivery = useDataStore((store) => store?.OrderDeliveryType);
  const cartCount = useDataStore((store) => store?.CartCounter);
  const { setCartCount } = useDataStore();
  const token = getCookie(DIT_Config.TOKEN_NAME);
  const deviceIdData = getCookie(DIT_Config.DEVICE_ID);
  const latLong = useDataStore((store) => store?.latLong);
  const outletID = getLocalStorage(DIT_Config.LAST_OUTLET_SELECTED);
  // const warehouseId = getLocalStorage(DIT_Config.WAREHOUSE_ID);
  const warehouseId = useDataStore((store) => store?.WarehouseId);
  const [show, setShow] = useState(false);
  const [pageName, setPageName] = useState("");

  const handleShow = () => {
    setShow(!show);
  };

  useEffect(() => {
    if (deviceIdData && warehouseId?.data?.warehouseId) {
      fetchCartDetails();
    }
  }, [outletID, deviceIdData, warehouseId]);

  const payload = {
    deviceId: deviceIdData,
    order_type: OrderDelivery,
    // lat: latLong?.lat,
    // long: latLong?.lng,
    warehouseId: warehouseId?.data?.warehouseId,
    ...(getLocalStorage(DIT_Config.COUPON_ID)
      ? { couponId: getLocalStorage(DIT_Config.COUPON_ID) }
      : null),
  };

  const fetchCartDetails = () => {
    if (!token) return;
    GetCartDetailApi(payload)
      .then((res) => {
        const cartItem = res?.data?.cart_items;
        const inStockItemCount = cartItem.filter(
          (item) => item?.inStock === true
        );
        setCartCount(inStockItemCount?.length || 0);
      })
      .catch(() => {
        // showErrorPopup();
      })
      .finally(() => {});
  };

  const showLoginPopup = () => {
    setPageName("Login");
    handleShow();
  };

  return (
    <>
      <div className={styles["flexing-profile_items"]}>
        {!token ? (
          <div
            className={styles["profile_position-relative"]}
            onClick={() => showLoginPopup()}
            id="cart_icon"
          >
            <Image
              src={getImage("header/noCountCart.svg")}
              alt=""
              quality={100}
              priority
              width={isMobile ? 36 : 50}
              height={isMobile ? 36 : 50}
            />
          </div>
        ) : (
          <Link
            href={"/cart"}
            className={styles["profile_position-relative"]}
            id="cart_icon"
          >
            {cartCount > 0 ? (
              <Image
                src={getImage("header/activeCart.svg")}
                alt=""
                quality={100}
                priority
                width={isMobile ? 36 : 50}
                height={isMobile ? 36 : 50}
              />
            ) : (
              <Image
                src={getImage("header/noCountCart.svg")}
                alt=""
                quality={100}
                priority
                width={isMobile ? 36 : 50}
                height={isMobile ? 36 : 50}
              />
            )}
            {cartCount > 0 ? (
              <span className={styles["notiCount"]}>
                {cartCount > 10 ? "9+" : cartCount}
              </span>
            ) : (
              <></>
            )}
          </Link>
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

export default HeaderCartIcon;
