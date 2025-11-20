"use client";
import React, { useEffect, useRef, useState } from "react";
import styles from "./scss/filters.module.scss";
import Image from "next/image";
import { __isMobile, getImage } from "@/factory/DIT";

const Filters = ({
  cat,
  brand1, // api response for active checkboxes
  brand,
  categories,
  setBrandFilter,
  setCategoryFilter,
  setSubCategoryFilter,
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const [activeSection, setActiveSection] = useState("Brands");
  const [selectedBrands, setSelectedBrands] = useState([]);
  const [selectedCategories, setSelectedCategories] = useState([]);
  const isMobile = __isMobile();
  const dropdownRef = useRef(null);

  const sections = ["Brands", "Categories"];

  useEffect(() => {
    if (brand1 && brand1.length > 0) {
      const activeBrands = brand1.filter((b) => b.is_active).map((b) => b.id);
      setSelectedBrands(activeBrands);
    }
  }, [brand1]);

  useEffect(() => {
    if (!cat?.length) return;

    const activeCats: number[] = [];

    cat?.forEach((category) => {
      if (category?.is_active) activeCats.push(Number(category.id));
    });

    setSelectedCategories(activeCats);
  }, [cat]);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setIsOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  useEffect(() => {
    document.body.style.overflow = isOpen && isMobile ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [isOpen, isMobile]);

  const toggleDropdown = () => setIsOpen(!isOpen);

  const handleBrandSelect = (id) => {
    setSelectedBrands((prev) =>
      prev.includes(id) ? prev.filter((b) => b !== id) : [...prev, id]
    );
  };

  const handleCategorySelect = (id) => {
    setSelectedCategories((prev) =>
      prev.includes(id) ? prev.filter((c) => c !== id) : [...prev, id]
    );
  };

  const applyFilter = () => {
    setBrandFilter(selectedBrands);
    setCategoryFilter(selectedCategories);
    setIsOpen(false);
  };

  const clearAll = () => {
    setSelectedBrands([]);
    setSelectedCategories([]);
    setBrandFilter([]);
    setCategoryFilter([]);
    setSubCategoryFilter([]);
  };

  const getOptionsForSection = () => {
    if (activeSection === "Brands") return Array.isArray(brand) ? brand : [];
    if (activeSection === "Categories")
      return Array.isArray(categories) ? categories : [];
    return [];
  };

  const handleSelect = (id) => {
    if (activeSection === "Brands") handleBrandSelect(id);
    else handleCategorySelect(id);
  };

  const isChecked = (id) => {
    return activeSection === "Brands"
      ? selectedBrands.includes(id)
      : selectedCategories.includes(id);
  };

  const handleSectionClick = (section) => {
    setActiveSection(section);
  };

  return (
    <div className={styles["dropdownWrapper"]} ref={dropdownRef}>
      <button
        className={`${styles["dropdownToggle"]} ${
          isOpen ? styles["open"] : ""
        }`}
        onClick={toggleDropdown}
      >
        <Image
          src={getImage("/search/filters.svg")}
          alt="filters"
          width={isMobile ? 12 : 20}
          height={isMobile ? 12 : 20}
        />{" "}
        Filters{" "}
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
              <span className={styles["heading"]}>Filters</span>
              <span className={styles["clearAll"]} onClick={clearAll}>
                Clear All
              </span>
            </div>

            <div className={styles["section"]}>
              <div className={styles["selectList"]}>
                {sections.map((section, index) => (
                  <div
                    key={index}
                    className={`${styles["selectText"]} ${
                      activeSection === section ? styles["activeSection"] : ""
                    }`}
                    onClick={() => handleSectionClick(section)}
                    role="button"
                    tabIndex={0}
                  >
                    {section}
                  </div>
                ))}
              </div>

              <div className={styles["dropdownList"]}>
                {getOptionsForSection().map((option, index) => (
                  <label key={index} className={styles["dropdownItem"]}>
                    <span className={styles["optionText"]}>{option?.name}</span>
                    <input
                      type="checkbox"
                      className={styles["checkBox"]}
                      checked={isChecked(option?.id)}
                      onChange={() => handleSelect(option?.id)}
                    />
                  </label>
                ))}
              </div>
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

export default Filters;