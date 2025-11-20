"use client";
import React, { useEffect, useRef, useState } from "react";
import Autocomplete from "react-google-autocomplete";
import { trackEvent } from "@/factory/webengage/webengage";
import { eventName } from "@/factory/webengage/eventNameConstants";
import {
  __isMobile,
  deleteFromLocalStorage,
  getCookie,
  getImage,
  getLocalStorage,
  MAP_API_KEY,
  removeCookie,
  setCookie,
  setLocalStorage,
} from "@/factory/DIT";
import { DIT_Config } from "@/config";
import Modal from "@/factory/genericAssets/Modal/modal";
import OutletList from "../../outletSelection";
import styles from "./scss/locationModal.module.scss";
import dynamic from "next/dynamic";
import LocationRestrictionModal from "../../outletSelection/locationInservicable";
import Image from "next/image";
import { getWarehouseId, homeDataApi } from "@/api/setting";
import { useDataStore } from "@/api/store/store";
import { useLoading } from "@/factory/genericAssets/Loader/loadingContext";

// Dynamically import LeafletGoogleMap to avoid SSR issues
const LeafletGoogleMap = dynamic(() => import("../../LeafletGoogleMap"), {
  ssr: false,
  loading: () => <div>Loading map...</div>
});

type LocationSetModalProps = {
  show: boolean;
  setModalFixed: React.Dispatch<React.SetStateAction<boolean>>;
  locationRestrictionShow: boolean;
  setLocationRestrictionShow: React.Dispatch<React.SetStateAction<boolean>>;
  handleShow: React.Dispatch<React.SetStateAction<boolean>>;
  modalFixed: boolean;
  tempOutlet: any[];
  hideLocationToLoginUser: boolean;
  setHideLocationToLoginUser: React.Dispatch<React.SetStateAction<boolean>>;
  handleClickLocation: (hideLocationToLoginUser, tempOutlet) => void;
  setCurrentLocation: React.Dispatch<React.SetStateAction<string>>;
  setlat: React.Dispatch<React.SetStateAction<string>>;
  setlng: React.Dispatch<React.SetStateAction<string>>;
  lat: string | number;
  long: string | number;
  LocationError: string;
  currentLocation: string;
  outletList: any[];
  handleOutletDeliveryLocation: (data: any) => void;
  setLatLongForNullOutlet: (
    latitude: string,
    longitude: string,
    tempDataOutlt
  ) => void;
};

const LocationSetModal = (props: LocationSetModalProps) => {
  const autocompleteRef = useRef(null);
  const mapApiKey = MAP_API_KEY;
  const { setLoading } = useLoading();
  const isMobile = __isMobile();
  const [loginFirstOutlet, setLoginFirstOutlet] = useState(null);
  const token = getCookie(DIT_Config.TOKEN_NAME);
  const deviceId = getCookie(DIT_Config.DEVICE_ID);
  const b2b = getLocalStorage(DIT_Config.IS_B2B);
  const [tempAddress, setTempAddress] = useState("");
  const { setWarehouseId, setCurrentLocationString } = useDataStore();
  const OrderDelivery = useDataStore((store) => store?.OrderDeliveryType);
  const [tempLocation, setTempLocation] = useState({
    lat: Number(getCookie(DIT_Config.LAT)) || 0,
    lng: Number(getCookie(DIT_Config.LONG)) || 0,
  });
  const warehouseId = useDataStore((store) => store?.WarehouseId);

  useEffect(() => {
    if (props?.tempOutlet?.length > 0) {
      if (
        !props?.tempOutlet?.[0]?.outlet?.shippingLat &&
        !props?.tempOutlet?.[0]?.outlet?.shippingLong
      ) {
        props?.setHideLocationToLoginUser(true);
      } else {
        props?.setHideLocationToLoginUser(false);
      }
    }
  }, [props?.tempOutlet]);

  const nonServicableFallbackCities = (lat, lng) => {
    if (!lat && !lng) return null;
    setTempLocation({ lat: lat, lng: lng });
    if (typeof props.setLocationRestrictionShow === "function")
      props.setLocationRestrictionShow(false);
  };

  const goForCurrentLocation = () => {
    props.handleClickLocation(
      props?.hideLocationToLoginUser,
      props?.tempOutlet
    );
  };

  const fetchHomeAPI = (params) => {
    homeDataApi(params).then((res) => {
      props.setCurrentLocation(tempAddress);
      setCurrentLocationString(tempAddress);
      props?.setHideLocationToLoginUser(false);
      if (props.tempOutlet?.length > 0) {
        props.setLatLongForNullOutlet(
          String(tempLocation?.lat),
          String(tempLocation?.lng),
          props?.tempOutlet
        );
      } else {
        setCookie(DIT_Config.LAT, String(tempLocation?.lat));
        setCookie(DIT_Config.LONG, String(tempLocation?.lng));
        deleteFromLocalStorage(DIT_Config.LAST_OUTLET_SELECTED);
        deleteFromLocalStorage(DIT_Config.OUTLET_NAME);
        deleteFromLocalStorage(DIT_Config.OUTLET_ADDRESS_SELECTED);
        removeCookie(DIT_Config.CUSTOMER_OUTLET_ID);
        removeCookie(DIT_Config.CUSTOMER_ORG_ID);
        trackEvent(eventName.locationEntered, {
          Location: tempAddress,
        });
        props.setlat(String(tempLocation?.lat));
        props.setlng(String(tempLocation?.lng));
      }
      setLoading(false);
      if (typeof props.handleShow === "function") props.handleShow(false);
    });
  };

  const setSelectedLocation = () => {
    if (tempLocation && tempAddress) {
      setLoading(true);
      getWarehouseId({ lat: tempLocation?.lat, long: tempLocation?.lng })
        .then((res) => {
          setWarehouseId(res);
          setCookie(DIT_Config.WAREHOUSE_ID, res?.data?.warehouseId);
          if (
            res.message?.toLowerCase() === DIT_Config.NON_SERVICABLE_MESSAGE &&
            res.status_code === 0
          ) {
            setTempAddress("");
            setTempLocation({ lat: 0, lng: 0 });
            setLoginFirstOutlet(res);
            setLoading(false);
            if (typeof props.setLocationRestrictionShow === "function")
              props.setLocationRestrictionShow(true);
            return;
          }
          if (res?.status_code === 1) {
            const params = {
              deviceId: deviceId,
              delivery_type: OrderDelivery,
              warehouseId: res?.data?.warehouseId,
            };
            setLocalStorage(DIT_Config.WAREHOUSE_ID, res?.data?.warehouseId);
            fetchHomeAPI(params);
          }
        })
        .catch((err) => {
          console.log(err);
          setLoading(false);
        });
    }
  };

  return (
    <Modal
      isOpen={props.show}
      onClose={() => props.handleShow(false)}
      isCenter={false}
      isCloseActive={true}
      backdrop={props.modalFixed ? true : false}
      maxWidthClass="locationModalMaxWidth"
    >
      <div className={`position-relative ${styles["locationModalContent"]}`}>
        <div
          className={
            props.outletList
              ? `${styles["currentLocation_prnt_div"]} ${styles["outlt_list"]}`
              : styles["currentLocation_prnt_div"]
          }
        >
          <div>
            {!props.outletList && props?.hideLocationToLoginUser ? (
              <h2 className={`text-center ${styles["locationTitle"]}`}>
                Select Location
              </h2>
            ) : !token ? (
              <h2 className={`text-center ${styles["locationTitle"]}`}>
                Select Location
              </h2>
            ) : (
              <></>
            )}
          </div>
          {!isMobile && !props.outletList ? (
            <div
              className={styles["curr-locatn"]}
              onClick={() => goForCurrentLocation()}
            >
              Use Current Location
            </div>
          ) : (
            <></>
          )}
        </div>
        {props.outletList ? (
          <h2 className={`text-center ${styles["locationTitle"]}`}>
            {!token || (token && props?.hideLocationToLoginUser)
              ? "Select Location"
              : b2b === "true"
              ? "Select Outlet Location"
              : "Select Address"}
          </h2>
        ) : (
          <></>
        )}
        <div className="row">
          {!token || (token && props?.hideLocationToLoginUser) ? (
            <div className="col-sm-12 col-md-12 col-lg-12">
              <div className="d-block align-items-center gap-2">
                <div className="position-relative">
                  <LeafletGoogleMap
                    tempAddress={tempAddress}
                    setTempAddress={setTempAddress}
                    tempLocation={tempLocation}
                    setTempLocation={setTempLocation}
                  />
                  {isMobile ? (
                    <div
                      className={styles["currntLocatin"]}
                      onClick={() => goForCurrentLocation()}
                    >
                      <Image
                        src={getImage("currentLocation/currentLoc.svg")}
                        width={50}
                        height={50}
                        alt="currnt"
                      />
                    </div>
                  ) : (
                    <></>
                  )}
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
                      apiKey={mapApiKey}
                      name="location"
                      value={tempAddress}
                      ref={autocompleteRef}
                      className="form-control locationInput"
                      placeholder="Enter your location"
                      onChange={() => {
                        if (autocompleteRef.current) {
                          setTempAddress(autocompleteRef.current.value);
                        } else {
                          setTempAddress("");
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
                    <div
                      className={styles["go-location"]}
                      onClick={() => setSelectedLocation()}
                    >
                      <svg
                        width="48"
                        height="48"
                        viewBox="0 0 48 48"
                        fill="none"
                      >
                        <rect
                          width="48"
                          height="48"
                          rx="24"
                          transform="matrix(-1 0 0 1 48 0)"
                          fill="#1C6048"
                        />
                        <path
                          d="M26.9337 22.6669L16.0003 22.6669C15.6225 22.6669 15.3059 22.7947 15.0503 23.0502C14.7948 23.3058 14.667 23.6225 14.667 24.0002C14.667 24.378 14.7948 24.6947 15.0503 24.9502C15.3059 25.2058 15.6225 25.3336 16.0003 25.3336L26.9337 25.3336L23.067 29.2002C22.8225 29.4447 22.7003 29.7558 22.7003 30.1336C22.7003 30.5113 22.8225 30.8225 23.067 31.0669C23.3114 31.3113 23.6225 31.4336 24.0003 31.4336C24.3781 31.4336 24.6892 31.3113 24.9337 31.0669L31.067 24.9336C31.3337 24.6669 31.467 24.3558 31.467 24.0002C31.467 23.6447 31.3337 23.3336 31.067 23.0669L24.9337 16.9336C24.6892 16.6891 24.3781 16.5669 24.0003 16.5669C23.6225 16.5669 23.3114 16.6891 23.067 16.9336C22.8225 17.178 22.7003 17.4891 22.7003 17.8669C22.7003 18.2447 22.8225 18.5558 23.067 18.8002L26.9337 22.6669Z"
                          fill="white"
                        />
                      </svg>
                    </div>
                  </div>
                </div>
              </div>
              {props.LocationError && (
                <p className="text-danger">{props.LocationError}</p>
              )}
            </div>
          ) : (
            <></>
          )}

          {token && !props?.hideLocationToLoginUser ? (
            <div className="col-sm-12">
              <div className="fixedHeightAddressModal">
                <OutletList
                  handleOutletDeliveryLocation={
                    props.handleOutletDeliveryLocation
                  }
                  handleShow={props.handleShow}
                  outletList={props.outletList}
                />
              </div>
            </div>
          ) : (
            <></>
          )}
        </div>
      </div>
      {(loginFirstOutlet?.availableCities ||
        warehouseId?.message?.toLowerCase() ===
          DIT_Config.NON_SERVICABLE_MESSAGE ||
        warehouseId?.availableCities) &&
      props?.locationRestrictionShow ? (
        <LocationRestrictionModal
          show={props?.locationRestrictionShow}
          data={loginFirstOutlet ? loginFirstOutlet : warehouseId}
          setModalFixed={props.setModalFixed}
          currentLocation={tempAddress || props?.currentLocation}
          onClose={props?.setLocationRestrictionShow}
          nonServicableFallbackCities={nonServicableFallbackCities}
        />
      ) : (
        <></>
      )}
    </Modal>
  );
};

export default LocationSetModal;
