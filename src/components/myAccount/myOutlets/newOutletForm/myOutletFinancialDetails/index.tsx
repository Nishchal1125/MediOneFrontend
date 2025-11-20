import React from "react";
import styles from "./scss/myOutletFinancialDetails.module.scss";
import { Col, Row } from "react-bootstrap";
const OutletFinancialDetails = () => {
  return (
    <div className={styles["outletLocaitonContainer"]}>
      <div className={styles["outletContent"]}>Enter Financial Details</div>
      <Row>
        <Col>
          <div className={styles["formFieldContainer"]}>
            <label className={styles["form-label"]}>
              Do you need GST Invoince ?
            </label>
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
      <Row>
        <Col>
          <div className={styles["formFieldContainer"]}>
            <label className={styles["form-label"]}>PAN Number</label>
            <input
              type="text"
              name=""
              id=""
              placeholder="eg. 201282"
              className={styles["formInput"]}
            />
          </div>
        </Col>
      </Row>
      <Row>
        <Col>
          <div className={styles["formFieldContainer"]}>
            <label className={styles["form-label"]}>Legal Entity Name</label>
            <input
              type="text"
              name=""
              id=""
              placeholder="michael shon"
              className={styles["formInput"]}
            />
          </div>
        </Col>
      </Row>
      <Row>
        <Col>
          <div className={styles["formFieldContainer"]}>
            <label className={styles["form-label"]}>PAN Number</label>
            <input
              type="text"
              name=""
              id=""
              placeholder="eg. 201282"
              className={styles["formInput"]}
            />
          </div>
        </Col>
      </Row>
      <Row>
        <Col>
          <div className={styles["formFieldContainer"]}>
            <label className={styles["form-label"]}>FASSI Number</label>
            <input
              type="text"
              name=""
              id=""
              placeholder="eg. 201282"
              className={styles["formInput"]}
            />
          </div>
        </Col>
      </Row>
    </div>
  );
};

export default OutletFinancialDetails;
