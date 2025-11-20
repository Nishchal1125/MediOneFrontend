"use client";
import { useDataStore } from "@/api/store/store";
import React, { useEffect, useState } from "react";
import styles from "./scss/standardAndQuickTab.module.scss";
import { trackEvent } from "@/factory/webengage/webengage";
import { eventName } from "@/factory/webengage/eventNameConstants";
import {
  deleteFromLocalStorage,
  getCookie,
  getLocalStorage,
  setLocalStorage,
  showErrorPopup,
} from "@/factory/DIT";
import { DIT_Config } from "@/config";
import QuickModeOffModal from "./QuickModeOff/quickModeOffModal";
import { GetCartDetailApi } from "@/api/setting";

const StandardAndQuickTab = () => {
  const deviceId = getCookie(DIT_Config.DEVICE_ID);
  const [show, setShow] = useState(false);
  const quickDeliveryConfig = useDataStore(
    (store) => store.quickDeliveryConfiguration
  );
  const OrderDelivery = useDataStore((store) => store?.OrderDeliveryType ?? 1);
  const { fetchOrderDeliveryType, fetchquickDeliveryConfiguration } =
    useDataStore();
  const { setCartCount } = useDataStore();
  const warehouseId = useDataStore((store) => store?.WarehouseId);

  const handleShow = () => {
    if (!Number(getLocalStorage(DIT_Config.QUICK_DEL_OFF))) setShow(!show);
  };

  const handleNewShow = () => {
    setShow(!show);
  };

  useEffect(() => {
    if (
      quickDeliveryConfig?.data?.quickDeliveryOFFMessage &&
      OrderDelivery === 2
    ) {
      handleShow();
      setLocalStorage(DIT_Config.QUICK_DEL_OFF, 1);
    } else {
      deleteFromLocalStorage(DIT_Config.QUICK_DEL_OFF);
    }
  }, [quickDeliveryConfig]);

  useEffect(() => {
    if (warehouseId?.data?.warehouseId) {
      fetchquickDeliveryConfiguration({
        deviceId: deviceId,
        delivery_type: OrderDelivery,
        warehouseId: warehouseId?.data?.warehouseId,
      });
    }
  }, [OrderDelivery, warehouseId]);

  useEffect(() => {
    trackEvent(eventName.deliveryTypeSwitched, {
      origin: "header",
      "del type_before": OrderDelivery === 2 ? "standard" : "quick",
      "del type_after": OrderDelivery === 1 ? "standard" : "quick",
    });
  }, [OrderDelivery]);

  const fetchCartDetails = (orderType) => {
    GetCartDetailApi({
      order_type: orderType,
      // lat: latLong?.lat,
      // long: latLong?.lng,
      warehouseId: warehouseId?.data?.warehouseId,

      ...(getLocalStorage(DIT_Config.COUPON_ID)
        ? { couponId: getLocalStorage(DIT_Config.COUPON_ID) }
        : null),
    })
      .then((res) => {
        setCartCount(res?.data?.cart_items?.length || 0);
      })
      .catch(() => {
        showErrorPopup();
      });
  };

  return (
    <>
      {/* <div className={styles["desk_top_cntnr"]}>
        <div
          className={`${styles["OrderDeliveryType"]} ${
            OrderDelivery === 1 ? styles["active"] : ""
          }`}
          onClick={() => {
            fetchOrderDeliveryType(1);
            deleteFromLocalStorage(DIT_Config.QUICK_DEL_OFF);
            fetchCartDetails(1);
          }}
        >
          <p className={styles["standrd-text"]}>Standard</p>
          <p className={styles["nextDay-text"]}>Next Day delivery</p>
        </div>
        <div
          className={`${styles["OrderDeliveryType"]} ${
            OrderDelivery === 2 ? styles["active"] : ""
          }`}
          onClick={() => {
            fetchOrderDeliveryType(2);
            fetchCartDetails(2);
          }}
        >
          <div className={styles["standrd-text"]}>
            <div>
              <svg width="7" height="12" viewBox="0 0 7 12" fill="none">
                <path
                  d="M6.9794 4.3474C6.96252 4.30985 6.93619 4.2782 6.90342 4.25605C6.87065 4.23391 6.83277 4.22217 6.7941 4.22218H4.64883L6.36254 0.317264C6.37742 0.283398 6.38412 0.246019 6.38201 0.208607C6.3799 0.171194 6.36906 0.134966 6.35048 0.103297C6.33191 0.0716281 6.30621 0.045548 6.27578 0.0274864C6.24536 0.00942474 6.21119 -3.09616e-05 6.17646 7.61638e-08H2.88237C2.84265 -6.57974e-06 2.80379 0.012384 2.77045 0.0356783C2.73711 0.0589725 2.71073 0.0921763 2.69448 0.131288L0.0180262 6.57567C0.00396477 6.60951 -0.00202506 6.64661 0.000603046 6.68359C0.00323115 6.72058 0.0143935 6.75626 0.0330724 6.78739C0.0517512 6.81852 0.0773525 6.84411 0.107542 6.86183C0.137732 6.87955 0.17155 6.88882 0.205913 6.88882H2.21515L1.24003 11.7303C1.23009 11.7795 1.23587 11.8308 1.25645 11.8759C1.27702 11.921 1.31116 11.9573 1.35329 11.9787C1.39542 12.0002 1.44305 12.0056 1.4884 11.9941C1.53374 11.9825 1.57412 11.9547 1.60294 11.9152L6.95584 4.58198C6.97975 4.54919 6.99464 4.50981 6.9988 4.46833C7.00296 4.42686 6.99624 4.38495 6.9794 4.3474Z"
                  fill="#FFC51B"
                />
              </svg>
            </div>
            <p>Quick Delivery</p>
          </div>
          <p className={styles["nextDay-text"]}>
            Delivery in{" "}
            {quickDeliveryConfig?.data?.quickDelivery?.delivery_time_tat || ""}
          </p>
        </div>
      </div> */}
      {show && Number(getLocalStorage(DIT_Config.QUICK_DEL_OFF)) && (
        <QuickModeOffModal
          show={show}
          handleShow={handleNewShow}
          msg={quickDeliveryConfig?.data?.quickDeliveryOFFMessage}
        />
      )}
    </>
  );
};

export default StandardAndQuickTab;
