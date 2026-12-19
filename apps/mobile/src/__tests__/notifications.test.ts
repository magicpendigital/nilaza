// Push helpers: the per-install device id (lot 1.4, 2026-12-18) and the main branches of notifications.ts.
// Every test reloads the module so the in-session id cache starts empty, like a fresh app start.
const mockStore = new Map<string, string>();
const mockStorageFail = { get: false, set: false };

jest.mock("@react-native-async-storage/async-storage", () => ({
  __esModule: true,
  default: {
    getItem: jest.fn(async (key: string) => {
      if (mockStorageFail.get) throw new Error("read failed");
      return mockStore.has(key) ? (mockStore.get(key) as string) : null;
    }),
    setItem: jest.fn(async (key: string, value: string) => {
      if (mockStorageFail.set) throw new Error("disk full");
      mockStore.set(key, value);
    }),
    removeItem: jest.fn(async (key: string) => { mockStore.delete(key); })
  }
}));

jest.mock("expo-notifications", () => ({
  getPermissionsAsync: jest.fn(),
  requestPermissionsAsync: jest.fn(),
  getExpoPushTokenAsync: jest.fn(),
  setNotificationChannelAsync: jest.fn(),
  addNotificationResponseReceivedListener: jest.fn(),
  AndroidImportance: { DEFAULT: 3 }
}));

type NotificationsMock = {
  getPermissionsAsync: jest.Mock;
  requestPermissionsAsync: jest.Mock;
  getExpoPushTokenAsync: jest.Mock;
  setNotificationChannelAsync: jest.Mock;
  addNotificationResponseReceivedListener: jest.Mock;
};

function load(os: "ios" | "android" | "web" = "android") {
  jest.resetModules();
  const rn = require("react-native");
  jest.replaceProperty(rn.Platform, "OS", os);
  const mod = require("../notifications") as typeof import("../notifications");
  const Notifications = require("expo-notifications") as NotificationsMock;
  return { mod, Notifications };
}

const uuid = "[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}";

beforeEach(() => {
  mockStore.clear();
  mockStorageFail.get = false;
  mockStorageFail.set = false;
});

afterEach(() => {
  jest.restoreAllMocks();
});

describe("notificationDeviceId", () => {
  test("is a random per-install id with the platform prefix, not the old fixed string", async () => {
    const { mod } = load("android");
    const id = await mod.notificationDeviceId();
    expect(id).toMatch(new RegExp(`^nilaza-android-${uuid}$`));
    expect(id).not.toBe("nilaza-android");
  });

  test("uses the platform of the running app in the prefix", async () => {
    const { mod } = load("ios");
    expect(await mod.notificationDeviceId()).toMatch(new RegExp(`^nilaza-ios-${uuid}$`));
  });

  test("is created once and saved, and later calls return the same id", async () => {
    const { mod } = load();
    const first = await mod.notificationDeviceId();
    const second = await mod.notificationDeviceId();
    expect(second).toBe(first);
    expect(mockStore.get(mod.notificationDeviceIdKey)).toBe(JSON.stringify(first));
  });

  test("survives an app restart: a fresh module reads the saved id", async () => {
    const first = await load().mod.notificationDeviceId();
    const afterRestart = await load().mod.notificationDeviceId();
    expect(afterRestart).toBe(first);
  });

  test("two installs (empty storage each) get different ids", async () => {
    const phoneA = await load().mod.notificationDeviceId();
    mockStore.clear();
    const phoneB = await load().mod.notificationDeviceId();
    expect(phoneB).not.toBe(phoneA);
  });

  test("a stored value in the wrong format is replaced, not sent to the server", async () => {
    const { mod } = load();
    mockStore.set(mod.notificationDeviceIdKey, JSON.stringify("nilaza-android"));
    const id = await mod.notificationDeviceId();
    expect(id).toMatch(new RegExp(`^nilaza-android-${uuid}$`));
    expect(mockStore.get(mod.notificationDeviceIdKey)).toBe(JSON.stringify(id));
  });

  test("when storage cannot be written the id still holds for the session", async () => {
    mockStorageFail.set = true;
    const { mod } = load();
    const first = await mod.notificationDeviceId();
    const second = await mod.notificationDeviceId();
    expect(first).toMatch(new RegExp(`^nilaza-android-${uuid}$`));
    expect(second).toBe(first);
    expect(mockStore.size).toBe(0);
  });

  test("when storage cannot be read a new id is made and the call does not throw", async () => {
    mockStorageFail.get = true;
    const { mod } = load();
    await expect(mod.notificationDeviceId()).resolves.toMatch(new RegExp(`^nilaza-android-${uuid}$`));
  });

  test("calls made at the same time share one id", async () => {
    const { mod } = load();
    const ids = await Promise.all([mod.notificationDeviceId(), mod.notificationDeviceId(), mod.notificationDeviceId()]);
    expect(new Set(ids).size).toBe(1);
  });
});

describe("notificationPlatform", () => {
  test.each(["ios", "android", "web"] as const)("returns %s", (os) => {
    expect(load(os).mod.notificationPlatform()).toBe(os);
  });

  test("returns unknown for any other platform", () => {
    const { mod } = load();
    const rn = require("react-native");
    jest.replaceProperty(rn.Platform, "OS", "windows");
    expect(mod.notificationPlatform()).toBe("unknown");
  });
});

describe("permission state", () => {
  test.each([
    ["granted", "granted"],
    ["denied", "denied"],
    ["undetermined", "unknown"],
    ["something-else", "unavailable"]
  ])("maps the OS status %s to %s", async (status, expected) => {
    const { mod, Notifications } = load();
    Notifications.getPermissionsAsync.mockResolvedValue({ status });
    expect(await mod.getNotificationPermissionState()).toBe(expected);
  });

  test("is unavailable on web without asking the OS", async () => {
    const { mod, Notifications } = load("web");
    expect(await mod.getNotificationPermissionState()).toBe("unavailable");
    expect(Notifications.getPermissionsAsync).not.toHaveBeenCalled();
  });

  test("is unavailable when reading the permission throws", async () => {
    const { mod, Notifications } = load();
    Notifications.getPermissionsAsync.mockRejectedValue(new Error("boom"));
    expect(await mod.getNotificationPermissionState()).toBe("unavailable");
  });

  test("requestNotificationPermission asks for alert, badge and sound and maps the answer", async () => {
    const { mod, Notifications } = load("ios");
    Notifications.requestPermissionsAsync.mockResolvedValue({ status: "granted" });
    expect(await mod.requestNotificationPermission()).toBe("granted");
    expect(Notifications.requestPermissionsAsync).toHaveBeenCalledWith({ ios: { allowAlert: true, allowBadge: true, allowSound: true } });
  });

  test("requestNotificationPermission is unavailable on web and when the request throws", async () => {
    const web = load("web");
    expect(await web.mod.requestNotificationPermission()).toBe("unavailable");
    expect(web.Notifications.requestPermissionsAsync).not.toHaveBeenCalled();
    const phone = load();
    phone.Notifications.requestPermissionsAsync.mockRejectedValue(new Error("boom"));
    expect(await phone.mod.requestNotificationPermission()).toBe("unavailable");
  });
});

describe("runtime setup and token", () => {
  test("creates the Android channel only on Android and never throws", async () => {
    const android = load("android");
    await android.mod.configureNotificationRuntime();
    expect(android.Notifications.setNotificationChannelAsync).toHaveBeenCalledWith("nilaza-reflections", expect.objectContaining({ name: "Nilaza reflections" }));

    const ios = load("ios");
    await ios.mod.configureNotificationRuntime();
    expect(ios.Notifications.setNotificationChannelAsync).not.toHaveBeenCalled();

    const failing = load("android");
    failing.Notifications.setNotificationChannelAsync.mockRejectedValue(new Error("boom"));
    await expect(failing.mod.configureNotificationRuntime()).resolves.toBeUndefined();
  });

  test("getExpoPushTokenSafe returns the token, or undefined on web and on error", async () => {
    const ok = load();
    ok.Notifications.getExpoPushTokenAsync.mockResolvedValue({ data: "ExponentPushToken[abc]" });
    expect(await ok.mod.getExpoPushTokenSafe()).toBe("ExponentPushToken[abc]");

    const web = load("web");
    expect(await web.mod.getExpoPushTokenSafe()).toBeUndefined();
    expect(web.Notifications.getExpoPushTokenAsync).not.toHaveBeenCalled();

    const failing = load();
    failing.Notifications.getExpoPushTokenAsync.mockRejectedValue(new Error("no project id"));
    expect(await failing.mod.getExpoPushTokenSafe()).toBeUndefined();
  });
});

describe("buildDevicePushRegistration", () => {
  test("with permission granted it carries the token, the per-install id and the device context", async () => {
    const { mod, Notifications } = load("android");
    Notifications.getPermissionsAsync.mockResolvedValue({ status: "granted" });
    Notifications.getExpoPushTokenAsync.mockResolvedValue({ data: "ExponentPushToken[abc]" });
    const registration = await mod.buildDevicePushRegistration("vi");
    expect(registration).toEqual({
      expoPushToken: "ExponentPushToken[abc]",
      deviceId: await mod.notificationDeviceId(),
      platform: "android",
      permissionStatus: "granted",
      locale: "vi",
      timezone: expect.any(String),
      updatedAt: expect.stringMatching(/^\d{4}-\d{2}-\d{2}T/)
    });
    expect(registration.deviceId).toMatch(new RegExp(`^nilaza-android-${uuid}$`));
  });

  test("without permission it asks for no token and never prompts the user", async () => {
    const { mod, Notifications } = load("android");
    Notifications.getPermissionsAsync.mockResolvedValue({ status: "denied" });
    const registration = await mod.buildDevicePushRegistration("en");
    expect(registration.expoPushToken).toBeUndefined();
    expect(registration.permissionStatus).toBe("denied");
    expect(registration.locale).toBe("en");
    expect(Notifications.getExpoPushTokenAsync).not.toHaveBeenCalled();
    expect(Notifications.requestPermissionsAsync).not.toHaveBeenCalled();
  });

  test("a failing storage does not stop the registration", async () => {
    mockStorageFail.get = true;
    mockStorageFail.set = true;
    const { mod, Notifications } = load("ios");
    Notifications.getPermissionsAsync.mockResolvedValue({ status: "granted" });
    Notifications.getExpoPushTokenAsync.mockResolvedValue({ data: "ExponentPushToken[abc]" });
    const registration = await mod.buildDevicePushRegistration("vi");
    expect(registration.expoPushToken).toBe("ExponentPushToken[abc]");
    expect(registration.deviceId).toMatch(new RegExp(`^nilaza-ios-${uuid}$`));
  });

  test("two registrations on one install use the same id", async () => {
    const { mod, Notifications } = load();
    Notifications.getPermissionsAsync.mockResolvedValue({ status: "denied" });
    const first = await mod.buildDevicePushRegistration("vi");
    const second = await mod.buildDevicePushRegistration("vi");
    expect(second.deviceId).toBe(first.deviceId);
  });
});

describe("subscribeToNotificationResponses", () => {
  function listenerOf(Notifications: NotificationsMock) {
    return Notifications.addNotificationResponseReceivedListener.mock.calls[0][0] as (response: unknown) => void;
  }

  test("passes a string targetRoute to the callback and removes the subscription on cleanup", () => {
    const { mod, Notifications } = load();
    const remove = jest.fn();
    Notifications.addNotificationResponseReceivedListener.mockReturnValue({ remove });
    const onRoute = jest.fn();
    const unsubscribe = mod.subscribeToNotificationResponses(onRoute);
    listenerOf(Notifications)({ notification: { request: { content: { data: { targetRoute: "inbox" } } } } });
    expect(onRoute).toHaveBeenCalledWith("inbox");
    unsubscribe();
    expect(remove).toHaveBeenCalledTimes(1);
  });

  test("a missing or non-string targetRoute becomes undefined", () => {
    const { mod, Notifications } = load();
    Notifications.addNotificationResponseReceivedListener.mockReturnValue({ remove: jest.fn() });
    const onRoute = jest.fn();
    mod.subscribeToNotificationResponses(onRoute);
    const listener = listenerOf(Notifications);
    listener({ notification: { request: { content: { data: { targetRoute: 42 } } } } });
    listener({ notification: { request: { content: {} } } });
    expect(onRoute).toHaveBeenNthCalledWith(1, undefined);
    expect(onRoute).toHaveBeenNthCalledWith(2, undefined);
  });

  test("does nothing on web and survives a listener that throws", () => {
    const web = load("web");
    const noop = web.mod.subscribeToNotificationResponses(jest.fn());
    expect(web.Notifications.addNotificationResponseReceivedListener).not.toHaveBeenCalled();
    expect(() => noop()).not.toThrow();

    const failing = load();
    failing.Notifications.addNotificationResponseReceivedListener.mockImplementation(() => { throw new Error("boom"); });
    const cleanup = failing.mod.subscribeToNotificationResponses(jest.fn());
    expect(() => cleanup()).not.toThrow();
  });
});
