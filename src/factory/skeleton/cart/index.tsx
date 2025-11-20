import { __isMobile } from "@/factory/DIT";
import styles from "../../../components/Cart/scss/cartItems.module.scss";

const CartLoading = () => {
  const isMobile = __isMobile();
    return (
    <div className="container-fluid my-2">
      <div className="row">
        <div className="col-lg-8 col-md-12 col-sm-12 mb-3 px-3">
          <div className={styles.cartHeader}>
            <div className={`${styles.skeleton}`} style={{ width: "120px", height: "32px" }} />
            <div className={`${styles.skeleton}`} style={{ width: "80px", height: "32px" }} />
          </div>

          {[1, 2].map((_, idx) => (
            <div key={idx} className={`${styles.deliveryContainer} mb-5`}>
              <div className={styles.deliveryHeading}>
                <div className={`${styles.skeleton}`} style={{ width: "100%", height: "32px", marginBottom:"8px" }} />
              </div>

              {[1, 2, 3].map((i) => (
                <div key={i} className={styles.cartItem}>
                  <div className={`${styles.imageContainer}`} style={{display:"flex", gap: isMobile ? "16px" : "32px", marginBottom:"8px"}}>
                    <div className={`${styles.skeleton}`} style={{ width: "67px", height: "67px"}} />
                    <div className={`${styles.skeleton}`} style={{ width: isMobile ? "200px" : "545px", height: "67px"}} />
                    <div className={`${styles.skeleton}`} style={{ width: "100px", height: "67px"}} />
                  </div>
                </div>
              ))}
            </div>
          ))}
        </div>

        <div className="col-lg-4 px-0 ps-lg-4 mt-3 mt-lg-0 px-3">
          <div className={styles.checkoutContainer}>
            <div className={`${styles.skeleton}`} style={{ width: "100%", height: "32px", marginBottom: "10px" }} />
            {[1, 2, 3, 4].map((i) => (
              <div key={i} className="d-flex justify-content-between mb-2">
                <div className={`${styles.skeleton}`} style={{ width: "50%", height: "30px" }} />
                <div className={`${styles.skeleton}`} style={{ width: "25%", height: "30px" }} />
              </div>
            ))}
            <div className={`${styles.skeleton}`} style={{ width: "100%", height: "40px", borderRadius: "8px" }} />
          </div>
        </div>
      </div>
    </div>
  );
};

export default CartLoading;