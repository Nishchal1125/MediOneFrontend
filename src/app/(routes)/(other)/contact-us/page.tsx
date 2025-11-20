export const dynamic = "force-dynamic";
import ContactUsPage from "@/components/contactUs";
import styles from "./scss/contact.module.scss";

const ContactUs = () => {
  return (
    <>
      <div className={styles["privacyPolicyContainer"]}>
        <div className={styles["headingContainer"]}>
          <h2 className={styles["privacyPolicy"]}>
            Get in Touch with us Today
          </h2>
          <p className={styles["subHeading"]}>
            Need help? Our support team is ready to guide you every step of the
            way. Experience care that goes beyond medicines. Let&apos;s connect
            and support your well-being
          </p>
        </div>
      </div>
      <div className="DIT_pagecontainer">
        <ContactUsPage />
      </div>
    </>
  );
};
export default ContactUs;
