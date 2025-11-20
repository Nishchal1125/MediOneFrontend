"use client";
import moment from "moment";
import Image from "next/image";
import { useEffect, useState } from "react";
import styles from "./scss/wallet.module.scss";
import { useDataStore } from "@/api/store/store";
import {
  __isMobile,
  getCookie,
  getImage,
  RAZORPAY_ID,
  showErrorPopup,
} from "@/factory/DIT";
import { DIT_Config } from "@/config";
import {
  setCustomAttributeOnlyKeyValue,
  trackEvent,
} from "@/factory/webengage/webengage";
import { eventName } from "@/factory/webengage/eventNameConstants";
import {
  getWalletPaymentMethodsApi,
  outletListApi,
  rechargeWalletApi,
  verifyRazorPayPaymentApi,
  walletHistoryApi,
} from "@/api/setting";
import ShowPrice from "../ShowPrice/ShowPrice";
import PaginationComponent from "@/factory/genericAssets/Pagination/pagination";
import Modal from "@/factory/genericAssets/Modal/modal";
import WalletPopUp from "./walletPopUp";
import { useLoading } from "@/factory/genericAssets/Loader/loadingContext";
import OrderDateFilter from "../orderDateFilter";
import "react-datepicker/dist/react-datepicker.css";

const Wallet = () => {
  const amountArr = [{ amount: 1000 }, { amount: 2000 }, { amount: 5000 }];
  const [show, setShow] = useState(false);
  const [page, setPage] = useState(1);
  const [wallet, setWallet] = useState(null);
  const [amount, setAmount] = useState("");
  const [addedAmount, setAddedAmount] = useState("");
  const customerOrganisationId = getCookie(DIT_Config.CUSTOMER_ORG_ID);
  const isMobile = __isMobile();
  const { setLoading } = useLoading();
  const latLong = useDataStore((store) => store.latLong);
  const warehouseId = useDataStore((store) => store?.WarehouseId);
  const deviceIdData = getCookie(DIT_Config.DEVICE_ID);
  const [balance, setBalance] = useState(0);

  const [dateRange, setDateRange] = useState<{
    startDate: Date | null;
    endDate: Date | null;
  }>({
    startDate: null,
    endDate: null,
  });

  const formatDate = (date: Date) =>
    date ? date.toLocaleDateString("en-CA") : null;

  const params = {
    page: page,
    limit: 10,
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
    fetchwalletHistory();
  }, [page, warehouseId, dateRange.endDate]);

  useEffect(() => {
    if (wallet?.data?.wallet) {
      setCustomAttributeOnlyKeyValue(
        eventName.walletBalance,
        wallet?.data?.wallet?.balance
      );
    }
  }, [wallet]);

  const fetchwalletHistory = () => {
    setLoading(true);
    walletHistoryApi(params)
      .then((res) => {
        if (res?.status_code === 1) {
          setWallet(res);
          setBalance(res?.data?.wallet?.balance);
          trackEvent(eventName.walletPage, {
            "Wallet Balance": res?.data?.wallet?.balance,
          });
        }
      })
      .catch(() => showErrorPopup)
      .finally(() => setLoading(false));
  };

  const handlePage = (value) => {
    setPage(value);
  };

  const handleClose = () => {
    setShow(false);
  };

  const openPayModal = (options) => {
    var rzp1 = new window.Razorpay(options);
    rzp1.open();
  };

  useEffect(() => {
    const script = document.createElement("script");
    script.src = "https://checkout.razorpay.com/v1/checkout.js";
    script.async = true;
    document.body.appendChild(script);
  }, []);

  const getUserDetails = () => {
    outletListApi()
      .then((res) => {
        if (res?.status_code === 1) {
          getWalletPaymentMethods(customerOrganisationId, res);
        }
      })
      .catch(() => {
        showErrorPopup();
        setLoading(false);
      });
  };

  const getWalletPaymentMethods = (orgId, orgData) => {
    getWalletPaymentMethodsApi(orgId)
      .then((res) => {
        if (res?.status_code === 1) {
          if (
            res?.data?.length === 1 &&
            res?.data[0]?.paymentMethodId ===
              DIT_Config.PAYMENT_METHODS_ID.PAY_NOW
          ) {
            rechargeWallet(orgData);
          } else {
            // more than 1 payment method needs to be handled here
          }
        }
      })
      .catch(() => {
        showErrorPopup();
        setLoading(false);
      });
  };

  const rechargeWallet = (ownerDetails) => {
    rechargeWalletApi({
      amount: amount,
      deviceId: deviceIdData,
      payMethodId: DIT_Config.PAYMENT_METHODS_ID.PAY_NOW,
    }).then((res) => {
      if (res?.status_code === 1) {
        var options = {
          key: RAZORPAY_ID,
          amount: res?.data?.amount,
          currency: res?.data?.currency,
          name: "Deliverit Payment",
          description: "Deliverit Transaction",
          image: "/assets/images/logo.png",
          order_id: res?.data?.id,
          retryEnabled: false,
          prefill: {
            name: ownerDetails?.name || "",
            email: ownerDetails?.email || "",
            contact: ownerDetails?.mobile ? `+91 ${ownerDetails?.mobile}` : "",
          },
          handler: function (response) {
            const razorpay_Signature = response?.razorpay_signature;
            const razorpay_OrderId = response?.razorpay_order_id;
            const razorpay_PaymentId = response?.razorpay_payment_id;

            if (razorpay_PaymentId && razorpay_Signature && razorpay_OrderId) {
              // Verifying the payment with your backend
              verifyRazorPayPaymentApi({
                razorpay_order_id: razorpay_OrderId,
                razorpay_payment_id: razorpay_PaymentId,
                razorpay_signature: razorpay_Signature,
              }).then((res) => {
                if (res?.status_code === 1) {
                  setAddedAmount(amount);
                  setAmount("");
                  trackEvent(eventName.walletMoneyAdded, {
                    "Previous Wallet Balance": balance,
                    "New Wallet Balance": Number(amount) + balance,
                  });
                  fetchwalletHistory();
                  setShow(true);
                } else {
                  showErrorPopup(res?.message);
                }
              });
            }
          },
          modal: {
            ondismiss: () => {
              showErrorPopup("Payment didn't complete");
              setLoading(false);
            },
          },
        };
        openPayModal(options);
      } else {
        showErrorPopup(res?.message);
      }
    });
  };

  return (
    <>
      <div className={styles["wallet-container"]}>
        <div className={styles["wallet-main-section"]}>
          <div className={styles["container-heading"]}>
            {!isMobile && (
              <div className={styles["wallet-header-section"]}>
                <h3 className={styles["wallet-title"]}>DeliverIt Wallet</h3>
                <div className={styles["balance-info"]}>
                  <p className={styles["balance-label"]}>Available Balance:</p>
                  <h4 className={styles["balance-amount"]}>
                    ₹ <ShowPrice price={wallet?.data?.wallet?.balance} />
                  </h4>
                </div>
              </div>
            )}
            <div className={styles["wallet-topup-card"]}>
              <h6 className={styles["wallet-topup-title"]}>Add Money</h6>

              <div className={styles["wallet-topup-options"]}>
                {amountArr.map((item, index) => (
                  <span
                    key={index}
                    className={`${styles["wallet-topup-btn"]} ${
                      Number(amount) === item.amount ? styles["active"] : ""
                    }`}
                    role="button"
                    onClick={() => {
                      let totalAmount = Number(amount) + Number(item.amount);
                      if (totalAmount >= 100001) {
                        showErrorPopup("You can't add more than 1 lakh");
                      } else {
                        setAmount(String(totalAmount));
                      }
                    }}
                  >
                    +<ShowPrice price={item.amount} />
                  </span>
                ))}
              </div>

              <div className={styles["wallet-topup-input-wrapper"]}>
                <h6 className={styles["wallet-topup-subtitle"]}>
                  Other specific amount below
                </h6>
                <input
                  type="text"
                  className={styles["wallet-topup-input"]}
                  placeholder="Enter Amount"
                  value={amount}
                  onChange={(e) => {
                    let vale = e.target.value.replace(/\D/g, "");
                    let val = Number(vale);

                    if (val >= 100001) {
                      showErrorPopup("You can't add more than 1 lakh");
                    } else {
                      setAmount(String(val));
                    }
                  }}
                />
              </div>

              <div className={styles["wallet-topup-submit"]}>
                <span
                  className={styles["wallet-topup-submit-btn"]}
                  role="button"
                  onClick={() => {
                    if (amount) {
                      getUserDetails();
                    } else {
                      showErrorPopup("Please Enter Amount!");
                    }
                  }}
                >
                  Add Money
                </span>
              </div>
            </div>
          </div>

          <div className={styles["wallet-image-section"]}>
            {isMobile && (
              <div className={styles["wallet-header-section"]}>
                <h3 className={styles["wallet-title"]}>DeliverIt Wallet</h3>
                <div className={styles["balance-info"]}>
                  <p className={styles["balance-label"]}>Available Balance</p>
                  <h4 className={styles["balance-amount"]}>
                    ₹ <ShowPrice price={wallet?.data?.wallet?.balance} />
                  </h4>
                </div>
              </div>
            )}
            {!isMobile ? (
              <Image
                src={getImage("wallet/wallet.png")}
                width={388}
                height={350}
                className={`${styles["wallet-image"]} object-fit-contain`}
                alt="Wallet"
              />
            ) : (
              <Image
                src={getImage("wallet/mobile_wallet.svg")}
                width={156}
                height={141}
                className={`${styles["wallet-image"]} object-fit-contain`}
                alt="Wallet"
              />
            )}
          </div>
        </div>

        {/* {wallet?.data?.wallet_history?.length > 0 ? (
          <> */}
        <div className={styles["OrderHistory"]}>
          <div className={styles["transaction-header"]}>
            <p className={styles["transaction-title1"]}>
              Wallet transaction History
            </p>
            <OrderDateFilter
              dateRange={dateRange}
              label={"Filter By Date"}
              setDateRange={setDateRange}
            />
          </div>
          {wallet?.data?.wallet_history?.length > 0 ? (
            <div className={styles["transactionHistoryList"]}>
              {wallet?.data?.wallet_history?.length > 0 &&
                wallet?.data?.wallet_history?.map((item, i) => (
                  <div className={styles["transaction-item"]} key={i}>
                    <div className={styles["transaction-details"]}>
                      <div className={styles["transaction-row"]}>
                        <p className={styles["transaction-title2"]}>
                          {item?.title || "--"}
                        </p>
                        <div
                          className={`${styles["transaction-amount"]} ${
                            item?.adjustment_type === 0
                              ? item?.transaction_type === 1 ||
                                item?.transaction_type === 11
                                ? styles["positive"]
                                : styles["negative"]
                              : item?.adjustment_type === 1
                              ? styles["positive"]
                              : styles["negative"]
                          }`}
                        >
                          {item?.adjustment_type === 0
                            ? item?.transaction_type === 1 ||
                              item?.transaction_type === 11
                              ? "+"
                              : "-"
                            : item?.adjustment_type === 1
                            ? "+"
                            : "-"}
                          <ShowPrice price={item?.amount} />
                        </div>
                      </div>
                      <p className={styles["transaction-date"]}>
                        {item?.createdAt
                          ? moment(item?.createdAt).format("lll")
                          : ""}
                      </p>
                    </div>
                  </div>
                ))}
            </div>
          ) : (
            <div className={styles["walletImg"]}>
              <Image
                src={getImage("wallet/no_transaction_history.svg")}
                alt="no transaction history"
                width={!isMobile ? 260 : 145}
                height={!isMobile ? 360 : 200}
              />
            </div>
          )}
        </div>
        {wallet?.data?.wallet_history?.length > 0 && wallet?.count > 10 ? (
          <PaginationComponent
            handlePage={handlePage}
            page={page}
            total={wallet?.count}
            countPerPage={10}
          />
        ) : (
          <></>
        )}
      </div>
      {show && (
        <Modal
          isOpen={show}
          onClose={handleClose}
          isCloseActive={true}
          maxWidthClass="modal-content-variable-width"
          isCenter={false}
        >
          <WalletPopUp amountAdded={addedAmount} />
        </Modal>
      )}
    </>
  );
};

export default Wallet;
