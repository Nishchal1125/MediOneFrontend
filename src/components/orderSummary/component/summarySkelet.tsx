"use client";

import styles from "./../scss/orderSummary.module.scss";

const SkeletonOrderSummary = () => {
  return (
    <div className={`${styles["orderSummary"]} ${styles["skeleton"]}`}>
      <div className={styles["header"]}>
        <div className={styles["back"]}>
          <div className={`${styles["skeleton-box"]} ${styles["icon"]}`} />
          <div className={styles["skeleton-line"]} style={{ width: "120px" }} />
        </div>
        <div className={styles["downloadOpt"]}>
          <div className={`${styles["skeleton-box"]} ${styles["btn"]}`} />
          <div className={`${styles["skeleton-box"]} ${styles["btn"]}`} />
        </div>
      </div>

      <div className={styles["orderId"]}>
        <div className={styles["skeleton-line"]} style={{ width: "180px" }} />
      </div>

      <div className={styles["mainContent"]}>
        <div className={styles["left"]}>
          <div className={styles["card"]}>
            <div className={styles["cardTitle"]}>
              <div className={`${styles["skeleton-box"]} ${styles["icon"]}`} />
              <div
                className={styles["skeleton-line"]}
                style={{ width: "100px" }}
              />
            </div>
            <div className={styles["address"]}>
              <div
                className={styles["skeleton-line"]}
                style={{ width: "140px", marginBottom: "6px" }}
              />
              <div
                className={styles["skeleton-line"]}
                style={{ width: "100%" }}
              />
              <div
                className={styles["skeleton-line"]}
                style={{ width: "80%" }}
              />
            </div>
          </div>

          <div className={`${styles["card"]} ${styles["large-list"]}`}>
            <div className={styles["top"]}>
              <div className={styles["cardTitle"]}>
                <div
                  className={`${styles["skeleton-box"]} ${styles["icon"]}`}
                />
                <div
                  className={styles["skeleton-line"]}
                  style={{ width: "120px" }}
                />
              </div>
              <div
                className={styles["skeleton-line"]}
                style={{ width: "60px" }}
              />
            </div>

            <div className={styles["itemsList"]}>
              {[1, 2, 3].map((i) => (
                <div className={styles["item"]} key={i}>
                  <div className={styles["section-left"]}>
                    <div
                      className={`${styles["skeleton-box"]} ${styles["itemImg"]}`}
                    />
                    <div className={styles["itemDetails"]}>
                      <div
                        className={styles["skeleton-line"]}
                        style={{ width: "100px" }}
                      />
                      <div
                        className={styles["skeleton-line"]}
                        style={{ width: "60px" }}
                      />
                    </div>
                  </div>
                  <div className={styles["right-section"]}>
                    <div className={styles["itemDetails"]}>
                      <div
                        className={styles["skeleton-line"]}
                        style={{ width: "40px" }}
                      />
                      <div
                        className={styles["skeleton-line"]}
                        style={{ width: "60px" }}
                      />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className={styles["right"]}>
          <div className={styles["card"]}>
            <div className={styles["cardTitle"]}>
              <div
                className={`${styles["skeleton-box"]} ${styles["icon"]}`}
              />
              <div
                className={styles["skeleton-line"]}
                style={{ width: "120px" }}
              />
            </div>
            <ul className={styles["detailsList"]}>
              {[1, 2, 3].map((i) => (
                <li key={i} className={styles["right-content"]}>
                  <div
                    className={styles["skeleton-line"]}
                    style={{ width: "100px" }}
                  />
                  <div
                    className={styles["skeleton-line"]}
                    style={{ width: "60px" }}
                  />
                </li>
              ))}
            </ul>
          </div>

          <div className={styles["card"]}>
            <div className={styles["cardTitle"]}>
              <div
                className={`${styles["skeleton-box"]} ${styles["icon"]}`}
              />
              <div
                className={styles["skeleton-line"]}
                style={{ width: "100px" }}
              />
            </div>
            <ul className={styles["detailsList"]}>
              {[1, 2, 3, 4].map((i) => (
                <li key={i} className={styles["right-content"]}>
                  <div
                    className={styles["skeleton-line"]}
                    style={{ width: "100px" }}
                  />
                  <div
                    className={styles["skeleton-line"]}
                    style={{ width: "70px" }}
                  />
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
};

export default SkeletonOrderSummary;
