"use client";
import ProductCard from "../common/productCard";
import PaginationComponent from "@/factory/genericAssets/Pagination/pagination";
import { useState } from "react";
import LoginModal from "../Login";

const ProductListPage = ({ data, count, page, onPageChange }) => {
  const [show, setShow] = useState(false);
  const [pageName, setPageName] = useState("");

  const handleShow = () => {
    setShow(!show);
  };
  return (
    <>
      {data?.length > 0 && (
        <div className="row g-0">
          {data.map((item, i) => (
            <div
              className="col-sm-6 col-md-6 col-lg-3 col-xl-4 mb-3 p-lg-1"
              key={i}
            >
              <ProductCard
                productData={item}
                handleShow={handleShow}
                setPageName={setPageName}
              />
            </div>
          ))}
        </div>
      )}

      {data?.length > 0 && count > 10 ? (
        <PaginationComponent
          handlePage={(value) => {
            onPageChange(value);
          }}
          page={page}
          total={count}
          countPerPage={12}
        />
      ) : null}
      {show && (
        <LoginModal
          isOpen={show}
          handleShow={handleShow}
          pageName={pageName}
          setPageName={setPageName}
        />
      )}
    </>
  );
};

export default ProductListPage;
