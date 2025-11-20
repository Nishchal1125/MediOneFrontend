import styles from "../../../../components/myAccount/myProfile/scss/myProfile.module.scss";

const MyProfileSkeleton = () => {
  return (
    <div className={styles["formContainer"]}>
      <div className={styles["main-heading"]}>
        <div className={`${styles["skeleton"]} ${styles["headingSkeleton"]}`} />
        <div className={`${styles["skeleton"]} ${styles["btnSkeleton"]}`} />
      </div>

      {Array.from({ length: 6 }).map((_, idx) => (
        <div className={styles["data-Content"]} key={idx}>
          <div className={`${styles["skeleton"]} ${styles["labelSkeleton"]}`} />
          <div className={`${styles["skeleton"]} ${styles["inputSkeleton"]}`} />
        </div>
      ))}

      <div className={styles["data-Content"]}>
        <div className={`${styles["skeleton"]} ${styles["labelSkeleton"]}`} />
        <div className={styles["lift"]}>
          <div className={`${styles["skeleton"]} ${styles["liftBtnSkeleton"]}`} />
          <div className={`${styles["skeleton"]} ${styles["liftBtnSkeleton"]}`} />
        </div>
      </div>
    </div>
  );
};

export default MyProfileSkeleton;
