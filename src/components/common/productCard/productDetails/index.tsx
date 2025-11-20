import React from "react";
import Image from "next/image";
import styles from "./scss/productDetails.module.scss";
import { DIT_Config } from "@/config";
import { convertName, getCookie } from "@/factory/DIT";
import Link from "next/link";
import { useDataStore } from "@/api/store/store";

interface Unit {
  offer: number | null;
  offer_type: number;
  tax_adjust_base_offer: number | null;
}

interface Wishlist {
  id: string | number;
}

interface CategoryDetails {
  name: string;
}

interface ProductVarient {
  id: string | number;
  varient_denomination_counter: number;
}

interface ProductImages {
  imageType?: string;
  path?: string;
}

interface ProductDetailProps {
  item: {
    id: string | number;
    name: string;
    wishlist_product: Wishlist | null;
    category_details: CategoryDetails;
    product_images?: ProductImages[];
    product_varients?: ProductVarient[];
    base_denomination?: number;
    base_quantity?: number;
    base_denomination_uom?: string;
    base_unit?: string;
    deliveryTime: any;
    isPrepaid: any;
    total_stock: number;
  };
  unit: Unit | null;
  // eslint-disable-next-line no-unused-vars
  addRemoveWishlist: (productId: number, e, item) => void;
  onClick?: () => void;
}

const ProductDetail: React.FC<ProductDetailProps> = ({
  item,
  unit,
  addRemoveWishlist,
  onClick,
}) => {
  const token = getCookie(DIT_Config.TOKEN_NAME);
  const priceWithTax = useDataStore((store) => store.priceWithTax);

  const offerValidationCheck = (offer) => {
    if (typeof offer === "number" && offer > 0) {
      return Number(offer.toFixed(2));
    }
    return null;
  };

  const renderProductImage = () => {
    if (item?.product_images && item?.product_images.length > 0) {
      const findThumbnailImage = item?.product_images.find(
        (itm) =>
          typeof itm.imageType === "string" &&
          itm.imageType.toLowerCase() === "thumbnail"
      );
      return (
        findThumbnailImage?.path || "/assets/images/productCard/no-image.svg"
      );
    }
    return "/assets/images/productCard/no-image.svg";
  };

  return (
    <div className={styles["product-detail"]} onClick={onClick}>
      {unit?.offer > 0 ? (
        <div
          className={
            item?.total_stock <= 0
              ? `${styles["discount-tag"]} ${styles["oos"]}`
              : styles["discount-tag"]
          }
        >
          ₹
          {!priceWithTax
            ? offerValidationCheck(unit?.tax_adjust_base_offer)
            : offerValidationCheck(unit?.offer)}
          {` OFF`}
        </div>
      ) : null}

      {token ? (
        <div
          className={styles["wishlist-btn"]}
          onClick={(e) => addRemoveWishlist(Number(item?.id), e, item)}
        >
          {item.wishlist_product ? (
            <svg width="20" height="20" viewBox="0 0 24 22" fill="none">
              <path
                d="M17.5048 0C16.3788 0.0175149 15.2773 0.331853 14.3116 0.911271C13.3459 1.49069 12.5502 2.31467 12.0048 3.3C11.4595 2.31467 10.6638 1.49069 9.69808 0.911271C8.73238 0.331853 7.63089 0.0175149 6.50484 0C4.70978 0.0779907 3.01855 0.863254 1.80062 2.18423C0.582701 3.50521 -0.0629094 5.25453 0.0048411 7.05C0.0048411 11.597 4.79084 16.563 8.80484 19.93C9.70106 20.6831 10.8342 21.096 12.0048 21.096C13.1755 21.096 14.3086 20.6831 15.2048 19.93C19.2188 16.563 24.0048 11.597 24.0048 7.05C24.0726 5.25453 23.427 3.50521 22.2091 2.18423C20.9911 0.863254 19.2999 0.0779907 17.5048 0ZM13.9198 18.4C13.3838 18.8514 12.7086 18.0938 12.0078 18.0938C11.3071 18.0938 10.6259 18.8514 10.0898 18.4C4.95184 14.089 12.0078 20.9967 12.0078 18.0938C11.9395 16.8285 10.1648 19.0398 11.0078 18.0938C11.8508 17.1477 7.54007 19.003 8.80484 18.9257C10.0696 19.003 12.1618 17.9796 13.0048 18.9257C13.8478 19.8717 12.0762 16.8285 12.0078 18.0938C12.0078 18.359 12.0048 18.5938 11.2977 7.75711C6.50781 20.5938 13.2426 19.0989 13.5078 19.0989C13.773 19.0989 12.5244 7.94464 12.7119 7.75711C12.8995 7.56957 13.0048 7.31522 13.0048 7.05C12.9365 5.78472 10.4286 19.7679 11.2716 18.8219C12.1146 17.8759 13.0633 18.8993 14.3281 18.8219C15.1311 23.3219 20.657 9.55397 21.5 10.5C22.343 11.446 22.0732 5.78472 22.0048 7.05C22.0048 9.953 19.0578 14.089 13.9198 18.396V18.4Z"
                fill="#F6282B"
              />
            </svg>
          ) : (
            <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
              <g clipPath="url(#clip0_2212_3908)">
                <path
                  d="M14.5835 1.59766C13.6451 1.61225 12.7272 1.8742 11.9224 2.35705C11.1177 2.8399 10.4546 3.52655 10.0001 4.34766C9.54566 3.52655 8.88257 2.8399 8.07783 2.35705C7.27308 1.8742 6.35517 1.61225 5.41679 1.59766C3.92091 1.66265 2.51155 2.31703 1.49661 3.41785C0.481678 4.51867 -0.0563308 5.97643 0.000128002 7.47266C0.000128002 11.2618 3.98846 15.4002 7.33346 18.206C8.08031 18.8336 9.02459 19.1777 10.0001 19.1777C10.9757 19.1777 11.9199 18.8336 12.6668 18.206C16.0118 15.4002 20.0001 11.2618 20.0001 7.47266C20.0566 5.97643 19.5186 4.51867 18.5036 3.41785C17.4887 2.31703 16.0793 1.66265 14.5835 1.59766ZM11.596 16.931C11.1493 17.3071 10.5841 17.5134 10.0001 17.5134C9.41617 17.5134 8.85098 17.3071 8.40429 16.931C4.12263 13.3385 1.66679 9.89182 1.66679 7.47266C1.60983 6.41825 1.9721 5.3841 2.6746 4.59574C3.37709 3.80738 4.36282 3.32878 5.41679 3.26432C6.47077 3.32878 7.45649 3.80738 8.15899 4.59574C8.86149 5.3841 9.22376 6.41825 9.16679 7.47266C9.16679 7.69367 9.25459 7.90563 9.41087 8.06191C9.56715 8.21819 9.77911 8.30599 10.0001 8.30599C10.2211 8.30599 10.4331 8.21819 10.5894 8.06191C10.7457 7.90563 10.8335 7.69367 10.8335 7.47266C10.7765 6.41825 11.1388 5.3841 11.8413 4.59574C12.5438 3.80738 13.5295 3.32878 14.5835 3.26432C15.6374 3.32878 16.6232 3.80738 17.3257 4.59574C18.0282 5.3841 18.3904 6.41825 18.3335 7.47266C18.3335 9.89182 15.8776 13.3385 11.596 16.9277V16.931Z"
                  fill="#7A7A7A"
                />
              </g>
              <defs>
                <clipPath id="clip0_2212_3908">
                  <rect width="20" height="20" fill="white" />
                </clipPath>
              </defs>
            </svg>
          )}
        </div>
      ) : (
        <></>
      )}

      <Link
        className={styles["product-image"]}
        href={`/prd/${convertName(item?.category_details?.name)}/${
          item?.id
        }/${convertName(item?.name)}`}
      >
        <div className={styles["prodct-img-wrappr"]}>
          <Image
            src={renderProductImage()}
            alt={item?.name}
            title={item?.name}
            quality={100}
            width={120}
            height={120}
            priority
            blurDataURL="/assets/images/productCard/no-image.svg"
            className={`position-static ${
              item?.total_stock <= 0
                ? `${styles["product-img"]} ${styles["oos-img"]}`
                : styles["product-img"]
            }`}
          />
        </div>
      </Link>

      <div className={styles["tat"]}>
        {item?.total_stock > 0 ? (
          <div className="d-flex gap-1">
            {item?.deliveryTime ? (
              <div className={styles["deliveryTime"]}>
                Delivery in {item?.deliveryTime} days
              </div>
            ) : null}

            {item?.isPrepaid ? (
              <div className={styles["isPrepaid"]}>
                <span className="">Prepaid</span>
              </div>
            ) : null}
          </div>
        ) : (
          <></>
        )}
      </div>

      <div className={styles["product-info"]}>
        <h3
          className={
            item?.total_stock <= 0
              ? `${styles["product-title"]} ${styles["oos-prod-name"]}`
              : styles["product-title"]
          }
        >
          {item.name}
        </h3>
        <div
          className={
            item?.total_stock <= 0
              ? `${styles["product-unit"]} ${styles["oos-unit"]}`
              : styles["product-unit"]
          }
        >
          {item?.base_denomination
            ? item?.base_denomination === 0
              ? item?.base_quantity
              : item?.base_denomination
            : item?.base_quantity}
          {item?.base_denomination_uom
            ? item?.base_denomination_uom
            : item?.base_unit}{" "}
        </div>
      </div>
    </div>
  );
};

export default ProductDetail;
