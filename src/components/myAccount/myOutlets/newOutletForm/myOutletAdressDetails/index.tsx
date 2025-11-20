import React, { useEffect } from "react";
import styles from "./scss/myOutletAddressDetails.module.scss";
import Image from "next/image";
import { getImage } from "@/factory/DIT";
import { Col, Row } from "react-bootstrap";
import { useDataStore } from "@/api/store/store";
import { Field, FormikProps } from "formik";
import { OutletFormValues } from "..";

type MyOutletprops = {
  id: number;
  name: string;
  icon: string;
  iconHover?: string;
};
type LocationType = {
  id: string | number;
  name: string;
};

type Props = {
  formik: FormikProps<OutletFormValues>;
};

const OutletAddressDetail: React.FC<Props> = ({ formik }) => {
  const { fetchGetAllState, fetchGetAllCityByStateId } = useDataStore();
  const stateList = useDataStore(
    (state) => state.GetAllState
  ) as LocationType[];
  useEffect(() => {
    fetchGetAllState();
    fetchGetAllCityByStateId();
  }, []);
  const MyOutletAddressData: MyOutletprops[] = [
    {
      id: 1,
      name: "Resturant",
      icon: "/myOutlet/blackRestaurantIcon.svg",
      iconHover: "/myOutlet/whiteRestaurantIcon.svg",
    },
    // {
    //   id: 2,
    //   name: "Pan",
    //   icon: "/myAccount/arrowForwardBlack.svg",
    //   iconHover: "/myAccount/arrowForwardWhite.svg",
    // },
    {
      id: 2,
      name: "Kirana",
      icon: "/myOutlet/blackKiranaIcon.svg",
      iconHover: "/myOutlet/whiteShopIcon.svg",
    },
    {
      id: 3,
      name: "Other",
      icon: "/myOutlet/blackLocationIcon.svg",
      iconHover: "/myOutlet/whiteLocationIcon.svg",
    },
  ];
  return (
    <>
      <div className={styles["outletLocaitonContainer"]}>
        {" "}
        {/* sbhi location iske andar aayegi */}
        <div className={styles["outletContent"]}>Location</div>
        <div className={styles["formFieldContainer"]}>
          <label className={styles["form-label"]}>Address Type</label>
          <div className={styles["addressTypeList"]}>
            {MyOutletAddressData.map((item : MyOutletprops) => (
              <button
                key={item.id}
                type="button"
                className={styles["addressTypeButton"]}
                onClick={()=>{
                   formik.setFieldValue("store", item?.id);
                }}
              >
                <div className={styles["itemIcon"]}>
                  <Image
                    src={getImage(item.icon)}
                    alt="ArrowForward"
                    quality={100}
                    priority
                    width={24}
                    height={24}
                  />
                </div>

                <div className={styles["itemhoverIconhide"]}>
                  <Image
                    src={getImage(item.iconHover)}
                    alt="ArrowForward"
                    quality={100}
                    priority
                    width={24}
                    height={24}
                  />
                </div>
                <span className={styles["addressFieldContent"]}>
                  {item.name}
                </span>
              </button>
            ))}
          </div>
        </div>
        <div className={styles["formFieldContainer"]}>
          <label className={styles["form-label"]}>Outlet Name*</label>
          <Field
            type="text"
            name="outletName"
            placeholder="eg. Dominos  Janakapuri"
            className={styles["formInput"]}
            // value={formik.values.outletName}
          />
        </div>
        <div className={styles["formFieldContainer"]}>
          <label className={styles["form-label"]}>
            Shipping Address Line 1*
          </label>
          <Field
            type="text"
            name="shippingLine1"
            id=""
            placeholder="eg. Street Address / Building Name / Apartment Number"
            className={styles["formInput"]}
          />
        </div>
        <div className={styles["formFieldContainer"]}>
          <label className={styles["form-label"]}>
            Shipping Address Line 2
          </label>
          <Field
            type="text"
            name="shippingLine2"
            id=""
            placeholder="eg. Street Address / Building Name / Apartment Number"
            className={styles["formInput"]}
          />
        </div>
        <Row className={styles["rowContainer"]} g={2}>
          <Col>
            {stateList?.length > 0 ? (
              <div className={styles["formFieldContainer"]}>
                <label className={styles["form-label"]}>State*</label>
                <Field as="select" name="state" className={styles["formInput"]}>
                  <option value="">Select State</option>
                  {stateList?.map((state) => (
                    <option key={state.id} value={state.id}>
                      {state.name}
                    </option>
                  ))}
                </Field>
              </div>
            ) : (
              <></>
            )}
          </Col>
          <Col>
            {stateList?.length > 0 ? (
              <div className={styles["formFieldContainer"]}>
                <label className={styles["form-label"]}>State*</label>
                <Field as="select" name="city" className={styles["formInput"]}>
                  <option value="">Select State</option>
                  {stateList?.map((state) => (
                    <option key={state.id} value={state.id}>
                      {state.name}
                    </option>
                  ))}
                </Field>
              </div>
            ) : (
              <></>
            )}
          </Col>
        </Row>
        <div className={styles["formFieldContainer"]}>
          <label className={styles["form-label"]}>Pincode*</label>
          <Field
            type="text"
            name="pincode"
            id=""
            placeholder="eg. 201282"
            className={styles["formInput"]}
          />
        </div>
      </div>
    </>
  );
};

export default OutletAddressDetail;
