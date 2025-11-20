"use client";

import BrandFilter from "./brandFilter";
import styles from "./scss/searchFilter.module.scss";
import SortFilter from "./sortFilter";
import CategoryFilter from "./categoryFilter";
import Filters from "./filters";

const SearchFilter = ({
  cat,
  brand1,
  setPriceFilter,
  brandList,
  categoryList,
  setBrandFilter,
  setCategoryFilter,
  setSubCategoryFilter,
}) => {
  return (
    <>
      <div className={styles["filterConatiner"]}>
        <SortFilter
          setPriceFilter={setPriceFilter}
          setBrandFilter={setBrandFilter}
          setCategoryFilter={setCategoryFilter}
          setSubCategoryFilter={setSubCategoryFilter}
        />
        {categoryList?.length > 0 || brandList?.length > 0 ? (
          <Filters
            cat={cat}
            brand1={brand1}
            brand={brandList}
            categories={categoryList}
            setBrandFilter={setBrandFilter}
            setCategoryFilter={setCategoryFilter}
            setSubCategoryFilter={setSubCategoryFilter}
          />
        ) : (
          <></>
        )}
        {brandList?.length > 0 ? (
          <BrandFilter
            brand={brandList}
            brand1={brand1}
            setBrandFilter={setBrandFilter}
            setCategoryFilter={setCategoryFilter}
            setSubCategoryFilter={setSubCategoryFilter}
          />
        ) : (
          <></>
        )}

        {categoryList?.length > 0 ? (
          <CategoryFilter
            cat={cat}
            categories={categoryList}
            setBrandFilter={setBrandFilter}
            setCategoryFilter={setCategoryFilter}
            setSubCategoryFilter={setSubCategoryFilter}
          />
        ) : (
          <></>
        )}
      </div>
    </>
  );
};

export default SearchFilter;
