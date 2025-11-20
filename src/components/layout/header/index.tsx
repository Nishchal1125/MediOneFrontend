"use client";
import styles from "./scss/header.module.scss";
import Link from "next/link";
import Image from "next/image";
import { __isMobile, getImage, getLocalStorage } from "@/factory/DIT";
import { useEffect, useState } from "react";
import StandardAndQuickTab from "./StandardAndQuickTab/standardAndQuickTab";
import CurrentLocation from "./currentLocation";
import Search from "./search";
import Profile from "./Profile";
import { useDataStore } from "@/api/store/store";
import { DIT_Config } from "@/config";
import BNPLlogo from "./bnplLogo";
import { trackEvent } from "@/factory/webengage/webengage";
import { eventName } from "@/factory/webengage/eventNameConstants";

const Header = () => {
  const isMobile = __isMobile();
  const OrderDelivery = useDataStore((store) => store?.OrderDeliveryType);
  const [scrolltopdata, setscrolltopdata] = useState("");
  const { setPriceWithTax } = useDataStore();

  useEffect(() => {
    setPriceWithTax(getLocalStorage(DIT_Config.PRICE_WITH_TAX) === "true");
    window.addEventListener("scroll", () => {
      if (window.scrollY < 15) setscrolltopdata("");
      else setscrolltopdata("addShadow");
    });
  }, []);

  return (
    <>
      <section className={`${styles["headerBg"]} ${styles[scrolltopdata]}`}>
        <div
          className={
            isMobile
              ? OrderDelivery === 1
                ? `standardDeliveryType ${styles["container-fluid"]}`
                : `quickDeliveryType ${styles["container-fluid"]}`
              : styles["container-fluid"]
          }
        >
          <div className={isMobile ? "w-100" : "DIT_HeaderPageContainer"}>
            <nav className={`${styles["menuNavBar"]}`}>
              <div className={styles["logoLocationFlex"]}>
                <div className="d-flex align-items-center gap-3">
                  <Link href="/">
                    <Image
                      src={getImage("logo.svg")}
                      alt=""
                      fill
                      quality={100}
                      priority={true}
                      className={`position_static ${styles["logoPosition"]}`}
                      onClick={()=>{
                        trackEvent(eventName.logoClicked,{});
                      }}
                    />
                  </Link>
                  <CurrentLocation isMobile={isMobile} />
                </div>
                {isMobile && <Profile isMobile={isMobile} />}
              </div>
              <div className={styles["right-content-desktop"]}>
                <div className={styles["right-flexed-cntnr"]}>
                  <Search />
                  <StandardAndQuickTab />
                  <BNPLlogo/>
                  {!isMobile && <Profile isMobile={isMobile} />}
                </div>
              </div>
            </nav>
          </div>
        </div>
      </section>
    </>
  );
};

export default Header;
