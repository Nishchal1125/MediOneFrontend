"use client";
import { useDataStore } from "@/api/store/store";
import Cookies from "js-cookie";
import { useEffect, useRef, RefObject } from "react";
import { eventName } from "./eventNameConstants";

interface Payload {
  [key: string]: any;
}

const useViewTracker = (
  eventNameString: string,
  payload: Payload = {},
  fireOnce: boolean = true
): RefObject<HTMLDivElement> => {
  const elementRef = useRef<HTMLDivElement>(null);
  const hasFiredRef = useRef(false);
  const OrderDelivery = useDataStore((store) => store?.OrderDeliveryType);

  useEffect(() => {
    if (!elementRef.current || typeof window === "undefined") return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          const isWebEngageEnabled =
            process.env.NEXT_PUBLIC_WEBENGAGE_ENABLED === "true";
          const isPushValid =
            typeof (window as any)._weq === "object" &&
            window.hasOwnProperty("_weq");

          const pyld = {
            ...payload,
            "Delivery Type":
              OrderDelivery === 1 ? "Standard" : "Quick Delivery",
            Latitude: Cookies.get("CooLat"),
            Longitude: Cookies.get("CooLng"),
          };

          if (isWebEngageEnabled && isPushValid) {
            if (eventNameString === eventName.bannerViewed) {
              (window as any).webengage.track(eventNameString, pyld);
            } else {
              if (!hasFiredRef.current || !fireOnce) {
                (window as any).webengage.track(eventNameString, pyld);
                hasFiredRef.current = true;
              }
            }
          }
        }
      },
      { threshold: 0.5 }
    );

    observer.observe(elementRef.current);

    return () => {
      if (elementRef.current) observer.unobserve(elementRef.current);
    };
  }, [eventNameString, payload, fireOnce, OrderDelivery]);

  return elementRef;
};

export default useViewTracker;
