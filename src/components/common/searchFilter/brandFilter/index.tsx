"use client";
import React, { useEffect, useRef, useState } from "react";
import styles from "./scss/brandFilter.module.scss";
import Image from "next/image";
import { __isMobile, getImage } from "@/factory/DIT";

const BrandFilter = ({
  brand,
  brand1, // api response for active checkboxes
  setBrandFilter,
  setCategoryFilter,
  setSubCategoryFilter,
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const isMobile = __isMobile();
  const dropdownRef = useRef<HTMLDivElement>(null);
  const [selectedFilters, setSelectedFilters] = useState<Number[]>([]);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(event.target as Node)
      ) {
        setIsOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  useEffect(() => {
    document.body.style.overflow = isOpen && isMobile ? "hidden" : "";
  }, [isOpen, isMobile]);

  useEffect(() => {
    if (brand1 && brand1.length > 0) {
      const activeBrands = brand1.filter((b) => b.is_active).map((b) => b.id);
      setSelectedFilters(activeBrands);
    }
  }, [brand1]);

  const toggleDropdown = () => setIsOpen(!isOpen);

  const handleSelect = (id: number) => {
    if (selectedFilters.includes(id)) {
      setSelectedFilters(selectedFilters.filter((item) => item !== id));
    } else {
      setSelectedFilters([...selectedFilters, id]);
    }
  };

  const applyFilter = () => {
    setBrandFilter(selectedFilters);
    setIsOpen(false);
  };

  const clearAll = () => {
    setSelectedFilters([]);
    setBrandFilter([]);
    setCategoryFilter([]);
    setSubCategoryFilter([]);
  };

  return (
    <div className={styles["dropdownWrapper"]} ref={dropdownRef}>
      <button
        className={`${styles["dropdownToggle"]} ${
          isOpen ? styles["open"] : ""
        }`}
        onClick={toggleDropdown}
      >
        Brands{" "}
        <Image
          src={getImage("/allOrder/downarrow(2).svg")}
          alt="down-arrow"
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
              <span className={styles["heading"]}>Brands</span>
              <span className={styles["clearAll"]} onClick={clearAll}>
                Clear All
              </span>
            </div>

            <div className={styles["dropdownList"]}>
              {brand?.map((option, index) => (
                <label key={index} className={styles["dropdownItem"]}>
                  <span className={styles["optionText"]}>{option?.name}</span>
                  <input
                    type="checkbox"
                    className={styles["checkBox"]}
                    checked={selectedFilters.includes(option?.id)}
                    onChange={() => handleSelect(option?.id)}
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

export default BrandFilter;
