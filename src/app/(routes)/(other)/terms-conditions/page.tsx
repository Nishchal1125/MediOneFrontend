export const dynamic = "force-dynamic";
import TermsConditionPage from "@/components/Terms&Conditions";
import styles from "./scss/termsConditions.module.scss";

const TermsConditions = () => {
  return (
    <>
      <div className={styles["privacyPolicyContainer"]}>
        <div className={styles["headingContainer"]}>
          <h2 className={styles["privacyPolicy"]}>Terms & Conditions</h2>
        </div>
      </div>
      <div className="DIT_pagecontainer">
        <TermsConditionPage />
      </div>
    </>
  );
};

export default TermsConditions;
