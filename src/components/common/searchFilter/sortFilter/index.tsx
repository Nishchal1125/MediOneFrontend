"use client";
import React, { useEffect, useRef, useState } from "react";
import styles from "./scss/sortFilter.module.scss";
import Image from "next/image";
import { __isMobile, getImage } from "@/factory/DIT";

const SortFilter = ({ setPriceFilter, setBrandFilter, setCategoryFilter, setSubCategoryFilter }) => {
  const [isOpen, setIsOpen] = useState(false);
  const [selectedOption, setSelectedOption] = useState<string>("");
  const isMobile = __isMobile();
  const dropdownRef = useRef<HTMLDivElement>(null);

  const options = [
    { id: "htl", name: "Price (High to Low)" },
    { id: "lth", name: "Price (Low to High)" },
    { id: "dlth", name: "Discount (Low to High)" },
  ];

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  useEffect(() => {
    document.body.style.overflow = isOpen && isMobile ? "hidden" : "";
  }, [isOpen, isMobile]);

  const toggleDropdown = () => setIsOpen(!isOpen);

  const handleSelect = (id: string) => {
    setSelectedOption(id);
  };

  const applyFilter = () => {
    setPriceFilter(selectedOption);
    setIsOpen(false);
  };

  const clearAll = () => {
    setSelectedOption("");
    setPriceFilter("");
    setBrandFilter([]);
    setCategoryFilter([]);
    setSubCategoryFilter([]);
  };

  return (
    <div className={styles["dropdownWrapper"]} ref={dropdownRef}>
      <button
        className={`${styles["dropdownToggle"]} ${isOpen ? styles["open"] : ""}`}
        onClick={toggleDropdown}
      >
        <Image
          src={getImage("/search/sort.svg")}
          alt="sort"
          width={isMobile ? 12 : 20}
          height={isMobile ? 12 : 20}
        />{" "}
        {isMobile ? "Price" : "Sort"}{" "}
        <Image
          src={getImage("/allOrder/downarrow(2).svg")}
          alt="arrow"
          width={isMobile ? 12 : 16}
          height={isMobile ? 12 : 16}
        />
      </button>

      {isOpen && (
        <>
          {isMobile && (
            <div
              className={styles["dropdownOverlay"]}
              onClick={() => setIsOpen(false)}
            />
          )}

          <div className={styles["dropdownMenu"]}>
            <div className={styles["dropdownHeader"]}>
              <span className={styles["heading"]}>Sort By</span>
              <span className={styles["clearAll"]} onClick={clearAll}>
                Clear All
              </span>
            </div>

            <div className={styles["dropdownList"]}>
              {options.map((option) => (
                <label key={option.id} className={styles["dropdownItem"]}>
                  <span className={styles["optionText"]}>{option.name}</span>
                  <input
                    type="radio"
                    name="sortOption"
                    className={styles["checkBox"]}
                    checked={selectedOption === option.id}
                    onChange={() => handleSelect(option.id)}
                  />
                </label>
              ))}
            </div>

            <div className={styles["dropdownFooter"]}>
              <button className={styles["applyBtn"]} onClick={applyFilter}>
                Apply Filter
              </button>
            </div>
          </div>
        </>
      )}
    </div>
  );
};

export default SortFilter;
