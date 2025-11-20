import { fetchAndActivate, remoteConfig } from ".";
import { getString } from "firebase/remote-config";

export const getRemoteConfigValue = async (key: string): Promise<string | null> => {
  try {
    await fetchAndActivate(remoteConfig);
    return getString(remoteConfig, key);
  } catch (err) {
    console.error("❗ Failed to fetch remote config:", err);
    return null;
  }
};
