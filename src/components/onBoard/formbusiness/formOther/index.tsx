"use client";

import styles from "../../formIndividual/scss/formIndividual.module.scss";
import { Formik, Form, Field } from "formik";
import { Col, Row } from "react-bootstrap";
import React, { useEffect, useState } from "react";
import * as Yup from "yup";
import DatePicker from "react-datepicker";
import "react-datepicker/dist/react-datepicker.css";
import FormError from "../../errorMsg";
import {
  OutletCategories,
  MyFloorData,
  cuisineOptions,
} from "@/components/onBoard/formConstant";
import {
  getOutletDetailApi,
  getSlotsApi,
  settingMetaDataFindbyName,
} from "@/api/setting";
import { useLoading } from "@/factory/genericAssets/Loader/loadingContext";
import {
  convertTimeStringToDate,
  getCookie,
  getLocalStorage,
  showErrorPopup,
} from "@/factory/DIT";
import { useDataStore } from "@/api/store/store";
import { DIT_Config } from "@/config";
import { useToast } from "@/factory/genericAssets/Toast";

export type OutletFormValues = {
  openingTime: Date | null;
  closingTime: Date | null;
  lunchTime: Date | null;
  slot: string;
  restaurentTypeL1: string;
  restaurentTypeL2: string;
  floor: string;
  liftAvailable: boolean;
  cuisines: string[];
};

const FormOtherDetails = ({ onSubmit, addType, newId, outletId }) => {
  let [slotList, setSlotList] = useState(null);
  const { setLoading } = useLoading();
  const OrderDelivery = useDataStore((store) => store?.OrderDeliveryType);
  const [formData, setFormData] = useState(null);
  const Id = getCookie(DIT_Config.CUSTOMER_OUTLET_ID);
  const pageName = getLocalStorage(DIT_Config.PAGE_NAME);
  const [resolvedTypeL1, setResolvedTypeL1] = useState<string>("");
  const [cuisinelist, setCuisineList] = useState(null);
  const [subTypeList, setSubTypeList] = useState(null);
  const showToast = useToast();

  const initialValues: OutletFormValues = {
    openingTime: formData?.openingTime
      ? convertTimeStringToDate(formData.openingTime)
      : null,
    closingTime: formData?.closingTime
      ? convertTimeStringToDate(formData.closingTime)
      : null,
    lunchTime: formData?.lunchTime
      ? convertTimeStringToDate(formData.lunchTime)
      : null,
    slot: formData?.prefferableDeliverySlotId?.toString() || "",
    restaurentTypeL1: resolvedTypeL1 || "",
    restaurentTypeL2: formData?.addressSubType
      ? formData.addressSubType
          .toLowerCase()
          .split(" ")
          .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
          .join(" ")
      : "",
    floor: formData?.storey || "",
    liftAvailable: formData?.isLiftAvailable ?? null,
    cuisines: formData?.cuisineType
      ? formData.cuisineType.split(/\s*,\s*/).map((c) => c.trim())
      : [],
  };

  useEffect(() => {
    if (pageName !== DIT_Config.NEW) {
      setLoading(true);
      getOutletDetailApi(outletId || newId || Id)
        .then((res) => {
          if (res?.status_code === 1) {
            setFormData(res?.data);

            const matchedCategory = OutletCategories.find(
              (cat) =>
                cat.l1.toLowerCase() === res?.data.addressType?.toLowerCase()
            );
            if (matchedCategory) {
              setResolvedTypeL1(String(matchedCategory.id));
            }
            settingMetaDataFindbyName({ names: res?.data?.addressType })
              .then((res) => {
                setSubTypeList(res?.data);
              })
              .catch(() => showErrorPopup());
          }
        })
        .catch(() => showErrorPopup())
        .finally(() => setLoading(false));
    }
    settingMetaDataFindbyName({ names: "cuisine" })
      .then((res) => {
        setCuisineList(res?.data);
      })
      .catch(() => showErrorPopup());
  }, []);

  useEffect(() => {
    setLoading(true);
    getSlotsApi()
      .then((res) => {
        if (res?.status_code === 1) setSlotList(res?.data);
        else showErrorPopup(res?.message || "Something Went Wrong");
      })
      .catch(() => {
        setLoading(false);
        showErrorPopup("Something Went Wrong");
      })
      .finally(() => {
        setLoading(false);
      });
  }, [OrderDelivery]);

  const cuisineAllowedTypes = [
    "restaurant",
    "hotel",
    "resort",
    "cateringbusiness",
    "otherhoreca",
    "sweetshop"
  ];

  const validationSchema = Yup.object({
    slot: Yup.string().required("Preferred Delivery Slot is required"),
    restaurentTypeL2: Yup.string()
      .nullable()
      .test(
        "required-when-subtype",
        "Please select any type",
        function (value) {
          if (!subTypeList || subTypeList.length === 0) return true;
          return !!value;
        }
      ),
    cuisines: Yup.array()
      .test(
        "required-if-type",
        "Select at least one cuisine",
        function (value) {
          const addressType = formData?.addressType?.toLowerCase();
          if (cuisineAllowedTypes.includes(addressType)) {
            return value && value.length > 0;
          }
          return true;
        }
      )
      .max(3, "You can select up to 3 cuisines only"),

    openingTime: Yup.date()
      .nullable()
      .test(
        "is-before-closing",
        "Opening time must be before closing time",
        function (value) {
          const { closingTime } = this.parent;
          if (!value || !closingTime) return true;
          return value < closingTime;
        }
      )
      .test(
        "is-before-lunch",
        "Opening time must be before lunch time",
        function (value) {
          const { lunchTime } = this.parent;
          if (!value || !lunchTime) return true;
          return value < lunchTime;
        }
      ),

    lunchTime: Yup.date()
      .nullable()
      .test(
        "is-after-opening",
        "Lunch time must be after opening time",
        function (value) {
          const { openingTime } = this.parent;
          if (!value || !openingTime) return true;
          return value > openingTime;
        }
      )
      .test(
        "is-before-closing",
        "Lunch time must be before closing time",
        function (value) {
          const { closingTime } = this.parent;
          if (!value || !closingTime) return true;
          return value < closingTime;
        }
      ),

    closingTime: Yup.date()
      .nullable()
      .test(
        "is-after-opening",
        "Closing time must be after opening time",
        function (value) {
          const { openingTime } = this.parent;
          if (!value || !openingTime) return true;
          return value > openingTime;
        }
      )
      .test(
        "is-after-lunch",
        "Closing time must be after lunch time",
        function (value) {
          const { lunchTime } = this.parent;
          if (!value || !lunchTime) return true;
          return value > lunchTime;
        }
      ),
  });

  return (
    <>
      <Formik
        initialValues={initialValues}
        validationSchema={validationSchema}
        onSubmit={(values) => onSubmit(values)}
        enableReinitialize
      >
        {({ values, setFieldValue, isSubmitting }) => (
          <Form>
            <div className={styles["outletLocaitonContainer"]}>
              <div className={styles["heading1"]}>
                Enter Outlet Timing Details
              </div>

              <Row className={styles["rowContainer"]} g={2}>
                <Col md={6} className="mb-3 mb-md-0">
                  <div className={styles["formFieldContainer"]}>
                    <label className={styles["form-label"]}>
                      {cuisineAllowedTypes.includes(
                        formData?.addressType?.toLowerCase()
                      )
                        ? "Outlet Opening Time"
                        : "Shop Opening Time"}
                    </label>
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
                      selected={values.openingTime}
                      className={styles["formInput"]}
                      onChange={(time: any) => {
                        if (values.closingTime && time > values.closingTime) {
                          showToast(
                            "Opening time cannot be after closing time"
                          );
                          return;
                        }
                        setFieldValue("openingTime", time);
                      }}
                    />
                  </div>
                </Col>

                <Col md={6}>
                  <div className={styles["formFieldContainer"]}>
                    <label className={styles["form-label"]}>
                      {cuisineAllowedTypes.includes(
                        formData?.addressType?.toLowerCase()
                      )
                        ? "Outlet closing Time"
                        : "Shop closing Time"}
                    </label>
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
                      selected={values.closingTime}
                      className={styles["formInput"]}
                      onChange={(time: any) => {
                        if (values.openingTime && time < values.openingTime) {
                          showToast(
                            "Closing time cannot be before opening time"
                          );
                          return;
                        }
                        if (values.lunchTime && time < values.lunchTime) {
                          showToast("Closing time cannot be before lunch time");
                          return;
                        }
                        setFieldValue("closingTime", time);
                      }}
                    />
                  </div>
                </Col>
              </Row>

              <Row>
                <Col md={6} className="mb-3 mb-md-0">
                  <div className={styles["formFieldContainer"]}>
                    <label className={styles["form-label"]}>
                      {" "}
                      {cuisineAllowedTypes.includes(
                        formData?.addressType?.toLowerCase()
                      )
                        ? "Outlet lunch Time"
                        : "Shop lunch Time"}
                    </label>
                    <DatePicker
                      name="lunchTime"
                      icon="fa fa-calendar"
                      autoComplete="off"
                      placeholderText="Lunch Time"
                      showTimeSelect
                      showTimeSelectOnly
                      timeIntervals={15}
                      timeCaption="Time"
                      dateFormat="h:mm aa"
                      selected={values.lunchTime}
                      className={styles["formInput"]}
                      onChange={(time: any) => {
                        if (values.openingTime && time < values.openingTime) {
                          showToast("Lunch time cannot be before opening time");
                          return;
                        }
                        if (values.closingTime && time > values.closingTime) {
                          showToast("Lunch time cannot be after closing time");
                          return;
                        }
                        setFieldValue("lunchTime", time);
                      }}
                    />
                  </div>
                </Col>

                <Col xs={12} md={6} className="mb-3 mb-md-0">
                  {slotList?.length > 0 && (
                    <div className={styles["formFieldContainer"]}>
                      <label className={styles["form-label"]}>
                        Preferred Slot
                        <span className={styles["asterisk"]}>*</span>
                      </label>
                      <Field
                        as="select"
                        name="slot"
                        className={styles["formInput"]}
                        onChange={(e: React.ChangeEvent<HTMLSelectElement>) => {
                          setFieldValue("slot", e.target.value);
                        }}
                      >
                        <option value="">Select Slot</option>
                        {slotList.map((item) => (
                          <option key={item.id} value={item.id}>
                            {`${item?.from_time} - ${item?.to_time}`}
                          </option>
                        ))}
                      </Field>
                      <FormError name="slot" />
                    </div>
                  )}
                </Col>
              </Row>

              {subTypeList?.length > 0 ? (
                <div className={styles["formFieldContainer"]}>
                  <label className={styles["form-label"]}>
                    {formData.addressType} Type
                  </label>
                  <div
                    className={`${styles["addressTypeList"]} ${styles["businessType"]}`}
                  >
                    {subTypeList?.map((item) => (
                      <button
                        key={item.id}
                        type="button"
                        className={`${styles["addressTypeButton"]} ${
                          values.restaurentTypeL2.toLowerCase() ===
                          String(item.value).toLowerCase()
                            ? styles["active"]
                            : ""
                        }`}
                        onClick={() => {
                          setFieldValue("restaurentTypeL2", String(item.value));
                        }}
                      >
                        <span className={styles["addressFieldContent"]}>
                          {item.label}
                        </span>
                      </button>
                    ))}
                  </div>
                  <FormError name="restaurentTypeL2" />
                </div>
              ) : (
                <></>
              )}

              <div className={styles["formFieldContainer"]}>
                <label className={styles["form-label"]}>Floor</label>
                <div className={styles["addressTypeList"]}>
                  {MyFloorData.map((item) => (
                    <button
                      key={item.id}
                      type="button"
                      className={`${styles["addressTypeButton"]} ${
                        values.floor === item.id ? styles["active"] : ""
                      }`}
                      onClick={() => setFieldValue("floor", item.id)}
                    >
                      <span className={styles["addressFieldContent"]}>
                        {item.name}
                      </span>
                    </button>
                  ))}
                </div>
              </div>

              <Row>
                <Col>
                  <div className={styles["formFieldContainer"]}>
                    <label className={styles["form-label"]}>
                      Is Lift Available?
                    </label>
                    <div className={styles["addressTypeList"]}>
                      {[
                        { label: "Yes", value: true },
                        { label: "No", value: false },
                      ].map((option) => (
                        <button
                          key={option.label}
                          type="button"
                          className={`${styles["addressTypeButton"]} ${
                            values.liftAvailable === option.value
                              ? styles["active"]
                              : ""
                          }`}
                          onClick={() =>
                            setFieldValue("liftAvailable", option.value)
                          }
                        >
                          <span className={styles["addressFieldContent"]}>
                            {option.label}
                          </span>
                        </button>
                      ))}
                    </div>
                  </div>
                </Col>
              </Row>

              {[
                "restaurant",
                "hotel",
                "resort",
                "cateringbusiness",
                "otherhoreca",
                "sweetshop"
              ].includes(formData?.addressType?.toLowerCase()) && (
                <div className={styles["formFieldContainer"]}>
                  <label className={styles["form-label"]}>
                    Cuisines you have?
                    <span className={styles["asterisk"]}>*</span>
                  </label>
                  <div className={styles["addressTypeList"]}>
                    {cuisinelist?.map((cuisine) => (
                      <label
                        key={cuisine.id}
                        className={styles["checkboxLabel"]}
                      >
                        <Field
                          type="checkbox"
                          name="cuisines"
                          value={cuisine.value.toLowerCase()}
                          disabled={
                            values.cuisines.length >= 3 &&
                            !values.cuisines.includes(
                              cuisine.value.toLowerCase()
                            )
                          }
                          className={styles["checkboxInput"]}
                        />
                        <span>{cuisine.label}</span>
                      </label>
                    ))}
                  </div>
                  <FormError name="cuisines" />
                </div>
              )}

              <button
                type="submit"
                disabled={isSubmitting}
                className={`${styles["submitButton"]} ${
                  isSubmitting
                    ? styles["buttonDisabled"]
                    : styles["buttonActive"]
                }`}
              >
                Submit Details
              </button>
            </div>
          </Form>
        )}
      </Formik>
    </>
  );
};

export default FormOtherDetails;
