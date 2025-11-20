"use client";
import styles from "./scss/loader.module.scss";

export default function FullPageLoader({ show }: { show: boolean }) {
  if (!show) return null;

  return (
    <div className={styles["loader-overlay"]}>
      <div className={styles["loader-spinner"]}></div>
      {/* <span className={styles["loader-text"]}></span> */}
    </div>
  );
}
