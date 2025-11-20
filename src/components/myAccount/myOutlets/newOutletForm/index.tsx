import React from "react";
import styles from "./scss/myOutlet.module.scss";
import Image from "next/image";
import { getImage } from "@/factory/DIT";
import OutletAddressDetail from "./myOutletAdressDetails";
import OutletDetails from "./myOutletDetails";
import OutletFinancialDetails from "./myOutletFinancialDetails";
import { Formik, Form } from "formik";
// import { Form } from "react-bootstrap";
export type OutletFormValues = {
  // fullAddress: string;
  shippingLine1: string;
  shippingLine2: string;
  // lat: string;
  // lng: string;
  outletName: string;
  landmark: string;
  saveAs: string;
  countryCode: string;
  mobile: string;
  fullName: string;
  email: string;
  state: string;
  city: string;
  pincode: string;
  store: string;
  panCard: string;
  name : string;
  openingTime:string;

};
const MyOutlet = ({
  setRequestNewOutletForm,
}: {
  // eslint-disable-next-line no-unused-vars
  setRequestNewOutletForm: (val: boolean) => void;
}) => {
  const initialValues: OutletFormValues = {
    // fullAddress: "",
    shippingLine1: "",
    shippingLine2: "",
    // lat: "",
    // lng: "",
    outletName: "",
    landmark: "",
    saveAs: "",
    countryCode: "",
    mobile: "",
    fullName: "",
    email: "",
    state: "",
    city: "",
    pincode: "",
    store: "",
    panCard: "",
    name:"",
    openingTime:"",

  
  };
  const handleSubmit = (values: OutletFormValues) => {
    console.log("Form Submitted:", values);
  };
  return (
    <Formik initialValues={initialValues} onSubmit={handleSubmit}>
      {(formik) => (
        <Form>
          <div className={styles["addNewOutletWrapper"]}>
            <div className={styles["outletNavigationContainer"]}>
              <div className={styles["outletNavigationImg"]} onClick={()=>setRequestNewOutletForm(false)}>
                <Image
                  src={getImage("myOutlet/backwardIcon.svg")}
                  alt="vector"
                  quality={100}
                  priority
                  width={15}
                  height={17}
                  className={styles["backIcon"]}
                />
              </div>
              <div>
                <p className={styles["outletNavigaitonContent"]}>
                  Enter New Address
                </p>
              </div>
            </div>
            <section className={styles["outletLocationWrapper"]}>
              <OutletAddressDetail formik={formik} />
            </section>
            <section className={styles["outletDetailsWrapper"]}>
              <OutletDetails formik={formik} />
            </section>
            <section className={styles["outletFinancialDetailsWrapper"]}>
              <OutletFinancialDetails />
              <div className={styles["submitButtonField"]}>
                <button type="submit" className={styles["submitButton"]}>
                  Save Address
                </button>
                <p className={styles["outletFooterContent"]}>
                  Note: Outlet Address will be verified within 6 working hours
                </p>
              </div>
            </section>
          </div>
        </Form>
      )}
    </Formik>
  );
};
export default MyOutlet;
