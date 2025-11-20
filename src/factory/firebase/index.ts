import { initializeApp, FirebaseApp } from "firebase/app";
import { getRemoteConfig, fetchAndActivate, RemoteConfig, RemoteConfigSettings } from "firebase/remote-config";

const firebaseConfig = {
  apiKey: "AIzaSyAPt0E4km9PImvE",
  authDomain: "deliveseapp.com",
  projectId: "delive69",
  storageBucket: "deliveritorage.app",
  messagingSenderId: "53421",
  appId: "1:532717976af0a6072e4104",
};

const firebaseApp: FirebaseApp = initializeApp(firebaseConfig);
const remoteConfig: RemoteConfig = getRemoteConfig(firebaseApp);

const settings: RemoteConfigSettings = {
  minimumFetchIntervalMillis: 3600000,
  fetchTimeoutMillis: 60000,
};

remoteConfig.settings = settings;

remoteConfig.defaultConfig = {
  feature_enabled: false,
};

export { remoteConfig, fetchAndActivate };
