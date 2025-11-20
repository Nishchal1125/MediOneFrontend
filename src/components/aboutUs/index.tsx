"use client";
import Image from "next/image";
import styles from "./scss/aboutUs.module.scss";
import { __isMobile, getImage } from "@/factory/DIT";
import Link from "next/link";

const AboutUsPage = () => {
  const isMobile = __isMobile();

  const deliverItems = [
    {
      img: "/aboutUs/vegetables.svg",
      title: "Fruits & Vegetables",
      desc: "Daily-harvested, farm-fresh produce from Urban Harvest",
    },
    {
      img: "/aboutUs/horeca.svg",
      title: "HoReCa & Kitchen Essentials",
      desc: "Everything chefs need, from prep to plating",
    },
    {
      img: "/aboutUs/shop.svg",
      title: "Retail & General Trade Supplies",
      desc: "Stock made simple for stores and outlets",
    },
    {
      img: "/aboutUs/office.svg",
      title: "Office Pantry & Supplies",
      desc: "Beverages, snacks, stationery & more for productive teams",
    },
    {
      img: "/aboutUs/packaging.svg",
      title: "Custom Packaging & Disposables",
      desc: "Tailored solutions for every service style",
    },
    {
      img: "/aboutUs/sauces.svg",
      title: "Masalas, Sauces, Oils, Pulses & Essentials",
      desc: "The backbone of every great kitchen",
    },
    {
      img: "/aboutUs/cleaning.svg",
      title: "Housekeeping & Cleaning Supplies",
      desc: "Keep operations spotless and stress-free",
    },
    {
      img: "/aboutUs/bakery.svg",
      title: "Bakery & Chocolates",
      desc: "From everyday bakes to indulgent treats",
    },
    {
      img: "/aboutUs/nuts.svg",
      title: "Dairy, Dry Fruits & Nuts",
      desc: "Consistent quality, trusted by professionals",
    },
    {
      img: "/aboutUs/canned.svg",
      title: "Canned & Imported Items",
      desc: "Global flavours, made accessible",
    },
  ];

  const features = [
    {
      img: "/aboutUs/delivery.svg",
      title: "4-Hour Delivery",
      desc: "Because in food service, waiting isn’t an option. We get your supplies to you faster than the prep line heats up.",
    },
    {
      img: "/aboutUs/temprature.svg",
      title: "Temperature-Controlled Logistics",
      desc: "From leafy greens to dairy, everything stays in perfect condition, no matter the weather outside.",
    },
    {
      img: "/aboutUs/ev.svg",
      title: "EV Fleet & Green Deliveries",
      desc: "Every delivery to you is one step closer to a greener tomorrow.",
    },
    {
      img: "/aboutUs/infinite.svg",
      title: "20+ Categories, 2500+ SKUs",
      desc: "One platform, endless options — from pantry basics to premium imports, it’s all just a click away.",
    },
    {
      img: "/aboutUs/quality.svg",
      title: "Quality & Consistency",
      desc: "Every product is carefully sourced, checked, and packed, so what reaches your kitchen meets the standards you promise your customers.",
    },
    {
      img: "/aboutUs/trust.svg",
      title: "Trusted Across Sectors",
      desc: "From cafés and hotels to offices and retail stores, thousands already count on Delivert — and growing every day.",
    },
  ];

  return (
    <>
      <div className={styles["contactContainer"]}>
        <div className={styles["img-space"]}>
          {isMobile ? (
            <Image
              src={getImage("/aboutUs/about_img_mobile.png")}
              alt=""
              width={328}
              height={113}
            />
          ) : (
            <Image
              src={getImage("/aboutUs/newAboutUS.png")}
              alt=""
              width={1000}
              height={372}
            />
          )}
        </div>
        <div className={styles["first"]}>
          <div className={styles["firstCntr"]}>
            <div className={styles["question"]}>
              What is Deliverit by Urban Harvest?
            </div>
            <div className={styles["answer"]}>
              <p>
                What if your business never had to juggle multiple vendors
                again? With DeliverIt, you get one trusted partner for
                everything - from farm-fresh fruits & vegetables to FMCG,
                kitchenware & appliances, beverages, pantry items, cleaning
                essentials, office supplies, customized packaging, and
                disposables.Backed by the trusted legacy of Urban Harvest, We
                are far from being just an ordinary supplier; rather, we are
                complete B2B supply partners. With 20+ product categories, 2500+
                SKUs, temperature-controlled logistics, and sustainable
                EV-powered deliveries, we make procurement simpler, fresher, and
                more reliable.
              </p>
              <p>
                DeliverIt is built to save your time, reduce complexity, and
                keep your operations running smoothly - so you can focus on
                serving your customers the very best.
              </p>
            </div>
          </div>

          <div className={styles["firstCntr"]}>
            <div className={styles["question"]}>Our Story</div>
            <div className={styles["answer"]}>
              <p>
                Founded in 2024, DeliverIt by Urban Harvest is a wholly-owned
                subsidiary of Organicut Fresh Pvt. Ltd., built on over 6 years+
                of experience in serving B2B customers across India. Our journey
                began with a simple goal - to make procurement effortless for
                professional kitchens and institutions that run on consistency
                and quality. From cut fruits & vegetables, ready-to-serve
                salads, frozen items, chutneys & dips to an ever-expanding range
                of essentials, every product is curated to meet the real demands
                of professional kitchens.
              </p>
            </div>
          </div>
        </div>

        <div className={`${styles["mapContent"]} col-lg-12`}>
          <div className={`${styles["content"]} col-lg-4`}>
            <Image
              src={getImage("/aboutUs/earth.svg")}
              alt=""
              width={isMobile ? 77 : 150}
              height={isMobile ? 80 : 150}
            />
            <div className={styles["heading1"]}>
              <p>Our Reach</p>
            </div>
            <div>
              <p className={styles["subhead"]}>
                Our goal is simple: to change the way businesses in India source
                their supplies. At DeliverIt, we’re building a future where
                procurement is smarter, faster, fresher, and greener. With
                technology-driven convenience, a wide catalogue, and
                eco-friendly logistics, we’re here to empower businesses across
                industries.
              </p>
            </div>
          </div>
          <div className={`${styles["content"]} col-lg-4`}>
            <Image
              src={getImage("/aboutUs/aim.svg")}
              alt=""
              width={isMobile ? 132 : 150}
              height={isMobile ? 80 : 150}
            />
            <div className={styles["heading1"]}>
              <p>Our Mission</p>
            </div>
            <div>
              <p className={styles["subhead"]}>
                From kitchens to offices, we’re never too far. DeliverIt
                currently serves Delhi, Noida, Gurugram, Bengaluru, Jaipur, and
                Ahmedabad and we’re expanding quickly across India. With a
                strong citywide network, we make sure your essentials reach you
                on time, whether you run a hotel kitchen, retail outlet, or
                corporate office.,
              </p>
            </div>
          </div>
          <div className={`${styles["content"]} col-lg-4`}>
            <Image
              src={getImage("/aboutUs/partner.svg")}
              alt=""
              width={isMobile ? 132 : 150}
              height={isMobile ? 80 : 150}
            />
            <div className={styles["heading1"]}>
              <p>Our Promise</p>
            </div>
            <div className={styles["subhead"]}>
              <p>
                When you choose DeliverIt, you don’t just get products- you get
                a partner you can count on:
              </p>
              <ul className={styles["ul-list"]}>
                <li className="">4-hour on-time deliveries</li>
                <li>Temperature-controlled freshness</li>
                <li>Eco-friendly EV deliveries</li>
                <li>20+ categories, 2500+ SKUs, all in one place</li>
                <li>Reliable support across every business sector </li>
              </ul>
            </div>
          </div>
        </div>

        <section className={styles.wrapper}>
          <div className={styles.container}>
            <h2 className={styles.heading}>What we Deliver</h2>
            <p className={styles.subtext}>
              With Delivert, you don’t just order supplies — you unlock 20+
              categories and 2500+ SKUs on one seamless platform, designed to
              keep your kitchen or business running smoothly.
            </p>

            <div className={styles.grid}>
              {deliverItems.map((item, index) => (
                <div key={index} className={styles.card}>
                  <div className={styles.imageBox}>
                    <Image
                      src={getImage(item.img)}
                      alt={item.title}
                      width={80}
                      height={80}
                    />
                  </div>
                  <h4>{item.title}</h4>
                  <p>{item.desc}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section className={styles.rewrapper}>
          <div className={styles.container}>
            <div className={styles.left}>
              <h2>
                Why Businesses
                <br />
                Choose Delivert
              </h2>
              <p>
                Because when it comes to running a kitchen or business, every
                minute and every ingredient counts. That’s where Delivert makes
                all the difference:
              </p>
            </div>

            <div className={styles.right}>
              {features.map((item, i) => (
                <div key={i} className={styles.row}>
                  <div className={styles.icon}>
                    <Image
                      src={getImage(item.img)}
                      alt={item.title}
                      width={36}
                      height={36}
                    />
                  </div>
                  <div className={styles.content}>
                    <h4>{item.title}</h4>
                    <p>{item.desc}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        <div className={styles["about-contact"]}>
          <h1 className={styles["contact-text"]}>Get in Touch with us Today</h1>
          <p>
            Need help? Our support team is ready to guide you every step of the
            way. Experience care that goes beyond medicines. Let’s connect and
            support your well-being
          </p>
          <Link href="/contact-us">
            <button className={styles["contact-button"]}>Contact Us</button>
          </Link>
        </div>
      </div>
    </>
  );
};

export default AboutUsPage;
