"use client";

import React, { useEffect, useState } from "react";
import styles from "./scss/termsConditions.module.scss";
import { getCMSApi } from "@/api/setting";
import { useLoading } from "@/factory/genericAssets/Loader/loadingContext";
import { showErrorPopup } from "@/factory/DIT";

const TermsConditionPage = () => {
  const [termsCondition, setTermsCondition] = useState(null);
  const { setLoading } = useLoading();
  useEffect(() => {
    setLoading(true);
    getCMSApi({ id: 3 })
      .then((res) => {
        if (res?.status_code === 1) {
          setTermsCondition(res?.data?.discription);
        } else {
          showErrorPopup(res?.message);
          setTermsCondition(null);
        }
      })
      .catch(() => {
        showErrorPopup();
      })
      .finally(() => {
        setLoading(false);
      });
  }, []);
  return (
    <div className={styles["privacyPolicyPageContainer"]}>
      <div
      className={styles["policies"]}
        dangerouslySetInnerHTML={{
         __html: termsCondition || "",
        }}
      ></div>
    </div>
  );
};

export default TermsConditionPage;
