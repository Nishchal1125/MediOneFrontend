import Image from "next/image";
import styles from "./scss/myOutlets.module.scss";
import {
  getImage,
  getLocalStorage,
  setLocalStorage,
  showErrorPopup,
} from "@/factory/DIT";
import { useEffect, useState } from "react";
import { outletListApi } from "@/api/setting";
import { useLoading } from "@/factory/genericAssets/Loader/loadingContext";
import PaginationComponent from "@/factory/genericAssets/Pagination/pagination";
import { useRouter } from "next/navigation";
import OutletDeleteConfirmationPopUp from "@/components/outletDeletePopUp";
import { DIT_Config } from "@/config";
import { trackEvent } from "@/factory/webengage/webengage";
import { eventName } from "@/factory/webengage/eventNameConstants";

const MyOutlets = () => {
  const { setLoading } = useLoading();
  const [outletList, setOutletList] = useState([]);
  const [page, setPage] = useState(1);
  const [count, setCount] = useState(0);
  const [show, setShow] = useState(false);
  const [outlet, setOutlet] = useState({
    id: "",
    name: "",
    address: "",
  });
  const { push } = useRouter();
  const isB2B = getLocalStorage(DIT_Config.IS_B2B);

  const handlePage = (value) => {
    setPage(value);
  };

  const outletListApiCall = () => {
    outletListApi()
      .then((res) => {
        if (res?.status_code === 1) {
          const outletUserMapper = res?.data?.customerOutletUserMappers;
          if (outletUserMapper.length > 0) {
            if (outletUserMapper.length > 1) {
              setCount(res?.count);
              setOutletList(outletUserMapper);
            } else {
              if (outletUserMapper?.[0]?.outlet) {
                setOutletList(outletUserMapper);
              }
            }
          } else {
            showErrorPopup("No outlet found");
          }
        } else {
          showErrorPopup("Unable to find outlet");
        }
      })
      .catch(() => {
        showErrorPopup();
      })
      .finally(() => {
        setLoading(false);
      });
  };

  useEffect(() => {
    setLoading(true);
    outletListApiCall();
  }, []);

  const renderOutlets = outletList.map((outlets) => {
    const outlet = outlets?.outlet;
    const outletId = outlet?.id;
    const outletName = outlet?.name;
    const supportManager = outlet?.outletSupportManager;
    const personName = supportManager?.name;
    const personMobile = outlet?.mobile;

    const shippingAddressLine1 = outlet?.shippingAddressLine1;
    const shippingAddressLine2 = outlet?.shippingAddressLine2;
    const shippingCity = outlet?.shippingCity?.name;
    const shippingState = outlet?.shippingState?.name;
    const shippingPincode = outlet?.shippingPincode;
    const isVerified = outlet?.isVerified;

    const address = [
      shippingAddressLine1,
      shippingAddressLine2,
      shippingCity,
      shippingState,
      shippingPincode,
    ].join(", ");
    // setOutlet(address);

    const prefferableTime = outlet?.prefferableDeliverySlot;
    const openingTime = prefferableTime?.fromTime;
    const closingTime = prefferableTime?.toTime;

    const deliveryTime = `${openingTime} - ${closingTime}`;
    const params = outletId;

    const handleEdit = () => {
      trackEvent(eventName.editOutletClicked, {
        Origin: "from outlet tab",
        "Account Type": isB2B === "true" ? "business" : "individual",
      });
      if (isB2B === "null") {
        push("/onboard?from=2");
      } else {
        setLocalStorage(DIT_Config.PAGE_NAME, DIT_Config.EDIT);
        push(`/onboard/edit/${params}`);
      }
    };

    return (
      <>
        <div
          className={`${styles.outletDetails} ${
            !isVerified ? styles["pending"] : ""
          }`}
          key={outletId}
        >
          <div className={styles["outletsInfoContainer"]}>
            <div className={styles["outletRow"]}>
              <div className={styles["outletLeft"]}>
                <Image
                  src={getImage("myAccount/myOutlets/shopIcon.svg")}
                  alt="Outlet Icon"
                  width={20}
                  height={20}
                  className={styles["outletIcon"]}
                />
                {outletName && (
                  <p className={styles["outletName"]}>{outletName}</p>
                )}
              </div>

              {isVerified ? (
                <div className={styles["outletRight"]}>
                  <button
                    className={styles["outletEditButton"]}
                    onClick={handleEdit}
                  >
                    <Image
                      src={getImage("myAccount/myOutlets/editLocation.svg")}
                      alt="Edit Location Icon"
                      width={18}
                      height={18}
                      className={styles["editIcon"]}
                    />
                    Edit
                  </button>
                  {/* <div
                    className={styles["deleteIconWrapper"]}
                    onClick={() => {
                      setOutlet({
                        id: outletId,
                        name: outletName,
                        address: address,
                      });
                      setShow(true);
                    }}
                  >
                    <Image
                      src={getImage("myAccount/myOutlets/deleteIcon.svg")}
                      alt="Delete Icon"
                      width={18}
                      height={18}
                      className={styles["deleteIcon"]}
                    />
                  </div> */}
                </div>
              ) : (
                <div className={styles["pdnging-approvl"]}>
                  <p className={styles["pdnging-approvl-text"]}>
                    Pending for approval
                  </p>
                </div>
              )}
            </div>
          </div>
          <div className={styles["contactDetails"]}>
            <div className={styles["infoContainer"]}>
              {personName && (
                <div className={styles["nameContainer"]}>
                  <Image
                    src={getImage("myAccount/myOutlets/personIcon.svg")}
                    alt="Person icon"
                    width={16}
                    height={16}
                    className={styles["iconColor"]}
                  />
                  <p className={styles["personName"]}>{personName}</p>
                </div>
              )}
              {personMobile && (
                <div className={styles["phoneContainer"]}>
                  <Image
                    src={getImage("myAccount/myOutlets/phoneIcon.svg")}
                    alt="Phone icon"
                    width={16}
                    height={16}
                    className={styles["iconColor"]}
                  />
                  <p className={styles["personContactNumber"]}>
                    +91&nbsp;{personMobile}
                  </p>
                </div>
              )}
            </div>
            {address && (
              <div className={styles["addressContainer"]}>
                <Image
                  src={getImage("myAccount/myOutlets/locationIcon.svg")}
                  alt="Location icon"
                  width={16}
                  height={16}
                  className={styles["iconColor"]}
                />
                <p className={styles["contactTextColor"]}>{address}</p>
              </div>
            )}
            {openingTime && closingTime && (
              <div className={styles["timeContainer"]}>
                <Image
                  src={getImage("myAccount/myOutlets/clockIcon.svg")}
                  alt="Person icon"
                  width={16}
                  height={16}
                  className={styles["iconColor"]}
                />
                <p className={styles["contactTextColor"]}>{deliveryTime}</p>
              </div>
            )}
          </div>
        </div>
      </>
    );
  });

  const handleClose = () => {
    setShow(false);
  };

  return (
    <>
      <div className={styles["outletsContainer"]}>
        <div className={styles["headingContainer"]}>
          <h5 className={styles["outletHeading"]}>
            {isB2B === "true" ? "My Outlets" : "My Address"}
          </h5>
          {isB2B !== "null" && (
            <button
              className={styles["newOutletButton"]}
              type="button"
              onClick={() => {
                trackEvent(eventName.newOutletClicked, {
                  Origin: "from outlet tab",
                  "Account Type": isB2B === "true" ? "business" : "individual",
                });
                setLocalStorage(DIT_Config.PAGE_NAME, DIT_Config.NEW);
                push(`/onboard/add`);
              }}
            >
              <Image
                src={getImage("myOutlet/plusIcon.svg")}
                alt="Plus Icon"
                width={24}
                height={24}
                className={styles["plusIcon"]}
              />
              {isB2B === "true" ? "New Outlet" : "New Address"}
            </button>
          )}
        </div>
        {outletList.length > 0 ? renderOutlets : <></>}
        {count > 10 ? (
          <PaginationComponent
            handlePage={handlePage}
            page={page}
            total={count}
            countPerPage={10}
          />
        ) : (
          <></>
        )}
      </div>
      {show && (
        <OutletDeleteConfirmationPopUp
          show={show}
          setShow={setShow}
          handleClose={handleClose}
          outlet={outlet}
        />
      )}
    </>
  );
};

export default MyOutlets;
