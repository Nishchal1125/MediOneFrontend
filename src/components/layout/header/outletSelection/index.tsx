import Image from "next/image";
import styles from "./scss/outletList.module.scss";
import React, { useEffect, useState } from "react";
import { DIT_Config } from "@/config";
import { getCookie, getLocalStorage, setLocalStorage } from "@/factory/DIT";
import { useRouter } from "next/navigation";
import { trackEvent } from "@/factory/webengage/webengage";
import { eventName } from "@/factory/webengage/eventNameConstants";

type OutletListProps = {
  // eslint-disable-next-line no-unused-vars
  handleOutletDeliveryLocation: (data: any) => void;
  handleShow: React.Dispatch<React.SetStateAction<boolean>>;
  outletList: any;
  page?: string;
};

const OutletList = (props: OutletListProps) => {
  // const token = getCookie(DIT_Config.TOKEN_NAME);
  const { push } = useRouter();
  const [outletId, setOutletId] = useState(() =>
    getCookie(DIT_Config.CUSTOMER_OUTLET_ID)
  );
  const isB2B = getLocalStorage(DIT_Config.IS_B2B);

  useEffect(() => {
    const storedId = getCookie(DIT_Config.CUSTOMER_OUTLET_ID);
    if (storedId !== outletId) {
      setOutletId(storedId);
    }
  }, [getCookie(DIT_Config.CUSTOMER_OUTLET_ID)]);

  return (
    <>
      <div>
        <div className={styles["outletListHeaderFlex"]}>
          <div className={styles["outletListHead"]}>
            {isB2B === "true" ? "Saved Outlet" : "Saved Address"}
          </div>
          {isB2B !== "null" && (
            <button
              className={styles["request_new_outlet"]}
              onClick={() => {
                trackEvent(eventName.newOutletClicked, {
                  Origin: "from outlet selection popup",
                  "Account Type": isB2B === "true" ? "business" : "individual",
                });
                setLocalStorage(DIT_Config.PAGE_NAME, DIT_Config.NEW);
                push(`/onboard/add`);
                props.handleShow(false);
              }}
            >
              {isB2B === "true" ? "Request New Outlet" : "Request New Address"}
            </button>
          )}
        </div>
        {props.outletList && props.outletList.length > 0 ? (
          <div className={styles["outlet-separator"]}>
            {props.outletList.map((item, inx) => {
              const outletDetails = item?.outlet;
              return (
                <div
                  key={`outlt${inx}`}
                  className={`
                        ${
                          outletId == outletDetails.id
                            ? `${styles["outlet-notSelected"]} ${styles["outlet-active"]}`
                            : `${styles["outlet-notSelected"]}`
                        }
                        ${
                          !outletDetails?.isVerified
                            ? `${styles["outlet-notSelected"]} ${styles["outlet-inactive"]}`
                            : ""
                        }
                      `}
                  onClick={() => {
                    if (outletDetails.isVerified) {
                      if (outletId == outletDetails.id) {
                        if (
                          typeof props.handleShow === "function" &&
                          outletDetails?.shippingLat &&
                          outletDetails?.shippingLong
                        ) {
                          props.handleShow(false);
                          trackEvent(eventName.outletSelected, {
                            origin: "header",
                          });
                        }
                        return;
                      }
                      setLocalStorage(
                        DIT_Config.PREFERRED_DELIVERY_SLOT,
                        item?.outlet?.prefferableDeliverySlot?.id
                      );
                      setOutletId(outletDetails.id);
                      props.handleShow(false);
                      props.handleOutletDeliveryLocation(outletDetails);
                      trackEvent(eventName.outletSelected, {
                        origin: "header",
                      });
                    }
                  }}
                >
                  <div className={styles["outlet-details-main-prnt"]}>
                    <div className={styles["outlet-details-wrapper"]}>
                      <div
                        className={
                          !outletDetails.isVerified
                            ? styles["not-verified"]
                            : ""
                        }
                      >
                        {outletDetails?.name ? (
                          <div className={styles["outlet-address"]}>
                            <Image
                              src={`/assets/images/outletList/restaurant.svg`}
                              alt=""
                              quality={100}
                              priority
                              width={15}
                              height={13}
                              className="object-fit-contain"
                            />
                            <div className={styles["outlet-name"]}>
                              {outletDetails?.name}
                            </div>
                          </div>
                        ) : (
                          <></>
                        )}
                        {!outletDetails.isVerified ? (
                          <div className={styles["pdnging-approvl"]}>
                            <p>Pending for approval</p>
                          </div>
                        ) : (
                          <></>
                        )}
                      </div>
                      <div className={styles["outlet-contact"]}>
                        <Image
                          src={`/assets/images/outletList/locationOutlet.svg`}
                          alt=""
                          quality={100}
                          priority
                          width={15}
                          height={13}
                          className="object-fit-contain"
                        />
                        <p className={styles["outlet-address-normal"]}>
                          {[
                            outletDetails?.shippingAddressLine1,
                            outletDetails?.shippingAddressLine2,
                            outletDetails?.shippingCity?.name,
                            outletDetails?.shippingState?.name,
                            outletDetails?.shippingPincode,
                            outletDetails?.shippingCountry?.name,
                          ]
                            .filter(Boolean)
                            .join(", ")}
                        </p>
                      </div>
                    </div>
                    <div>
                      {outletId == outletDetails.id ? (
                        <svg
                          width="20"
                          height="21"
                          viewBox="0 0 20 21"
                          fill="none"
                        >
                          <path
                            d="M10 15.5C11.3833 15.5 12.5625 15.0125 13.5375 14.0375C14.5125 13.0625 15 11.8833 15 10.5C15 9.11667 14.5125 7.9375 13.5375 6.9625C12.5625 5.9875 11.3833 5.5 10 5.5C8.61667 5.5 7.4375 5.9875 6.4625 6.9625C5.4875 7.9375 5 9.11667 5 10.5C5 11.8833 5.4875 13.0625 6.4625 14.0375C7.4375 15.0125 8.61667 15.5 10 15.5ZM10 20.5C8.61667 20.5 7.31667 20.2375 6.1 19.7125C4.88333 19.1875 3.825 18.475 2.925 17.575C2.025 16.675 1.3125 15.6167 0.7875 14.4C0.2625 13.1833 0 11.8833 0 10.5C0 9.11667 0.2625 7.81667 0.7875 6.6C1.3125 5.38333 2.025 4.325 2.925 3.425C3.825 2.525 4.88333 1.8125 6.1 1.2875C7.31667 0.7625 8.61667 0.5 10 0.5C11.3833 0.5 12.6833 0.7625 13.9 1.2875C15.1167 1.8125 16.175 2.525 17.075 3.425C17.975 4.325 18.6875 5.38333 19.2125 6.6C19.7375 7.81667 20 9.11667 20 10.5C20 11.8833 19.7375 13.1833 19.2125 14.4C18.6875 15.6167 17.975 16.675 17.075 17.575C16.175 18.475 15.1167 19.1875 13.9 19.7125C12.6833 20.2375 11.3833 20.5 10 20.5ZM10 18.5C12.2333 18.5 14.125 17.725 15.675 16.175C17.225 14.625 18 12.7333 18 10.5C18 8.26667 17.225 6.375 15.675 4.825C14.125 3.275 12.2333 2.5 10 2.5C7.76667 2.5 5.875 3.275 4.325 4.825C2.775 6.375 2 8.26667 2 10.5C2 12.7333 2.775 14.625 4.325 16.175C5.875 17.725 7.76667 18.5 10 18.5Z"
                            fill="#016931"
                          />
                        </svg>
                      ) : (
                        <svg
                          width="20"
                          height="21"
                          viewBox="0 0 20 21"
                          fill="none"
                        >
                          <path
                            d="M10 20.5C8.61667 20.5 7.31667 20.2375 6.1 19.7125C4.88333 19.1875 3.825 18.475 2.925 17.575C2.025 16.675 1.3125 15.6167 0.7875 14.4C0.2625 13.1833 0 11.8833 0 10.5C0 9.11667 0.2625 7.81667 0.7875 6.6C1.3125 5.38333 2.025 4.325 2.925 3.425C3.825 2.525 4.88333 1.8125 6.1 1.2875C7.31667 0.7625 8.61667 0.5 10 0.5C11.3833 0.5 12.6833 0.7625 13.9 1.2875C15.1167 1.8125 16.175 2.525 17.075 3.425C17.975 4.325 18.6875 5.38333 19.2125 6.6C19.7375 7.81667 20 9.11667 20 10.5C20 11.8833 19.7375 13.1833 19.2125 14.4C18.6875 15.6167 17.975 16.675 17.075 17.575C16.175 18.475 15.1167 19.1875 13.9 19.7125C12.6833 20.2375 11.3833 20.5 10 20.5ZM10 18.5C12.2333 18.5 14.125 17.725 15.675 16.175C17.225 14.625 18 12.7333 18 10.5C18 8.26667 17.225 6.375 15.675 4.825C14.125 3.275 12.2333 2.5 10 2.5C7.76667 2.5 5.875 3.275 4.325 4.825C2.775 6.375 2 8.26667 2 10.5C2 12.7333 2.775 14.625 4.325 16.175C5.875 17.725 7.76667 18.5 10 18.5Z"
                            fill="#777777"
                          />
                        </svg>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          <></>
        )}
      </div>
    </>
  );
};

export default OutletList;
