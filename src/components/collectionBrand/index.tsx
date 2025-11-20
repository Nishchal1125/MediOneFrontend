"use client";

import { widgetCollectionSubCatProductApi } from "@/api/setting";
import { useEffect, useState } from "react";
import styles from "./../productListingPage/scss/productListingPage.module.scss";
import collectionStyle from "./scss/collection.module.scss";
import { __isMobile, showErrorPopup } from "@/factory/DIT";
import SubCategoryList from "./subCategoryList";
import ProductListPage from "./productList";
import { useParams } from "next/navigation";
import { useDataStore } from "@/api/store/store";
import { useLoading } from "@/factory/genericAssets/Loader/loadingContext";

const CollectionBrandPage = ({ collection }) => {
  const { name, slug } = useParams();
  const [subCatId, setSubCatId] = useState(null);
  const [productList, setProductList] = useState(null);
  const isMobile = __isMobile();
  const { setLoading } = useLoading();
  const [count, setCount] = useState(0);
  const [page, setPage] = useState(1);
  const warehouseId = useDataStore((store) => store?.WarehouseId);
  const OrderDeliveryType = useDataStore((store) => store.OrderDeliveryType);

  useEffect(() => {
    if (!warehouseId?.data?.warehouseId) return;

    setLoading(true);
    widgetCollectionSubCatProductApi({
      referenceConfigName: "collection",
      warehouseId: warehouseId?.data?.warehouseId,
      collectionSlug: slug,
      subcategoryId: subCatId,
      order_delivery_type: OrderDeliveryType,
    })
      .then((res) => {
        setProductList(res?.data);
      })
      .catch(() => showErrorPopup())
      .finally(() => setLoading(false));
  }, [warehouseId, subCatId, OrderDeliveryType]);

  const handlePageChange = (newPage: number) => {
    setPage(newPage);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };
  const handleSubCatClick = (value) => {
    setSubCatId(value);
  };

  const isBgImage = collection?.data[0]?.collection_image_desktop
    ? true
    : false;
  const isMobileBgImage = collection?.data[0]?.collection_image ? true : false;

  return (
    <div className={isMobile ? "" : "DIT_pagecontainer"}>
      <div className="position-relative">
        <div className="container g-0">
          <div className="row g-0">
            {!isMobile ? (
              <>
                <div
                  className={`col-sm-12 col-md-12 col-lg-3 ${
                    isBgImage ? collectionStyle["sidebar"] : ""
                  }`}
                >
                  <SubCategoryList
                    handleSubCatClick={handleSubCatClick}
                    data={collection?.data[0]?.subcategories}
                  />
                </div>
                <div
                  className={`col-sm-12 col-md-12 col-lg-9 px-sm-0 ${
                    isBgImage ? collectionStyle["sidebar"] : ""
                  }`}
                >
                  <div className="container">
                    <ProductListPage
                      data={productList}
                      count={count}
                      page={page}
                      onPageChange={handlePageChange}
                    />
                  </div>
                </div>
              </>
            ) : (
              <div className={`col-12 ${styles["mobileLayout"]}`}>
                <div
                  className={`${styles["mobileSidebar"]} ${
                    isMobileBgImage ? collectionStyle["sidebar"] : ""
                  }`}
                >
                  <SubCategoryList
                    handleSubCatClick={handleSubCatClick}
                    data={collection?.data[0]?.subcategories}
                  />
                </div>
                <div
                  className={`${styles["mobileProducts"]} ${
                    isMobileBgImage ? collectionStyle["sidebar"] : ""
                  }`}
                >
                  <ProductListPage
                    data={productList}
                    count={count}
                    page={page}
                    onPageChange={handlePageChange}
                  />
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default CollectionBrandPage;
