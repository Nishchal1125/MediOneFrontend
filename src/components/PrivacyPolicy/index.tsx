"use client";
import { getCMSApi } from "@/api/setting";
import { showErrorPopup } from "@/factory/DIT";
import { useLoading } from "@/factory/genericAssets/Loader/loadingContext";
import React, { useEffect, useState } from "react";
import styles from "./scss/privacyPolicyPage.module.scss";

const PrivacyPolicyPage = () => {
  const { setLoading } = useLoading();
  const [policy, setPolicy] = useState();

  useEffect(() => {
    setLoading(true);
    getCMSApi({ id: 2 })
      .then((res) => {
        if (res?.status_code === 1) {
          setPolicy(res?.data?.discription);
        } else setPolicy(null);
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
          __html: policy || "",
        }}
      ></div>
    </div>
  );
};

export default PrivacyPolicyPage;
