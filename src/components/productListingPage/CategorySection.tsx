"use client";
import { useParams } from "next/navigation";
import Link from "next/link";
import Image from "next/image";
import { convertName, setLocalStorage } from "@/factory/DIT";
import GenericSwiper from "@/components/common/swiper";
import styles from "./scss/categorySection.module.scss";
import { DIT_Config } from "@/config";
import { eventName } from "@/factory/webengage/eventNameConstants";
import { trackEvent } from "@/factory/webengage/webengage";

interface CategorySectionProps {
  data: any[];
}

const CategorySection = ({ data }: CategorySectionProps) => {
  const { cate_id } = useParams();
  const { category_name } = useParams();

  return (
    <>
      {data?.length > 0 && (
        <div className={styles["categoryContainer"]}>
          <GenericSwiper
            slidesPerView="auto"
            spaceBetween={10}
            loop={false}
            autoplay={false}
            pagination={false}
            navigation={true}
            className={`container rounded-3 category-swiper-head`}
          >
            {data.map((item) => {
              const isActive = String(item?.id) === String(cate_id);
              return (
                <div key={item?.id} className={styles["itemsContainer"]}>
                  <Link
                    href={`/plp/${item?.id}/${convertName(item?.name)}/all`}
                    className={`${styles["item"]} ${
                      isActive ? styles["active"] : ""
                    }`}
                    onClick={() => {
                      setLocalStorage(DIT_Config.CATEGORY_NAME, item?.name);
                      setLocalStorage(DIT_Config.SUB_CATEGORY_NAME, "All");
                      trackEvent(eventName.categoryPageSwitched, {
                        "Category Id": Number(cate_id),
                        "Category Name": category_name,
                        "cms image name": item?.Image,
                        cat_new_name: item?.name,
                        cat_id_new: item?.id,
                      });
                    }}
                  >
                    {item?.Image && (
                      <div className={styles["imgWrapper"]}>
                        <Image
                          src={item?.Image?.includes("http") ? item?.Image : ""}
                          alt={item?.name}
                          width={24}
                          height={24}
                          className={styles["itemImage"]}
                        />
                      </div>
                    )}
                    {item?.name && (
                      <p className={styles["itemName"]}>{item?.name}</p>
                    )}
                  </Link>
                </div>
              );
            })}
          </GenericSwiper>
        </div>
      )}
    </>
  );
};

export default CategorySection;
