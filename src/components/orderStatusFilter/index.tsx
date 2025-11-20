"use client";
import React, { useEffect, useRef, useState } from "react";
import styles from "./scss/orderStatusFilter.module.scss";
import Image from "next/image";
import { __isMobile, getImage } from "@/factory/DIT";

const OrderSelectDropdownFilter = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [selectedOptions, setSelectedOptions] = useState<string>("");
  const isMobile = __isMobile();
  const dropdownRef = useRef<HTMLDivElement>(null);

  const options = [
    "Placed",
    "Out for delivery",
    "Delivered",
    "Returned",
    "Cancelled",
  ];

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
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);

  const toggleDropdown = () => setIsOpen(!isOpen);

  const handleSelect = (option: string) => {
    setSelectedOptions(option);
  };

  const applyFilter = () => {
    setIsOpen(false);
  };

  const clearAll = () => {
    setSelectedOptions("");
  };

  return (
    <>
      <div className={styles["dropdownWrapper"]} ref={dropdownRef}>
        <button className={styles["dropdownToggle"]} onClick={toggleDropdown}>
          Order Status{" "}
          <Image
            src={getImage("/allOrder/downarrow(2).svg")}
            alt="down-arrow"
            width={isMobile ? 12 : 16}
            height={isMobile ? 12 : 16}
          />
        </button>

        {isOpen && (
          <div className={styles["dropdownMenu"]}>
            <div className={styles["dropdownHeader"]}>
              <span className={styles["heading"]}>Order Status</span>
              <span className={styles["clearAll"]} onClick={clearAll}>
                Clear All
              </span>
            </div>

            <div className={styles["dropdownList"]}>
              {options.map((option, index) => (
                <label key={index} className={styles["dropdownItem"]}>
                  <span className={styles["optionText"]}>{option}</span>
                  <input
                    type="radio"
                    name="orderStatus"
                    className={styles["radioBtn"]}
                    checked={selectedOptions === option}
                    onChange={() => handleSelect(option)}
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
        )}
      </div>
    </>
  );
};

export default OrderSelectDropdownFilter;
