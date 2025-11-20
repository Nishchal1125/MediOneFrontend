"use client";
import Image from "next/image";
import ProductCard from "../common/productCard";
import Link from "next/link";
import { __isMobile, getImage, getLocalStorage } from "@/factory/DIT";
import styles from "./scss/productsSection.module.scss";
import PaginationComponent from "@/factory/genericAssets/Pagination/pagination";
import { useEffect, useState } from "react";
import LoginModal from "../Login";
import { eventName } from "@/factory/webengage/eventNameConstants";
import { trackEvent } from "@/factory/webengage/webengage";
import { useParams } from "next/navigation";
import { DIT_Config } from "@/config";

interface ProductsSectionProps {
  data: any[];
  count: number;
  page: number;
  onPageChange: (page: number) => void;
}

const ProductsSection = ({
  data,
  count,
  page,
  onPageChange,
}: ProductsSectionProps) => {
  const isMobile = __isMobile();
  const [show, setShow] = useState(false);
  const [pageName, setPageName] = useState("");
  const { cate_id, sub_id } = useParams();

  const handleShow = () => {
    setShow(!show);
  };

  useEffect(() => {
    if (!data?.length || !cate_id) return;

    const currentCategory = String(cate_id);
    const currentSubCategory = sub_id ? String(sub_id) : null;

    const lastCategory = sessionStorage.getItem("lastCategory");
    const lastSubCategory = sessionStorage.getItem("lastSubCategory");

    const isCategoryChanged = lastCategory !== currentCategory;
    const isSubCategoryChanged = lastSubCategory !== currentSubCategory;

    if (isCategoryChanged) {
      trackEvent(eventName.categoryDetailsPageViewed, {
        "Category Id": currentCategory,
        "Category Name": getLocalStorage(DIT_Config.CATEGORY_NAME),
        "Item Count": data?.length,
      });

      if (currentSubCategory) {
        trackEvent(eventName.subCategoryDetailsPageViewed, {
          "Category Id": currentCategory,
          "Category Name": getLocalStorage(DIT_Config.CATEGORY_NAME),
          "Sub Category Id": currentSubCategory,
          "Sub Category Name": getLocalStorage(DIT_Config.SUB_CATEGORY_NAME),
          "Item Count": data?.length,
        });
      }
    } else if (isSubCategoryChanged && !isCategoryChanged) {
      trackEvent(eventName.subCategoryDetailsPageViewed, {
        "Category Id": currentCategory,
        "Category Name": getLocalStorage(DIT_Config.CATEGORY_NAME),
        "Sub Category Id": currentSubCategory,
        "Sub Category Name": getLocalStorage(DIT_Config.SUB_CATEGORY_NAME),
        "Item Count": data?.length,
      });
    }

    sessionStorage.setItem("lastCategory", currentCategory);
    sessionStorage.setItem("lastSubCategory", currentSubCategory);
  }, [cate_id, sub_id, data?.length]);

  return (
    <>
      {data?.length > 0 && (
        <div className="row g-0">
          {!isMobile ? (
            <div
              className={styles["rightBannerContainer"]}
              onClick={() =>
                trackEvent(eventName.subCategoryBannerClicked, {
                  "Category Id": cate_id,
                  "Category Name": getLocalStorage(DIT_Config.CATEGORY_NAME),
                  "Sub Category Id": sub_id,
                  "Sub Category Name": getLocalStorage(
                    DIT_Config.SUB_CATEGORY_NAME
                  ),
                })
              }
            >
              <Link
                href={
                  "https://play.google.com/store/apps/details?id=app.deliverIt&pli=1"
                }
                target="_blank"
              >
                <Image
                  src={getImage("/productListingPage/rightBanner.png")}
                  alt="Banner"
                  width={960}
                  height={160}
                  className={styles["img"]}
                />
              </Link>
            </div>
          ) : (
            <div
              className={styles["rightBannerContainer"]}
              onClick={() =>
                trackEvent(eventName.subCategoryBannerClicked, {
                  "Category Id": cate_id,
                  "Category Name": getLocalStorage(DIT_Config.CATEGORY_NAME),
                  "Sub Category Id": sub_id,
                  "Sub Category Name": getLocalStorage(
                    DIT_Config.SUB_CATEGORY_NAME
                  ),
                })
              }
            >
              <Image
                src={getImage("/productListingPage/mobileBanner.svg")}
                alt="Banner"
                width={252}
                height={120}
                className={styles["img"]}
              />
            </div>
          )}

          {data.map((item, i) => (
            <div
              className="col-sm-6 col-md-6 col-lg-3 col-xl-4 mb-3 p-lg-1"
              key={i}
            >
              <ProductCard
                productData={item}
                handleShow={handleShow}
                setPageName={setPageName}
              />
            </div>
          ))}
        </div>
      )}

      {data?.length > 0 && count > 10 ? (
        <PaginationComponent
          handlePage={(value) => {
            onPageChange(value);
          }}
          page={page}
          total={count}
          countPerPage={12}
        />
      ) : null}
      {show && (
        <LoginModal
          isOpen={show}
          handleShow={handleShow}
          pageName={pageName}
          setPageName={setPageName}
        />
      )}
    </>
  );
};

export default ProductsSection;
