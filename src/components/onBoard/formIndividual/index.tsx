"use client";

import styles from "./scss/formIndividual.module.scss";
import Image from "next/image";
import {
  __isMobile,
  deleteFromLocalStorage,
  getCookie,
  getImage,
  getLocalStorage,
  MAP_API_KEY,
  showErrorPopup,
} from "@/factory/DIT";
import { Formik, Form, Field } from "formik";
import { Col, Row } from "react-bootstrap";
import React, { useEffect, useRef, useState } from "react";
import { useLoading } from "@/factory/genericAssets/Loader/loadingContext";
import * as Yup from "yup";
import { useRouter } from "next/navigation";
import {
  customerOrgb2c,
  GetAllCityByStateIdApi,
  GetAllStateApi,
  getOutletDetailApi,
  getWarehouseId,
  homeDataApi,
  postOutletRequest,
  setOutletDetailApi,
  settingMetaDataFindbyName,
} from "@/api/setting";
import FormError from "../errorMsg";
import ValueField from "../inputField";
import LeafletGoogleMap from "@/components/layout/header/LeafletGoogleMap";
import { DIT_Config } from "@/config";
import Autocomplete from "react-google-autocomplete";
import {
  MyOutletAddressData,
  MyFloorData,
} from "@/components/onBoard/formConstant";
import Geocode from "react-geocode";
import { setUserAttributes } from "@/factory/webengage/webengage";
import { userAttributes } from "@/factory/webengage/eventNameConstants";
import { useDataStore } from "@/api/store/store";
import LocationRestrictionModal from "@/components/layout/header/outletSelection/locationInservicable";
import AccountSetupSuccessPopup from "@/components/accountSetupPopup";

export type OutletFormValues = {
  fullAddress: string;
  shippingLine1: string;
  shippingLine2: string;
  landmark: string;
  mobile: string;
  state: number | null;
  city: number | "";
  pincode: string;
  addressType: string;
  name: string;
  floor: number | "";
  liftAvailable: boolean;
  sameAddress: boolean;
  billingLine1: string;
  billingLine2: string;
  billingLandmark: string;
  billingState: number | "";
  billingCity: number | "";
  billingPincode: string;
  billingMobile: string;
};

const FormIndividual = (props) => {
  const [formData, setFormData] = useState(null);
  const autocompleteRef = useRef(null);
  const mapApiKey = MAP_API_KEY;
  const { setLoading } = useLoading();
  const [stateList, setStateList] = useState(null);
  const [cityList, setCityList] = useState(null);
  const [billingCityList, setBillingCityList] = useState(null);
  const [locationError, setLocationError] = useState("");
  const [tempAddress, setTempAddress] = useState("");
  const [tempLocation, setTempLocation] = useState({
    lat: Number(getCookie(DIT_Config.LAT)) || 0,
    lng: Number(getCookie(DIT_Config.LONG)) || 0,
  });
  const [isLocationVerified, setIsLocationVerified] = useState(false);
  const [verifiedAddress, setVerifiedAddress] = useState("");
  const [verifiedLocation, setVerifiedLocation] = useState({
    lat: 0,
    lng: 0,
  });
  const [currentLocation, setCurrentLocation] = useState("");
  const [locationRestrictionShow, setLocationRestrictionShow] = useState(false);
  const [modalFixed, setModalFixed] = useState(false);
  const [lat, setLat] = useState(getCookie(DIT_Config.LAT));
  const [long, setLong] = useState(getCookie(DIT_Config.LONG));
  const router = useRouter();
  const isMobile = __isMobile();
  const Id = getCookie(DIT_Config.CUSTOMER_OUTLET_ID);
  const id = getCookie(DIT_Config.CUSTOMER_ORG_ID);
  const pageName = getLocalStorage(DIT_Config.PAGE_NAME);
  const deviceId = getCookie(DIT_Config.DEVICE_ID);
  const isB2B = getLocalStorage(DIT_Config.IS_B2B);
  const OrderDelivery = useDataStore((store) => store?.OrderDeliveryType);
  const quickDeliveryConfig = useDataStore(
    (store) => store?.quickDeliveryConfiguration
  );
  const [message, setMessage] = useState("");
  const [restrictCitites, setRestrictCities] = useState(null);
  const [loginFirstOutlet, setLoginFirstOutlet] = useState(null);
  const warehouseId = useDataStore((store) => store?.WarehouseId);
  const [addressTypeb2c, setAddressTypeb2c] = useState(null);
  const [show, setShow] = useState(false);
  const [autocompleteKey, setAutocompleteKey] = useState(0);

  const initialValues: OutletFormValues = {
    fullAddress: "",
    name: formData?.name || "",
    shippingLine1: formData?.shippingAddressLine1 || "",
    shippingLine2: formData?.shippingAddressLine2 || "",
    landmark: formData?.shippingLandMark || "",
    state: formData?.shippingStateId || "",
    city: formData?.shippingCityId || "",
    pincode: formData?.shippingPincode || "",
    mobile: formData?.shippingAddressContactNumber || "",
    addressType: formData?.addressType
      ? formData.addressType
          .toLowerCase()
          .split(" ")
          .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
          .join(" ")
      : "",
    floor: formData?.storey || "",
    liftAvailable: formData?.isLiftAvailable ?? null,
    sameAddress:
      formData?.isBillingAddressSameAsShippingAddress,
    billingLine1: formData?.billingAddressLine1 || "",
    billingLine2: formData?.billingAddressLine2 || "",
    billingLandmark: formData?.billingLandmark || "",
    billingState: formData?.billingStateId || "",
    billingCity: formData?.billingCityId || "",
    billingPincode: formData?.billingPincode || "",
    billingMobile: formData?.billingAddressContactNumber || "",
  };

  useEffect(() => {
    fetchGetAllState();
    settingMetaDataFindbyName({ names: "addresstypeb2c" })
      .then((res) => {
        setAddressTypeb2c(res?.data);
      })
      .catch(() => showErrorPopup());
  }, []);

  useEffect(() => {
    if (
      warehouseId?.message?.toLowerCase() ===
        DIT_Config.NON_SERVICABLE_MESSAGE &&
      warehouseId?.status_code === 0
    ) {
      setLocationRestrictionShow(true);
    }
  }, [warehouseId?.message]);

  useEffect(() => {
    if (pageName !== DIT_Config.NEW) {
      setLoading(true);
      getOutletDetailApi(props?.outletId ? props.outletId : Id)
        .then((res) => {
          if (res?.status_code === 1) {
            setFormData(res?.data);

            if (res?.data?.shippingStateId) {
              fetchCity(res?.data?.shippingStateId);
            }

            if (res?.data?.billingStateId) {
              fetchBillingCity(res?.data?.billingStateId);
            }

            if (
              pageName !== DIT_Config.NEW &&
              res?.data?.shippingLat &&
              res?.data?.shippingLong
            ) {
              const lat = parseFloat(res.data.shippingLat);
              const lng = parseFloat(res.data.shippingLong);

              setVerifiedLocation({ lat, lng });
              setTempLocation({ lat, lng });

              Geocode.setApiKey(mapApiKey);
              Geocode.fromLatLng(lat, lng)
                .then((response) => {
                  const address = response.results[0]?.formatted_address || "";
                  setVerifiedAddress(address);
                  setTempAddress(address);
                  setCurrentLocation(address);
                  setIsLocationVerified(true);
                })
                .catch((error) => {
                  console.error("Error fetching address:", error);
                  // Even if geocoding fails, set location as verified with coordinates
                  setIsLocationVerified(true);
                });
            }
          }
        })
        .catch(() => showErrorPopup())
        .finally(() => setLoading(false));
    }
  }, []);

  const fetchGetAllState = () => {
    setLoading(true);
    GetAllStateApi()
      .then((res) => {
        if (res?.status_code === 1) {
          setStateList(res?.data);
        }
      })
      .catch(() => showErrorPopup())
      .finally(() => setLoading(false));
  };

  const fetchCity = (id) => {
    setLoading(true);
    GetAllCityByStateIdApi(id)
      .then((res) => {
        if (res?.status_code === 1) {
          setCityList(res?.data);
        }
      })
      .catch(() => showErrorPopup())
      .finally(() => setLoading(false));
  };

  const fetchBillingCity = (id) => {
    setLoading(true);
    GetAllCityByStateIdApi(id)
      .then((res) => {
        if (res?.status_code === 1) {
          setBillingCityList(res?.data);
        }
      })
      .catch(() => showErrorPopup())
      .finally(() => setLoading(false));
  };

  const validationSchema = Yup.object({
    name: Yup.string().required("Name is required"),
    addressType: Yup.string().required("Address Type is required"),
    shippingLine1: Yup.string()
      .required("Shipping Address Line 1 is required")
      .max(40, "Shipping Address Line 1 cannot exceed 40 characters"),
    pincode: Yup.string().required("Pincode is required"),
    mobile: Yup.string()
      .required("Mobile is required")
      .matches(/^[0-9]{10}$/, "Please enter a valid 10-digit mobile number"),
    state: Yup.string().required("State is required"),
    city: Yup.string().required("City is required"),
    billingLine1: Yup.string().when("sameAddress", {
      is: false,
      then: (schema) =>
        schema
          .required("Billing Address Line 1 is required")
          .max(40, "Billing Address Line 1 cannot exceed 40 characters"),
      otherwise: (schema) => schema.notRequired(),
    }),
    billingState: Yup.string().when("sameAddress", {
      is: false,
      then: (schema) => schema.required("Billing State is required"),
      otherwise: (schema) => schema.notRequired(),
    }),
    billingCity: Yup.string().when("sameAddress", {
      is: false,
      then: (schema) => schema.required("Billing City is required"),
      otherwise: (schema) => schema.notRequired(),
    }),
    billingPincode: Yup.string().when("sameAddress", {
      is: false,
      then: (schema) =>
        schema
          .required("Billing Pincode is required")
          .matches(/^[0-9]{6}$/, "Pincode must be exactly 6 digits"),
      otherwise: (schema) => schema.notRequired(),
    }),
    billingMobile: Yup.string().when("sameAddress", {
      is: false,
      then: (schema) =>
        schema
          .required("Billing Mobile is required")
          .matches(
            /^[0-9]{10}$/,
            "Please enter a valid 10-digit mobile number"
          ),
      otherwise: (schema) => schema.notRequired(),
    }),
  });

  const handleSubmit = (values: OutletFormValues) => {
    setLoading(true);
    const payload = {
      addressType: values.addressType.toLowerCase() || "",
      shippingAddressLine1: values.shippingLine1 || "",
      shippingAddressLine2: values.shippingLine2 || "",
      shippingLandMark: values.landmark || "",
      shippingAddressContactNumber: values.mobile || "",
      ...(pageName === DIT_Config.NEW && {
        mobile: values?.mobile,
      }),
      shippingStateId: Number(values.state) || null,
      shippingCityId: Number(values.city) || null,
      shippingLat: String(verifiedLocation?.lat) || "",
      shippingLong: String(verifiedLocation?.lng) || "",
      shippingPincode: values.pincode || "",

      billingAddressLine1: values.sameAddress
        ? values.shippingLine1 || ""
        : values.billingLine1 || "",
      billingAddressLine2: values.sameAddress
        ? values.shippingLine2 || ""
        : values.billingLine2 || "",
      billingLandMark: values.sameAddress
        ? values.landmark || ""
        : values.billingLandmark || "",
      billingStateId: values.sameAddress
        ? Number(values.state) || null
        : Number(values.billingState) || null,
      billingCityId: values.sameAddress
        ? Number(values.city) || null
        : Number(values.billingCity) || null,
      billingPincode: values.sameAddress
        ? values.pincode || ""
        : values.billingPincode || "",
      billingAddressContactNumber: values.sameAddress
        ? values.mobile || ""
        : values.billingMobile || "",
      name: values.name || "",
      shippingAttention: values.name || "",
      billingAttention: values.name || "",
      storey: values.floor || null,
      isLiftAvailable: values.liftAvailable ? true : false,
      customerTypeId: 4,
      ...(pageName === DIT_Config.NEW && { isB2C: true }),
      ...(pageName === DIT_Config.NEW && { customerOrgId: Number(id) }),
      ...(pageName !== DIT_Config.EDIT && {
        profileSetupStatus: 1,
      }),
    };

    const payloadOrg = {
      id: id,
      name: values?.name || "",
      address: values.sameAddress
        ? values.shippingLine1 || ""
        : values.billingLine1 || "",
      lat: String(verifiedLocation?.lat) || "",
      long: String(verifiedLocation?.lng) || "",
      landMark: values.sameAddress
        ? values.landmark || ""
        : values.billingLandmark || "",
      stateId: values.sameAddress
        ? Number(values.state) || null
        : Number(values.billingState) || null,
      cityId: values.sameAddress
        ? Number(values.city) || null
        : Number(values.billingCity) || null,
      pinCode: values.sameAddress
        ? values.pincode || ""
        : values.billingPincode || "",
      // pinCode: values.sameAddress
      //   ? values.pincode || ""
      //   : values.billingPincode || "",
    };
    const callCustomerApi = () => {
      if (pageName !== DIT_Config.NEW) {
        return setOutletDetailApi(props.outletId || Id, payload)
          .then((res) => {
            if (res?.status_code === 1) {
              setUserAttributes({
                [userAttributes.fullName]: values?.name?.split(" ")[0],
              });
              setShow(true);
              setTimeout(() => {
                setShow(false);
                deleteFromLocalStorage(DIT_Config.PAGE_NAME);
                if (props.directTo === 1) {
                  router.push("/checkout");
                } else if (props.redirect === 2) {
                  router.push("/myaccount?tabId=3");
                } else {
                  router.push("/");
                }
              }, 2000);
            } else {
              showErrorPopup(res?.msg || "Something went wrong");
            }
          })
          .catch(() => showErrorPopup())
          .finally(() => setLoading(false));
      } else {
        return postOutletRequest(payload)
          .then((res) => {
            if (res?.status_code === 1) {
              setShow(true);
              setTimeout(() => {
                setShow(false);
                deleteFromLocalStorage(DIT_Config.PAGE_NAME);
                router.push("/");
              }, 2000);
              setUserAttributes({
                [userAttributes.fullName]: values?.name?.split(" ")[0],
              });
            } else {
              showErrorPopup(res?.msg || "Something went wrong");
            }
          })
          .catch(() => showErrorPopup())
          .finally(() => setLoading(false));
      }
    };

    if (isB2B === "null") {
      customerOrgb2c(payloadOrg)
        .then((res) => {
          if (res?.status_code === 1) {
            callCustomerApi();
          } else {
            showErrorPopup(res?.msg || "Organisation API failed");
            setLoading(false);
          }
        })
        .catch((err) => {
          showErrorPopup(err?.msg || "Organisation API error");
          setLoading(false);
        });
    } else {
      callCustomerApi();
    }
  };

  const nonServicableFallbackCities = (lat, lng) => {
    if (!lat && !lng) return null;
    setTempLocation({ lat: lat, lng: lng });
    if (typeof setLocationRestrictionShow === "function")
      setLocationRestrictionShow(false);
  };

  const handleClickLocation = () => {
    setLoading(true);
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          const { latitude, longitude } = position.coords;
          if (lat === String(latitude) && long === String(longitude)) {
            if (
              warehouseId?.message?.toLowerCase() ===
                DIT_Config.NON_SERVICABLE_MESSAGE &&
              warehouseId?.status_code === 0
            ) {
              setLocationRestrictionShow(true);
              setModalFixed(true);
              setLoading(false);
              return;
            }
          }
          if (
            Number(lat) === Number(latitude) &&
            Number(long) === Number(longitude)
          ) {
            setLoading(false);
            return null;
          }

          setLat(String(latitude));
          setLong(String(longitude));
          Geocode.setApiKey(mapApiKey);
          Geocode.fromLatLng(latitude, longitude)
            .then(
              (response) => {
                const address = response.results[0];
                setCurrentLocation(`${address?.formatted_address}`);
                setTempAddress(`${address?.formatted_address}`);

                setTempLocation({
                  lat: latitude,
                  lng: longitude,
                });
                setLoading(false);
                setLocationError("");
              },
              (error) => {
                console.error("Error fetching address:", error);
              }
            )
            .catch(() => {
              showErrorPopup();
            })
            .finally(() => setLoading(false));
        },
        () => {
          setLoading(false);
          setLocationError("Please allow your location.");
        },
        {
          enableHighAccuracy: true,
          timeout: 5000,
          maximumAge: 0,
        }
      );
    } else {
      alert("Geolocation is not supported by this browser.");
      setLoading(false);
    }
  };

  const fetchHomeApi = (params) => {
    homeDataApi(params).then((res) => {
      if (res?.status_code === 1) {
        setVerifiedAddress(tempAddress);
        setVerifiedLocation(tempLocation);
        setCurrentLocation(tempAddress);
        setIsLocationVerified(true);
        setLoading(false);
      }
    });
  };

  const setSelectedLocation = () => {
    if (!tempAddress || tempAddress.trim() === "") {
      setLocationError("Please enter a location or select one from the map.");
      return;
    }

    setLocationError("");
    if (tempLocation && tempAddress) {
      setLoading(true);
      getWarehouseId({ lat: tempLocation?.lat, long: tempLocation?.lng }).then(
        (res) => {
          if (
            res?.status_code === 0 &&
            res.message?.toLowerCase() === DIT_Config.NON_SERVICABLE_MESSAGE
          ) {
            setLoading(false);
            if (typeof setLocationRestrictionShow === "function")
              setTempAddress("");
            setLoginFirstOutlet(res);
            setMessage(res?.message);
            setRestrictCities(res?.availableCities);
            setLocationRestrictionShow(true);
            return;
          } else {
            const params = {
              deviceId: deviceId,
              delivery_type: OrderDelivery,
              // lat: tempLocation?.lat,
              // long: tempLocation?.lng,
              warehouseId: warehouseId?.data?.warehouseId,
            };
            fetchHomeApi(params);
          }
        }
      );
    } else setLoading(false);
  };

  const handleEditLocation = () => {
    setIsLocationVerified(false);
    setVerifiedAddress("");
    setVerifiedLocation({ lat: 0, lng: 0 });
    setTempAddress("");
    setTempLocation({
      lat: Number(getCookie(DIT_Config.LAT)) || 0,
      lng: Number(getCookie(DIT_Config.LONG)) || 0,
    });
    setAutocompleteKey((prev) => prev + 1);
  };

  const handleClose = () => {
    setShow(false);
  };

  return (
    <>
      <div className={styles["heading"]}>
        <p className="fs-2 fw-semibold">Complete account setup</p>
        <p className={styles["subHeading"]}>
          Setup your account for placing order seamlessly
        </p>
      </div>

      <Formik
        initialValues={initialValues}
        validationSchema={validationSchema}
        onSubmit={handleSubmit}
        enableReinitialize
      >
        {({ values, setFieldValue, resetForm }) => (
          <Form noValidate>
            <div className={styles["outletLocaitonContainer"]}>
              <div className={styles["LocationHeading"]}>
                <p>Location</p>
                {!isLocationVerified && (
                  <p onClick={() => handleClickLocation()}>
                    Use current Location
                  </p>
                )}
              </div>

              {!isLocationVerified ? (
                <>
                  <div className={styles["mapBox"]}>
                    <LeafletGoogleMap
                      tempAddress={tempAddress}
                      setTempAddress={setTempAddress}
                      tempLocation={tempLocation}
                      setTempLocation={setTempLocation}
                      height={isMobile ? "100px" : "342px"}
                    />
                  </div>

                  <div className={"w-100 mb-2"}>
                    <div
                      className={`position-relative ${styles["auto-complt-input"]}`}
                    >
                      <div className={styles["pin-absolte"]}>
                        <Image
                          src={getImage("/currentLocation/pin-static.svg")}
                          alt="pin"
                          width={16}
                          height={20}
                        />
                      </div>
                      <Autocomplete
                        key={autocompleteKey}
                        apiKey={mapApiKey}
                        name="location"
                        value={tempAddress}
                        ref={autocompleteRef}
                        className={`form-control locationInput ${styles["locationInputMobile"]}`}
                        placeholder="Enter your location"
                        // onChange={() => {
                        //   if (autocompleteRef.current) {
                        //     setTempAddress(autocompleteRef.current.value);
                        //   } else {
                        //     setTempAddress("");
                        //   }
                        // }}
                        onChange={(e) => {
                          const value = e.target.value;
                          setTempAddress(value);
                          if (locationError) {
                            setLocationError("");
                          }
                        }}
                        onPlaceSelected={(place) => {
                          if (place) {
                            let lat = place.geometry.location.lat();
                            let lng = place.geometry.location.lng();
                            let address = place.formatted_address;
                            setTempAddress(address);
                            setTempLocation({
                              lat: lat,
                              lng: lng,
                            });
                          }
                        }}
                        options={{
                          types: ["geocode", "establishment"],
                          componentRestrictions: { country: "in" },
                        }}
                      />
                    </div>
                    <button
                      type="button"
                      onClick={() => setSelectedLocation()}
                      className={styles["submitButton"]}
                      style={{ marginTop: "10px" }}
                    >
                      Verify Location
                    </button>
                    {locationError && (
                      <p className="text-danger">{locationError}</p>
                    )}
                  </div>
                </>
              ) : (
                <>
                  <div className={styles["verifiedLocationContainer"]}>
                    <div className={styles["verifiedLocationContent"]}>
                      <div>
                        <p className={styles["verifiedLocationInfo"]}>
                          ✓ Location Verified
                        </p>
                        <p className={styles["verifiedLocationTitle"]}>
                          {verifiedAddress}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          handleEditLocation();
                          resetForm();
                        }}
                        className={styles["editButton"]}
                      >
                        Edit Location
                      </button>
                    </div>
                  </div>

                  <div className={styles["formFieldContainer"]}>
                    <label className={styles["form-label"]}>
                      Address Type<span className={styles["asterisk"]}>*</span>
                    </label>
                    <div className={styles["addressTypeList"]}>
                      {addressTypeb2c?.map((item) => (
                        <button
                          key={item.id}
                          type="button"
                          className={`${styles["addressTypeButton"]} ${
                            values.addressType.toLowerCase() ===
                            String(item.value).toLowerCase()
                              ? styles["active"]
                              : ""
                          }`}
                          onClick={() =>
                            setFieldValue("addressType", String(item.value))
                          }
                        >
                          {/* <div className={styles["itemIcon"]}>
                            <Image
                              src={getImage(item.icon)}
                              alt={item.name}
                              width={isMobile ? 16 : 24}
                              height={isMobile ? 16 : 24}
                            />
                          </div>
                          <div className={styles["itemhoverIconhide"]}>
                            <Image
                              src={getImage(item.iconHover)}
                              alt={item.name}
                              width={isMobile ? 16 : 24}
                              height={isMobile ? 16 : 24}
                            />
                          </div> */}
                          <p className={styles["addressFieldContent"]}>
                            {item.label}
                          </p>
                        </button>
                      ))}
                    </div>
                    <FormError name={"addressType"} />
                  </div>

                  <ValueField
                    value="Your Name"
                    id="name"
                    placeholder="Enter Name"
                    required={true}
                  />

                  <div className={styles["formFieldContainer"]}>
                    <label className={styles["form-label"]}>
                      Shipping Address Line 1
                      <span className={styles["asterisk"]}>*</span>
                    </label>
                    <Field
                      as="textarea"
                      name="shippingLine1"
                      placeholder="Enter Shipping Address"
                      rows={1}
                      maxLength={40}
                      className={styles["formInput"]}
                    />
                    <FormError name="shippingLine1" />
                    <div className={styles["charCounter"]}>
                      Maximum 40 characters allowed (
                      {40 - values.shippingLine1.length} remaining)
                    </div>
                  </div>

                  <div className={styles["formFieldContainer"]}>
                    <label className={styles["form-label"]}>
                      Shipping Address Line 2
                    </label>
                    <Field
                      as="textarea"
                      name="shippingLine2"
                      placeholder="Enter Shipping Address"
                      rows={1}
                      maxLength={60}
                      className={styles["formInput"]}
                    />
                    <div className={styles["charCounter"]}>
                      Maximum 60 characters allowed (
                      {60 - values.shippingLine2.length} remaining)
                    </div>
                  </div>

                  <ValueField
                    value="LandMark"
                    id="landmark"
                    placeholder="Enter Landmark"
                    required={false}
                  />

                  <Row className={styles["rowContainer"]} g={2}>
                    <Col xs={12} md={6} className="mb-3 mb-md-0">
                      {stateList?.length > 0 && (
                        <div className={styles["formFieldContainer"]}>
                          <label className={styles["form-label"]}>
                            State<span className={styles["asterisk"]}>*</span>
                          </label>
                          <Field
                            as="select"
                            name="state"
                            className={styles["formInput"]}
                            onChange={(
                              e: React.ChangeEvent<HTMLSelectElement>
                            ) => {
                              setFieldValue("state", e.target.value);
                              fetchCity(e.target.value);
                            }}
                          >
                            <option value="">Select State</option>
                            {stateList.map((state) => (
                              <option key={state.id} value={state.id}>
                                {state.name}
                              </option>
                            ))}
                          </Field>
                          <FormError name="state" />
                        </div>
                      )}
                    </Col>
                    <Col xs={12} md={6}>
                      {cityList?.length > 0 && (
                        <div className={styles["formFieldContainer"]}>
                          <label className={styles["form-label"]}>
                            City<span className={styles["asterisk"]}>*</span>
                          </label>
                          <Field
                            as="select"
                            name="city"
                            className={styles["formInput"]}
                          >
                            <option value="">Select City</option>
                            {cityList.map((city) => (
                              <option key={city.id} value={city.id}>
                                {city.name}
                              </option>
                            ))}
                          </Field>
                          <FormError name="city" />
                        </div>
                      )}
                    </Col>
                  </Row>

                  <Row className={styles["rowContainer"]} g={2}>
                    <Col xs={12} md={6} className="mb-3 mb-md-0">
                      <div className={styles["formFieldContainer"]}>
                        <label className={styles["form-label"]}>
                          Pincode
                          <span className={styles["asterisk"]}>*</span>
                        </label>
                        <Field
                          type="text"
                          name="pincode"
                          placeholder="Enter Pincode"
                          className={styles["formInput"]}
                          maxLength={6}
                          onKeyPress={(e) => {
                            if (!/[0-9]/.test(e.key)) {
                              e.preventDefault();
                            }

                            if (values?.pincode?.length >= 6) {
                              e.preventDefault();
                            }
                          }}
                        />
                        <FormError name="pincode" />
                      </div>
                    </Col>
                    <Col xs={12} md={6}>
                      <div className={styles["formFieldContainer"]}>
                        <label className={styles["form-label"]}>
                          Phone Number (For delivery purpose)
                          <span className={styles["asterisk"]}>*</span>
                          <div className={styles["infoIconWrapper"]}>
                            <Image
                              src={getImage("cart/info.svg")}
                              alt="info icon"
                              width={16}
                              height={16}
                            />
                            <div className={styles["tooltip"]}>
                              <div className={styles["tooltopContent"]}>
                                Enter number different from the login no.
                              </div>
                              <div className={styles["tooltipArrow"]}></div>
                            </div>
                          </div>
                        </label>
                        <Field
                          type="text"
                          name="mobile"
                          placeholder="Enter Phone Number"
                          className={styles["formInput"]}
                          maxLength={10}
                          onKeyPress={(e) => {
                            if (!/[0-9]/.test(e.key)) {
                              e.preventDefault();
                            }

                            if (values?.mobile?.length >= 10) {
                              e.preventDefault();
                            }
                          }}
                        />
                        <FormError name="mobile" />
                      </div>
                    </Col>
                  </Row>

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

                  <div className={styles["addressTypeList"]}>
                    <label className={styles["checkboxLabel"]}>
                      <Field
                        type="checkbox"
                        name="sameAddress"
                        onChange={(e: React.ChangeEvent<HTMLInputElement>) => {
                          setFieldValue("sameAddress", e.target.checked);

                          if (e.target.checked) {
                            setFieldValue("billingLine1", values.shippingLine1);
                            setFieldValue("billingLine2", values.shippingLine2);
                            setFieldValue("billingLandmark", values.landmark);
                            setFieldValue("billingState", values.state);
                            setFieldValue("billingCity", values.city);
                            setFieldValue("billingPincode", values.pincode);
                            setFieldValue("billingMobile", values.mobile);
                          }
                        }}
                        className={styles["checkboxInput"]}
                      />
                    </label>
                    <p>Is billing address same as shipping address</p>
                  </div>

                  {!values.sameAddress ? (
                    <>
                      <div className={styles["formFieldContainer"]}>
                        <label className={styles["form-label"]}>
                          Billing Address Line 1
                          <span className={styles["asterisk"]}>*</span>
                        </label>
                        <Field
                          as="textarea"
                          name="billingLine1"
                          placeholder="Enter Billing Address"
                          className={styles["formInput"]}
                          disabled={values.sameAddress}
                          rows={1}
                          maxLength={40}
                          value={
                            values.sameAddress
                              ? values.shippingLine1
                              : values.billingLine1
                          }
                          onChange={(
                            e: React.ChangeEvent<HTMLTextAreaElement>
                          ) => setFieldValue("billingLine1", e.target.value)}
                        />
                        <div className={styles["charCounter"]}>
                          Maximum 40 characters allowed (
                          {40 - values.billingLine1.length} remaining)
                        </div>
                        <FormError name="billingLine1" />
                      </div>

                      <div className={styles["formFieldContainer"]}>
                        <label className={styles["form-label"]}>
                          Billing Address Line 2
                        </label>
                        <Field
                          as="textarea"
                          name="billingLine2"
                          placeholder="Enter Billing Address"
                          className={styles["formInput"]}
                          disabled={values.sameAddress}
                          rows={1}
                          maxLength={60}
                          value={
                            values.sameAddress
                              ? values.shippingLine2
                              : values.billingLine2
                          }
                          onChange={(
                            e: React.ChangeEvent<HTMLTextAreaElement>
                          ) => setFieldValue("billingLine2", e.target.value)}
                        />
                        <div className={styles["charCounter"]}>
                          Maximum 60 characters allowed (
                          {60 - values.billingLine2.length} remaining)
                        </div>
                      </div>

                      <div className={styles["formFieldContainer"]}>
                        <label className={styles["form-label"]}>Landmark</label>
                        <Field
                          type="text"
                          name="billingLandmark"
                          placeholder="Enter Landmark"
                          className={styles["formInput"]}
                          disabled={values.sameAddress}
                          value={
                            values.sameAddress
                              ? values.landmark
                              : values.billingLandmark
                          }
                          onChange={(
                            e: React.ChangeEvent<HTMLTextAreaElement>
                          ) => setFieldValue("billingLandmark", e.target.value)}
                        />
                      </div>

                      <Row className={styles["rowContainer"]} g={2}>
                        <Col xs={12} md={6} className="mb-3 mb-md-0">
                          {stateList?.length > 0 && (
                            <div className={styles["formFieldContainer"]}>
                              <label className={styles["form-label"]}>
                                State
                                <span className={styles["asterisk"]}>*</span>
                              </label>
                              <Field
                                as="select"
                                name="billingState"
                                className={styles["formInput"]}
                                disabled={values.sameAddress}
                                value={
                                  values.sameAddress
                                    ? values.state
                                    : values.billingState
                                }
                                onChange={(
                                  e: React.ChangeEvent<HTMLSelectElement>
                                ) => {
                                  setFieldValue("billingState", e.target.value);
                                  fetchBillingCity(e.target.value);
                                }}
                              >
                                <option value="">Select State</option>
                                {stateList.map((state) => (
                                  <option key={state.id} value={state.id}>
                                    {state.name}
                                  </option>
                                ))}
                              </Field>
                              <FormError name="billingState" />
                            </div>
                          )}
                        </Col>
                        <Col xs={12} md={6}>
                          {billingCityList?.length > 0 && (
                            <div className={styles["formFieldContainer"]}>
                              <label className={styles["form-label"]}>
                                City
                                <span className={styles["asterisk"]}>*</span>
                              </label>
                              <Field
                                as="select"
                                name="billingCity"
                                className={styles["formInput"]}
                                disabled={values.sameAddress}
                                value={
                                  values.sameAddress
                                    ? values.city
                                    : values.billingCity
                                }
                                onChange={(
                                  e: React.ChangeEvent<HTMLSelectElement>
                                ) => {
                                  setFieldValue("billingCity", e.target.value);
                                }}
                              >
                                <option value="">Select City</option>
                                {billingCityList?.map((city) => (
                                  <option key={city.id} value={city.id}>
                                    {city.name}
                                  </option>
                                ))}
                              </Field>
                              <FormError name="billingCity" />
                            </div>
                          )}
                        </Col>
                      </Row>

                      <Row className={styles["rowContainer"]} g={2}>
                        <Col xs={12} md={6} className="mb-3 mb-md-0">
                          <div className={styles["formFieldContainer"]}>
                            <label className={styles["form-label"]}>
                              Billing Pincode
                              <span className={styles["asterisk"]}>*</span>
                            </label>
                            <Field
                              type="text"
                              name="billingPincode"
                              placeholder="Enter Billing Pincode"
                              className={styles["formInput"]}
                              disabled={values.sameAddress}
                              value={
                                values.sameAddress
                                  ? values.pincode
                                  : values.billingPincode
                              }
                              onKeyPress={(e) => {
                                if (!/[0-9]/.test(e.key)) {
                                  e.preventDefault();
                                }

                                if (values?.billingPincode?.length >= 6) {
                                  e.preventDefault();
                                }
                              }}
                              maxLength={6}
                              onChange={(
                                e: React.ChangeEvent<HTMLTextAreaElement>
                              ) =>
                                setFieldValue("billingPincode", e.target.value)
                              }
                            />
                            <FormError name="billingPincode" />
                          </div>
                        </Col>
                        <Col xs={12} md={6}>
                          <div className={styles["formFieldContainer"]}>
                            <label className={styles["form-label"]}>
                              Billing Phone Number
                              <span className={styles["asterisk"]}>*</span>
                            </label>
                            <Field
                              type="text"
                              name="billingMobile"
                              placeholder="Enter Billing Phone Number"
                              className={styles["formInput"]}
                              disabled={values.sameAddress}
                              onKeyPress={(e) => {
                                if (!/[0-9]/.test(e.key)) {
                                  e.preventDefault();
                                }

                                if (values?.billingMobile?.length >= 10) {
                                  e.preventDefault();
                                }
                              }}
                              value={
                                values.sameAddress
                                  ? values.mobile
                                  : values.billingMobile
                              }
                              maxLength={10}
                              onChange={(
                                e: React.ChangeEvent<HTMLTextAreaElement>
                              ) =>
                                setFieldValue("billingMobile", e.target.value)
                              }
                            />
                            <FormError name="billingMobile" />
                          </div>
                        </Col>
                      </Row>
                    </>
                  ) : (
                    <></>
                  )}

                  <button type="submit" className={styles["submitButton"]}>
                    Save Address
                  </button>
                </>
              )}
            </div>
          </Form>
        )}
      </Formik>
      {(loginFirstOutlet?.availableCities ||
        message?.toLowerCase() === DIT_Config.NON_SERVICABLE_MESSAGE ||
        restrictCitites) &&
      locationRestrictionShow ? (
        <LocationRestrictionModal
          show={locationRestrictionShow}
          data={loginFirstOutlet ? loginFirstOutlet : quickDeliveryConfig}
          setModalFixed={setModalFixed}
          currentLocation={tempAddress || currentLocation}
          onClose={setLocationRestrictionShow}
          nonServicableFallbackCities={nonServicableFallbackCities}
        />
      ) : (
        <></>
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

export default FormIndividual;
