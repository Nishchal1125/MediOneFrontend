"use client";
import { useParams } from "next/navigation";
import Link from "next/link";
import Image from "next/image";
import { convertName, getImage, setLocalStorage } from "@/factory/DIT";
import styles from "./scss/subCategorySection.module.scss";
import { DIT_Config } from "@/config";

interface SubCategorySectionProps {
  data: any[];
}

const SubCategorySection = ({ data }: SubCategorySectionProps) => {
  const { cate_id, sub_id, category_name } = useParams();
  const isAllActive = sub_id === "all" || !sub_id;

  const mainCategoryName = category_name || "category";

  return (
    <>
      {data?.length > 0 && (
        <>
          <div className={`${styles["subCatLeftSection"]}`}>
            <h1 className={styles["subHeading"]}>Explore Products</h1>
            <div
              className={`${styles["subCategoryContainer"]} ${styles["allSection"]}`}
            >
              <div className={styles["itemsContainer"]}>
                <Link
                  href={`/plp/${cate_id}/${mainCategoryName}/all`}
                  className={`${styles["item"]} ${
                    isAllActive ? styles["active"] : ""
                  }`}
                  onClick={() =>
                    setLocalStorage(DIT_Config.SUB_CATEGORY_NAME, "All")
                  }
                >
                  <div className={styles["imgWrapper"]}>
                    <Image
                      src={getImage("/productListingPage/allProducts.svg")}
                      alt="All Products"
                      width={24}
                      height={24}
                      className={styles["itemImage"]}
                    />
                  </div>
                  <p className={`${styles["itemName"]} ${styles["allName"]}`}>
                    All
                  </p>
                </Link>
              </div>
            </div>

            {data?.length > 0 && (
              <div className={styles["subCategoryContainer"]}>
                {data.map((item) => {
                  const isActive = String(sub_id) === String(item?.id);
                  return (
                    <div key={item.id} className={styles["itemsContainer"]}>
                      <Link
                        href={`/plp/${cate_id}/${convertName(item?.name)}/${
                          item?.id
                        }`}
                        className={`${styles["item"]} ${
                          isActive ? styles["active"] : ""
                        }`}
                        onClick={() =>
                          setLocalStorage(
                            DIT_Config.SUB_CATEGORY_NAME,
                            item?.name
                          )
                        }
                      >
                        <div className={styles["imgWrapper"]}>
                          {item?.Image ? (
                            <Image
                              src={
                                item?.Image?.includes("http") ? item?.Image : ""
                              }
                              alt={item?.name}
                              width={24}
                              height={24}
                              className={styles["itemImage"]}
                            />
                          ) : (
                            <Image
                              src={getImage("/productCard/no-image.svg")}
                              alt="Product Img"
                              width={67}
                              height={56}
                            />
                          )}
                        </div>
                        <p className={styles["itemName"]}>{item.name}</p>
                      </Link>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
          <div className={styles["leftBannerContainer"]}>
            <Link
              href={
                "https://play.google.com/store/apps/details?id=app.deliverIt&pli=1"
              }
              target="_blank"
            >
              <Image
                src={getImage("/productListingPage/leftBanner.png")}
                alt="Banner"
                width={260}
                height={260}
                className={styles["img"]}
              />
            </Link>
          </div>
        </>
      )}
    </>
  );
};

export default SubCategorySection;
