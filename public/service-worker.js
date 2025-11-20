/* eslint-disable no-undef */
/// <reference lib="webworker" />

importScripts("https://widgets.in.webengage.com/js/service-worker.js");
importScripts(
  "https://www.gstatic.com/firebasejs/9.9.0/firebase-app-compat.js"
);
importScripts(
  "https://www.gstatic.com/firebasejs/9.9.0/firebase-messaging-compat.js"
);

// Initialize Firebase
const firebaseConfig = {
  apiKey: "AIzaSyAPTX_iq4Xe5Bezfey6Jy8t0E4km9PImvE",
  authDomain: "deliverit-ce569.firebaseapp.com",
  projectId: "deliverit-ce569",
  storageBucket: "deliverit-ce569.appspot.com",
  messagingSenderId: "532717977421",
  appId: "1:532717977421:web:2800d7626af0a6072e4104",
};
firebase.initializeApp(firebaseConfig);

// Retrieve Firebase Messaging instance
const messaging = firebase.messaging();

// Listen for background messages
// messaging.onBackgroundMessage((payload) => {
//   if (!self.registration.active) return;
//   const notificationTitle = payload.notification.title;
//   const notificationOptions = {
//     body: payload.notification.body,
//     icon: "/assets/images/pushIcon.png",
//   };
//   self.registration.showNotification(notificationTitle, notificationOptions);
// });

// Handle notification clicks
self.addEventListener("notificationclick", function (event) {
  event.notification.close(); // Close the notification
  event.waitUntil(
    clients.openWindow("https://www.deliverit.net.in/order") // Replace with your app's URL
  );
});
