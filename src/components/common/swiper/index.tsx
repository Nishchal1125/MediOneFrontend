"use client";

import React, { useRef } from "react";
import { Swiper, SwiperSlide } from "swiper/react";
import { Navigation, Pagination, Autoplay } from "swiper/modules";
import "swiper/css";
import "swiper/css/navigation";
import "swiper/css/pagination";
import "./scss/swiper.scss";
import { Swiper as SwiperClass } from "swiper/types";

const GenericSwiper = ({
  children,
  slidesPerView,
  spaceBetween = 10,
  loop = true,
  autoplay = true,
  pagination = true,
  className = "",
  navigation = false,
  onSlideChange,
}) => {
  const swiperRef = useRef<SwiperClass | null>(null);

  const handleMouseEnter = () => {
    if (autoplay) swiperRef.current?.autoplay?.stop();
  };

  const handleMouseLeave = () => {
    if (autoplay) swiperRef.current?.autoplay?.start();
  };

  return (
    <div onMouseEnter={handleMouseEnter} onMouseLeave={handleMouseLeave}>
      <Swiper
        onSwiper={(swiper) => {
          swiperRef.current = swiper;
        }}
        modules={[Navigation, Pagination, Autoplay]}
        slidesPerView={slidesPerView}
        spaceBetween={spaceBetween}
        loop={loop}
        className={className}
        autoplay={
          autoplay ? { delay: 3000, disableOnInteraction: false } : false
        }
        pagination={pagination ? { clickable: true } : false}
        navigation={navigation}
        speed={800}
        onSlideChange={(swiper) => {
          onSlideChange?.(swiper);
        }}
      >
        {React.Children.map(children, (child, index) => (
          <SwiperSlide key={index}>{child}</SwiperSlide>
        ))}
      </Swiper>
    </div>
  );
};

export default GenericSwiper;
