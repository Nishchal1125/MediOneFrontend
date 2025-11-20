"use client";
import React, { useEffect, useRef, useState } from "react";
import styles from "./scss/categoryFilter.module.scss";
import Image from "next/image";
import { __isMobile, getImage, showErrorPopup } from "@/factory/DIT";
import { useDataStore } from "@/api/store/store";
import { GetAllSubCategoryApi } from "@/api/setting";
import { useLoading } from "@/factory/genericAssets/Loader/loadingContext";


const CategoryFilter = ({
  cat,
  categories,
  setBrandFilter,
  setCategoryFilter,
  setSubCategoryFilter,
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const [expandedCategories, setExpandedCategories] = useState<number[]>([]);
  const [selectedCategories, setSelectedCategories] = useState<number[]>([]);
  const [selectedSubCategories, setSelectedSubCategories] = useState<number[]>([]);
  const [subCategoryMap, setSubCategoryMap] = useState<{ [key: number]: any[] }>({});
  const isMobile = __isMobile();
  const dropdownRef = useRef<HTMLDivElement>(null);
  const { setLoading } = useLoading();
  const warehouseId = useDataStore((store) => store?.WarehouseId);

  // Close dropdown on outside click
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  // Prevent background scroll on mobile when dropdown open
  useEffect(() => {
    document.body.style.overflow = isOpen && isMobile ? "hidden" : "";
  }, [isOpen, isMobile]);

  useEffect(() => {
  if (!cat?.length) return;

  const activeCats: number[] = [];
  const activeSubs: number[] = [];

  cat?.forEach((category) => {
    if (category?.is_active) activeCats.push(Number(category.id));

    // check subcategories if provided
    category?.sub_categories?.forEach((sub) => {
      if (sub?.is_active) activeSubs.push(Number(sub.id));
    });
  });

  setSelectedCategories(activeCats);
  setSelectedSubCategories(activeSubs);
}, [cat]);

  // Fetch subcategories dynamically when a category expands
  const fetchSubCategories = async (categoryId: number) => {
    if (!warehouseId?.data?.warehouseId) return;
    try {
      setLoading(true);
      const res = await GetAllSubCategoryApi({
        status: 1,
        category_id: categoryId,
        warehouseId: warehouseId?.data?.warehouseId,
      });

      const subs = res?.data || [];

      // Track fetched subcategories in state
      setSubCategoryMap((prev) => ({
        ...prev,
        [categoryId]: subs,
      }));

      // Find and select all active subcategories
      const activeSubs = subs
        .filter((sub) => sub?.is_active)
        .map((sub) => Number(sub.id));

      setSelectedSubCategories((prev) => [
        ...new Set([...prev, ...activeSubs]),
      ]);

    } catch {
      showErrorPopup(" ");
    } finally {
      setLoading(false);
    }
  };

  // Toggle category expansion (and fetch subcategories)
  const toggleCategoryExpand = async (categoryId: number) => {
    const isExpanded = expandedCategories.includes(categoryId);
    setExpandedCategories((prev) =>
      isExpanded ? prev.filter((id) => id !== categoryId) : [...prev, categoryId]
    );

    // fetch subcategories only when opening
    if (!isExpanded && !subCategoryMap[categoryId]) {
      await fetchSubCategories(categoryId);
    }
  };

  // Handle category checkbox toggle
  const handleCategorySelect = (category) => {
    const isSelected = selectedCategories.includes(category.id);

    if (isSelected) {
      // Unselect category & its subcategories
      setSelectedCategories((prev) => prev.filter((id) => id !== category.id));
      setSelectedSubCategories((prev) =>
        prev.filter(
          (id) => !subCategoryMap[category.id]?.some((sub) => sub.id === id)
        )
      );
    } else {
      // Select category and its active subcategories
      setSelectedCategories((prev) => [...prev, category.id]);
      const subIds =
        subCategoryMap[category.id]
          ?.filter((sub) => sub?.is_active)
          .map((sub) => sub.id) || [];
      setSelectedSubCategories((prev) => [...new Set([...prev, ...subIds])]);
    }
  };

  // Handle subcategory checkbox toggle
  const handleSubCategorySelect = (subId: number) => {
    setSelectedSubCategories((prev) =>
      prev.includes(subId)
        ? prev.filter((id) => id !== subId)
        : [...prev, subId]
    );
  };

  // Clear all filters
  const clearAll = () => {
    setSelectedCategories([]);
    setSelectedSubCategories([]);
    setCategoryFilter([]);
    setSubCategoryFilter([]);
    setBrandFilter([]);
  };

  // Apply filters
  const applyFilter = () => {
    setCategoryFilter(selectedCategories);
    setSubCategoryFilter(selectedSubCategories);
    setIsOpen(false);
  };

  const toggleDropdown = () => setIsOpen(!isOpen);

  return (
    <div className={styles["dropdownWrapper"]} ref={dropdownRef}>
      <button
        className={`${styles["dropdownToggle"]} ${isOpen ? styles["open"] : ""}`}
        onClick={toggleDropdown}
      >
        Categories{" "}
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
              <span className={styles["heading"]}>Category</span>
              <span className={styles["clearAll"]} onClick={clearAll}>
                Clear All
              </span>
            </div>

            <div className={styles["dropdownList"]}>
              {categories?.map((category) => (
                <div key={category?.id}>
                  <div
                    className={styles["categoryItem"]}
                    onClick={() => toggleCategoryExpand(category?.id)}
                  >
                    <div>
                      <Image
                        src={getImage(
                          expandedCategories.includes(category?.id)
                            ? "/search/upArrow.svg"
                            : "/search/belowArrow.svg"
                        )}
                        alt="toggle"
                        width={12}
                        height={12}
                      />
                      <span className={styles["label"]}>{category?.name}</span>
                    </div>

                    <input
                      type="checkbox"
                      className={styles["checkBox"]}
                      checked={selectedCategories.includes(category?.id)}
                      onChange={() => handleCategorySelect(category)}
                      onClick={(e) => e.stopPropagation()}
                    />
                  </div>

                  {expandedCategories.includes(category.id) &&
                    subCategoryMap[category.id]?.length > 0 && (
                      <div className={styles["subCategoryList"]}>
                        {subCategoryMap[category.id].map((sub) => (
                          <label
                            key={sub?.id}
                            className={styles["subCategoryItem"]}
                          >
                            <span>{sub?.name}</span>
                            <input
                              type="checkbox"
                              className={styles["checkBox"]}
                              checked={selectedSubCategories.includes(sub?.id)}
                              onChange={() => handleSubCategorySelect(sub?.id)}
                            />
                          </label>
                        ))}
                      </div>
                    )}
                </div>
              ))}
            </div>

            <div className={styles["dropdownFooter"]}>
              <button
                className={styles["applyBtn"]}
                onClick={applyFilter}
                // disabled={loading}
              >
                Apply Filter
              </button>
            </div>
          </div>
        </>
      )}
    </div>
  );
};

export default CategoryFilter;
