"use client";
import React, { useEffect, useState } from "react";
import styles from "./scss/myProfile.module.scss";
import {
  customerOrgDetails,
  GetAllCityByStateIdApi,
  GetAllStateApi,
  getOrgDetails,
  verifyPanApi,
} from "@/api/setting";
import {
  __isMobile,
  getCookie,
  getLocalStorage,
  showErrorPopup,
} from "@/factory/DIT";
import { DIT_Config } from "@/config";
import { useLoading } from "@/factory/genericAssets/Loader/loadingContext";
import TradeCreditBanner from "../tradeCreditBanner";
import DeleteAccountPopUp from "@/components/deleteAccountPopUp";
import { Col, Row } from "react-bootstrap";
import { trackEvent } from "@/factory/webengage/webengage";
import { eventName } from "@/factory/webengage/eventNameConstants";

const MyProfile = ({ bnplData, fetchTradeCredit }) => {
  const [profileData, setProfileData] = useState<any>(null);
  const [editMode, setEditMode] = useState(false);
  const { setLoading } = useLoading();
  const [show, setShow] = useState(false);
  const [formData, setFormData] = useState<any>({});
  const [stateList, setStateList] = useState(null);
  const [cityList, setCityList] = useState(null);
  const [errors, setErrors] = useState<any>({});
  const isMobile = __isMobile();
  const orgId = getCookie(DIT_Config.CUSTOMER_ORG_ID);
  const isB2B = getLocalStorage(DIT_Config.IS_B2B);

  useEffect(() => {
    setLoading(true);
    getOrgDetails(orgId)
      .then((res) => {
        if (res?.status_code === 1) {
          setProfileData(res?.data);
          setFormData(res?.data);
          trackEvent(eventName.businessViewed, {
            "Account Type": isB2B === "true" ? "business" : "individual",
            "Owner Name": res?.data?.name,
            Email: res?.data?.email,
            "PAN No.": res?.data?.panNumber,
            "Address Line 1": res?.data?.address,
            Landmark: res?.data?.landMark,
            Pincode: Number(res?.data?.pinCode),
            state: res?.data?.state?.name,
            city: res?.data?.city?.name,
            "User Type": Boolean(getLocalStorage(DIT_Config.USER_TYPE))
              ? "Old"
              : "New",
          });

          if (res?.data?.stateId) {
            fetchCity(res?.data?.stateId);
          }
        }
      })
      .catch(() => {
        showErrorPopup();
      })
      .finally(() => {
        setLoading(false);
      });
  }, [orgId]);

  useEffect(() => {
    fetchGetAllState();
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

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleEditClick = () => {
    setEditMode(true);
  };

  const getUpdatedFields = (original: any, updated: any) => {
    let changes: any = {};
    Object.keys(updated).forEach((key) => {
      if (updated[key] !== original[key]) {
        changes[key] = updated[key];
      }
    });
    return changes;
  };

  const validateForm = () => {
    const newErrors: any = {};
    const emailRegex =
      /^[a-zA-Z0-9._%+-]+@(?:[a-zA-Z0-9-]+\.){1,2}[a-zA-Z]{2,}$/;
    const panRegex = /^[A-Z]{5}[0-9]{4}[A-Z]{1}$/;
    const pincodeRegex = /^[0-9]{6}$/;

    if (!formData.email || !emailRegex.test(formData.email)) {
      newErrors.email = "Enter a valid email";
    }
    if (formData.panNumber && !panRegex.test(formData.panNumber)) {
      newErrors.panNumber = "Enter a valid PAN number (e.g. ABCDE1234F)";
    }
    if (!formData.stateId) {
      newErrors.stateId = "State is required";
    }
    if (!formData.cityId) {
      newErrors.cityId = "City is required";
    }
    if (formData.pinCode && !pincodeRegex.test(formData.pinCode)) {
      newErrors.pinCode = "Enter a valid 6-digit pincode";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSave = async () => {
    if (!validateForm()) return;

    setLoading(true);

    const payload = {
      ...formData,
      stateId: Number(formData.stateId),
      cityId: Number(formData.cityId),
    };

    const updatedFields = getUpdatedFields(profileData, payload);

    const panChanged = updatedFields.hasOwnProperty("panNumber");

    const proceedToUpdate = () => {
      if (Object.keys(updatedFields).length === 0) {
        setEditMode(false);
        setLoading(false);
        return;
      }

      customerOrgDetails({ id: orgId, ...updatedFields })
        .then((res) => {
          if (res?.status_code === 1) {
            setProfileData({ ...profileData, ...updatedFields });
            trackEvent(eventName.businessUpdated, {
              "Account Type": isB2B === "true" ? "business" : "individual",
              "Owner Name": res?.data?.name,
              Email: res?.data?.email,
              "PAN No.": res?.data?.panNumber,
              "Address Line 1": res?.data?.address,
              Landmark: res?.data?.landMark,
              Pincode: Number(res?.data?.pinCode),
              state: res?.data?.state?.name,
              city: res?.data?.city?.name,
              "User Type": Boolean(getLocalStorage(DIT_Config.USER_TYPE))
                ? "Old"
                : "New",
            });
            if (panChanged) {
              fetchTradeCredit();
            }
          } else {
            showErrorPopup();
          }
        })
        .catch(() => {
          showErrorPopup();
        })
        .finally(() => {
          setEditMode(false);
          setLoading(false);
        });
    };

    if (panChanged) {
      verifyPanApi({ pan_number: formData.panNumber })
        .then((res) => {
          if (!(res?.status_code === 1 && res?.data?.code === "1000")) {
            setErrors((prev: any) => ({
              ...prev,
              panNumber: "PAN verification failed.",
            }));

            setLoading(false);
            return;
          }
          proceedToUpdate();
        })
        .catch(() => {
          showErrorPopup();
          setLoading(false);
        });
    } else {
      proceedToUpdate();
    }
  };

  const handleClose = () => setShow(false);

  return (
    <>
      {!isMobile && isB2B === "true" && (
        <TradeCreditBanner
          formData={formData}
          bnplData={bnplData}
          handleEditClick={handleEditClick}
        />
      )}
      <div className={styles["formContainer"]}>
        {!isMobile && (
          <div className={styles["main-heading"]}>
            <h3 className={styles["profileHeading"]}>
              {isB2B === "true" ? "My Business" : "My Profile"}{" "}
            </h3>

            <div className={styles["btn"]}>
              {/* <div
                className={styles["deleteBtn"]}
                onClick={() => setShow(true)}
              >
                <div>
                  <Image
                    src={getImage("myAccount/myOutlets/deleteIcon.svg")}
                    alt="Delete Icon"
                    width={16}
                    height={16}
                    className={styles["deleteIcon"]}
                  />
                </div>
                <div className={styles["deleteText"]}>Delete Account</div>
              </div> */}
              {!editMode ? (
                <button className={styles["editBtn"]} onClick={handleEditClick}>
                  Edit Details
                </button>
              ) : (
                <button className={styles["editBtn"]} onClick={handleSave}>
                  Save
                </button>
              )}
            </div>
          </div>
        )}

        {isMobile && (
          <div className={styles["btn-container"]}>
            {!editMode ? (
              <button className={styles["editBtn"]} onClick={handleEditClick}>
                Edit Details
              </button>
            ) : (
              <button className={styles["editBtn"]} onClick={handleSave}>
                Save
              </button>
            )}
          </div>
        )}

        {isB2B === "true" && (
          <div className={styles["data-Content"]}>
            <label className={styles["heading"]}>Business Name</label>
            <input
              className={styles["field"]}
              type="text"
              name="businessName"
              value={formData?.businessName || ""}
              onChange={handleChange}
              disabled={!editMode}
            />
          </div>
        )}

        <div className={styles["data-Content"]}>
          <label className={styles["heading"]}>
            {isB2B === "true" ? "Owner Name" : "Full Name"}
          </label>
          <input
            className={styles["field"]}
            type="text"
            name="name"
            value={formData?.name || ""}
            onChange={handleChange}
            disabled={!editMode}
          />
        </div>

        <div className={styles["data-Content"]}>
          <label className={styles["heading"]}>Login Phone Number</label>
          <input
            className={`${styles["field"]} ${styles["disable"]}`}
            type="text"
            name="mobile"
            value={formData?.mobile || ""}
            onChange={handleChange}
            disabled
          />
        </div>

        <div className={styles["data-Content"]}>
          <label className={styles["heading"]}>Email</label>
          <input
            className={styles["field"]}
            type="text"
            name="email"
            value={formData?.email || ""}
            onChange={handleChange}
            disabled={!editMode}
          />
          {errors.email && <p className={styles["errorMsg"]}>{errors.email}</p>}
        </div>

        <div className={styles["data-Content"]}>
          <label className={styles["heading"]}>Address</label>
          <input
            className={styles["field"]}
            type="text"
            name="address"
            value={formData?.address || ""}
            onChange={handleChange}
            disabled={!editMode}
          />
          {/* <p className={styles["charCounter"]}>
            Maximum 100 characters allowed ({100 - formData?.address.length}{" "}
            remaining)
          </p> */}
        </div>
        {/* 
        <div className={styles["data-Content"]}>
          <label className={styles["heading"]}>Billing Address Line 1</label>
          <input
            className={styles["field"]}
            type="text"
            name="billingAddressLine1"
            value={formData?.billingAddressLine1 || ""}
            onChange={handleChange}
            disabled={!editMode}
          />
        </div> */}

        <div className={styles["data-Content"]}>
          <label className={styles["heading"]}>Landmark</label>
          <input
            className={styles["field"]}
            type="text"
            name="landMark"
            value={formData?.landMark || ""}
            onChange={handleChange}
            disabled={!editMode}
          />
        </div>

        {isB2B === "true" && (
          <div className={styles["data-Content"]}>
            <label className={styles["heading"]}>PAN Number</label>
            <input
              className={styles["field"]}
              type="text"
              name="panNumber"
              value={formData?.panNumber || ""}
              onChange={handleChange}
              disabled={!editMode}
            />
            {errors.panNumber && (
              <p className={styles["errorMsg"]}>{errors.panNumber}</p>
            )}
          </div>
        )}

        <Row className={styles["rowContainer"]} g={2}>
          <Col xs={12} md={6} className="mb-3 mb-md-0">
            {stateList?.length > 0 && (
              <div className={styles["formFieldContainer"]}>
                <label className={styles["form-label"]}>State</label>
                <select
                  name="stateId"
                  className={styles["formInput"]}
                  value={formData?.stateId || ""}
                  disabled={!editMode}
                  onChange={(e) => {
                    const selectedStateId = e.target.value;
                    setFormData({
                      ...formData,
                      stateId: selectedStateId,
                      cityId: "",
                    });
                    fetchCity(selectedStateId);
                  }}
                >
                  <option value="">Select State</option>
                  {stateList.map((state) => (
                    <option key={state.id} value={state.id}>
                      {state.name}
                    </option>
                  ))}
                </select>
                {errors.cityId && (
                  <p className={styles["errorMsg"]}>{errors.stateId}</p>
                )}
              </div>
            )}
          </Col>

          <Col xs={12} md={6}>
            {cityList?.length > 0 && (
              <div className={styles["formFieldContainer"]}>
                <label className={styles["form-label"]}>City</label>
                <select
                  name="cityId"
                  className={styles["formInput"]}
                  value={formData?.cityId || ""}
                  disabled={!editMode}
                  onChange={(e) =>
                    setFormData({ ...formData, cityId: e.target.value })
                  }
                >
                  <option value="">Select City</option>
                  {cityList.map((city) => (
                    <option key={city.id} value={city.id}>
                      {city.name}
                    </option>
                  ))}
                </select>
                {errors.cityId && (
                  <p className={styles["errorMsg"]}>{errors.cityId}</p>
                )}
              </div>
            )}
          </Col>
        </Row>

        <div className={styles["data-Content"]}>
          <label className={styles["heading"]}>Pincode</label>
          <input
            className={styles["field"]}
            type="text"
            name="pinCode"
            value={formData?.pinCode || ""}
            onChange={handleChange}
            disabled={!editMode}
            maxLength={6}
          />
          {errors.pinCode && (
            <p className={styles["errorMsg"]}>{errors.pinCode}</p>
          )}
        </div>
      </div>
      {show && (
        <DeleteAccountPopUp
          show={show}
          setShow={setShow}
          handleClose={handleClose}
        />
      )}
    </>
  );
};

export default MyProfile;
