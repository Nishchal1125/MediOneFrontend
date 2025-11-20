import { useState } from "react";
import styles from "./../productListingPage/scss/subCategorySection.module.scss";
import Link from "next/link";
import Image from "next/image";
import { getImage } from "@/factory/DIT";

const SubCategoryList = ({ handleSubCatClick, data }) => {
  const [activeSubCat, setActiveSubCat] = useState("all");

  const handleClick = (id) => {
    setActiveSubCat(id || "all");
    handleSubCatClick(id); 
  };

  return (
    <>
      {data?.length > 0 && (
        <div className={styles["subCatLeftSection"]}>
          <h1 className={styles["subHeading"]}>Explore Products</h1>

          <div
            className={`${styles["subCategoryContainer"]} ${styles["allSection"]}`}
          >
            <div className={styles["itemsContainer"]}>
              <Link
                href="#"
                className={`${styles["item"]} ${
                  activeSubCat === "all" ? styles["active"] : ""
                }`}
                onClick={(e) => {
                  e.preventDefault();
                  handleClick(null);
                }}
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

          <div className={styles["subCategoryContainer"]}>
            {data?.map((item) => (
              <div key={item.id} className={styles["itemsContainer"]}>
                <Link
                  href="#"
                  className={`${styles["item"]} ${
                    activeSubCat === item.id ? styles["active"] : ""
                  }`}
                  onClick={(e) => {
                    e.preventDefault();
                    handleClick(item.id);
                  }}
                >
                  <div className={styles["imgWrapper"]}>
                    {item?.image ? (
                      <Image
                        src={
                          item?.image?.includes("http")
                            ? item?.image
                            : getImage("/productCard/no-image.svg")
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
            ))}
          </div>
        </div>
      )}
    </>
  );
};

export default SubCategoryList;
