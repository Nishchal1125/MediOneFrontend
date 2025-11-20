export const dynamic = "force-dynamic";

import AboutUsPage from "@/components/aboutUs";
import styles from "./scss/about.module.scss"

const AboutUs = () => {
  return (
    <>
      <div className={styles["privacyPolicyContainer"]}>
        <div className={styles["headingContainer"]}>
          <h2 className={styles["privacyPolicy"]}>
            About Us
          </h2>
        </div>
      </div>
      <div className="DIT_pagecontainer">
        <AboutUsPage />
      </div>
    </>
  );
};

export default AboutUs;
