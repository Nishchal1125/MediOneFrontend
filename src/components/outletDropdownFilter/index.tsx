"use client";
import React, { useEffect, useRef, useState } from "react";
import styles from "./scss/outletDropdownFilter.module.scss";
import { outletListApi } from "@/api/setting";
import { useLoading } from "@/factory/genericAssets/Loader/loadingContext";
import { __isMobile, getImage, showErrorPopup } from "@/factory/DIT";
import Image from "next/image";

const OutletDropdownFilter = ({ selectedOutlet, onSelectOutlet }) => {
  const [isOpen, setIsOpen] = useState(false);
  const [outletList, setOutletList] = useState<any[]>([]);
  const [isSelectedOutlet, setIsSelectedOutlet] = useState<string | null>(
    selectedOutlet
  );
  const { setLoading } = useLoading();
  const isMobile = __isMobile();
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setLoading(true);
    outletListApi()
      .then((res) => {
        if (res?.status_code === 1) {
          const outletUserMapper = res?.data?.customerOutletUserMappers || [];
          setOutletList(outletUserMapper);
        } else {
          showErrorPopup("Unable to find outlet");
        }
      })
      .catch(() => {
        showErrorPopup();
      })
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(event.target as Node)
      ) {
        setIsOpen(false);
        setIsSelectedOutlet(selectedOutlet);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);

  const toggleDropdown = () => {
    setIsOpen(!isOpen);
    if (!isOpen) {
      setIsSelectedOutlet(selectedOutlet);
    }
  };

  const handleSelect = (outletId: string) => {
    setIsSelectedOutlet(outletId);
  };

  const applyFilter = () => {
    onSelectOutlet(isSelectedOutlet);
    setIsOpen(false);
  };

  const clearAll = () => {
    setIsSelectedOutlet(null);
    onSelectOutlet(null);
    setIsOpen(false);
  };

  return (
    <div className={styles["dropdownWrapper"]} ref={dropdownRef}>
      <button className={styles["dropdownToggle"]} onClick={toggleDropdown}>
        Outlet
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
            <span className={styles["heading"]}>Outlet</span>
            <span className={styles["clearAll"]} onClick={clearAll}>
              Clear All
            </span>
          </div>

          <div className={styles["dropdownList"]}>
            {outletList.map((outlet, index) => {
              const outletId = outlet?.outlet?.id;
              const outletName = outlet?.outlet?.shippingAddressLine1;
              return (
                <label key={index} className={styles["dropdownItem"]}>
                  <span className={styles["optionText"]}>{outletName}</span>
                  <input
                    type="radio"
                    name="outlet"
                    className={styles["radioBtn"]}
                    checked={isSelectedOutlet === outletId}
                    onChange={() => handleSelect(outletId)}
                  />
                </label>
              );
            })}
          </div>

          <div className={styles["dropdownFooter"]}>
            <button className={styles["applyBtn"]} onClick={applyFilter}>
              Apply Filter
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default OutletDropdownFilter;
