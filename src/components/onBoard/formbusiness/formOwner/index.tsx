"use client";

import { Field, Form, Formik } from "formik";
import styles from "../../formIndividual/scss/formIndividual.module.scss";
import * as Yup from "yup";
import ValueField from "../../inputField";
import {
  customerOrgb2b,
  getOrgDetails,
  setOutletDetailApi,
} from "@/api/setting";
import { getCookie, showErrorPopup } from "@/factory/DIT";
import { DIT_Config } from "@/config";
import { useLoading } from "@/factory/genericAssets/Loader/loadingContext";
import { useEffect, useState } from "react";
import FormError from "../../errorMsg";
import { trackEvent } from "@/factory/webengage/webengage";
import { eventName } from "@/factory/webengage/eventNameConstants";

export type OwnerFromValues = {
  businessName: string;
  name: string;
  email: string;
  referralCode: string;
};

const FormOwner = ({ onNext, setAccountManagerId }) => {
  const id = getCookie(DIT_Config.CUSTOMER_ORG_ID);
  const Id = getCookie(DIT_Config.CUSTOMER_OUTLET_ID);
  const { setLoading } = useLoading();
  const mobile = getCookie(DIT_Config.MOBILE);
  const [orgData, setOrgData] = useState(null);
  const initialValues: OwnerFromValues = {
    businessName: orgData?.businessName || "",
    name: orgData?.name || "",
    email: orgData?.email || "",
    referralCode: orgData?.accountManager?.referralCode || "",
  };

  const orgId = getCookie(DIT_Config.CUSTOMER_ORG_ID);

  useEffect(() => {
    setLoading(true);
    getOrgDetails(orgId)
      .then((res) => {
        if (res?.status_code === 1) {
          setOrgData(res?.data);
        }
      })
      .catch(() => {
        showErrorPopup();
      })
      .finally(() => {
        setLoading(false);
      });
  }, [orgId]);

  const validationSchema = Yup.object({
    businessName: Yup.string().required("Business name is required"),
    name: Yup.string().required("Owner name is required"),
    email: Yup.string()
      .email("Invalid email format")
      .required("Email is required"),
  });

  const handleSubmit = (values: OwnerFromValues) => {
    setLoading(true);
    // setUserAttributes({
    //     [userAttributes.fullName]: values?.fullName?.split(" ")[0],
    //   });
    //   setUserAttributes({
    //     [userAttributes.email]: values?.email,
    //   });
    const payload = {
      id: id,
      businessName: values.businessName || "",
      name: values.name || "",
      email: values.email || "",
      referralCode: values.referralCode || "",
    };
    customerOrgb2b(payload)
      .then((res) => {
        if (res?.status_code === 1) {
          setOutletDetailApi(Id, { profileSetupStatus: 1 })
            .then((res) => {
              if (res?.status_code === 1) {
                setAccountManagerId(res?.data?.outletSupportManagerId);
                onNext(values);
                trackEvent(eventName.businessDetails, {
                  "Account Type": "business",
                  "Owner Name": values.name,
                  Email: values.email,
                  "Profile Setup Status": 1,
                  "User Type": "New",
                  "Ref Code": values.referralCode,
                });
              }
            })
            .catch(() => showErrorPopup())
            .finally(() => setLoading(false));
        }
        if (res?.status_code === 0) {
          showErrorPopup(res?.msg || "invalid referral Code");
        }
      })
      .catch(() => showErrorPopup())
      .finally(() => setLoading(false));
  };

  return (
    <>
      <Formik
        initialValues={initialValues}
        validationSchema={validationSchema}
        onSubmit={handleSubmit}
        validateOnBlur={false}
        validateOnChange={true}
        enableReinitialize
      >
        {({}) => (
          <Form>
            <div className={styles["outletLocaitonContainer"]}>
              <div className={styles["heading1"]}>Enter Your Details</div>
              <div className={styles["formFieldContainer"]}>
                <label className={styles["form-label"]}>
                  Business Name
                  <span className={styles["asterisk"]}>*</span>
                </label>
                <Field
                  type="text"
                  name="businessName"
                  placeholder="Enter Business Name"
                  maxLength={100}
                  className={styles["formInput"]}
                  // onKeyPress={(e) => {
                  //   if (!/[a-zA-Z\s\-\/]/.test(e.key)) {
                  //     e.preventDefault();
                  //   }
                  // }}
                />
                <FormError name="businessName" />
              </div>

              <div className={styles["formFieldContainer"]}>
                <label className={styles["form-label"]}>
                  Owner Name
                  <span className={styles["asterisk"]}>*</span>
                </label>
                <Field
                  type="text"
                  name="name"
                  placeholder="Enter Owner Name"
                  maxLength={100}
                  className={styles["formInput"]}
                  // onKeyPress={(e) => {
                  //   if (!/[a-zA-Z\s\-\/]/.test(e.key)) {
                  //     e.preventDefault();
                  //   }
                  // }}
                />
                <FormError name="name" />
              </div>

              <ValueField
                value="Email"
                id="email"
                placeholder="Enter Email"
                required={true}
              />

              <div className={styles["formFieldContainer"]}>
                <label className={styles["form-label"]}>
                  Phone Number
                  <span className={styles["asterisk"]}>*</span>
                </label>
                <Field
                  type="text"
                  name="mobile"
                  value={mobile}
                  disable
                  className={`${styles["formInput"]} ${styles["disable"]}`}
                />
              </div>

              <ValueField
                value="Referral code"
                id="referralCode"
                placeholder="Enter referral Code"
                required={false}
              />

              <button
                type="submit"
                // disabled={isSubmitting}
                className={`${styles["submitButton"]}
                `}
                //  ${
                //   isSubmitting
                //     ? styles["buttonDisabled"]
                //     : styles["buttonActive"]
                // }
              >
                Save & Continue
              </button>
            </div>
          </Form>
        )}
      </Formik>
    </>
  );
};

export default FormOwner;
