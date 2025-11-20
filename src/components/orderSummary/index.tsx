"use client";

import React, { useEffect, useState } from "react";
import styles from "./scss/orderSummary.module.scss";
import { Button } from "react-bootstrap";
import Image from "next/image";
import {
  __isMobile,
  getImage,
  getLocalStorage,
  renderOrderDeliveryType,
  showErrorPopup,
} from "@/factory/DIT";
import {
  genrateCNPdfApi,
  genrateInvoicePdfApi,
  GetOrderDetailApi,
  reOrderApi,
} from "@/api/setting";
import Row from "./component/row";
import ShowPrice from "../ShowPrice/ShowPrice";
import moment from "moment";
import { useRouter, useParams } from "next/navigation";
import { useLoading } from "@/factory/genericAssets/Loader/loadingContext";
import { useDataStore } from "@/api/store/store";
import SummaryLoading from "@/app/(routes)/(profile)/ordersummary/loading";
import PaymentMethodPopup from "../PaymentMethodPopUp";
import { DIT_Config } from "@/config";
import OrderSuccessPopUp from "../orderSuccessPopUp";
import { trackEvent } from "@/factory/webengage/webengage";
import { eventName } from "@/factory/webengage/eventNameConstants";

const OrderSummary = () => {
  const [orderDetails, setOrderDetails] = useState(null);
  const [orderSuccessPop, setOrderSuccessPop] = useState(false);
  const [orderId, setOrderId] = useState(null);
  const { id } = useParams();
  const { setLoading } = useLoading();
  const [summLoad, setSummLoad] = useState(true);
  const [paymentPopupShow, setPaymentPopupShow] = useState(false);

  const isMobile = __isMobile();
  const router = useRouter();
  const { fetchOrderDeliveryType } = useDataStore();
  const slotId = getLocalStorage(DIT_Config.PREFERRED_DELIVERY_SLOT);

  useEffect(() => {
    setLoading(true);
    setSummLoad(true);
    GetOrderDetailApi({ id: id })
      .then((res) => {
        if (res?.status_code === 1) {
          setOrderDetails(res?.data?.order);
          trackEvent(eventName.orderDetailsViewed, {
            "Order Id": res?.data?.order?.id,
            Name: res?.data?.order?.customer_outlet?.name,
            Email: res?.data?.order?.customer_outlet?.email,
            "Phone Number": res?.data?.order?.customer_outlet?.mobile,
            "Payment Status": res?.data?.order?.payment_status,
            "Payment Mode": res?.data?.order?.payment_method,
            "del Slot": `${res?.data?.order?.slot?.from_time}-${res?.data?.order?.slot?.to_time}`,
            del_date: res?.data?.order?.createdAt
              ? moment(orderDetails?.createdAt).format("llll")
              : "",
            "Order Status": res?.data?.order?.order_status_master?.name,
            "Product Name": res?.data?.order?.order_items
              ?.map((item) => item?.name)
              .join(", "),
            "invoice no.": res?.data?.order?.order_invoice?.invoiceNumber,
            "sr no.":
              res?.data?.order?.order_invoice?.invoice_credit_note_maps[0]
                ?.credit_note?.sales_return_number,
            "Product Details": res?.data?.order?.order_items,
            "parent order id": res?.data?.order?.parent_order,
            "tax charged": res?.data?.order?.tax,
            "small cart fee": res?.data?.order?.small_cart_cost,
            "Store address": [
              res?.data?.order?.shipping_address?.house_no,
              res?.data?.order?.shipping_address?.tower,
              res?.data?.order?.shipping_address?.locality,
              res?.data?.order?.shipping_address?.full_address,
              res?.data?.order?.shipping_address?.city_name,
              res?.data?.order?.shipping_address?.state_name,
              orderDetails?.shipping_address?.pincode,
            ]
              .filter(Boolean)
              .join(", "),
          });
        }
      })
      .catch(() => {
        showErrorPopup("Failed to fetch order details");
      })
      .finally(() => {
        setSummLoad(false);
        setLoading(false);
      });
  }, []);

  const generatePDF = async (invoiceId) => {
    setLoading(true);
    try {
      const res = await genrateInvoicePdfApi(invoiceId);
      if (res?.status === 200) {
        trackEvent(eventName.invoiceDownload, {
          origin: "order summary page",
        });
        const blob = new Blob([res.data], { type: "application/pdf" });
        const blobUrl = URL.createObjectURL(blob);
        window.open(blobUrl, "_blank");
        setTimeout(() => URL.revokeObjectURL(blobUrl), 10000);
      } else {
        showErrorPopup("Failed to generate Invoice");
      }
    } catch (err) {
      showErrorPopup("Failed to generate Invoice");
    } finally {
      setLoading(false);
    }
  };

  const generateCNPDF = async (cnId) => {
    setLoading(true);
    try {
      const res = await genrateCNPdfApi(cnId);
      if (res?.status === 200) {
        trackEvent(eventName.cnDownload, {
          origin: "order summary page",
        });
        const blob = new Blob([res.data], { type: "application/pdf" });
        const blobUrl = URL.createObjectURL(blob);
        window.open(blobUrl, "_blank");
        setTimeout(() => URL.revokeObjectURL(blobUrl), 10000);
      } else {
        showErrorPopup("Failed to generate CN");
      }
    } catch (err) {
      showErrorPopup("Failed to generate CN");
    } finally {
      setLoading(false);
    }
  };

  const payload = {
    orderId: orderDetails?.id,
    warehouseId: orderDetails?.ware_house_id,
  };

  const reOrder = () => {
    setLoading(true);
    reOrderApi(payload)
      .then((res) => {
        if (res?.status_code === 1) {
          trackEvent(eventName.reorderClicked, {
            "order id": orderDetails.id,
            "product details": orderDetails?.order_items,
            "oos items": res?.data?.items
              .filter((item) => !item.inStock)
              .map((item) => item),
            "oos qty": res?.data?.items.filter((item) => !item.inStock).length,
            "Category Id": orderDetails?.order_items
              ?.map((item) => item?.category_id)
              .filter(Boolean)
              .join(", "),
            "Category Name": orderDetails?.order_items
              ?.map((item) => item?.category_name)
              .filter(Boolean)
              .join(", "),
            "Sub Category Id": orderDetails?.order_items
              ?.map((item) => item?.sub_category_id)
              .filter(Boolean)
              .join(", "),
            "Sub Category Name": orderDetails?.order_items
              ?.map((item) => item?.sub_category_name)
              .filter(Boolean)
              .join(", "),
            "No. Of Products": orderDetails?.order_items.length,
            "item qty": orderDetails?.order_items
              ?.map((item) => item?.quantity)
              .filter(Boolean)
              .join(", "),
            "item number": orderDetails?.total_items,
            "coupon applied": orderDetails?.couponId ? true : false,
            "total tax": orderDetails?.tax,
            subtotal: orderDetails?.subTotal,
          });
          if (orderDetails?.order_delivery_type === 2) {
            fetchOrderDeliveryType(2);
            router.push("/cart");
          } else {
            fetchOrderDeliveryType(1);
            router.push("/cart");
          }
        }
      })
      .catch(() => showErrorPopup())
      .finally(() => setLoading(false));
  };

  const hanldePaymentPopUP = () => {
    setPaymentPopupShow(!paymentPopupShow);
    trackEvent(eventName.payNowClicked, {
      "order id": orderDetails.id,
      "product details": orderDetails?.order_items,
      "product id": orderDetails?.order_items
        ?.map((item) => item?.id)
        .join(", "),
      "product name": orderDetails?.order_items
        ?.map((item) => item?.name)
        .join(", "),
      "Category Id": orderDetails?.order_items
        ?.map((item) => item?.category_id)
        .filter(Boolean)
        .join(", "),
      "Category Name": orderDetails?.order_items
        ?.map((item) => item?.category_name)
        .filter(Boolean)
        .join(", "),
      "Sub Category Id": orderDetails?.order_items
        ?.map((item) => item?.sub_category_id)
        .filter(Boolean)
        .join(", "),
      "Sub Category Name": orderDetails?.order_items
        ?.map((item) => item?.sub_category_name)
        .filter(Boolean)
        .join(", "),
      "No. Of Products": orderDetails?.order_items.length,
      "Total Amount": orderDetails?.tax + orderDetails?.subTotal,
      "item qty": orderDetails?.order_items
        ?.map((item) => item?.quantity)
        .filter(Boolean)
        .join(", "),
      "item number": orderDetails?.total_items,
      "coupon applied": orderDetails?.couponId ? true : false,
      "total tax": orderDetails?.tax,
      subtotal: orderDetails?.subTotal,
    });
  };

  if (summLoad) {
    return <SummaryLoading />;
  }

  return (
    <div className={styles["orderSummary"]}>
      {!isMobile && (
        <div className={styles["header"]}>
          <div>Order Summary</div>
          <div className={styles["downloadOpt"]}>
            {orderDetails?.order_invoice?.invoice_credit_note_maps?.length >
            0 ? (
              <select
                className={styles["cnDropdown"]}
                onChange={(e) => {
                  if (e.target.value) {
                    generateCNPDF(e.target.value);
                  }
                }}
                defaultValue=""
              >
                <option className={styles["itemOption"]} value="" disabled>
                  Download CN
                </option>
                {orderDetails?.order_invoice?.invoice_credit_note_maps?.map(
                  (item, index) => (
                    <option
                      className={styles["itemOption"]}
                      value={item?.credit_note?.id}
                      key={index}
                    >
                      {item?.credit_note?.credit_note_number ||
                        `CN ${index + 1}`}
                    </option>
                  )
                )}
              </select>
            ) : (
              <></>
            )}
            {orderDetails?.order_invoice && (
              <Button
                className={styles["downloadBtn"]}
                onClick={() => generatePDF(orderDetails?.order_invoice?.id)}
              >
                Download Invoice
              </Button>
            )}
            {orderDetails?.pay_now_available && (
              <Button
                className={styles["downloadBtn"]}
                onClick={hanldePaymentPopUP}
              >
                Pay Now
              </Button>
            )}
            {paymentPopupShow && (
              <PaymentMethodPopup
                slotId={orderDetails?.slotId || slotId}
                show={paymentPopupShow}
                pageName="orderSummary"
                handleShow={hanldePaymentPopUP}
                paymentDetails={{
                  finalCartTotalAmount: orderDetails?.total_payable_amount,
                  orderId: id,
                }}
                orderSuccessPopup={setOrderSuccessPop}
                setOrderId={setOrderId}
              />
            )}
            {orderSuccessPop && orderDetails?.unique_order_id ? (
              <OrderSuccessPopUp
                orderId={orderDetails?.unique_order_id}
                pageName="orderSummary"
              />
            ) : (
              <></>
            )}
          </div>
        </div>
      )}

      {isMobile && (
        <div className={styles["btn-container"]}>
          {orderDetails?.order_invoice?.invoice_credit_note_maps?.length > 0 ? (
            <div className={styles["selectWrapper"]}>
              <select
                className={styles["cnDropdownMobile"]}
                onChange={(e) => {
                  if (e.target.value) {
                    generateCNPDF(e.target.value);
                  }
                }}
                defaultValue=""
              >
                <option value="" disabled className={styles["itemOption"]}>
                  Download CN
                </option>
                {orderDetails?.order_invoice?.invoice_credit_note_maps?.map(
                  (item, index) => (
                    <option
                      className={styles["itemOption"]}
                      value={item?.credit_note?.id}
                      key={index}
                    >
                      {item?.credit_note?.credit_note_number ||
                        `CN ${index + 1}`}
                    </option>
                  )
                )}
              </select>
            </div>
          ) : (
            <></>
          )}
          {orderDetails?.order_invoice && (
            <Button
              className={styles["downloadBtn"]}
              onClick={() => generatePDF(orderDetails?.order_invoice?.id)}
            >
              Download Invoice
            </Button>
          )}
          {orderDetails?.pay_now_available && (
            <Button
              className={styles["downloadBtn"]}
              onClick={hanldePaymentPopUP}
            >
              Pay Now
            </Button>
          )}
          {paymentPopupShow && (
            <PaymentMethodPopup
              slotId={orderDetails?.slotId || slotId}
              show={paymentPopupShow}
              pageName="orderSummary"
              handleShow={hanldePaymentPopUP}
              paymentDetails={{
                finalCartTotalAmount: orderDetails?.total_payable_amount,
                orderId: id,
              }}
              orderSuccessPopup={setOrderSuccessPop}
              setOrderId={setOrderId}
            />
          )}
          {orderSuccessPop && orderDetails?.unique_order_id ? (
            <OrderSuccessPopUp
              orderId={orderDetails?.unique_order_id}
              pageName="orderSummary"
            />
          ) : (
            <></>
          )}
        </div>
      )}

      <div className={styles["orderId"]}>
        Order Id: <span>{orderDetails?.unique_order_id}</span>
      </div>

      <div className={styles["mainContent"]}>
        <div className={styles["left"]}>
          <div className={styles["card"]}>
            <div className={styles["cardTitle"]}>
              <Image
                src={getImage("allOrder/deliveryAddress.svg")}
                alt="Delivery Address"
                width={20}
                height={20}
              />
              <div className="text-center">Delivery Address</div>
            </div>
            <div className={styles["address"]}>
              <div className={styles["outlet-name"]}>
                {orderDetails?.shipping_address?.receiver_name || "--"}
              </div>
              <p className={styles["address-details"]}>
                {orderDetails?.shipping_address?.house_no}{" "}
                {orderDetails?.shipping_address?.tower}{" "}
                {orderDetails?.shipping_address?.locality}{" "}
                {orderDetails?.shipping_address?.full_address}{" "}
                {orderDetails?.shipping_address?.city_name}{" "}
                {orderDetails?.shipping_address?.state_name}{" "}
                {orderDetails?.shipping_address?.pincode}{" "}
              </p>
            </div>
          </div>

          {isMobile ? (
            <div className={styles["card"]}>
              <div className={styles["delivery-details"]}>
                <Image
                  src={getImage("allOrder/order.svg")}
                  alt="Ordered Items"
                  width={18}
                  height={20}
                />
                Order & Delivery Details
              </div>
              <div className={styles["bill-details"]}>
                <ul className={styles["detailsList"]}>
                  {orderDetails?.createdAt && (
                    <Row
                      label="Order Date"
                      value={
                        orderDetails?.createdAt
                          ? moment(orderDetails?.createdAt).format("llll")
                          : ""
                      }
                    />
                  )}
                  {orderDetails?.order_status_master?.name && (
                    <Row
                      label="Order Status"
                      value={orderDetails?.order_status_master?.name}
                    />
                  )}
                  {orderDetails?.order_delivery_type && (
                    <Row
                      label="Delivery Type"
                      value={renderOrderDeliveryType(
                        orderDetails?.order_delivery_type
                      )}
                    />
                  )}
                  {orderDetails?.slot && (
                    <Row
                      label="Delivery Slot"
                      value={`${orderDetails?.slot?.from_time}-${orderDetails?.slot?.to_time}`}
                    />
                  )}
                </ul>
              </div>
            </div>
          ) : (
            <></>
          )}

          {isMobile ? (
            <div className={styles["card"]}>
              <div className={styles["delivery-details"]}>
                <Image
                  src={getImage("allOrder/user1.svg")}
                  alt="User & Payment Details"
                  width={16}
                  height={16}
                />
                User & Payment Details
              </div>
              <div className={styles["bill-details"]}>
                <ul className={styles["detailsList"]}>
                  {orderDetails?.shipping_address?.receiver_name && (
                    <Row
                      label="User"
                      value={
                        orderDetails?.shipping_address?.receiver_name || "--"
                      }
                    />
                  )}
                  {orderDetails?.shipping_address?.receiver_email && (
                    <Row
                      label="Email"
                      value={
                        orderDetails?.shipping_address?.receiver_email || "--"
                      }
                    />
                  )}
                  {orderDetails?.order?.delivery_date_time &&
                    orderDetails?.order?.order_delivery_type === 3 && (
                      <tr>
                        <th>Scheduled Delivery Time</th>
                        <td className="text-end" colSpan={2}>
                          <h6>
                            {moment(
                              orderDetails?.order?.delivery_date_time
                            ).format("DD/MM/YYYY")}
                          </h6>
                        </td>
                      </tr>
                    )}
                  {orderDetails?.shipping_address?.receiver_number && (
                    <Row
                      label="Mobile"
                      value={`+91 ${
                        orderDetails?.shipping_address?.receiver_number || "--"
                      }`}
                    />
                  )}
                  {orderDetails?.payment_status && (
                    <Row
                      label="Payment Status"
                      value={orderDetails?.payment_status || "--"}
                    />
                  )}
                  {orderDetails?.payment_method && (
                    <Row
                      label="Payment Mode"
                      value={orderDetails?.payment_method || "--"}
                    />
                  )}
                </ul>
              </div>
            </div>
          ) : (
            <></>
          )}

          <div className={`${styles["card"]} ${styles["large-list"]}`}>
            <div className={styles["top"]}>
              <div
                className={`${styles["cardTitle"]} ${styles["cardTitle2"]} `}
              >
                <Image
                  src={getImage("allOrder/order.svg")}
                  alt="Ordered Items"
                  width={18}
                  height={20}
                />
                <div>
                  Ordered Items
                  {orderDetails?.order_items?.length > 0 ? (
                    <span className={styles["top-length-data"]}>
                      ({orderDetails?.order_items?.length})
                    </span>
                  ) : (
                    <></>
                  )}
                </div>
              </div>
              <div className={styles["end"]} onClick={() => reOrder()}>
                <Image
                  src={getImage("allOrder/reorder.svg")}
                  alt="Ordered Items"
                  width={isMobile ? 14 : 16}
                  height={isMobile ? 14 : 16}
                />
                <span>Reorder</span>
              </div>
            </div>

            <div className={styles["itemsList"]}>
              {orderDetails?.order_items?.length > 0 ? (
                orderDetails?.order_items?.map((item, i) => (
                  <div className={styles["item"]} key={i}>
                    <div className={styles["section-left"]}>
                      <div className={styles["itemImg"]}>
                        {!isMobile ? (
                          <Image
                            src={
                              item?.product_images?.includes("http")
                                ? item?.product_images
                                : getImage("allOrder/order.png")
                            }
                            alt="Product"
                            width={64}
                            height={64}
                          />
                        ) : (
                          <Image
                            src={
                              item?.product_images?.includes("http")
                                ? item?.product_images
                                : getImage("allOrder/order.png")
                            }
                            alt="Product"
                            width={50}
                            height={50}
                            style={{ objectFit: "contain" }}
                          />
                        )}
                      </div>
                      <div className={styles["itemDetails"]}>
                        <div className={styles["name"]}>{item?.name}</div>
                        <div className={styles["weight"]}>
                          {item?.is_edited &&
                          item?.quantity !== item?.adjust_quantity ? (
                            <>
                              <span className={styles["text-strikethrough"]}>
                                {item?.quantity} {item?.product?.packaging_type}
                              </span>{" "}
                              {Number(item?.total_returned_items) > 0 ? (
                                <>
                                  {/* <span
                                    className={styles["text-strikethrough"]}
                                  >
                                    {item?.adjust_quantity}{"njn "}
                                    {item?.product?.packaging_type}
                                  </span>{" "} */}
                                  <span>
                                    {item?.total_remaining_items}{" "}
                                    {item?.product?.packaging_type}
                                  </span>
                                </>
                              ) : (
                                <span>
                                  {item?.adjust_quantity}{" "}
                                  {item?.product?.packaging_type}
                                </span>
                              )}
                            </>
                          ) : (
                            <>
                              {item?.total_returned_items > 0 ? (
                                <div className={styles["weight-flex"]}>
                                  <span
                                    className={styles["text-strikethrough"]}
                                  >
                                    {item?.quantity}{" "}
                                    {item?.product?.packaging_type}
                                  </span>
                                  <span>
                                    {item?.total_remaining_items}{" "}
                                    {item?.product?.packaging_type}
                                  </span>
                                </div>
                              ) : (
                                <span>
                                  {item?.quantity}{" "}
                                  {item?.product?.packaging_type}
                                </span>
                              )}
                            </>
                          )}
                        </div>
                      </div>
                    </div>
                    <div className={styles["right-section"]}>
                      <div
                        className={`${styles["itemDetails"]} ${styles["gap"]}`}
                      >
                        {!isMobile ? (
                          <>
                            <div>
                              {item?.is_edited &&
                              item?.quantity !== item?.adjust_quantity ? (
                                <></>
                              ) : // <div className={styles["qty-row-large"]}>
                              //   <div>
                              //     Ordered Qty:{" "}
                              //     <span className={styles["qty"]}>
                              //       {item?.quantity}
                              //     </span>
                              //   </div>
                              //   <div>
                              //     Invoiced Qty:{" "}
                              //     <span className={styles["qty"]}>
                              //       {item?.adjust_quantity}
                              //     </span>
                              //   </div>
                              //   {item?.total_returned_items > 0 ? (
                              //     <div>
                              //       Returned Qty:{" "}
                              //       <span className={styles["qty"]}>
                              //         {item?.total_remaining_items}
                              //       </span>
                              //     </div>
                              //   ) : null}
                              // </div>
                              item?.total_returned_items > 0 ? (
                                <></>
                                // <div className={styles["qty-row-large"]}>
                                //   <span>
                                //     Ordered Qty:{" "}
                                //     <span className={styles["qty"]}>
                                //       {item?.quantity}
                                //     </span>
                                //   </span>
                                //   <span>
                                //     Returned Qty:{" "}
                                //     <span className={styles["qty"]}>
                                //       {item?.total_remaining_items}
                                //     </span>
                                //   </span>
                                // </div>
                              ) : (
                                <div>
                                  {/* Ordered Qty:{" "}
                                  <span className={styles["qty"]}>
                                    {item?.quantity}
                                  </span> */}
                                </div>
                              )}
                            </div>

                            <div className={styles["price"]}>
                              {item?.is_edited &&
                              item?.quantity !== item?.adjust_quantity ? (
                                <div>
                                  {item?.total_returned_items > 0 ? (
                                    <>
                                      ₹
                                      <ShowPrice
                                        price={
                                          Number(item?.total_remaining_items) *
                                          item?.item_price
                                        }
                                      />{" "}
                                      {/* <span
                                        className={
                                          styles["price-strikethrough"]
                                        }
                                      >
                                        ₹{" "}
                                        <ShowPrice
                                          price={
                                            Number(item?.adjust_quantity) *
                                            item?.item_price
                                          }
                                        />
                                      </span>{" "} */}
                                      <span
                                        className={
                                          styles["price-strikethrough"]
                                        }
                                      >
                                        ₹
                                        <ShowPrice
                                          price={
                                            Number(item?.quantity) *
                                            item?.item_price
                                          }
                                        />
                                      </span>
                                    </>
                                  ) : (
                                    <>
                                      ₹
                                      <ShowPrice
                                        price={
                                          Number(item?.adjust_quantity) *
                                          item?.item_price
                                        }
                                      />{" "}
                                      <span
                                        className={
                                          styles["price-strikethrough"]
                                        }
                                      >
                                        ₹
                                        <ShowPrice
                                          price={
                                            Number(item?.quantity) *
                                            item?.item_price
                                          }
                                        />
                                      </span>
                                    </>
                                  )}
                                </div>
                              ) : item?.total_returned_items > 0 ? (
                                <div>
                                  ₹
                                  <ShowPrice
                                    price={
                                      Number(item?.total_remaining_items) *
                                      item?.item_price
                                    }
                                  />{" "}
                                  <span
                                    className={styles["price-strikethrough"]}
                                  >
                                    ₹
                                    <ShowPrice
                                      price={
                                        Number(item?.quantity) *
                                        item?.item_price
                                      }
                                    />
                                  </span>
                                </div>
                              ) : (
                                <div>
                                  ₹
                                  <ShowPrice
                                    price={
                                      Number(item?.quantity) * item?.item_price
                                    }
                                  />
                                </div>
                              )}
                            </div>
                          </>
                        ) : (
                          <>
                            <div>
                              {item?.is_edited &&
                              item?.quantity !== item?.adjust_quantity ? (
                                <>
                                  {/* <div className={styles["qty-row-mobile"]}>
                                    <span>
                                      Ord Qty:{" "}
                                      <span className={styles["qty"]}>
                                        {item?.quantity}
                                      </span>
                                    </span>
                                    <span>
                                      Inv Qty:{" "}
                                      <span className={styles["qty"]}>
                                        {item?.adjust_quantity}
                                      </span>
                                    </span>
                                  </div>
                                  {item?.total_returned_items > 0 ? (
                                    <div className={styles["qty-row-mobile"]}>
                                      <span>
                                        Rem Qty:{" "}
                                        <span className={styles["qty"]}>
                                          {item?.total_remaining_items}
                                        </span>
                                      </span>
                                    </div>
                                  ) : null} */}
                                </>
                              ) : item?.total_returned_items > 0 ? (
                                <></>
                                // <div className={styles["qty-row-mobile"]}>
                                //   <span>
                                //     Ord Qty:{" "}
                                //     <span className={styles["qty"]}>
                                //       {item?.quantity}
                                //     </span>
                                //   </span>
                                //   <span>
                                //     Rem Qty:{" "}
                                //     <span className={styles["qty"]}>
                                //       {item?.total_remaining_items}
                                //     </span>
                                //   </span>
                                // </div>
                              ) : (
                                <></>
                                // <div className={styles["qty2"]}>
                                //   Ord Qty: <span>{item?.quantity}</span>
                                // </div>
                              )}
                            </div>

                            <div className={styles["price"]}>
                              {item?.is_edited &&
                              item?.quantity !== item?.adjust_quantity ? (
                                <div className={styles["price-container"]}>
                                  {item?.total_returned_items > 0 ? (
                                    <>
                                      <span>
                                        ₹{" "}
                                        <ShowPrice
                                          price={
                                            Number(
                                              item?.total_remaining_items
                                            ) * item?.item_price
                                          }
                                        />
                                      </span>
                                      {/* <span
                                        className={
                                          styles["price-strikethrough"]
                                        }
                                      >
                                        ₹{" "}
                                        <ShowPrice
                                          price={
                                            Number(item?.adjust_quantity) *
                                            item?.item_price
                                          }
                                        />
                                      </span> */}
                                      <span
                                        className={
                                          styles["price-strikethrough"]
                                        }
                                      >
                                        ₹{" "}
                                        <ShowPrice
                                          price={
                                            Number(item?.quantity) *
                                            item?.item_price
                                          }
                                        />
                                      </span>
                                    </>
                                  ) : (
                                    <>
                                      <span>
                                        ₹{" "}
                                        <ShowPrice
                                          price={
                                            Number(item?.adjust_quantity) *
                                            item?.item_price
                                          }
                                        />
                                      </span>
                                      <span
                                        className={
                                          styles["price-strikethrough"]
                                        }
                                      >
                                        ₹{" "}
                                        <ShowPrice
                                          price={
                                            Number(item?.quantity) *
                                            item?.item_price
                                          }
                                        />
                                      </span>
                                    </>
                                  )}
                                </div>
                              ) : item?.total_returned_items > 0 ? (
                                <div className={styles["price-container"]}>
                                  <span>
                                    ₹{" "}
                                    <ShowPrice
                                      price={
                                        Number(item?.total_remaining_items) *
                                        item?.item_price
                                      }
                                    />
                                  </span>
                                  <span
                                    className={styles["price-strikethrough"]}
                                  >
                                    ₹{" "}
                                    <ShowPrice
                                      price={
                                        Number(item?.quantity) *
                                        item?.item_price
                                      }
                                    />
                                  </span>
                                </div>
                              ) : (
                                <div>
                                  ₹{" "}
                                  <ShowPrice
                                    price={
                                      Number(item?.quantity) * item?.item_price
                                    }
                                  />
                                </div>
                              )}
                            </div>
                          </>
                        )}
                      </div>
                    </div>
                  </div>
                ))
              ) : (
                <></>
              )}
            </div>
          </div>
        </div>

        <div className={styles["right"]}>
          {!isMobile ? (
            <div className={styles["card"]}>
              <div className={styles["delivery-details"]}>
                <Image
                  src={getImage("allOrder/order.svg")}
                  alt="Ordered Items"
                  width={18}
                  height={20}
                />
                Order & Delivery Details
              </div>
              <div className={styles["bill-details"]}>
                <ul className={styles["detailsList"]}>
                  {orderDetails?.createdAt && (
                    <Row
                      label="Order Date"
                      value={
                        orderDetails?.createdAt
                          ? moment(orderDetails?.createdAt).format("llll")
                          : ""
                      }
                    />
                  )}
                  {orderDetails?.order_status_master?.name && (
                    <Row
                      label="Order Status"
                      value={orderDetails?.order_status_master?.name}
                    />
                  )}
                  {orderDetails?.order_delivery_type && (
                    <Row
                      label="Delivery Type"
                      value={renderOrderDeliveryType(
                        orderDetails?.order_delivery_type
                      )}
                    />
                  )}
                  {orderDetails?.slot && (
                    <Row
                      label="Delivery Slot"
                      value={`${orderDetails?.slot?.from_time}-${orderDetails?.slot?.to_time}`}
                    />
                  )}
                </ul>
              </div>
            </div>
          ) : (
            <></>
          )}

          {!isMobile ? (
            <div className={styles["card"]}>
              <div className={styles["delivery-details"]}>
                <Image
                  src={getImage("allOrder/user1.svg")}
                  alt="User & Payment Details"
                  width={16}
                  height={16}
                />
                User & Payment Details
              </div>
              <div className={styles["bill-details"]}>
                <ul className={styles["detailsList"]}>
                  {orderDetails?.shipping_address?.receiver_name && (
                    <Row
                      label="User"
                      value={
                        orderDetails?.shipping_address?.receiver_name || "--"
                      }
                    />
                  )}
                  {orderDetails?.shipping_address?.receiver_email && (
                    <Row
                      label="Email"
                      value={
                        orderDetails?.shipping_address?.receiver_email || "--"
                      }
                    />
                  )}
                  {orderDetails?.shipping_address?.receiver_number && (
                    <Row
                      label="Mobile"
                      value={`+91 ${
                        orderDetails?.shipping_address?.receiver_number || "--"
                      }`}
                    />
                  )}
                  {orderDetails?.payment_status && (
                    <Row
                      label="Payment Status"
                      value={orderDetails?.payment_status || "--"}
                    />
                  )}
                  {orderDetails?.payment_method && (
                    <Row
                      label="Payment Mode"
                      value={orderDetails?.payment_method || "--"}
                    />
                  )}
                </ul>
              </div>
            </div>
          ) : (
            <></>
          )}

          <div className={styles["card"]}>
            <div className={styles["cardTitle"]}>
              {" "}
              <Image
                src={getImage("allOrder/bill.svg")}
                alt="Bill Details"
                width={22}
                height={16}
              />
              <div> Bill Details</div>
            </div>
            <div className={styles["bill-details"]}>
              <ul className={styles["detailsList"]}>
                {orderDetails?.adjustSubTotal ||
                orderDetails?.net_amount_without_coupon ? (
                  <li className={styles["right-content"]}>
                    <span className={styles["left-content"]}>
                      Sub Total (excl. tax)
                    </span>
                    {orderDetails?.is_edited === 1 &&
                    Number(orderDetails?.adjustSubTotal) !==
                      Number(orderDetails?.net_amount_without_coupon) ? (
                      <div className={styles["price-group"]}>
                        <span>
                          ₹
                          <ShowPrice
                            price={Number(orderDetails?.adjustSubTotal)}
                          />
                        </span>
                        <span className="text-decoration-line-through">
                          ₹
                          <ShowPrice
                            price={Number(
                              orderDetails?.net_amount_without_coupon
                            )}
                          />
                        </span>
                      </div>
                    ) : (
                      <span>
                        ₹
                        <ShowPrice
                          price={Number(
                            orderDetails?.net_amount_without_coupon
                          )}
                        />
                      </span>
                    )}
                  </li>
                ) : null}

                {Math.abs(orderDetails?.tax - orderDetails?.adjustTax) != 0 &&
                (orderDetails?.tax || orderDetails?.adjustTax) ? (
                  <li className={styles["right-content"]}>
                    <span className={styles["left-content"]}>GST</span>
                    <div className={styles["price-group"]}>
                      {orderDetails?.is_edited === 1 && (
                        <span>
                          ₹ <ShowPrice price={orderDetails?.adjustTax} />
                        </span>
                      )}
                      <span
                        className={
                          orderDetails?.is_edited === 1 &&
                          "text-decoration-line-through"
                        }
                      >
                        ₹ <ShowPrice price={orderDetails?.tax} />
                      </span>
                    </div>
                  </li>
                ) : (
                  <li className={styles["right-content"]}>
                    <span className={styles["left-content"]}>GST</span>
                    <div className={styles["price-group"]}>
                      <span
                        className={
                          orderDetails?.is_edited === 1 &&
                          Math.abs(
                            orderDetails?.tax - orderDetails?.adjustTax
                          ) != 0 &&
                          "text-decoration-line-through"
                        }
                      >
                        ₹ <ShowPrice price={orderDetails?.tax} />
                      </span>
                    </div>
                  </li>
                )}

                {orderDetails?.delivery_cost &&
                orderDetails?.delivery_cost > 0 ? (
                  <li className={styles["right-content"]}>
                    <span className={styles["left-content"]}>
                      Delivery Charges
                    </span>
                    ₹ <ShowPrice price={orderDetails?.delivery_cost} />
                  </li>
                ) : (
                  <li
                    className={`${styles["right-content"]} ${styles["free"]}`}
                  >
                    <span className={styles["left-content"]}>
                      Delivery Charges
                    </span>
                    FREE
                  </li>
                )}
                {orderDetails?.small_cart_cost &&
                orderDetails?.small_cart_cost > 0 ? (
                  <li className={styles["right-content"]}>
                    <span className={styles["left-content"]}>
                      Small Cart Charges
                    </span>
                    ₹ <ShowPrice price={orderDetails?.small_cart_cost} />
                  </li>
                ) : (
                  <li
                    className={`${styles["right-content"]} ${styles["free"]}`}
                  >
                    <span className={styles["left-content"]}>
                      Small Cart Charges
                    </span>
                    FREE
                  </li>
                )}
                {orderDetails?.total_invoice_amount ? (
                  <li
                    className={`${styles["right-content"]} ${styles["total"]}`}
                  >
                    <span className={styles["left-content"]}>Order Total</span>
                    <span>
                      ₹<ShowPrice price={orderDetails?.total_invoice_amount} />
                      {orderDetails?.is_edited === 1 ? (
                        <span className="text-decoration-line-through">
                          &nbsp;₹
                          <ShowPrice price={orderDetails?.net_amount} />
                        </span>
                      ) : (
                        <></>
                      )}
                    </span>
                  </li>
                ) : (
                  <></>
                )}
                {orderDetails?.total_cn_amount > 0 ? (
                  <li
                    className={`${styles["right-content"]} ${styles["total"]}`}
                  >
                    <span className={styles["left-content"]}>CN Total</span>
                    {" - "} ₹
                    <ShowPrice price={orderDetails?.total_cn_amount} />
                  </li>
                ) : (
                  <></>
                )}
                {orderDetails?.total_paid_amount > 0 ? (
                  <li
                    className={`${styles["right-content"]} ${styles["total"]}`}
                  >
                    <span className={styles["left-content"]}>
                      Paid Amount{" "}
                      <div className={styles["infoIconWrapper"]}>
                        <Image
                          src={getImage("cart/info.svg")}
                          alt="info icon"
                          width={12}
                          height={12}
                        />
                        <div className={styles["tooltip"]}>
                          <div className={styles["tooltopContent"]}>
                            {(orderDetails?.orderPayments || [])
                              .map(
                                (payment) =>
                                  `${payment.paymentMethodName} (₹${payment.collectedAmount})`
                              )
                              .join(" + ")}
                          </div>
                          <div className={styles["tooltipArrow"]}></div>
                        </div>
                      </div>
                    </span>
                    ₹<ShowPrice price={orderDetails?.total_paid_amount} />
                  </li>
                ) : (
                  <></>
                )}
                {orderDetails?.total_payable_amount > 0 ? (
                  <li
                    className={`${styles["right-content"]} ${styles["total"]}`}
                  >
                    <span className={styles["left-content"]}>
                      Remaining Amount
                    </span>
                    ₹ <ShowPrice price={orderDetails?.total_payable_amount} />
                  </li>
                ) : (
                  <></>
                )}
              </ul>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default OrderSummary;
