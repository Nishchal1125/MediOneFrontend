import { Image } from "react-bootstrap";
import styles from "./scss/footer.module.scss";
import { getImage } from "@/factory/DIT";
import Link from "next/link";

const Footer = () => {
  return (
    <div className={styles["footer"]}>
      <div className="container">
        <div className={`row ${styles["footer-content"]}`}>
          {/* Left Section */}
          <div className="col-md-4">
            <div className={styles["footer-left"]}>
              <div className={styles["footer-logo"]}>
                <Image src={getImage("logo.svg")} alt="Deliverit Logo" />
              </div>
              <div className={styles["footer-address"]}>
                <div className={styles["footer-address-heading"]}>Address</div>
                <p>
                  D4, A Block, Panchwathi,
                  <br />   Azadpur, Delhi, 110033, India
                  <br /> CIN: U51909DL2019PTC345520
                </p>
              </div>
            </div>
          </div>

          {/* Right Section */}
          <div className="col-md-8">
            <div className={styles["footer-right"]}>
              <div className={styles["footer-mweb-handle"]}>
                <div className={styles["footer-section"]}>
                  <div className={styles["heading"]}>Know More</div>
                  <ul className={styles["list"]}>
                    <li>
                      <Link href="/about-us">About Us</Link>
                    </li>
                    <li>
                      <Link href="/privacy-policy">Privacy Policy</Link>
                    </li>
                    <li>
                      <Link href="/terms-conditions">Terms of Use</Link>
                    </li>
                    <li>
                      <Link href="/faq">FAQ&apos;s</Link>
                    </li>
                    <li>
                      <Link href="/contact-us">Contact Us</Link>
                    </li>
                  </ul>
                </div>

                <div className={styles["footer-section"]}>
                  <div className={styles["heading"]}>Brands</div>
                  <ul className={styles["list"]}>
                    <li>
                      <Link href="https://uharvest.in/">Urban Harvest</Link>
                    </li>
                    {/* <li>
                    <a href="#">Deliverit</a>
                  </li>
                  <li>
                    <a href="#">Asha Initiative</a>
                  </li> */}
                  </ul>
                </div>
              </div>
              <div className={styles["footer-section"]}>
                <div className={styles["heading"]}>Social</div>
                <div className={styles["social-icons"]}>
                  <Link
                    href="https://www.facebook.com/people/DeliverIt-by-Urban-Harvest/61570014123388/"
                    target="_blank"
                  >
                    <Image src={getImage("footer/fb.svg")} alt="fb Logo" />
                  </Link>
                  <Link
                    href="https://www.instagram.com/deliveritbyurbanharvest/"
                    target="_blank"
                  >
                    <Image
                      src={getImage("footer/insta.svg")}
                      alt="insta Logo"
                    />
                  </Link>
                  <Link
                    href="https://in.linkedin.com/company/deliveritbyuh?trk=public_post_feed-actor-name"
                    target="_blank"
                  >
                    <Image
                      src={getImage("footer/linkedin.svg")}
                      alt="Linkedin Logo"
                    />
                  </Link>
                  <Link
                    href="https://www.youtube.com/@deliveritbyurbanharvest"
                    target="_blank"
                  >
                    <Image src={getImage("footer/Utube.svg")} alt="yt Logo" />
                  </Link>
                </div>
                <div className={styles["payment-icons"]}>
                  <Image src={getImage("footer/visa.svg")} alt="Visa Logo" />
                  <Image
                    src={getImage("footer/mastercard.svg")}
                    alt="mastercard Logo"
                  />
                  <Image
                    src={getImage("footer/maestro.svg")}
                    alt="maestro Logo"
                  />
                  <Image
                    src={getImage("footer/americanexpress.svg")}
                    alt="americanexpress Logo"
                  />
                </div>
                <div className={styles["download-icons"]}>
                  <Link
                    href="https://play.google.com/store/apps/details?id=app.deliverIt&pli=1"
                    target="_blank"
                  >
                    <Image
                      src={getImage("footer/playstore.svg")}
                      alt="playstore Logo"
                    />
                  </Link>
                  <Link
                    href="https://apps.apple.com/in/app/deliverit-by-urban-harvest/id6738718127"
                    target="_blank"
                  >
                    <Image
                      src={getImage("footer/appstore.svg")}
                      alt="appstore Logo"
                    />
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Footer Bottom */}
        <div className={styles["footer-border"]}></div>
        <div className={styles["footer-bottom"]}>
          <div>Need Help? +91 9319729471</div>
          <div>© Organicut Fresh Private Limited. All Rights Reserved.</div>
        </div>
      </div>
    </div>
  );
};

export default Footer;
