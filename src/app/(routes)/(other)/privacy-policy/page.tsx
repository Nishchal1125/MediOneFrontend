export const dynamic = "force-dynamic";
import styles from "./scss/privacyPolicy.module.scss";
import PrivacyPolicyPage from "@/components/PrivacyPolicy";

const PrivacyPolicy = () => {
  return (
    <>
      <div className={styles["privacyPolicyContainer"]}>
        <div className={styles["headingContainer"]}>
          <h2 className={styles["privacyPolicy"]}>Privacy Policy</h2>
        </div>
      </div>
      <div className="DIT_pagecontainer">
        <PrivacyPolicyPage />
      </div>
    </>
  );
};

export default PrivacyPolicy;
