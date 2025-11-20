"use client";
import { __isMobile } from "@/factory/DIT";
import styles from "./subcategory.module.scss";

const SubcategoryLoadingSkeleton = () => {
  const isMobile = __isMobile();

  return (
    <div className="position-relative">
      <div className="container g-0">
        <div className="row g-0">
          {/* Category Section Skeleton - Desktop Only */}
          {!isMobile && (
            <div className="col-sm-12 col-md-12 col-lg-12 mb-3">
              <div className={styles["categorySkeletonContainer"]}>
                <div className={styles["skeletonItemsWrapper"]}>
                  {[...Array(9)].map((_, index) => (
                    <div key={index} className={styles["skeletonCategoryItem"]}>
                      <div className={styles["skeletonCategoryImageWrapper"]}>
                        <div className={styles["skeletonCategoryImage"]}></div>
                      </div>
                      <div className={styles["skeletonCategoryText"]}></div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* Main Content Layout */}
          {!isMobile ? (
            <>
              {/* Subcategory Section Skeleton - Desktop */}
              <div className="col-sm-12 col-md-12 col-lg-3">
                <div className={styles["subCatSkeletonLeftSection"]}>
                  <div className={styles["skeletonHeading"]}></div>
                  
                  {/* All Products skeleton */}
                  <div className={`${styles["skeletonSubCategoryContainer"]} ${styles["allSection"]}`}>
                    <div className={styles["skeletonSubItem"]}>
                      <div className={styles["skeletonSubImgWrapper"]}>
                        <div className={styles["skeletonSubItemImage"]}></div>
                      </div>
                      <div className={styles["skeletonSubItemName"]}></div>
                    </div>
                  </div>

                  {/* Subcategories skeleton */}
                  <div className={styles["skeletonSubCategoryContainer"]}>
                    {[...Array(8)].map((_, index) => (
                      <div key={index} className={styles["skeletonSubItem"]}>
                        <div className={styles["skeletonSubImgWrapper"]}>
                          <div className={styles["skeletonSubItemImage"]}></div>
                        </div>
                        <div className={styles["skeletonSubItemName"]}></div>
                      </div>
                    ))}
                  </div>

                  {/* Left Banner skeleton */}
                  <div className={styles["skeletonLeftBannerContainer"]}>
                    <div className={styles["skeletonLeftBanner"]}></div>
                  </div>
                </div>
              </div>

              {/* Products Section Skeleton - Desktop */}
              <div className="col-sm-12 col-md-12 col-lg-9 p-0">
                <div className="container">
                  <div className="row g-0">
                    {/* Right Banner skeleton */}
                    <div className={styles["skeletonRightBannerContainer"]}>
                      <div className={styles["skeletonRightBanner"]}></div>
                    </div>

                    {/* Product Cards skeleton */}
                    {[...Array(12)].map((_, index) => (
                      <div
                        className="col-sm-6 col-md-6 col-lg-3 col-xl-4 mb-3 p-lg-1"
                        key={index}
                      >
                        <div className={styles["skeletonProductCard"]}>
                          <div className={styles["skeletonProductImage"]}></div>
                          <div className={styles["skeletonProductContent"]}>
                            <div className={styles["skeletonProductTitle"]}></div>
                            <div className={styles["skeletonProductPrice"]}></div>
                            <div className={styles["skeletonProductButton"]}></div>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>

                  {/* Pagination skeleton */}
                  <div className={styles["skeletonPaginationContainer"]}>
                    <div className={styles["skeletonPagination"]}>
                      {[...Array(5)].map((_, index) => (
                        <div key={index} className={styles["skeletonPageItem"]}></div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            </>
          ) : (
            // Mobile Layout
            <div className={`col-12 ${styles["mobileLayout"]}`}>
              <div className={styles["mobileSidebar"]}>
                {/* Mobile Subcategory Skeleton */}
                <div className={styles["skeletonMobileHeading"]}></div>
                
                <div className={styles["skeletonMobileSubItem"]}>
                  <div className={styles["skeletonMobileSubImage"]}></div>
                  <div className={styles["skeletonMobileSubText"]}></div>
                </div>

                {[...Array(6)].map((_, index) => (
                  <div key={index} className={styles["skeletonMobileSubItem"]}>
                    <div className={styles["skeletonMobileSubImage"]}></div>
                    <div className={styles["skeletonMobileSubText"]}></div>
                  </div>
                ))}
              </div>

              <div className={styles["mobileProducts"]}>
                {/* Mobile Banner */}
                <div className={styles["skeletonMobileBanner"]}></div>

                {/* Mobile Product Cards */}
                <div className="row g-0">
                  {[...Array(8)].map((_, index) => (
                    <div className="col-6 mb-3 p-1" key={index}>
                      <div className={styles["skeletonMobileProductCard"]}>
                        <div className={styles["skeletonMobileProductImage"]}></div>
                        <div className={styles["skeletonMobileProductContent"]}>
                          <div className={styles["skeletonMobileProductTitle"]}></div>
                          <div className={styles["skeletonMobileProductPrice"]}></div>
                          <div className={styles["skeletonMobileProductButton"]}></div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default SubcategoryLoadingSkeleton;