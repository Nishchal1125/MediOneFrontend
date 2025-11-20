"use client";

import { useState } from "react";
import styles from "./scss/formbusiness.module.scss";
import FormOwner from "./formOwner";
import FormOutlet from "./formOulet";
import FormOtherDetails from "./formOther";
import Image from "next/image";
import {
  __isMobile,
  deleteFromLocalStorage,
  extractTime,
  getCookie,
  getImage,
  getLocalStorage,
  showErrorPopup,
} from "@/factory/DIT";
import { useRouter } from "next/navigation";
import { postOutletRequest, setOutletDetailApi } from "@/api/setting";
import { DIT_Config } from "@/config";
import { useLoading } from "@/factory/genericAssets/Loader/loadingContext";
import AccountSetupSuccessPopup from "@/components/accountSetupPopup";
import { trackEvent } from "@/factory/webengage/webengage";
import { eventName } from "@/factory/webengage/eventNameConstants";
import { MyFloorData } from "../formConstant";

const FormBusiness = (props) => {
  const [step, setStep] = useState(props?.addType || 1);
  const [addType, setAddType] = useState("3");
  const [finalData, setFinalData] = useState({});
  const [show, setShow] = useState(false);
  const [accountManagerId, setAccountManagerId] = useState("");
  const Id = getCookie(DIT_Config.CUSTOMER_OUTLET_ID);
  const id = getCookie(DIT_Config.CUSTOMER_ORG_ID);
  const router = useRouter();
  const isMobile = __isMobile();
  const { setLoading } = useLoading();
  const pageName = getLocalStorage(DIT_Config.PAGE_NAME);
  const [newId, setNewId] = useState(null);
  const accountManagerID = getLocalStorage(DIT_Config.ACCOUNT_MANAGER_ID);

  const handleNext = (values: any) => {
    setFinalData((prev) => ({ ...prev, ...values }));
    setStep(step + 1);
  };

  const handleFinalSubmit = (values: any) => {
    const merged = { ...finalData, ...values };
    setLoading(true);
    const payload = {
      storey: values.floor || null,
      isLiftAvailable: values.liftAvailable || false,
      openingTime: values?.openingTime ? extractTime(values.openingTime) : null,
      closingTime: values?.closingTime ? extractTime(values.closingTime) : null,
      lunchTime: values?.lunchTime ? extractTime(values.lunchTime) : null,
      prefferableDeliverySlotId: values?.slot ? Number(values?.slot) : null,
      addressSubType: values?.restaurentTypeL2.toLowerCase() || "",
      cuisineType: values.cuisines.map((c) => c.toLowerCase()).join(", "),
      outletSupportManagerId:
        Number(accountManagerId) || Number(accountManagerID) || "",
      profileSetupStatus: 3,
      customerTypeId: 1,
      ...(pageName === DIT_Config.NEW && { customerOrgId: id }),
    };
    {
      pageName !== DIT_Config.NEW
        ? setOutletDetailApi(props.outletId || newId || Id, payload)
            .then((res) => {
              if (res?.status_code === 1) {
                trackEvent(eventName.otherDetails, {
                  "Sub Address Type": res?.data?.addressSubType,
                  "Outlet Opening Time": res?.data?.openingTime,
                  "Outlet Closing Time": res?.data?.closingTime,
                  "Lunch Time": res?.data?.lunchTime,
                  Cuisine: res?.data?.cuisineType,
                  "Pref Delivery Time":
                    res?.data?.prefferableDeliverySlotId?.toString(),
                  Floor: MyFloorData.find((f) => f.id === res?.data?.storey)
                    ?.name,
                  "Lift Available": res?.data?.isLiftAvailable,
                  "User Type": "old",
                  "Profile Setup Status": 3,
                });
                setShow(true);
                setTimeout(() => {
                  setShow(false);
                  deleteFromLocalStorage(DIT_Config.PAGE_NAME);
                  if (props.directTo === 1) {
                    router.push("/checkout");
                  } else if (props.directTo === 2) {
                    router.push("/myaccount?tabId=3");
                  } else {
                    router.push("/");
                  }
                }, 2000);
              }
            })
            .catch(() => showErrorPopup())
            .finally(() => setLoading(false))
        : postOutletRequest(payload)
            .then((res) => {
              if (res?.status_code === 1) {
                setShow(true);
                setTimeout(() => {
                  setShow(false);
                  deleteFromLocalStorage(DIT_Config.PAGE_NAME);
                  router.push("/");
                }, 2000);
              }
            })
            .catch(() => showErrorPopup())
            .finally(() => setLoading(false));
    }
  };

  const handleClose = () => {
    setShow(false);
  };

  return (
    <>
      <div className={styles["heading"]}>
        <p className={isMobile ? "fs-5 fw-semibold" : "fs-2 fw-semibold"}>
          Complete account setup
        </p>
        <p className={isMobile ? "fs-6 fw-normal" : "fs-4 fw-normal"}>
          Setup your account for placing order seamlessly
        </p>
      </div>
      <div className={styles["stepConatiner"]}>
        <button
          className={`${styles["steps"]} ${
            step === 1 ? styles["active"] : step > 1 ? styles["completed"] : ""
          }`}
        >
          {step === 1 ? (
            <Image
              src={getImage("onboard/ownerDetails.svg")}
              alt=""
              width={24}
              height={24}
            />
          ) : (
            <Image
              src={getImage("onboard/done.svg")}
              alt=""
              width={24}
              height={24}
            />
          )}
          {!isMobile && <p>Business Details</p>}
        </button>

        <div
          className={`${styles["progressSegment"]} ${
            step > 1 ? styles["completed"] : ""
          }`}
        ></div>
        <button
          className={`${styles["steps"]} ${
            step === 2 ? styles["active"] : step > 2 ? styles["completed"] : ""
          }`}
        >
          {step === 1 ? (
            <Image
              src={getImage("onboard/blackOutlets.svg")}
              alt=""
              width={24}
              height={24}
            />
          ) : step === 2 ? (
            <Image
              src={getImage("onboard/whiteOutlets.svg")}
              alt=""
              width={24}
              height={24}
            />
          ) : (
            <Image
              src={getImage("onboard/done.svg")}
              alt=""
              width={24}
              height={24}
            />
          )}
          {!isMobile && <p>Outlet Details</p>}
        </button>
        <div
          className={`${styles["progressSegment"]} ${
            step > 2 ? styles["completed"] : ""
          }`}
        ></div>

        <button
          className={`${styles["steps"]} ${step === 3 ? styles["active"] : ""}`}
        >
          {step === 1 || step === 2 ? (
            <Image
              src={getImage("onboard/blackDetails.svg")}
              alt=""
              width={24}
              height={24}
            />
          ) : (
            <Image
              src={getImage("onboard/whiteDetails.svg")}
              alt=""
              width={24}
              height={24}
            />
          )}
          {!isMobile && <p>Other Details</p>}
        </button>
      </div>

      {isMobile && (
        <>
          <div className={styles["detailConatiner"]}>
            <p
              className={`${styles["details"]} ${
                step === 1
                  ? styles["active"]
                  : step > 1
                  ? styles["completed"]
                  : ""
              }`}
            >
              Owner Details
            </p>
            <p
              className={`${styles["details"]} ${
                step === 2
                  ? styles["active"]
                  : step > 2
                  ? styles["completed"]
                  : ""
              }`}
            >
              Outlet Details
            </p>
            <p
              className={`${styles["details"]} ${
                step === 3 ? styles["active"] : ""
              }`}
            >
              Other Details
            </p>
          </div>
        </>
      )}

      {step === 1 && (
        <FormOwner
          onNext={handleNext}
          setAccountManagerId={setAccountManagerId}
        />
      )}
      {step === 2 && (
        <FormOutlet
          onNext={handleNext}
          setAddType={setAddType}
          outletId={props.outletId}
          accountManagerId={accountManagerId}
          setNewId={setNewId}
        />
      )}
      {step === 3 && (
        <FormOtherDetails
          onSubmit={handleFinalSubmit}
          addType={addType}
          outletId={props.outletId}
          newId={newId}
        />
      )}
      {show && (
        <AccountSetupSuccessPopup
          show={show}
          setShow={setShow}
          handleClose={handleClose}
        />
      )}
    </>
  );
};

export default FormBusiness;
