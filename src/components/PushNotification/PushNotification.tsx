"use client";
import { requestForToken } from "@/app/firebase";
import React, { useEffect } from "react";

const PushNotification: React.FC = () => {
  useEffect(() => {
    if (
      typeof window !== "undefined" &&
      "Notification" in window &&
      "serviceWorker" in navigator
    ) {
      SubscribeUser();
    } else {
      console.log("Push notifications are not supported in this browser.");
    }
  }, []);

  const SubscribeUser = () => {
    try {
      Notification.requestPermission().then((permission) => {
        if (permission === "granted") {
          registerServiceWorker();
        } else {
          console.log("Notification permission denied.");
        }
      });
    } catch (error) {
      console.error("Error during notification permission request:", error);
    }
  };

  const registerServiceWorker = () => {
    if ("serviceWorker" in navigator) {
      navigator.serviceWorker
        .getRegistration("service-worker.js")
        .then((existingRegistration) => {
          if (!existingRegistration) {
            navigator.serviceWorker
              .register("service-worker.js", {
                scope: "/",
                updateViaCache: "none",
              })
              .then((registration) => {
                console.log("Service Worker registered:", registration);
                requestForToken(registration);
              })
              .catch((err) => {
                console.error("Service Worker registration failed:", err);
              });
          } else {
            console.log("Service Worker already registered.");
            requestForToken(existingRegistration);
          }
        });
    }
  };

  return <div></div>;
};

export default PushNotification;
