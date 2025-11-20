"use client";

import { Field, Form, Formik } from "formik";
import styles from "../../formIndividual/scss/formIndividual.module.scss";
import * as Yup from "yup";
import React, { useEffect, useRef, useState } from "react";
import { Col, Row } from "react-bootstrap";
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
import { useLoading } from "@/factory/genericAssets/Loader/loadingContext";
import {
  customerOrgDetails,
  GetAllCityByStateIdApi,
  GetAllStateApi,
  getOutletDetailApi,
  getWarehouseId,
  homeDataApi,
  postOutletRequest,
  setOutletDetailApi,
  settingMetaDataFindbyName,
  uploadAttachments,
  verifyGSTApi,
} from "@/api/setting";
import ValueField from "../../inputField";
import FileUploadField from "../../uploadFile";
import FormError from "../../errorMsg";
import { DIT_Config } from "@/config";
import LeafletGoogleMap from "@/components/layout/header/LeafletGoogleMap";
import Autocomplete from "react-google-autocomplete";
import Geocode from "react-geocode";
import { trackEvent } from "@/factory/webengage/webengage";
import { eventName } from "@/factory/webengage/eventNameConstants";
import { useDataStore } from "@/api/store/store";
import LocationRestrictionModal from "@/components/layout/header/outletSelection/locationInservicable";
import { usePathname } from "next/navigation";

export type OutletFormValues = {
  outletName: string;
  managerName: string;
  shopName: string;
  shopManager: string;
  shippingLine1: string;
  shippingLine2: string;
  landmark: string;
  state: string;
  city: string;
  pincode: string;
  shippingMobile: string;
  gstNumber: string;
  pan: string;
  legalName: string;
  fssai: string;
  shopLicenseImg: null;
  gstInvoice: string;
  addressType: string;
  sameAddress: boolean;
  billingLine1: string;
  billingLine2: string;
  billingLandmark: string;
  billingState: string;
  billingCity: string;
  billingPincode: string;
  billingMobile: string;
  outletImg: null;
  gstImg: null;
  fssaiImg: null;
  panImg: null;
  addressRestaurant: string;
};

const FormOutlet = ({
  onNext,
  setAddType,
  setNewId,
  outletId,
  accountManagerId,
}) => {
  const autocompleteRef = useRef(null);
  const mapApiKey = MAP_API_KEY;
  const [stateList, setStateList] = useState(null);
  const [cityList, setCityList] = useState(null);
  const [billingCityList, setBillingCityList] = useState(null);
  const [formData, setFormData] = useState(null);
  const [locationError, setLocationError] = useState("");
  const [tempAddress, setTempAddress] = useState("");
  const [message, setMessage] = useState("");
  const [addressRestaurant, setAddressRestaurent] = useState(null);
  const [restrictCitites, setRestrictCities] = useState(null);
  const [loginFirstOutlet, setLoginFirstOutlet] = useState(null);
  const [tempLocation, setTempLocation] = useState({
    lat: Number(getCookie(DIT_Config.LAT)) || 0,
    lng: Number(getCookie(DIT_Config.LONG)) || 0,
  });
  const [lat, setLat] = useState(getCookie(DIT_Config.LAT));
  const [long, setLong] = useState(getCookie(DIT_Config.LONG));
  const Id = getCookie(DIT_Config.CUSTOMER_OUTLET_ID);
  const { setLoading } = useLoading();
  const isMobile = __isMobile();
  const OrderDelivery = useDataStore((store) => store?.OrderDeliveryType ?? 1);
  const deviceId = getCookie(DIT_Config.DEVICE_ID);
  const id = getCookie(DIT_Config.CUSTOMER_ORG_ID);
  const pageName = getLocalStorage(DIT_Config.PAGE_NAME);
  const [gstDone, setGstDone] = useState(false);
  const accountManagerID = getLocalStorage(DIT_Config.ACCOUNT_MANAGER_ID);
  const [isLocationVerified, setIsLocationVerified] = useState(false);
  const [verifiedAddress, setVerifiedAddress] = useState("");
  const [verifiedLocation, setVerifiedLocation] = useState({
    lat: 0,
    lng: 0,
  });
  const [currentLocation, setCurrentLocation] = useState("");
  const [locationRestrictionShow, setLocationRestrictionShow] = useState(false);
  const [modalFixed, setModalFixed] = useState(false);
  const [addressTypeb2b, setAddressTypeb2b] = useState(null);
  const quickDeliveryConfig = useDataStore(
    (store) => store?.quickDeliveryConfiguration
  );
  const warehouseId = useDataStore((store) => store?.WarehouseId);
  const [newUser, setNewUser] = useState(true);
  const [status, setStatus] = useState(0);
  const [autocompleteKey, setAutocompleteKey] = useState(0);
  const pathname = usePathname();

  const initialValues: OutletFormValues = {
    outletName: formData?.name || "",
    managerName: formData?.outletManager || "",
    shopName: formData?.name || "",
    shopManager: formData?.outletManager || "",
    shippingLine1: formData?.shippingAddressLine1 || "",
    shippingLine2: formData?.shippingAddressLine2 || "",
    landmark: formData?.shippingLandMark || "",
    state: formData?.shippingStateId || "",
    city: formData?.shippingCityId || "",
    shippingMobile: formData?.shippingAddressContactNumber || "",
    pincode: formData?.shippingPincode || "",
    gstNumber: formData?.gstNumber || "",
    pan: formData?.panNumber || "",
    legalName: formData?.legalName || "",
    fssai: formData?.fssaiNumber || "",
    gstInvoice:
      formData?.isGstInvoiceRequired === true
        ? "Yes"
        : formData?.isGstInvoiceRequired === false
        ? "No"
        : "",
    addressType: formData?.addressType
      ? formData.addressType
          .toLowerCase()
          .split(" ")
          .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
          .join(" ")
      : "",
    addressRestaurant:
      formData?.addressType?.toLowerCase() &&
      [
        "restaurant",
        "hotel",
        "resort",
        "cateringbusiness",
        "otherhoreca",
        "sweetshop",
      ].includes(formData?.addressType?.toLowerCase())
        ? "3"
        : "",
    sameAddress:
      formData?.isBillingAddressSameAsShippingAddress,
    billingLine1: formData?.billingAddressLine1 || "",
    billingLine2: formData?.billingAddressLine2 || "",
    billingLandmark: formData?.billingLandmark || "",
    billingState: formData?.billingStateId || "",
    billingCity: formData?.billingCityId || "",
    billingPincode: formData?.billingPincode || "",
    billingMobile: formData?.billingAddressContactNumber || "",
    outletImg: formData?.shopBoardAttachment || null,
    gstImg: formData?.gstAttachment || null,
    fssaiImg: formData?.fssaiAttachment || null,
    panImg: formData?.panAttachment || null,
    shopLicenseImg: formData?.licenseAttachment || null,
  };

  useEffect(() => {
    fetchGetAllState();
    if (formData?.shippingCityId) {
      fetchCity(formData?.shippingStateId);
    }
    settingMetaDataFindbyName({ names: "addresstypeb2b" })
      .then((res) => {
        setAddressTypeb2b(res?.data);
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
    if (pageName !== DIT_Config.NEW || pathname !== "/onboard/add") {
      setLoading(true);

      getOutletDetailApi(outletId ? outletId : Id)
        .then((res) => {
          if (res?.status_code === 1) {
            setFormData(res?.data);

            if (res?.data?.shippingStateId) {
              fetchCity(res?.data?.shippingStateId);
            }

            if (res?.data?.billingStateId) {
              fetchBillingCity(res?.data?.billingStateId);
            }

            if (res?.data?.addressType) {
              const addressTypeLower = res.data.addressType.toLowerCase();
              const horecaTypes = [
                "restaurant",
                "hotel",
                "resort",
                "cateringbusiness",
                "otherhoreca",
                "sweetshop",
              ];

              if (horecaTypes.includes(addressTypeLower)) {
                setAddressRestaurent("3");
              } else {
                setAddressRestaurent(null);
              }
            }

            if (res?.data?.name) {
              setNewUser(false);
            }

            if (res?.data?.profileSetupStatus) {
              setStatus(res?.data?.profileSetupStatus);
            }

            if (res?.data?.shippingLat && res?.data?.shippingLong) {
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
    addressType: Yup.string().required("Please select address type"),
    outletName: Yup.string().when("addressRestaurant", {
      is: "3",
      then: (schema) => schema.required("Outlet Name is required"),
      otherwise: (schema) => schema.notRequired(),
    }),

    // managerName: Yup.string().when("addressRestaurant", {
    //   is: "3",
    //   then: (schema) => schema.required("Outlet Manager Name is required"),
    //   otherwise: (schema) => schema.notRequired(),
    // }),

    shopName: Yup.string().when("addressRestaurant", {
      is: (val: string) => val !== "3",
      then: (schema) => schema.required("Shop Name is required"),
      otherwise: (schema) => schema.notRequired(),
    }),

    // shopManager: Yup.string().when("addressRestaurant", {
    //   is: (val: string) => val !== "3",
    //   then: (schema) => schema.required("Shop Manager Name is required"),
    //   otherwise: (schema) => schema.notRequired(),
    // }),

    shippingLine1: Yup.string()
      .required("Shipping Address Line 1 is required")
      .max(40, "Shipping Address Line 1 cannot exceed 40 characters"),
    pincode: Yup.string()
      .required("Shipping Pincode is required")
      .matches(/^[0-9]{6}$/, "Pincode must be exactly 6 digits"),
    state: Yup.string().required("State is required"),
    city: Yup.string().required("City is required"),
    shippingMobile: Yup.string()
      .required("Mobile number is required")
      .matches(/^[0-9]{10}$/, "Please enter a valid 10-digit mobile number"),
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
    gstInvoice: Yup.string().required("Do you need a GST Invoice?"),

    gstNumber: Yup.string().when("gstInvoice", {
      is: "Yes",
      then: (schema) =>
        schema
          .required("GST Number is required")
          .matches(/^[0-9A-Z]{15}$/, "Invalid GST Number"),
      otherwise: (schema) => schema.notRequired(),
    }),

    // pan: Yup.string().when("gstInvoice", {
    //   is: "Yes",
    //   then: (schema) =>
    //     schema
    //       .required("PAN Number is required")
    //       .matches(/^[A-Z]{5}[0-9]{4}[A-Z]{1}$/, "Invalid PAN Number"),
    //   otherwise: (schema) => schema.notRequired(),
    // }),

    // legalName: Yup.string().when("gstInvoice", {
    //   is: "Yes",
    //   then: (schema) => schema.required("Legal Name is required"),
    //   otherwise: (schema) => schema.notRequired(),
    // }),

    fssai: Yup.string().when(["gstInvoice", "addressRestaurant"], {
      is: (gstInvoice, addressRestaurant) =>
        gstInvoice === "No" && addressRestaurant === "3",
      then: (schema) =>
        schema
          .required("FSSAI Number is required")
          .matches(/^[0-9]{14}$/, "FSSAI Number must be 14 digits"),
      otherwise: (schema) => schema.notRequired(),
    }),

    gstImg: Yup.mixed().when("gstInvoice", {
      is: "Yes",
      then: (schema) => schema.required("GST Certificate is required"),
      otherwise: (schema) => schema.notRequired(),
    }),

    panImg: Yup.mixed().when("gstInvoice", {
      is: "Yes",
      then: (schema) => schema.required("PAN Card is required"),
      otherwise: (schema) => schema.notRequired(),
    }),

    fssaiImg: Yup.mixed().when(["gstInvoice", "addressRestaurant"], {
      is: (gstInvoice, addressRestaurant) =>
        gstInvoice === "No" && addressRestaurant === "3",
      then: (schema) => schema.required("FSSAI Certificate is required"),
      otherwise: (schema) => schema.notRequired(),
    }),

    // shopLicenseImg: Yup.mixed().when(["gstInvoice", "addressRestaurant"], {
    //   is: (gstInvoice, addressRestaurant) =>
    //     (gstInvoice === "Yes" && addressRestaurant !== "3") ||
    //     (gstInvoice === "No" && addressRestaurant !== "3"),
    //   then: (schema) => schema.required("Shop License is required"),
    //   otherwise: (schema) => schema.notRequired(),
    // }),

    outletImg: Yup.mixed().required("Outlet Photo is required"),
  });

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
                // let lat = address.geometry.location.lat();
                // let lng = address.geometry.location.lng();
                // setCurrentLocation(`${address?.formatted_address}`);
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
        (error) => {
          console.error("Error getting location:", error);
          setLocationError("Please allow your location.");
          setLoading(false);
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

  const fetchHomeDataApi = (params) => {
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
            res?.message?.toLowerCase() === DIT_Config.NON_SERVICABLE_MESSAGE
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
            fetchHomeDataApi(params);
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

  const verifyDocuments = async (values: OutletFormValues) => {
    if (values.gstInvoice === "Yes") {
      const gstRes = await verifyGSTApi({ gstin: values.gstNumber });
      if (!(gstRes?.status_code === 1 && gstRes?.data?.code === "1000")) {
        throw { field: "gstNumber", message: "Invalid GST Number" };
      }
    }
    return true;
  };

  const handleSubmit = async (values, { setFieldError }) => {
    setLoading(true);
    try {
      await verifyDocuments(values);
      setLoading(true);

      const payload = {
        ...(values.addressRestaurant === "3"
          ? { name: values?.outletName || "" }
          : { name: values?.shopName || "" }),
        ...(values.addressRestaurant === "3"
          ? { shippingAttention: values?.outletName || "" }
          : { shippingAttention: values?.shopName || "" }),
        ...(values.addressRestaurant === "3"
          ? { billingAttention: values?.outletName || "" }
          : { billingAttention: values?.shopName || "" }),
        outletManager: values.managerName || values.shopManager || "",
        addressType: values.addressType.toLowerCase() || "",
        shippingAddressLine1: values.shippingLine1 || "",
        shippingAddressLine2: values.shippingLine2 || "",
        shippingLandMark: values.landmark || "",
        shippingAddressContactNumber: values.shippingMobile || "",
        shippingStateId: Number(values.state) || "",
        shippingCityId: Number(values.city) || "",
        shippingPincode: values.pincode || "",
        shippingLat: String(verifiedLocation?.lat) || "",
        shippingLong: String(verifiedLocation?.lng) || "",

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
          ? Number(values.state) || ""
          : Number(values.billingState) || "",
        billingCityId: values.sameAddress
          ? Number(values.city) || ""
          : Number(values.billingCity) || "",
        billingPincode: values.sameAddress
          ? values.pincode || ""
          : values.billingPincode || "",
        billingAddressContactNumber: values.sameAddress
          ? values.shippingMobile || ""
          : values.billingMobile || "",

        isGstInvoiceRequired:
          values.gstInvoice && values.gstInvoice === "Yes" ? true : false,

        ...(values.gstInvoice &&
          values.gstInvoice === "Yes" && {
            gstNumber: values?.gstNumber || "",
          }),
        ...(values.gstInvoice &&
          values.gstInvoice === "Yes" && { panNumber: values?.pan || "" }),
        legalName: values?.legalName || "",
        fssaiNumber: values?.fssai || "",
        customerTypeId: 1,
        ...(pageName === DIT_Config.NEW &&
          pathname === "/onboard/add" && {
            mobile: values?.shippingMobile,
          }),
        outletSupportManagerId:
          Number(accountManagerId) || Number(accountManagerID) || null,
        ...(pageName !== DIT_Config.EDIT && { profileSetupStatus: 2 }),
        ...(pageName === DIT_Config.NEW && { customerOrgId: Number(id) }),
      };

      const payloadOrg = {
        id: id,
        // name: values.outletName || values.shopName || "",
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
        ...(values.gstInvoice &&
          values.gstInvoice === "Yes" && {
            gstNumber: values?.gstNumber || "",
          }),
        ...(values.gstInvoice &&
          values.gstInvoice === "Yes" && { panNumber: values?.pan || "" }),
      };

      const payloadAttachments = {
        ...(values?.outletImg && values.outletImg instanceof File
          ? { shopBoardAttachment: values.outletImg }
          : {}),
        ...(values?.shopLicenseImg && values.shopLicenseImg instanceof File
          ? { licenseAttachment: values.shopLicenseImg }
          : {}),
        ...(values?.panImg && values.panImg instanceof File
          ? { panAttachment: values.panImg }
          : {}),
        ...(values?.fssaiImg && values.fssaiImg instanceof File
          ? { fssaiAttachment: values.fssaiImg }
          : {}),
        ...(values?.gstImg && values.gstImg instanceof File
          ? { gstAttachment: values.gstImg }
          : {}),
      };

      const formData = new FormData();
      const hasFiles = Object.keys(payloadAttachments).length > 0;
      if (hasFiles) {
        Object.keys(payloadAttachments).forEach((key) => {
          formData.append(key, payloadAttachments[key]);
        });
      }

      const proceedToNext = () => {
        setLoading(true);
        if (pageName !== DIT_Config.NEW || pathname !== "/onboard/add") {
          hasFiles
            ? uploadAttachments(outletId || Id, formData)
                .then((res) => {
                  if (res && res.status_code == 1) {
                    setOutletDetailApi(outletId || Id, payload)
                      .then((res) => {
                        if (res?.status_code === 1) {
                          deleteFromLocalStorage(DIT_Config.PAGE_NAME);
                          onNext(values);
                          trackEvent(eventName.outletUpdated, {
                            Location: verifiedAddress,
                            "Address Type": res?.data?.addressType,
                            "Outlet name": res?.data?.name,
                            "Shipping Address Line 1":
                              res?.data?.shippingAddressLine1,
                            "Shipping Address Line 2":
                              res?.data?.shippingAddressLine2,
                            Landmark: res?.data?.landMark,
                            "User Type": "old",
                            State: res?.data?.shippingState?.name,
                            "GST Invoice Req": res?.data?.isGstInvoiceRequired,
                            "GST No.": res?.data?.gstNumber,
                            "PAN No.": res?.data?.panNumber,
                            "Legal Entity Name": res?.data?.legalName,
                            "Shop License": res?.data?.licenseAttachment,
                            "Profile Setup Status": 2,
                            City: res?.data?.shippingCity?.name,
                            Pincode: Number(res?.data?.shippingPincode),
                            FSSAI: res?.data?.fssaiAttachment,
                          });
                        } else {
                          showErrorPopup(res?.msg);
                        }
                      })
                      .catch((err) => showErrorPopup(err.msg))
                      .finally(() => setLoading(false));
                  }
                })
                .catch((err) => {
                  showErrorPopup(err?.msg);
                  setLoading(false);
                })
            : setOutletDetailApi(outletId || Id, payload)
                .then((res) => {
                  if (res?.status_code === 1) {
                    deleteFromLocalStorage(DIT_Config.PAGE_NAME);
                    onNext(values);
                    trackEvent(eventName.outletUpdated, {
                      Location: verifiedAddress,
                      "Address Type": res?.data?.addressType,
                      "Outlet name": res?.data?.name,
                      "Shipping Address Line 1":
                        res?.data?.shippingAddressLine1,
                      "Shipping Address Line 2":
                        res?.data?.shippingAddressLine2,
                      Landmark: res?.data?.landMark,
                      "User Type": "old",
                      State: res?.data?.shippingState?.name,
                      "GST Invoice Req": res?.data?.isGstInvoiceRequired,
                      "GST No.": res?.data?.gstNumber,
                      "PAN No.": res?.data?.panNumber,
                      "Legal Entity Name": res?.data?.legalName,
                      "Shop License": res?.data?.licenseAttachment,
                      "Profile Setup Status": 2,
                      City: res?.data?.shippingCity?.name,
                      Pincode: Number(res?.data?.shippingPincode),
                      FSSAI: res?.data?.fssaiAttachment,
                    });
                  } else {
                    showErrorPopup(res?.msg);
                  }
                })
                .catch((err) => showErrorPopup(err?.msg))
                .finally(() => setLoading(false));
        } else {
          postOutletRequest(payload)
            .then((res) => {
              if (res?.status_code === 1) {
                setNewId(res?.data?.id);
                if (hasFiles) {
                  uploadAttachments(res?.data?.id, formData)
                    .then((res) => {
                      if (res?.status_code === 1) {
                        trackEvent(eventName.outletUpdated, {
                          Location: verifiedAddress,
                          "Address Type": res?.data?.addressType,
                          "Outlet name": res?.data?.name,
                          "Shipping Address Line 1":
                            res?.data?.shippingAddressLine1,
                          "Shipping Address Line 2":
                            res?.data?.shippingAddressLine2,
                          Landmark: res?.data?.landMark,
                          "User Type": "old",
                          State: res?.data?.shippingState?.name,
                          "GST Invoice Req": res?.data?.isGstInvoiceRequired,
                          "GST No.": res?.data?.gstNumber,
                          "PAN No.": res?.data?.panNumber,
                          "Legal Entity Name": res?.data?.legalName,
                          "Shop License": res?.data?.licenseAttachment,
                          "Profile Setup Status": 2,
                          City: res?.data?.shippingCity?.name,
                          Pincode: Number(res?.data?.shippingPincode),
                          FSSAI: res?.data?.fssaiAttachment,
                        });
                        deleteFromLocalStorage(DIT_Config.PAGE_NAME);
                        onNext(values);
                      } else {
                        showErrorPopup(res?.msg);
                      }
                    })
                    .catch((err) => showErrorPopup(err?.msg))
                    .finally(() => setLoading(false));
                } else {
                  deleteFromLocalStorage(DIT_Config.PAGE_NAME);
                  onNext(values);
                  setLoading(false);
                }
              } else if (res?.status_code === 0) {
                showErrorPopup(res?.msg);
                setLoading(false);
              }
            })
            .catch((err) =>
              showErrorPopup(err.msg || "An unexpected error occurred")
            )
            .finally(() => setLoading(false));
        }
      };

      if (status === 1) {
        setLoading(true);
        customerOrgDetails(payloadOrg)
          .then((res) => {
            if (res?.status_code === 1) {
              proceedToNext();
            } else {
              showErrorPopup(res?.msg || "Organisation API failed");
            }
          })
          .catch((err) => {
            showErrorPopup(err?.msg || "Organisation API error");
          });
        // .finally(() => setLoading(false));
      } else {
        proceedToNext();
      }
    } catch (err) {
      if (err?.field && err?.message) {
        setFieldError(err.field, err.message);
      } else {
        showErrorPopup();
      }
      setLoading(false);
    } finally {
      // setLoading(false);
    }
  };

  const handleGSTVerification = async (
    gstNumber: string,
    setFieldValue: any
  ) => {
    if (!gstNumber || gstNumber.length !== 15) {
      return;
    }

    setLoading(true);
    try {
      const gstRes = await verifyGSTApi({ gstin: gstNumber });

      if (gstRes?.status_code === 1 && gstRes?.data?.code === "1000") {
        const panNumber = gstNumber.substring(2, 12);
        console.log(gstRes, "(*R(*HROIENFOEFND");

        setFieldValue("pan", panNumber);

        if (gstRes?.data?.gstin_data?.legal_name) {
          setFieldValue("legalName", gstRes?.data?.gstin_data?.legal_name);
        }

        setGstDone(true);
      } else {
        showErrorPopup("Invalid GST Number");
        setFieldValue("pan", "");
        setFieldValue("legalName", "");
      }
    } catch (error) {
      showErrorPopup("Error verifying GST Number");
      setFieldValue("pan", "");
      setFieldValue("legalName", "");
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <Formik
        initialValues={initialValues}
        validationSchema={validationSchema}
        onSubmit={handleSubmit}
        enableReinitialize
      >
        {({ values, setFieldValue, isSubmitting, resetForm }) => (
          <Form>
            <div className={styles["outletLocaitonContainer"]}>
              <div className={styles["heading1"]}>Enter Address</div>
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
                      Business Type<span className={styles["asterisk"]}>*</span>
                    </label>
                    <div
                      className={`${styles["addressTypeList"]} ${styles["businessType"]}`}
                    >
                      {addressTypeb2b?.map((item) => (
                        <button
                          key={item.id}
                          type="button"
                          className={`${styles["addressTypeButton"]} ${
                            values.addressType.toLowerCase() ===
                            String(item.value).toLowerCase()
                              ? styles["active"]
                              : ""
                          }`}
                          onClick={() => {
                            const businessValue = String(
                              item.value
                            ).toLowerCase();
                            setFieldValue("addressType", String(item.value));

                            const horecaTypes = [
                              "restaurant",
                              "hotel",
                              "resort",
                              "cateringbusiness",
                              "otherhoreca",
                              "sweetshop",
                            ];

                            if (horecaTypes.includes(businessValue)) {
                              setFieldValue("addressRestaurant", "3");
                              setAddressRestaurent("3");
                            } else {
                              setFieldValue("addressRestaurant", "");
                              setAddressRestaurent(null);
                            }
                          }}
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
                          <span className={styles["addressFieldContent"]}>
                            {item.label}
                          </span>
                        </button>
                      ))}
                    </div>
                    <FormError name="addressType" />
                  </div>
                  {addressRestaurant === "3" ? (
                    <>
                      <div className={styles["formFieldContainer"]}>
                        <label className={styles["form-label"]}>
                          Outlet Name
                          <span className={styles["asterisk"]}>*</span>
                        </label>
                        <Field
                          type="text"
                          name="outletName"
                          placeholder="Enter Outlet Name"
                          maxLength={100}
                          className={styles["formInput"]}
                        />
                        <FormError name="outletName" />
                      </div>

                      <div className={styles["formFieldContainer"]}>
                        <label className={styles["form-label"]}>
                          Outlet Manager Name
                        </label>
                        <Field
                          type="text"
                          name="managerName"
                          placeholder="Enter Outlet Manager Name"
                          maxLength={100}
                          className={styles["formInput"]}
                        />
                      </div>
                    </>
                  ) : (
                    <>
                      <div className={styles["formFieldContainer"]}>
                        <label className={styles["form-label"]}>
                          Shop Name
                          <span className={styles["asterisk"]}>*</span>
                        </label>
                        <Field
                          type="text"
                          name="shopName"
                          placeholder="Enter Shop Name"
                          maxLength={100}
                          className={styles["formInput"]}
                        />
                        <FormError name="shopName" />
                      </div>

                      <div className={styles["formFieldContainer"]}>
                        <label className={styles["form-label"]}>
                          Shop Manager Name
                        </label>
                        <Field
                          type="text"
                          name="shopManager"
                          placeholder="Enter Shop Manager Name"
                          maxLength={100}
                          className={styles["formInput"]}
                        />
                      </div>
                    </>
                  )}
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
                    <div className={styles["charCounter"]}>
                      Maximum 40 characters allowed (
                      {40 - values.shippingLine1.length} remaining)
                    </div>
                    <FormError name="shippingLine1" />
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
                    value="Landmark"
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
                          name="shippingMobile"
                          placeholder="Enter Phone Number"
                          className={styles["formInput"]}
                          maxLength={10}
                          onKeyPress={(e) => {
                            if (!/[0-9]/.test(e.key)) {
                              e.preventDefault();
                            }

                            if (values?.shippingMobile?.length >= 10) {
                              e.preventDefault();
                            }
                          }}
                        />
                        <FormError name="shippingMobile" />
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
                            setFieldValue(
                              "billingMobile",
                              values.shippingMobile
                            );
                          }
                        }}
                        className={styles["checkboxInput"]}
                      />
                    </label>
                    <p>Is billing address same as shipping address</p>
                  </div>
                  {!values.sameAddress && (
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
                                name="city"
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
                              onKeyPress={(e) => {
                                if (!/[0-9]/.test(e.key)) {
                                  e.preventDefault();
                                }

                                if (values?.billingPincode?.length >= 6) {
                                  e.preventDefault();
                                }
                              }}
                              value={
                                values.sameAddress
                                  ? values.pincode
                                  : values.billingPincode
                              }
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
                                  ? values.shippingMobile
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
                  )}
                </>
              )}
            </div>

            {isLocationVerified && (
              <div className={styles["outletLocaitonContainer"]}>
                <div className={styles["heading1"]}>Enter KYC Details</div>
                <Row>
                  <Col>
                    <div className={styles["formFieldContainer"]}>
                      <label className={styles["form-label"]}>
                        Do you need GST Invoice ?
                      </label>
                      <div className={styles["addressTypeList"]}>
                        {["Yes", "No"].map((option) => (
                          <button
                            key={option}
                            type="button"
                            className={`${styles["addressTypeButton"]} ${
                              values.gstInvoice === option
                                ? styles["active"]
                                : ""
                            }`}
                            onClick={() => setFieldValue("gstInvoice", option)}
                          >
                            <span className={styles["addressFieldContent"]}>
                              {option}
                            </span>
                          </button>
                        ))}
                      </div>
                      <FormError name="gstInvoice" />
                    </div>
                  </Col>
                </Row>

                {values.gstInvoice === "Yes" && (
                  <>
                    <Row className={styles["rowContainer"]} g={2}>
                      <Col md={6} className="mb-3 mb-md-0">
                        <div className={styles["formFieldContainer"]}>
                          <label className={styles["form-label"]}>
                            GST Number
                            <span className={styles["asterisk"]}>*</span>
                          </label>
                          <div className="position-relative">
                            <Field
                              type="text"
                              name="gstNumber"
                              placeholder="Enter GST Number"
                              className={`position-relative ${styles["formInput"]}`}
                              maxLength={15}
                              onChange={(
                                e: React.ChangeEvent<HTMLInputElement>
                              ) => {
                                const newValue = e.target.value.toUpperCase();
                                setFieldValue("gstNumber", newValue);

                                if (newValue.length !== 15) {
                                  setGstDone(false);
                                  setFieldValue("pan", "");
                                  setFieldValue("legalName", "");
                                  setFieldValue("fssai", "");
                                }
                              }}
                              onBlur={(
                                e: React.FocusEvent<HTMLInputElement>
                              ) => {
                                const gstValue = e.target.value;
                                if (gstValue && gstValue.length === 15) {
                                  handleGSTVerification(
                                    gstValue,
                                    setFieldValue
                                  );
                                }
                              }}
                            />
                            {gstDone && (
                              <Image
                                src={getImage("/onboard/doneFile.svg")}
                                alt="done"
                                width={24}
                                height={24}
                                className={`${styles["doneIcon"]} ${
                                  values.gstNumber &&
                                  values.gstNumber.length === 15
                                    ? styles["active"]
                                    : ""
                                }`}
                              />
                            )}
                          </div>
                          <FormError name="gstNumber" />
                        </div>
                      </Col>

                      <Col>
                        <div className={styles["formFieldContainer"]}>
                          <label className={styles["form-label"]}>
                            Pan Number
                            <span className={styles["asterisk"]}>*</span>
                          </label>
                          <Field
                            type="text"
                            name="pan"
                            placeholder="Enter Pan Number"
                            disabled
                            className={`${styles["formInput"]} ${styles["disable"]}`}
                            maxLength={10}
                            readOnly={
                              values.gstNumber && values.gstNumber.length === 15
                            }
                          />
                          <FormError name="pan" />
                        </div>
                      </Col>
                    </Row>

                    <div className={styles["formFieldContainer"]}>
                      <label className={styles["form-label"]}>
                        Legal Entity Name
                        <span className={styles["asterisk"]}>*</span>
                      </label>
                      <Field
                        type="text"
                        name="legalName"
                        placeholder="Enter Legal Entity Name"
                        disabled
                        readOnly={
                          values.gstNumber && values.gstNumber.length === 15
                        }
                        className={`${styles["formInput"]} ${styles["disable"]}`}
                      />
                      <FormError name="legalName" />
                    </div>

                    {addressRestaurant === "3" && (
                      <div className={styles["formFieldContainer"]}>
                        <label className={styles["form-label"]}>
                          FSSAI Number
                        </label>
                        <Field
                          type="text"
                          name="fssai"
                          placeholder="Enter Fssai Number"
                          maxLength={15}
                          className={styles["formInput"]}
                          onKeyPress={(e) => {
                            if (!/[0-9]/.test(e.key)) {
                              e.preventDefault();
                            }

                            if (values?.fssai?.length >= 14) {
                              e.preventDefault();
                            }
                          }}
                        />
                      </div>
                    )}

                    <Row className={styles["rowContainer"]} g={2}>
                      <Col md={6} className="mb-3 mb-md-0">
                        <FileUploadField
                          label="GST Certificate"
                          name="gstImg"
                          setFieldValue={setFieldValue}
                          required={true}
                          initialUrl={formData?.gstAttachment || null}
                        />
                      </Col>

                      <Col md={6}>
                        <FileUploadField
                          label="Pan Card"
                          name="panImg"
                          setFieldValue={setFieldValue}
                          required={true}
                          initialUrl={formData?.panAttachment || null}
                        />
                      </Col>
                    </Row>

                    <Row className={styles["rowContainer"]} g={2}>
                      {addressRestaurant === "3" ? (
                        <Col md={6} className="mb-3 mb-md-0">
                          <FileUploadField
                            label="Fssai Certificate"
                            name="fssaiImg"
                            setFieldValue={setFieldValue}
                            required={false}
                            initialUrl={formData?.fssaiAttachment || null}
                          />
                        </Col>
                      ) : (
                        <Col md={6} className="mb-3 mb-md-0">
                          <FileUploadField
                            label="Shop License"
                            name="shopLicenseImg"
                            setFieldValue={setFieldValue}
                            initialUrl={formData?.licenseAttachment || null}
                          />
                        </Col>
                      )}

                      <Col md={6}>
                        <FileUploadField
                          label="Outlet Photo"
                          name="outletImg"
                          setFieldValue={setFieldValue}
                          required={true}
                          initialUrl={formData?.shopBoardAttachment || null}
                        />
                      </Col>
                    </Row>
                  </>
                )}

                {values.gstInvoice === "No" && (
                  <>
                    {addressRestaurant === "3" && (
                      <div className={styles["formFieldContainer"]}>
                        <label className={styles["form-label"]}>
                          FSSAI Number
                          <span className={styles["asterisk"]}>*</span>
                        </label>
                        <Field
                          type="text"
                          name="fssai"
                          placeholder="Enter Fssai Number"
                          maxLength={15}
                          className={styles["formInput"]}
                          onKeyPress={(e) => {
                            if (!/[0-9]/.test(e.key)) {
                              e.preventDefault();
                            }

                            if (values?.fssai?.length >= 14) {
                              e.preventDefault();
                            }
                          }}
                        />
                        <FormError name="fssai" />
                      </div>
                    )}

                    <Row className={styles["rowContainer"]} g={2}>
                      {addressRestaurant === "3" ? (
                        <Col md={6} className="mb-3 mb-md-0">
                          <FileUploadField
                            label="Fssai Certificate"
                            name="fssaiImg"
                            setFieldValue={setFieldValue}
                            required={true}
                            initialUrl={formData?.fssaiAttachment || null}
                          />
                        </Col>
                      ) : (
                        <>
                          <Col md={6} className="mb-3 mb-md-0">
                            <FileUploadField
                              label="Shop License"
                              name="shopLicenseImg"
                              setFieldValue={setFieldValue}
                              required={false}
                              initialUrl={formData?.licenseAttachment || null}
                            />
                          </Col>
                        </>
                      )}

                      <Col md={6}>
                        <FileUploadField
                          label="Outlet Photo"
                          name="outletImg"
                          setFieldValue={setFieldValue}
                          required={true}
                          initialUrl={formData?.shopBoardAttachment || null}
                        />
                      </Col>
                    </Row>
                  </>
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
                  Save & Continue
                </button>
              </div>
            )}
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
    </>
  );
};

export default FormOutlet;
