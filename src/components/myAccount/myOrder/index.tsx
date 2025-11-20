"use client";

import React, { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import styles from "./scss/myOrder.module.scss";
import {
  __isMobile,
  getCookie,
  getImage,
  renderOrderDeliveryType,
  renderOrderStatus,
  showErrorPopup,
} from "@/factory/DIT";
import { useDataStore } from "@/api/store/store";
import { getAllOrdersApi } from "@/api/setting";
import { DIT_Config } from "@/config";
import PaginationComponent from "@/factory/genericAssets/Pagination/pagination";
import { useLoading } from "@/factory/genericAssets/Loader/loadingContext";
import OrderDateFilter from "@/components/orderDateFilter";
import OutletDropdownFilter from "@/components/outletDropdownFilter";
import MyOrderSkeleton from "./myOrderSkele";
import Image from "next/image";
import { trackEvent } from "@/factory/webengage/webengage";
import { eventName } from "@/factory/webengage/eventNameConstants";

const MyOrder = () => {
  const latLong = useDataStore((store) => store?.latLong);
  const [orderList, setOrderList] = useState<any[]>([]);
  const [page, setPage] = useState(1);
  const [count, setCount] = useState(0);
  const [loadingOrder, setLoadingOrder] = useState(true);
  const isMobile = __isMobile();
  const { setLoading } = useLoading();
  const { push } = useRouter();
  const outletId = getCookie(DIT_Config.CUSTOMER_OUTLET_ID);
  const [selectedOutlet, setSelectedOutlet] = useState<any>(null);
  const [dateRange, setDateRange] = useState<{
    startDate: Date | null;
    endDate: Date | null;
  }>({
    startDate: null,
    endDate: null,
  });

  const handlePage = (value: number) => {
    setPage(value);
  };

  const formatDate = (date: Date) =>
    date ? date.toLocaleDateString("en-CA") : null;

  const params = {
    page,
    limit: 10,
    outletId: selectedOutlet || null,
    startDate:
      dateRange.startDate && dateRange.endDate
        ? formatDate(dateRange.startDate)
        : null,
    endDate:
      dateRange.startDate && dateRange.endDate
        ? formatDate(dateRange.endDate)
        : null,
  };

  useEffect(() => {
    setLoading(true);
    setLoadingOrder(true);
    getAllOrdersApi(params)
      .then((res) => {
        if (res?.status_code === 1) {
          setOrderList(res?.data);
          setCount(res?.count);
          trackEvent(eventName.myOrderViewed, {
            Orders: res?.data,
            del_date: res?.data
              ?.map((item) => item?.delivery_date_time)
              .filter(Boolean)
              .join(", "),
            del_slot: res?.data
              ?.map((item) => `${item?.slot?.from_time}-${item?.slot?.to_time}`)
              .filter(Boolean)
              .join(", "),
          });
        }
      })
      .catch(() => {
        showErrorPopup("No Order Found");
      })
      .finally(() => {
        setLoading(false);
        setLoadingOrder(false);
      });
  }, [page, latLong, selectedOutlet, dateRange.endDate]);

  if (loadingOrder) {
    return <MyOrderSkeleton isMobile={isMobile} />;
  }

  return (
    <>
      {!isMobile &&
        (!outletId ? (
          <div className="text-center">
            <Image
              src={getImage("myAccount/noOutlet.svg")}
              alt="Select Outlet"
              width={300}
              height={300}
              className="object-fit-contain"
            />
            <p className="fw-bolder fs-4">
              Please select an outlet to view orders
            </p>
          </div>
        ) : (
          <div className={styles["myOrder"]}>
            <h2 className={styles["title"]}>All Orders</h2>

            <div className={styles["filters"]}>
              <OutletDropdownFilter
                selectedOutlet={selectedOutlet}
                onSelectOutlet={setSelectedOutlet}
              />
              <OrderDateFilter
                dateRange={dateRange}
                label={"Order Date"}
                setDateRange={setDateRange}
              />
              {/* <OrderSelectDropdownFilter /> */}
            </div>
            {orderList?.length > 0 ? (
              <div className={styles["tableWrapper"]}>
                <table className={styles["orderTable"]}>
                  <thead>
                    <tr>
                      <th className={styles["heading"]}>Order Id</th>
                      <th className={styles["heading"]}>Order Date & Time</th>
                      <th
                        className={`${styles["heading"]} ${styles["priceColumn"]}`}
                      >
                        Total Price
                      </th>
                      <th className={styles["heading"]}>Payment</th>
                      <th className={styles["heading"]}>Type</th>
                      <th className={styles["heading"]}>Status</th>
                      <th className={styles["heading"]}></th>
                    </tr>
                  </thead>
                  <tbody>
                    {orderList.map((order, idx) => (
                      <tr
                        key={idx}
                        className={styles["dataRow"]}
                        onClick={() => push(`/ordersummary/${order?.id}`)}
                      >
                        <td className={styles["dataRow"]}>
                          {order?.unique_order_id}
                        </td>

                        <td className={styles["dataRow"]}>
                          {(() => {
                            const date = new Date(order?.createdAt);
                            const options: Intl.DateTimeFormatOptions = {
                              weekday: "short",
                              month: "short",
                              day: "numeric",
                              year: "numeric",
                            };
                            const dateStr = date.toLocaleDateString(
                              undefined,
                              options
                            );
                            const timeStr = date.toLocaleTimeString(undefined, {
                              hour: "numeric",
                              minute: "2-digit",
                              hour12: true,
                            });
                            return `${dateStr} ${timeStr.toUpperCase()}`;
                          })()}
                        </td>

                        <td
                          className={`${styles["dataRow"]} ${styles["priceColumn"]}`}
                        >
                          ₹ {order?.total_invoice_amount}
                        </td>
                        <td className={styles["dataRow"]}>
                          {order?.payment_status?.toUpperCase()}
                        </td>
                        <td className={styles["dataRow"]}>
                          {renderOrderDeliveryType(order?.order_delivery_type)}
                        </td>
                        <td className={styles["dataRow"]}>
                          {renderOrderStatus(order?.order_status)}
                        </td>
                        <td className={styles["dataRow"]}>
                          <Image
                            src={getImage("allOrder/arrow.svg")}
                            alt="Order Arrow"
                            height={10}
                            width={6}
                          />
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <div className="text-center">
                <Image
                  src={getImage("allOrder/noOrder.svg")}
                  alt="No Orders"
                  width={300}
                  height={300}
                  className="object-fit-contain"
                />
                <p className="fw-bolder fs-4">Oops! No orders yet</p>
              </div>
            )}
          </div>
        ))}

      {isMobile &&
        (!outletId ? (
          <div className="text-center">
            <Image
              src={getImage("myAccount/Mobile_noOutlet.svg")}
              alt="Select Outlet"
              width={150}
              height={150}
              className="object-fit-contain"
            />
            <p className={styles["mobileNoOutletText"]}>
              Please select an outlet to view orders
            </p>
          </div>
        ) : (
          <div className={styles["myOrder"]}>
            <div className={styles["filters"]}>
              <OutletDropdownFilter
                selectedOutlet={selectedOutlet}
                onSelectOutlet={setSelectedOutlet}
              />
              <OrderDateFilter
                dateRange={dateRange}
                label={"Order Date"}
                setDateRange={setDateRange}
              />
              {/* <OrderSelectDropdownFilter /> */}
            </div>

            {orderList?.length > 0 ? (
              orderList.map((order, idx) => (
                <div
                  key={idx}
                  className={styles["card"]}
                  onClick={() => push(`/ordersummary/${order?.id}`)}
                >
                  <div className={styles["orderDetails"]}>
                    <p className={styles["id"]}>{order?.unique_order_id}</p>
                    <div className={styles["statusContainer"]}>
                      {order?.order_delivery_type === 2 && (
                        <Image
                          src={getImage("allOrder/quick.svg")}
                          alt="Dot"
                          width={24}
                          height={24}
                        />
                      )}
                      <p className={styles["status"]}>
                        {renderOrderStatus(order?.order_status)}
                      </p>
                    </div>
                  </div>

                  <div className={styles["date"]}>
                    <p className={styles["fullDate"]}>
                      {(() => {
                        const date = new Date(order?.createdAt);
                        return date.toLocaleString(undefined, {
                          weekday: "short",
                          month: "short",
                          day: "numeric",
                          year: "numeric",
                          hour: "numeric",
                          minute: "2-digit",
                          hour12: true,
                        });
                      })()}
                    </p>
                  </div>

                  <div className={styles["payment"]}>
                    <p className={styles["paid"]}>
                      {order?.payment_status?.toUpperCase()}
                    </p>
                    <div className={styles["amount"]}>
                      <p>₹ {order?.total_invoice_amount}</p>
                      <Image
                        src={getImage("allOrder/mobile_arrow.svg")}
                        alt="Arrow"
                        width={12}
                        height={12}
                        className="object-fit-contain"
                      />
                    </div>
                  </div>
                </div>
              ))
            ) : (
              <div className="text-center mt-4">
                <Image
                  src={getImage("allOrder/noOrder.svg")}
                  alt="No Orders"
                  width={200}
                  height={200}
                  className="object-fit-contain"
                />
                <p className="fw-bolder fs-5">Oops! No orders yet</p>
              </div>
            )}
          </div>
        ))}

      {orderList?.length > 0 && count > 10 && outletId ? (
        <PaginationComponent
          handlePage={handlePage}
          page={page}
          total={count}
          countPerPage={10}
        />
      ) : (
        <></>
      )}
    </>
  );
};

export default MyOrder;
