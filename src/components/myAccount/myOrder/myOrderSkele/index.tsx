"use client";

import styles from "./../scss/myOrder.module.scss";

const MyOrderSkeleton = ({ isMobile }: { isMobile: boolean }) => {
  if (isMobile) {
    return (
      <div className={styles["skeletonMobileWrapper"]}>
        {Array.from({ length: 5 }).map((_, idx) => (
          <div key={idx} className={styles["skeletonMobileCard"]}>
            <div className={styles["skeletonLine"]} style={{ width: "40%" }} />
            <div className={styles["skeletonLine"]} style={{ width: "70%" }} />
            <div className={styles["skeletonLine"]} style={{ width: "30%" }} />
          </div>
        ))}
      </div>
    );
  }

  return (
    <div className={styles["skeletonTableWrapper"]}>
      <p className={styles["title"]}>All Orders</p>
      <div className={styles["skeletonTable"]}>
        {Array.from({ length: 8 }).map((_, idx) => (
          <div key={idx} className={styles["skeletonRow"]}>
            <div className={styles["skeletonCell"]}></div>
            <div className={styles["skeletonCell"]}></div>
            <div className={styles["skeletonCell"]}></div>
            <div className={styles["skeletonCell"]}></div>
            <div className={styles["skeletonCell"]}></div>
            <div className={styles["skeletonCell"]}></div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default MyOrderSkeleton;
