"use client";
import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import CategorySection from "./CategorySection";
import SubCategorySection from "./SubCategorySection";
import ProductsSection from "./ProductsSection";
import { useLoading } from "@/factory/genericAssets/Loader/loadingContext";
import {
  __isMobile,
  showErrorPopup,
  getCookie,
} from "@/factory/DIT";
import {
  GetAllCategoryApi,
  GetAllSubCategoryApi,
  GetAllProductApi,
} from "@/api/setting";
import { useDataStore } from "@/api/store/store";
import { DIT_Config } from "@/config";
import styles from "./scss/productListingPage.module.scss";

const ProductListingPage = () => {
  const [page, setPage] = useState(1);
  const [count, setCount] = useState(0);
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [subCategories, setSubCategories] = useState([]);
  const isMobile = __isMobile();
  const { setLoading } = useLoading();
  const { cate_id, sub_id } = useParams();
  const deviceIdData = getCookie(DIT_Config.DEVICE_ID);
  const OrderDeliveryType = useDataStore((store) => store.OrderDeliveryType);
  const warehouseId = useDataStore((store) => store?.WarehouseId);

  useEffect(() => {
    const fetchCategories = async () => {
      if (!warehouseId?.data?.warehouseId || !deviceIdData) return;
      try {
        setLoading(true);
        const res = await GetAllCategoryApi({
          status: 1,
          warehouseId: warehouseId?.data?.warehouseId,
        });
        setCategories(res?.data || []);
      } catch {
        showErrorPopup();
      } finally {
        setLoading(false);
      }
    };
    fetchCategories();
  }, [warehouseId, deviceIdData, OrderDeliveryType]);

  useEffect(() => {
    const fetchSubCategories = async () => {
      if (!cate_id || !warehouseId?.data?.warehouseId) return;
      try {
        setLoading(true);
        const res = await GetAllSubCategoryApi({
          status: 1,
          category_id: cate_id,
          warehouseId: warehouseId?.data?.warehouseId,
        });
        setSubCategories(res?.data || []);
      } catch {
        showErrorPopup();
      } finally {
        setLoading(false);
      }
    };
    setPage(1);
    fetchSubCategories();
  }, [cate_id, warehouseId, OrderDeliveryType]);

  useEffect(() => {
    const fetchProducts = async () => {
      if (!cate_id || !warehouseId?.data?.warehouseId || !deviceIdData) return;
      try {
        setLoading(true);
        const res = await GetAllProductApi({
          page,
          limit: 12,
          categoryId: cate_id,
          subCategoryId: sub_id === "all" ? "" : sub_id,
          status: 1,
          deviceId: deviceIdData,
          delivery_type: OrderDeliveryType,
          // lat: latLong?.lat,
          // long: latLong?.lng,
          warehouseId: warehouseId?.data?.warehouseId,
        });
        setProducts(res?.data || []);
        setCount(res?.count || 0);
      } catch {
        showErrorPopup();
      } finally {
        setLoading(false);
      }
    };
    fetchProducts();
  }, [cate_id, sub_id, warehouseId, page, OrderDeliveryType]);

  const handlePageChange = (newPage: number) => {
    setPage(newPage);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <div className="position-relative">
      <div className="container g-0">
        <div className="row g-0">
          {!isMobile && (
            <div className="col-sm-12 col-md-12 col-lg-12 mb-3">
              <CategorySection data={categories} />
            </div>
          )}

          {!isMobile ? (
            <>
              <div className="col-sm-12 col-md-12 col-lg-3">
                <SubCategorySection data={subCategories} />
              </div>
              <div className="col-sm-12 col-md-12 col-lg-9 p-0">
                <div className="container">
                  <ProductsSection
                    data={products}
                    count={count}
                    page={page}
                    onPageChange={handlePageChange}
                  />
                </div>
              </div>
            </>
          ) : (
            <div className={`col-12 ${styles["mobileLayout"]}`}>
              <div className={styles["mobileSidebar"]}>
                <SubCategorySection data={subCategories} />
              </div>
              <div className={`${styles["mobileProducts"]}`}>
                <ProductsSection
                  data={products}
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
  );
};

export default ProductListingPage;
