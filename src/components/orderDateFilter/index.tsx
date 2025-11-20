"use client";

import { useRef, useState, useEffect } from "react";
import DatePicker from "react-datepicker";
import styles from "./scss/orderDate.module.scss";
import Image from "next/image";
import { __isMobile, getImage } from "@/factory/DIT";
import "react-datepicker/dist/react-datepicker.css";
import { usePathname } from "next/navigation";

const OrderDateFilter = ({ dateRange, setDateRange, label = "Order Date" }) => {
  const [isOpen, setIsOpen] = useState(false);
  const [alignRight, setAlignRight] = useState(false);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const isMobile = __isMobile();
  const pathname = usePathname();

  const wrapperRef = useRef<HTMLDivElement>(null);

  const onChange = (dates) => {
    const [start, end] = dates;
    setDateRange({ startDate: start, endDate: end });
    if (start && end) {
      setIsOpen(false);
    }
  };

  useEffect(() => {
    if (isOpen && buttonRef.current && pathname !== "/wallet") {
      const rect = buttonRef.current.getBoundingClientRect();
      const viewportWidth = window.innerWidth;

      if (rect.right + 350 > viewportWidth) {
        setAlignRight(true);
      } else {
        setAlignRight(false);
      }
    }
  }, [isOpen, pathname]);

  useEffect(() => {
    if (!isOpen) return;

    const close = (e: Event) => {
      const target = e.target as Node;

      if (buttonRef.current?.contains(target)) return;

      if (
        !wrapperRef.current?.contains(target) &&
        !document.querySelector(".react-datepicker")?.contains(target)
      ) {
        setIsOpen(false);
      }
    };

    const closeOnEsc = (e: KeyboardEvent) => {
      if (e.key === "Escape") setIsOpen(false);
    };

    document.addEventListener("mousedown", close, true);
    document.addEventListener("touchstart", close, true);
    document.addEventListener("keydown", closeOnEsc);

    return () => {
      document.removeEventListener("mousedown", close, true);
      document.removeEventListener("touchstart", close, true);
      document.removeEventListener("keydown", closeOnEsc);
    };
  }, [isOpen]);

  return (
    <div style={{ position: "relative", display: "inline-block" }}>
      <button
        className={styles["datePicker"]}
        ref={buttonRef}
        onClick={() => setIsOpen((prev) => !prev)}
      >
        {label}{" "}
        <Image
          src={getImage("/allOrder/downarrow(2).svg")}
          alt="down-arrow"
          width={isMobile ? 12 : 16}
          height={isMobile ? 12 : 16}
        />
      </button>

      {isOpen && (
        <div
          ref={wrapperRef}
          className={`${styles["datePickerWrapper"]} ${
            pathname === "/wallet" ? styles["alignRight"] : styles["alignLeft"]
          }`}
        >
          <DatePicker
            // todayButton="Today"
            selected={dateRange.startDate}
            onChange={onChange}
            startDate={dateRange.startDate}
            endDate={dateRange.endDate}
            selectsRange
            inline
            calendarClassName="react-datepicker"
            dateFormat="dd/MM/yyyy"
            maxDate={new Date()}
          />
        </div>
      )}
    </div>
  );
};

export default OrderDateFilter;
