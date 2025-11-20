"use client";

import Image from "next/image";
import styles from "./scss/onBoard.module.scss";
import { __isMobile, getImage } from "@/factory/DIT";
import { useState } from "react";
import FormIndividual from "./formIndividual";
import FormBusiness from "./formbusiness";
import { DIT_Config } from "@/config";

const OnBoardPage = (props) => {
  const [formType, setFormType] = useState<null | "individual" | "business">(
    null
  );
  const isMobile = __isMobile();

  return (
    <>
      {!formType && (
        <div className={styles["mainContainer"]}>
          <div className={styles["top"]}>
            <div className={styles["heading"]}>
              Select your account type to continue
            </div>
            <div className={styles["msg"]}>
              Select your purpose — personal shopping or business sourcing.
            </div>
          </div>

          <div className={styles["middle"]}>
            <div
              className={styles["left"]}
              onClick={() => setFormType("individual")}
            >
              <Image
                src={getImage("onboard/individual.svg")}
                alt=""
                width={isMobile ? 108 : 173}
                height={isMobile ? 185 : 298}
                className={styles["img"]}
              />
              <div className={styles["content"]}>
                <p className={styles["heading2"]}>Individual</p>
                <p className={styles["text"]}>
                  Shop for your home and other personal needs with fast delivery
                  and an easy, seamless experience.
                </p>
              </div>
            </div>

            <div
              className={styles["left"]}
              onClick={() => setFormType("business")}
            >
              {!isMobile ? (
                <Image
                  src={getImage("onboard/business.svg")}
                  alt=""
                  width={173}
                  height={298}
                  className={styles["img"]}
                />
              ) : (
                <Image
                  src={getImage("onboard/mobilebusiness.svg")}
                  alt=""
                  width={108}
                  height={181}
                  className={styles["img"]}
                />
              )}
              <div className={styles["content"]}>
                <div className={styles["heading2"]}>Business</div>
                <p className={styles["text"]}>
                  Stock up your businesses (restaurants, cafés, paan shop,
                  catering, hotels, grocery shops)
                </p>
              </div>
            </div>
          </div>
        </div>
      )}

      {formType === DIT_Config.B2C && (
        <FormIndividual directTo={props.redirect} />
      )}
      {formType === DIT_Config.B2B && (
        <FormBusiness directTo={props.redirect} />
      )}
    </>
  );
};

export default OnBoardPage;
