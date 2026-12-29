import { Platform } from 'react-native';
import * as SecureStore from 'expo-secure-store';

/**
 * Security-hardened API Client for Expo Go:
 * - On Android / iOS: auth tokens stored strictly in OS hardware-backed SecureStore
 *   (Android Keystore / iOS Keychain), NEVER in AsyncStorage.
 * - On Web preview: stored strictly in volatile memory (never localStorage).
 */
const ACCESS_KEY = 'bms_secure_access_jwt';
const REFRESH_KEY = 'bms_secure_refresh_jwt';
const USER_KEY = 'bms_secure_user_meta';

let currentBaseUrl = 'http://192.168.0.105:4000';
const webMemoryStore = new Map();

const storeGet = async (key) => {
  if (Platform.OS === 'web') return webMemoryStore.get(key) || null;
  return SecureStore.getItemAsync(key);
};

const storeSet = async (key, val) => {
  if (Platform.OS === 'web') {
    webMemoryStore.set(key, val);
    return;
  }
  await SecureStore.setItemAsync(key, val);
};

const storeDel = async (key) => {
  if (Platform.OS === 'web') {
    webMemoryStore.delete(key);
    return;
  }
  await SecureStore.deleteItemAsync(key);
};

export function setApiBaseUrl(url) {
  currentBaseUrl = String(url || '').replace(/\/+$/, '');
}

export function getApiBaseUrl() {
  return currentBaseUrl;
}

export async function saveSecureSession({ accessToken, refreshToken, user }) {
  if (accessToken) await storeSet(ACCESS_KEY, accessToken);
  if (refreshToken) await storeSet(REFRESH_KEY, refreshToken);
  if (user) await storeSet(USER_KEY, JSON.stringify(user));
}

export async function loadSecureSession() {
  try {
    const [accessToken, userRaw] = await Promise.all([
      storeGet(ACCESS_KEY),
      storeGet(USER_KEY),
    ]);
    return { accessToken, user: userRaw ? JSON.parse(userRaw) : null };
  } catch {
    return { accessToken: null, user: null };
  }
}

export async function clearSecureSession() {
  await Promise.all([storeDel(ACCESS_KEY), storeDel(REFRESH_KEY), storeDel(USER_KEY)]);
}

export async function apiRequest(path, options = {}) {
  const token = await storeGet(ACCESS_KEY);
  const isFormData = options.body instanceof FormData;
  const headers = {
    'X-Client-Type': 'mobile',
    ...(isFormData ? {} : { 'Content-Type': 'application/json' }),
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...(options.headers || {}),
  };

  const res = await fetch(`${currentBaseUrl}${path}`, {
    ...options,
    headers,
    body: isFormData ? options.body : options.body ? JSON.stringify(options.body) : undefined,
  });

  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data.error || `Request failed (${res.status})`);
  }
  return { data, headers: res.headers };
}
