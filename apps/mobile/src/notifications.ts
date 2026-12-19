import * as Notifications from "expo-notifications";
import { Platform } from "react-native";
import { newGuestDeviceId } from "./features/tarot/guestDraw";
import { loadJson, saveJson } from "./storage";
import { DevicePushRegistration, Language, NotificationPermissionState } from "./types";

// One random id per install (not a user id, no hardware data). The server revokes a registration by user_id + device_id,
// so a fixed id per platform would let one phone's opt-out revoke every phone of the same account on that platform.
export const notificationDeviceIdKey = "nilaza.notifications.deviceId";

const androidDefaultChannelId = "nilaza-reflections";

function normalizePermissionStatus(status?: string): NotificationPermissionState {
  if (status === "granted") return "granted";
  if (status === "denied") return "denied";
  if (status === "undetermined") return "unknown";
  return "unavailable";
}

export function notificationPlatform(): DevicePushRegistration["platform"] {
  if (Platform.OS === "ios" || Platform.OS === "android" || Platform.OS === "web") return Platform.OS;
  return "unknown";
}

const STORED_DEVICE_ID = /^nilaza-(?:ios|android|web|unknown)-[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
let cachedDeviceId: Promise<string> | undefined;

// Created once and kept; if storage fails the id still holds for the session (the next registration just refreshes the row).
export function notificationDeviceId(): Promise<string> {
  cachedDeviceId ??= (async () => {
    const stored = await loadJson<string | null>(notificationDeviceIdKey, null);
    if (typeof stored === "string" && STORED_DEVICE_ID.test(stored)) return stored;
    const created = `nilaza-${notificationPlatform()}-${newGuestDeviceId()}`;
    await saveJson(notificationDeviceIdKey, created);
    return created;
  })();
  return cachedDeviceId;
}

export async function getNotificationPermissionState(): Promise<NotificationPermissionState> {
  if (Platform.OS === "web") return "unavailable";
  try {
    const result = await Notifications.getPermissionsAsync();
    return normalizePermissionStatus(result.status);
  } catch {
    return "unavailable";
  }
}

export async function requestNotificationPermission(): Promise<NotificationPermissionState> {
  if (Platform.OS === "web") return "unavailable";
  try {
    const result = await Notifications.requestPermissionsAsync({
      ios: {
        allowAlert: true,
        allowBadge: true,
        allowSound: true
      }
    });
    return normalizePermissionStatus(result.status);
  } catch {
    return "unavailable";
  }
}

export async function configureNotificationRuntime() {
  if (Platform.OS !== "android") return;
  try {
    await Notifications.setNotificationChannelAsync(androidDefaultChannelId, {
      name: "Nilaza reflections",
      importance: Notifications.AndroidImportance.DEFAULT,
      sound: "default"
    });
  } catch {
    // Push should never block the core reflection app.
  }
}

export async function getExpoPushTokenSafe() {
  if (Platform.OS === "web") return undefined;
  try {
    const token = await Notifications.getExpoPushTokenAsync();
    return token.data;
  } catch {
    return undefined;
  }
}

export async function buildDevicePushRegistration(language: Language): Promise<DevicePushRegistration> {
  await configureNotificationRuntime();
  const permissionStatus = await getNotificationPermissionState();
  const expoPushToken = permissionStatus === "granted" ? await getExpoPushTokenSafe() : undefined;
  return {
    expoPushToken,
    deviceId: await notificationDeviceId(),
    platform: notificationPlatform(),
    permissionStatus,
    locale: language,
    timezone: getDeviceTimezone(),
    updatedAt: new Date().toISOString()
  };
}

export function subscribeToNotificationResponses(onRoute: (route?: string) => void) {
  if (Platform.OS === "web") return () => {};
  try {
    const subscription = Notifications.addNotificationResponseReceivedListener((response) => {
      const targetRoute = response.notification.request.content.data?.targetRoute;
      onRoute(typeof targetRoute === "string" ? targetRoute : undefined);
    });
    return () => subscription.remove();
  } catch {
    return () => {};
  }
}

function getDeviceTimezone() {
  try {
    return Intl.DateTimeFormat().resolvedOptions().timeZone;
  } catch {
    return undefined;
  }
}
