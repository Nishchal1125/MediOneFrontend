export const dynamic = "force-dynamic";
import styles from "./scss/faq.module.scss";
import FaqPageData from "@/components/FAQ";

const FAQPage = () => {
  return (
    <>
      <div className={styles["privacyPolicyContainer"]}>
        <div className={styles["headingContainer"]}>
          <h2 className={styles["privacyPolicy"]}>FAQ&rsquo;s</h2>
        </div>
      </div>
      <div className="DIT_pagecontainer">
        <FaqPageData />
      </div>
    </>
  );
};

export default FAQPage;
