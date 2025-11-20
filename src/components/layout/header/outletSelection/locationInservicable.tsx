import { getImage } from "@/factory/DIT";
import Image from "next/image";
import React, { useEffect } from "react";
import styles from "./scss/locationInservicable.module.scss";
import { Modal } from "react-bootstrap";
import { trackEvent } from "@/factory/webengage/webengage";
import { eventName } from "@/factory/webengage/eventNameConstants";

const LocationRestrictionModal = ({
  show,
  onClose,
  currentLocation,
  data,
  setModalFixed,
  nonServicableFallbackCities,
}) => {
  useEffect(() => {
    setModalFixed(true);
  }, []);

  return (
    <Modal show={show} onHide={() => onClose(false)} centered>
      <Modal.Body>
        <div className={`text-danger text-center`}>
          <Image
            src={getImage("/currentLocation/nonServicable.svg")}
            alt=""
            width={100}
            height={150}
            className="position-relative object-fit-contain"
          />
          <p className={styles["non-servicable-text"]}>
            Sorry, we are not serviceable at:
          </p>
          <p className={styles["non-servicable-locatin"]}>{currentLocation}</p>
        </div>
        {data?.availableCities?.length > 0 ? (
          <div className="d-flex flex-column justify-content-center align-items-center mt-4">
            <p className={styles["static-supp-txt"]}>We are available in</p>
            <div className={styles["cities-list"]}>
              {data?.availableCities?.map((itm, inx) => {
                return (
                  <div
                    className={styles["cities-card"]}
                    key={inx}
                    onClick={() => {
                      nonServicableFallbackCities(
                        itm.defaultLat,
                        itm.defaultLong
                        // itm.name
                      );
                      trackEvent(eventName.nonServiceable, {
                        "Popup Viewed": "not_serviceable_popup",
                        "Popup City Selected": itm.name,
                        "Location Given": currentLocation,
                        "Location Serviceable": "No",
                      });
                    }}
                  >
                    {itm.icon && (
                      <div>
                        <Image
                          src={itm.icon}
                          alt="city-icon"
                          fill
                          className="position-relative"
                        />
                      </div>
                    )}
                    <div className={styles["city-name"]}>{itm.name}</div>
                  </div>
                );
              })}
            </div>
          </div>
        ) : (
          <></>
        )}
      </Modal.Body>
    </Modal>
  );
};

export default LocationRestrictionModal;
