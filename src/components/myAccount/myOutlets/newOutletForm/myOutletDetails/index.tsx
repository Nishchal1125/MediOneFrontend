import React, { useState } from "react";
import styles from "./scss/myOutletDetails.module.scss";
import { Col, Row } from "react-bootstrap";
import { OutletFormValues } from "..";
import { FormikProps } from "formik";
import DatePicker from "react-datepicker";
import "react-datepicker/dist/react-datepicker.css";

type MyOutletprops = {
  id: number;
  name: string;
  icon: string;
  iconHover?: string;
};
type Props = {
  formik: FormikProps<OutletFormValues>;
};

const OutletDetails: React.FC<Props> = () => {
  const MyOutletAddressData: MyOutletprops[] = [
    {
      id: 1,
      name: "Basement",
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
      name: "1st Floor",
      icon: "/myOutlet/blackKiranaIcon.svg",
      iconHover: "/myOutlet/whiteShopIcon.svg",
    },
    {
      id: 3,
      name: "2nd Floor",
      icon: "/myOutlet/blackLocationIcon.svg",
      iconHover: "/myOutlet/whiteLocationIcon.svg",
    },
    {
      id: 4,
      name: "3rd Floor or above",
      icon: "/myOutlet/blackLocationIcon.svg",
      iconHover: "/myOutlet/whiteLocationIcon.svg",
    },
  ];
  const [selectedDateTime, setSelectedDateTime] = useState(new Date());

  return (
    <div className={styles["outletLocaitonContainer"]}>
      <div className={styles["outletContent"]}>Enter Outlet Details</div>
      <Row g={2} className={styles["rowContainer"]}>
        <Col>
          <div className={styles["formFieldContainer"]}>
            <label className={styles["form-label"]}>Outlet Opening Time</label>
            <DatePicker
              name="openingTime"
              icon="fa fa-calendar"
              autoComplete="off"
              placeholderText="Opening Time"
              showTimeSelect
              showTimeSelectOnly
              timeIntervals={15}
              timeCaption="Time"
              dateFormat="h:mm aa"
              selected={selectedDateTime}
              className={styles["formInput"]}
              // required={true}
              onChange={(time: any) => setSelectedDateTime(time)}
            />
          </div>
        </Col>
        <Col>
          <div className={styles["formFieldContainer"]}>
            <label className={styles["form-label"]}>Outlet Closing Time</label>
            <DatePicker
              name="closingTime"
              icon="fa fa-calendar"
              autoComplete="off"
              placeholderText="Closing Time"
              showTimeSelect
              showTimeSelectOnly
              timeIntervals={15}
              timeCaption="Time"
              dateFormat="h:mm aa"
              selected={selectedDateTime}
              className={styles["formInput"]}
              // required={true}
              onChange={(time: any) => setSelectedDateTime(time)}
            />
          </div>
        </Col>
      </Row>
      <Row>
        <Col>
          <div className={styles["outletTimingSlotContainer"]}>
            <label className={styles["form-label"]}>Lunch Time</label>
           <DatePicker
              name="lunchTime"
              icon="fa fa-calendar"
              autoComplete="off"
              placeholderText="Closing Time"
              showTimeSelect
              showTimeSelectOnly
              timeIntervals={15}
              timeCaption="Time"
              dateFormat="h:mm aa"
              selected={selectedDateTime}
              className={styles["formInput"]}
              // required={true}
              onChange={(time: any) => setSelectedDateTime(time)}
            />
          </div>
        </Col>
      </Row>
      <Row>
        <Col>
          <div className={styles["outletTimingSlotContainer"]}>
            <label className={styles["form-label"]}>
              Preferred Delivery Slot
            </label>
              <DatePicker
              name="preferredDeliverySlot"
              icon="fa fa-calendar"
              autoComplete="off"
              placeholderText="Closing Time"
              showTimeSelect
              showTimeSelectOnly
              timeIntervals={15}
              timeCaption="Time"
              dateFormat="h:mm aa"
              selected={selectedDateTime}
              className={styles["formInput"]}
              // required={true}
              onChange={(time: any) => setSelectedDateTime(time)}
            />
          </div>
        </Col>
      </Row>
      <Row>
        <Col>
          <div className={styles["formFieldContainer"]}>
            <label className={styles["form-label"]}>Address Type</label>
            <div className={styles["addressTypeList"]}>
              {MyOutletAddressData.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  className={styles["addressTypeButton"]}
                >
                  <span className={styles["addressFieldContent"]}>
                    {item.name}
                  </span>
                </button>
              ))}
            </div>
          </div>
        </Col>
      </Row>
      <Row>
        <Col>
          <div className={styles["formFieldContainer"]}>
            <label className={styles["form-label"]}>Is Lift Available?</label>
            <div className={styles["addressTypeList"]}>
              <button type="button" className={styles["addressTypeButton"]}>
                <span className={styles["addressFieldContent"]}>Yes</span>
              </button>
              <button type="button" className={styles["addressTypeButton"]}>
                <span className={styles["addressFieldContent"]}>No</span>
              </button>
            </div>
          </div>
        </Col>
      </Row>
    </div>
  );
};

export default OutletDetails;
