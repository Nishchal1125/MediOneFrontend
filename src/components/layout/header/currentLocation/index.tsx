"use client";
import React, { useEffect, useState } from "react";
import Geocode from "react-geocode";
import { useDataStore } from "@/api/store/store";
import {
  getWarehouseId,
  homeDataApi,
  outletListApi,
  setOutletDetailApi,
} from "@/api/setting";
import styles from "../scss/currentLocation.module.scss";
import { usePathname } from "next/navigation";
import { useGeolocated } from "react-geolocated";
import {
  deleteFromLocalStorage,
  getCookie,
  getLocalStorage,
  MAP_API_KEY,
  removeCookie,
  setCookie,
  setLocalStorage,
  showErrorPopup,
} from "@/factory/DIT";
import { trackEvent } from "@/factory/webengage/webengage";
import { eventName } from "@/factory/webengage/eventNameConstants";
import { DIT_Config } from "@/config";
import { useLoading } from "@/factory/genericAssets/Loader/loadingContext";
import LocationSetModal from "./locationModal";

type CurrentLocationTypeProps = {
  isMobile: boolean;
};

const CurrentLocation = ({ isMobile }: CurrentLocationTypeProps) => {
  const mapApiKey = MAP_API_KEY;
  const pathname = usePathname();
  const { setLoading } = useLoading();
  const deviceId = getCookie(DIT_Config.DEVICE_ID);
  const outletId = getCookie(DIT_Config.CUSTOMER_OUTLET_ID);
  const token = getCookie(DIT_Config.TOKEN_NAME);
  const getLastOutletSelected = getLocalStorage(
    DIT_Config.LAST_OUTLET_SELECTED
  );
  const [outletList, setOutletList] = useState(null);
  const [show, setShow] = useState(false);
  const [tempOutlet, setTempOutlet] = useState([]);
  const [lat, setLat] = useState(getCookie(DIT_Config.LAT));
  const [long, setLong] = useState(getCookie(DIT_Config.LONG));
  const [currentLocation, setCurrentLocation] = useState("");
  const [hideLocationToLoginUser, setHideLocationToLoginUser] = useState(null);
  const [locationRestrictionShow, setLocationRestrictionShow] = useState(false);
  const [LocationError, setLocationError] = useState("");
  const [modalFixed, setModalFixed] = useState(false);
  const { fetchLatLong, setWarehouseId, setCurrentLocationString } =
    useDataStore();
  const warehouseId = useDataStore((store) => store?.WarehouseId);
  const OrderDelivery = useDataStore((store) => store?.OrderDeliveryType);
  const quickDeliveryConfig = useDataStore(
    (store) => store?.quickDeliveryConfiguration
  );
  const CurrentLocationString = useDataStore(
    (store) => store?.CurrentLocationString
  );
  const { coords, isGeolocationAvailable, isGeolocationEnabled } =
    useGeolocated({
      positionOptions: {
        enableHighAccuracy: true,
      },
      userDecisionTimeout: 5000,
    });

  if (!isGeolocationAvailable || !isGeolocationEnabled) {
    setLoading(false);
    // setShow(true);
    // setModalFixed(true);
    //todo: open location popup here when geolocation is not available or enabled and discuss what to do in this case
    // here in this case the user actually denied to access the location
  }

  // Fetch location details if coordinates are available and the user is not logged in
  useEffect(() => {
    if (!token && coords) {
      if (lat && long) {
        fetchLocation(Number(lat), Number(long));
        fetchWarehouseId(Number(lat), Number(long));
      } else {
        fetchLocation(coords.latitude, coords.longitude);
        fetchWarehouseId(coords.latitude, coords.longitude);
      }
    }
  }, [coords, token, lat, long]);

  // whether the user is logged in or not logged in this will get triggered each time the lat and long gets updated.
  useEffect(() => {
    if (lat && long && token && !outletId) {
      fetchLocation(Number(lat), Number(long));
    }
  }, [lat, long, token, outletId]);

  useEffect(() => {
    if (token && lat && long) fetchWarehouseId(Number(lat), Number(long));
  }, [lat, long, token]);

  // when the user logs in and no last outlet has been selected
  useEffect(() => {
    if (!getLastOutletSelected && token) {
      setShow(true);
      setModalFixed(true);
    }
  }, [lat, long, token]);

  // case where the user logs in or logged in
  useEffect(() => {
    if (token) outletListApiCall();
  }, [token]);

  // special case for location non servicable
  useEffect(() => {
    if (
      warehouseId?.message?.toLowerCase() ===
        DIT_Config.NON_SERVICABLE_MESSAGE &&
      warehouseId?.status_code === 0 &&
      !token
    ) {
      setShow(true);
      setLocationRestrictionShow(true);
    }
  }, [warehouseId?.message]);

  // case when user re-logs in
  useEffect(() => {
    if (getLastOutletSelected && outletList?.length && token) {
      setModalFixed(false);
      const lastOutlet = outletList.find(
        (o) => o?.outlet?.id === Number(getLastOutletSelected)
      );
      if (lastOutlet?.outlet) setOutletTextState(lastOutlet.outlet);
      else {
        setShow(true);
        setModalFixed(true);
      }
    }
  }, [getLastOutletSelected, outletList]);

  const fetchWarehouseId = (latitude: number, longitude: number) => {
    setLoading(true);
    getWarehouseId({
      lat: latitude,
      long: longitude,
    })
      .then((res) => {
        if (
          res?.status_code === 0 &&
          res?.message?.toLowerCase() === DIT_Config.NON_SERVICABLE_MESSAGE
        )
          setWarehouseId(res);
        setLocalStorage(DIT_Config.WAREHOUSE_ID, res?.data?.warehouseId);
        setCookie(DIT_Config.WAREHOUSE_ID, res?.data?.warehouseId);
        if (res.status_code === 1) {
          setLocalStorage(DIT_Config.WAREHOUSE_ID, res?.data?.warehouseId);
          setWarehouseId(res);
          setCookie(DIT_Config.WAREHOUSE_ID, res?.data?.warehouseId);
        }
      })
      .catch(() => showErrorPopup())
      .finally(() => {
        setLoading(false);
      });
  };

  // core method to fetch the location of the user on the basis of latitude and longitude
  const fetchLocation = (latitude: number, longitude: number) => {
    setLoading(true);
    if (
      isGeolocationAvailable &&
      isGeolocationEnabled &&
      latitude &&
      longitude
    ) {
      Geocode.setApiKey(mapApiKey);
      Geocode.fromLatLng(latitude, longitude).then(
        (response: { results: any[] }) => {
          const address = response.results[0];
          fetchLatLong({ lat: latitude, lng: longitude });
          setLat(String(latitude));
          setLong(String(longitude));
          setCookie(DIT_Config.LAT, String(latitude));
          setCookie(DIT_Config.LONG, String(longitude));
          setCurrentLocation(address?.formatted_address);
          setCurrentLocationString(address?.formatted_address);
          setLoading(false);
        },
        (error: unknown) => {
          setLoading(false);
          console.error("Geocoding Error:", error);
        }
      );
    } else setLoading(false);
  };

  const handleDeliveryLocation = () => {
    setShow(true);
    // trackEvent(eventName.deliveryLocationClicked, {});
  };

  const outletListApiCall = () => {
    setLoading(true);
    outletListApi()
      .then((res) => {
        if (res?.status_code === 1) {
          setCookie(DIT_Config.CUSTOMER_ORG_NAME, res?.data?.orgName);
          const outletUserMapper = res?.data?.customerOutletUserMappers;
          if (outletUserMapper.length > 0) {
            setLocalStorage(DIT_Config.IS_B2B, res?.data?.isb2b);
            setLocalStorage(
              DIT_Config.ACCOUNT_MANAGER_ID,
              res?.data?.accountManagerId
            );
            setLocalStorage(
              DIT_Config.ORG_DETAIL_REQUIRED,
              res?.data?.businessDetailsRequired
            );
            if (outletUserMapper.length > 1) {
              setOutletList(outletUserMapper);
            } else {
              const findAnyOutletWithLatLong = outletUserMapper.find(
                (itm) => itm?.outlet?.shippingLat && itm?.outlet?.shippingLong
              );
              if (findAnyOutletWithLatLong?.outlet) {
                setOutletList(outletUserMapper);
                setOutletTextState(findAnyOutletWithLatLong?.outlet);
              } else {
                setTempOutlet(outletUserMapper);
                setShow(true);
                setModalFixed(true);
              }
            }
          } else showErrorPopup("No outlet found. Please contact support.");
        } else showErrorPopup();
      })
      .catch((err) => {
        console.log(err);
        showErrorPopup();
      })
      .finally(() => {
        setLoading(false);
      });
  };

  const setLatLongForNullOutlet = (
    latitude: string,
    longitude: string,
    tempDataOutlt
  ) => {
    const outletId =
      getCookie(DIT_Config.CUSTOMER_OUTLET_ID) ||
      tempDataOutlt?.[0]?.outlet?.id;
    let params = {
      shippingLat: latitude || null,
      shippingLong: longitude || null,
    };
    setOutletDetailApi(outletId, params).then((res) => {
      if (res?.status_code === 1) {
        setTempOutlet([]);
        setHideLocationToLoginUser(false);
        outletListApiCall();
      } else showErrorPopup(res.message);
    });
  };

  const handleClickLocation = (tempOutlt, tempDataOutlt) => {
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
              setShow(true);
              setLoading(false);
              return;
            }
            // else {
            //   setLoading(false);
            //   setShow(false);
            // }
          }
          // Use Geocode API to get the address
          Geocode.setApiKey(mapApiKey);
          Geocode.fromLatLng(latitude, longitude).then(
            (response) => {
              const address = response.results[0];
              getWarehouseId({ lat: latitude, long: longitude })
                .then((res) => {
                  setWarehouseId(res);
                  setLocalStorage(
                    DIT_Config.WAREHOUSE_ID,
                    res?.data?.warehouseId
                  );
                  setCookie(DIT_Config.WAREHOUSE_ID, res?.data?.warehouseId);
                  if (
                    res?.status_code === 0 &&
                    res?.message?.toLowerCase() ===
                      DIT_Config.NON_SERVICABLE_MESSAGE
                  ) {
                    setLocationRestrictionShow(true);
                    setModalFixed(true);
                    setShow(true);
                    setLoading(false);
                  }
                  if (res?.status_code === 1) {
                    const params = {
                      deviceId: deviceId,
                      delivery_type: OrderDelivery,
                      warehouseId: res?.data?.warehouseId,
                    };
                    homeDataApi(params).then((res) => {
                      setCurrentLocation(`${address?.formatted_address}`);
                      setCurrentLocationString(`${address?.formatted_address}`);
                      if (tempOutlt) {
                        setLatLongForNullOutlet(
                          String(latitude),
                          String(longitude),
                          tempDataOutlt
                        );
                      }
                      setCookie(DIT_Config.LAT, String(latitude));
                      setCookie(DIT_Config.LONG, String(longitude));
                      deleteFromLocalStorage(DIT_Config.LAST_OUTLET_SELECTED);
                      deleteFromLocalStorage(
                        DIT_Config.OUTLET_ADDRESS_SELECTED
                      );
                      deleteFromLocalStorage(DIT_Config.OUTLET_NAME);
                      removeCookie(DIT_Config.CUSTOMER_OUTLET_ID);
                      setLat(String(latitude));
                      setLong(String(longitude));
                      setLocationError("");
                      setShow(false);
                      setLoading(false);
                    });
                    // trackEvent(eventName.currentLocationClicked, {
                    //   Location: address?.formatted_address,
                    //   "Error Message": "",
                    // });
                  }
                })
                .catch((err) => {
                  console.log(err);
                  setLoading(false);
                });
            },
            (error) => {
              console.error("Error fetching address:", error);
            }
          );
        },
        (error) => {
          console.error("Error getting location:", error);
          setLocationError("Please allow your location.");
          removeCookie(DIT_Config.LAT);
          removeCookie(DIT_Config.LONG);
        },
        {
          enableHighAccuracy: true,
          timeout: 5000,
          maximumAge: 0,
        }
      );
    } else {
      alert("Geolocation is not supported by this browser.");
    }
  };

  const setOutletTextState = (wrappr) => {
    setCookie(DIT_Config.LAT, wrappr.shippingLat);
    setCookie(DIT_Config.LONG, wrappr.shippingLong);
    setCookie(DIT_Config.CUSTOMER_OUTLET_ID, wrappr.id);
    setCookie(DIT_Config.CUSTOMER_TYPE_ID, wrappr.customerTypeId);
    setCookie(DIT_Config.CUSTOMER_ORG_ID, wrappr.customerOrgId);
    setCookie(DIT_Config.CUSTOMER_OUTLET_NAME, wrappr?.name);
    const addressline = [
      wrappr.shippingAddressLine1,
      wrappr.shippingAddressLine2,
      wrappr.shippingCity?.name,
      wrappr.shippingState?.name,
      wrappr.shippingPincode,
      wrappr.shippingCountry?.name,
    ]
      .filter(Boolean)
      .join(", ");
    setLocalStorage(DIT_Config.LAST_OUTLET_SELECTED, wrappr.id);
    setLocalStorage(
      DIT_Config.PREFERRED_DELIVERY_SLOT,
      wrappr?.prefferableDeliverySlot?.id
    );
    setLocalStorage(DIT_Config.OUTLET_NAME, wrappr.name);
    setLocalStorage(DIT_Config.OUTLET_ADDRESS_SELECTED, addressline);
    setCurrentLocation(addressline);
    setCurrentLocationString(addressline);
    fetchLatLong({ lat: wrappr.shippingLat, lng: wrappr.shippingLong });
    // if (wrappr.shippingLat && wrappr.shippingLong) setShow(true);
    setLat(wrappr.shippingLat);
    setLong(wrappr.shippingLong);
  };

  const handleOutletDeliveryLocation = (data: any) => {
    setOutletTextState(data);
    // trackEvent(eventName.deliveryOutletClicked, {});
  };

  // const fetchWarehouseId = (latitude: number, longitude: number) => {
  //   setLoading(true);
  //   getWarehouseId({
  //     lat: latitude,
  //     long: longitude,
  //   })
  //     .then((res) => {
  //       if (res.status_code === 1)
  //         // setLocalStorage(DIT_Config.WAREHOUSE_ID, res?.data?.warehouseId);
  //         setWarehouseId(res?.data?.warehouseId);
  //     })
  //     .catch(() => showErrorPopup())
  //     .finally(() => {
  //       setLoading(false);
  //     });
  // };

  return (
    <>
      <div
        className={`${styles["currectLocaBox"]} ${
          pathname?.includes("prd") ? "w-100" : ""
        }`}
        onClick={handleDeliveryLocation}
      >
        <div className="d-flex gap-2 align-items-center">
          <div className={`mb-0 text-nowrap ${styles["deliveryBy"]}`}>
            {OrderDelivery === 2
              ? `Delivery in ${quickDeliveryConfig?.data?.quickDelivery?.delivery_time_tat}`
              : "Delivery by Tomorrow"}
          </div>
          {!isMobile ? (
            <div>
              <svg width="12" height="7" viewBox="0 0 12 7" fill="none">
                <path
                  d="M6.59168 4.16808C6.51421 4.24619 6.42204 4.30819 6.32049 4.35049C6.21894 4.3928 6.11002 4.41458 6.00001 4.41458C5.89 4.41458 5.78108 4.3928 5.67953 4.35049C5.57798 4.30819 5.48581 4.24619 5.40834 4.16808L1.59168 0.343085C1.51421 0.264978 1.42204 0.202982 1.32049 0.160675C1.21894 0.118368 1.11002 0.0965867 1.00001 0.0965867C0.889999 0.0965867 0.781078 0.118368 0.679528 0.160675C0.577979 0.202982 0.485812 0.264978 0.408342 0.343085C0.253133 0.499221 0.166015 0.710431 0.166015 0.930585C0.166015 1.15074 0.253133 1.36195 0.408342 1.51809L4.23334 5.34309C4.70209 5.81125 5.33751 6.07422 6.00001 6.07422C6.66251 6.07422 7.29792 5.81125 7.76668 5.34309L11.5917 1.51808C11.7456 1.36287 11.8324 1.15337 11.8333 0.934751C11.834 0.825079 11.813 0.71636 11.7715 0.614829C11.73 0.513298 11.6689 0.420951 11.5917 0.343085C11.5142 0.264978 11.422 0.202982 11.3205 0.160675C11.2189 0.118367 11.11 0.0965862 11 0.0965862C10.89 0.0965862 10.7811 0.118367 10.6795 0.160675C10.578 0.202982 10.4858 0.264978 10.4083 0.343085L6.59168 4.16808Z"
                  fill="#111111"
                />
              </svg>
            </div>
          ) : (
            <></>
          )}
        </div>
        <div className={`d-flex gap-1 ${styles["outletAddrs"]}`}>
          <div className="d-flex">
            <svg width="16" height="17" viewBox="0 0 16 17" fill="none">
              <g clipPath="url(#clip0_3448_3846)">
                <path
                  d="M7.99968 4.5C7.47226 4.5 6.95669 4.6564 6.51816 4.94941C6.07962 5.24243 5.73783 5.65891 5.536 6.14618C5.33416 6.63345 5.28135 7.16962 5.38425 7.68691C5.48714 8.20419 5.74112 8.67935 6.11406 9.05229C6.487 9.42523 6.96215 9.6792 7.47943 9.78209C7.99672 9.88499 8.5329 9.83218 9.02017 9.63035C9.50743 9.42851 9.92391 9.08672 10.2169 8.64819C10.5099 8.20966 10.6663 7.69408 10.6663 7.16667C10.6663 6.45942 10.3854 5.78115 9.88529 5.28105C9.3852 4.78095 8.70692 4.5 7.99968 4.5ZM7.99968 8.5C7.73597 8.5 7.47818 8.4218 7.25892 8.27529C7.03965 8.12878 6.86875 7.92055 6.76784 7.67691C6.66692 7.43328 6.64052 7.16519 6.69196 6.90655C6.74341 6.64791 6.8704 6.41033 7.05687 6.22386C7.24334 6.03739 7.48091 5.9104 7.73956 5.85895C7.9982 5.80751 8.26629 5.83391 8.50992 5.93483C8.75356 6.03574 8.96179 6.20664 9.1083 6.42591C9.25481 6.64517 9.33301 6.90296 9.33301 7.16667C9.33301 7.52029 9.19253 7.85943 8.94248 8.10948C8.69244 8.35952 8.3533 8.5 7.99968 8.5Z"
                  fill="#1C6048"
                />
                <path
                  d="M8.00021 16.5013C7.43884 16.5042 6.88495 16.3725 6.38492 16.1174C5.88489 15.8622 5.45327 15.4909 5.12621 15.0347C2.58554 11.53 1.29688 8.89533 1.29688 7.20333C1.29688 5.4255 2.00312 3.72048 3.26024 2.46336C4.51735 1.20624 6.22237 0.5 8.00021 0.5C9.77804 0.5 11.4831 1.20624 12.7402 2.46336C13.9973 3.72048 14.7035 5.4255 14.7035 7.20333C14.7035 8.89533 13.4149 11.53 10.8742 15.0347C10.5471 15.4909 10.1155 15.8622 9.6155 16.1174C9.11547 16.3725 8.56158 16.5042 8.00021 16.5013ZM8.00021 1.95533C6.60849 1.95692 5.27422 2.51048 4.29012 3.49458C3.30603 4.47868 2.75246 5.81294 2.75087 7.20467C2.75087 8.54467 4.01287 11.0227 6.30354 14.182C6.498 14.4499 6.75312 14.6679 7.04802 14.8182C7.34291 14.9685 7.66921 15.0469 8.00021 15.0469C8.33121 15.0469 8.6575 14.9685 8.9524 14.8182C9.24729 14.6679 9.50241 14.4499 9.69687 14.182C11.9875 11.0227 13.2495 8.54467 13.2495 7.20467C13.248 5.81294 12.6944 4.47868 11.7103 3.49458C10.7262 2.51048 9.39193 1.95692 8.00021 1.95533Z"
                  fill="#1C6048"
                />
              </g>
              <defs>
                <clipPath id="clip0_3448_3846">
                  <rect
                    width="16"
                    height="16"
                    fill="white"
                    transform="translate(0 0.5)"
                  />
                </clipPath>
              </defs>
            </svg>
          </div>
          <p
            className={`mb-0 ${styles["line1-clamp"]}`}
            onClick={() =>
              token &&
              trackEvent(eventName.changeOutlet, {
                origin: "header",
              })
            }
          >
            {currentLocation
              ? CurrentLocationString || currentLocation
              : token
              ? tempOutlet?.length === 1
                ? "Select Location"
                : "Select Outlet"
              : "Select Location"}{" "}
          </p>
        </div>
      </div>

      {show && (
        <LocationSetModal
          show={show}
          handleShow={setShow}
          modalFixed={modalFixed}
          setModalFixed={setModalFixed}
          handleClickLocation={handleClickLocation}
          setCurrentLocation={setCurrentLocation}
          currentLocation={currentLocation}
          setlat={setLat}
          setlng={setLong}
          lat={lat}
          long={long}
          tempOutlet={tempOutlet}
          locationRestrictionShow={locationRestrictionShow}
          setHideLocationToLoginUser={setHideLocationToLoginUser}
          hideLocationToLoginUser={hideLocationToLoginUser}
          setLocationRestrictionShow={setLocationRestrictionShow}
          outletList={outletList}
          handleOutletDeliveryLocation={handleOutletDeliveryLocation}
          LocationError={LocationError}
          setLatLongForNullOutlet={setLatLongForNullOutlet}
        />
      )}
    </>
  );
};

export default CurrentLocation;
