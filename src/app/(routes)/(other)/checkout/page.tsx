export const dynamic = "force-dynamic";
import CheckoutPage from "@/components/Checkout";
import React from "react";

const CheckoutPageNew = () => {
  return (
    <div>
      <h5 className="fw-bold mb-3 ps-3 ps-sm-0">Checkout</h5>
      <CheckoutPage />
    </div>
  );
};

export default CheckoutPageNew;
