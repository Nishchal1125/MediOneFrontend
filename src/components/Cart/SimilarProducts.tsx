import {
  __isMobile,
} from "@/factory/DIT";
import ProductCard from "../common/productCard";
import GenericSwiper from "../common/swiper";

const SimilarProducts = ({ onCartUpdate ,similarProducts}) => {
  const isMobile = __isMobile();

  return (
    <>
      {!isMobile && similarProducts?.length > 0 && (
        <div className="row">
          <div className="col-sm-12 col-md-12 col-lg-12 col-xl-12 mb-3">
            <section className="mt-4">
              <h5 className="fw-bold mb-3">Recommended Products</h5>
              <div className="row">
                <div className="col-sm-12 col-md-12 col-lg-12">
                  <div className="position-relative">
                    <GenericSwiper
                      slidesPerView={__isMobile() ? 1.2 : 3.5}
                      spaceBetween={10}
                      loop={false}
                      autoplay={false}
                      pagination={false}
                      navigation={true}
                      className={`$container rounded-3`}
                    >
                      {similarProducts?.map((item, i) => (
                        <ProductCard
                          key={item.productData?.id || i}
                          productData={item}
                          onCartUpdate={onCartUpdate}
                        />
                      ))}
                    </GenericSwiper>
                  </div>
                </div>
              </div>
            </section>
          </div>
        </div>
      )}
    </>
  );
};

export default SimilarProducts;