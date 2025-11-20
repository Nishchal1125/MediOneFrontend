import styles from "./../../../../components/searchPage/scss/searchPage.module.scss";

const SearchLoading= ({ isMobile }: { isMobile: boolean }) => {
  return (
    <div className={styles["searchSkeletonWrapper"]}>
      <div className="row mt-3">
        {Array.from({ length: isMobile ? 4 : 8 }).map((_, i) => (
          <div key={i} className="col-sm-6 col-md-6 col-lg-3 col-xl-3 mb-3">
            <div className={styles["skeletonCard"]}>
              <div className={styles["skeletonImage"]}></div>
              <div className={styles["skeletonLine"]}></div>
              <div className={styles["skeletonLineSmall"]}></div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default SearchLoading;