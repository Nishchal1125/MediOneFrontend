"use client";
import React, { useEffect, useState } from "react";
import ReactPagination from "react-js-pagination";
import styles from "./scss/pagination.module.scss";

type PaginationProps = {
  handlePage: (page: number) => void;
  page: number;
  total: number;
  countPerPage: number;
};

const PaginationComponent: React.FC<PaginationProps> = ({
  handlePage,
  page,
  total,
  countPerPage,
}) => {
  const [counter, setCounter] = useState<number>(page);

  useEffect(() => {
    setCounter(page);
  }, [page]);

  const onChangeHandler = (value: number) => {
    setCounter(value);
    handlePage(value);
  };

  return (
    <div className="d-flex justify-content-end my-4">
      <ReactPagination
        itemClass={styles["page-item"]}
        linkClass={styles["page-link"]}
        activeClass={styles["active"]}
        disabledClass={styles["disabled"]}
        innerClass={styles["pagination"]}
        itemsCountPerPage={countPerPage || 10}
        activePage={counter}
        totalItemsCount={total}
        pageRangeDisplayed={5}
        onChange={onChangeHandler}
      />
    </div>
  );
};

export default PaginationComponent;
