import { Platform } from "react-native";
import Constants from "expo-constants";

/**
 * Resolves the absolute API endpoint URL depending on the platform environment.
 * On web, it uses relative paths. On native, it uses the host IP of the Metro server.
 */
export const getApiUrl = (path: string): string => {
  if (Platform.OS === "web") {
    return path;
  }

  // Get the host of the local Metro dev server (e.g. 192.168.1.X)
  const hostUri = Constants.expoConfig?.hostUri || Constants.manifest?.hostUri;
  const host = hostUri ? hostUri.split(":")[0] : "localhost";

  return `http://${host}:8081${path}`;
};
