/* eslint-env browser */

import { DIT_Config } from "@/config";
import { setCookie } from "@/factory/DIT";
import { initializeApp } from "firebase/app";
import {
  getMessaging,
  getToken,
  isSupported,
  onMessage,
  Messaging,
} from "firebase/messaging";

const firebaseConfig = {
  apiKey: "AIzaSyAPTX_iq4Xe5Bezfey6Jy8t0E4km9PImvE",
  authDomain: "deliverit-ce569.firebaseapp.com",
  projectId: "deliverit-ce569",
  storageBucket: "deliverit-ce569.appspot.com",
  messagingSenderId: "532717977421",
  appId: "1:532717977421:web:2800d7626af0a6072e4104",
};

const vapidKey =
  "BOcl7lFxww_rrIThxMPAzIybqN3KUDEOP7wptAQBXA3p7d4JvMiW_l4NuvLh_bWU5beBUrGfO5DOVoqtIVr3Nn0";

const firebaseApp = initializeApp(firebaseConfig);

export const messaging: Promise<Messaging | null> = (async () => {
  try {
    const isSupportedBrowser = await isSupported();
    if (isSupportedBrowser) {
      return getMessaging(firebaseApp);
    }
    console.log("Firebase not supported in this browser");
    return null;
  } catch (err) {
    console.log(err);
    return null;
  }
})();

export const onMessageListener = async (): Promise<any> =>
  new Promise((resolve) => {
    let isHandled = false;

    (async () => {
      const messagingResolve = await messaging;
      if (!messagingResolve) return;

      onMessage(messagingResolve, (payload) => {
        if (isHandled) return;
        isHandled = true;

        if (Notification.permission === "granted") {
          const notificationTitle =
            payload.notification?.title ?? "Notification";
          // eslint-disable-next-line no-undef
          const notificationOptions: NotificationOptions = {
            body: payload.notification?.body ?? "",
            icon: "/assets/images/pushIcon.png",
          };

          navigator.serviceWorker
            .getRegistration()
            .then((registration: ServiceWorkerRegistration | undefined) => {
              if (registration) {
                registration.showNotification(
                  notificationTitle,
                  notificationOptions
                );
              } else {
                console.warn(
                  "No service worker registration available to show notification."
                );
              }
            });
        }
        resolve(payload);
      });
    })();
  });

export const requestForToken = async (
  registration: ServiceWorkerRegistration
): Promise<void> => {
  try {
    const messagingResolve = await messaging;
    if (!messagingResolve) return;

    const currentToken = await getToken(messagingResolve, {
      vapidKey,
      serviceWorkerRegistration: registration,
    });

    if (currentToken) {
      setCookie(DIT_Config.FCM_TOKEN, currentToken);
      onMessageListener();
    } else {
      console.log(
        "No registration token available. Request permission to generate one."
      );
    }
  } catch (err) {
    console.log("An error occurred while retrieving token. ", err);
  }
};

{/* <ToastContainer position="top-center" autoClose={3000} />; */}
