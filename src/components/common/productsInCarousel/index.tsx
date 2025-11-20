"use client";

import { __isMobile } from "@/factory/DIT";
import styles from "../../home/scss/home.module.scss";
import ProductCard from "../productCard";
import GenericSwiper from "../swiper";
import LoginModal from "@/components/Login";
import { useState } from "react";

const ProductsInCarousel = ({ pageTitle, productData }) => {
  const isMobile = __isMobile();
  const [show, setShow] = useState(false);
  const [pageName, setPageName] = useState("");

  const handleShow = () => {
    setShow(!show);
  };

  return (
    <div className="">
      <div className={!isMobile && "row DIT_pagecontainer"}>
        {pageTitle ? (
          <div className="col-sm-12 col-md-12 col-lg-12">
            <h2 className={styles["carousel-title"]}>{pageTitle}</h2>
          </div>
        ) : (
          <></>
        )}
        <div className="col-sm-12 col-md-12 col-lg-12">
          <div className={styles["productSwiperContainer"]}>
            <GenericSwiper
              slidesPerView={__isMobile() ? 1.3 : 3.7}
              spaceBetween={10}
              loop={false}
              autoplay={false}
              pagination={false}
              navigation={isMobile ? false : true}
              className={`${styles.productSwiper} relative`}
            >
              {productData?.map((item, index) => (
                <ProductCard
                  key={item.productData?.id || index}
                  productData={item}
                  handleShow={handleShow}
                  setPageName={setPageName}
                />
              ))}
            </GenericSwiper>
          </div>
        </div>
      </div>
      {show && (
        <LoginModal
          isOpen={show}
          handleShow={handleShow}
          pageName={pageName}
          setPageName={setPageName}
        />
      )}
    </div>
  );
};

export default ProductsInCarousel;
