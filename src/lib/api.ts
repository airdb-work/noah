/**
 * Noah Control Plane API & Auth Client（前后端分离适配层）
 *
 * 默认对接后端：https://aid.run/api/v1
 * 同时兼容：
 * 1. 跨域 HttpOnly Cookie（credentials: 'include'）
 * 2. Bearer Token / JWT（localStorage + Authorization 头）
 */

import { withBase } from './url';

export const API_BASE_URL = (
  import.meta.env.PUBLIC_API_BASE_URL || 'https://aid.run/api/v1'
).replace(/\/$/, '');

export const GITHUB_OAUTH_CALLBACK_URL = `${API_BASE_URL}/auth/github/callback`;

const TOKEN_STORAGE_KEY = 'noah_auth_token';

export interface AuthUser {
  id: string;
  name: string;
  login?: string;
  email?: string;
  avatarUrl?: string;
  provider?: string;
}

export interface ApiRequestOptions extends RequestInit {
  params?: Record<string, string | number | boolean | undefined>;
}

export interface ApiResponse<T> {
  code?: number;
  message?: string;
  data: T;
  requestId?: string;
}

export function getStoredToken(): string | null {
  if (typeof window === 'undefined') return null;
  try {
    return localStorage.getItem(TOKEN_STORAGE_KEY);
  } catch {
    return null;
  }
}

export function setStoredToken(token: string): void {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(TOKEN_STORAGE_KEY, token);
  } catch {
    // ignore storage errors
  }
}

export function clearStoredToken(): void {
  if (typeof window === 'undefined') return;
  try {
    localStorage.removeItem(TOKEN_STORAGE_KEY);
  } catch {
    // ignore storage errors
  }
}

/**
 * 构造后端 GitHub OAuth 登录入口地址：
 * 前端跳转至 https://aid.run/api/v1/auth/github/login
 * 后端完成 https://aid.run/api/v1/auth/github/callback 回调后再跳回 redirect 指定的前端回调页
 */
export function getGithubLoginUrl(nextPath = '/console'): string {
  const origin =
    typeof window !== 'undefined' ? window.location.origin : 'https://airdb.com';
  const frontendCallback = new URL(withBase('/auth/callback'), origin);
  if (nextPath && nextPath !== '/console') {
    frontendCallback.searchParams.set('next', nextPath);
  }

  const loginUrl = new URL(`${API_BASE_URL}/auth/github/login`);
  loginUrl.searchParams.set('redirect', frontendCallback.toString());
  return loginUrl.toString();
}

export async function apiRequest<T>(
  endpoint: string,
  options: ApiRequestOptions = {}
): Promise<ApiResponse<T>> {
  const { params, headers, ...rest } = options;
  const url = new URL(endpoint.replace(/^\//, ''), `${API_BASE_URL}/`);

  if (params) {
    Object.entries(params).forEach(([key, value]) => {
      if (value !== undefined) {
        url.searchParams.set(key, String(value));
      }
    });
  }

  const token = getStoredToken();
  const mergedHeaders = new Headers(headers);
  if (!mergedHeaders.has('Content-Type') && rest.body) {
    mergedHeaders.set('Content-Type', 'application/json');
  }
  if (token && !mergedHeaders.has('Authorization')) {
    mergedHeaders.set('Authorization', `Bearer ${token}`);
  }

  const response = await fetch(url.toString(), {
    credentials: 'include',
    ...rest,
    headers: mergedHeaders,
  });

  if (!response.ok) {
    throw new Error(`API Error (${response.status}): ${response.statusText}`);
  }

  return response.json() as Promise<ApiResponse<T>>;
}

function normalizeUser(payload: unknown): AuthUser | null {
  if (!payload || typeof payload !== 'object') return null;
  const raw =
    'data' in payload && payload.data && typeof payload.data === 'object'
      ? (payload.data as Record<string, unknown>)
      : 'user' in payload && payload.user && typeof payload.user === 'object'
      ? (payload.user as Record<string, unknown>)
      : (payload as Record<string, unknown>);

  const id = raw.id ?? raw.github_id ?? raw.sub;
  const login = typeof raw.login === 'string' ? raw.login : typeof raw.username === 'string' ? raw.username : undefined;
  const name =
    typeof raw.name === 'string' && raw.name.trim()
      ? raw.name
      : login || (typeof raw.email === 'string' ? raw.email.split('@')[0] : '');

  if (!id && !name) return null;

  return {
    id: String(id ?? login ?? name),
    name,
    login,
    email: typeof raw.email === 'string' ? raw.email : undefined,
    avatarUrl:
      typeof raw.avatar_url === 'string'
        ? raw.avatar_url
        : typeof raw.avatarUrl === 'string'
        ? raw.avatarUrl
        : undefined,
    provider: typeof raw.provider === 'string' ? raw.provider : 'github',
  };
}

export async function fetchCurrentUser(): Promise<AuthUser | null> {
  try {
    const token = getStoredToken();
    const headers: Record<string, string> = { Accept: 'application/json' };
    if (token) {
      headers.Authorization = `Bearer ${token}`;
    }

    const res = await fetch(`${API_BASE_URL}/auth/me`, {
      method: 'GET',
      credentials: 'include',
      headers,
    });

    if (!res.ok) {
      if (res.status === 401) {
        clearStoredToken();
      }
      return null;
    }

    const json = await res.json();
    return normalizeUser(json);
  } catch {
    return null;
  }
}

export async function exchangeAuthTicket(ticket: string): Promise<{
  token?: string;
  user?: AuthUser | null;
}> {
  const res = await fetch(`${API_BASE_URL}/auth/exchange`, {
    method: 'POST',
    credentials: 'include',
    headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
    body: JSON.stringify({ ticket }),
  });

  if (!res.ok) {
    throw new Error(`登录凭证换取失败 (${res.status})`);
  }

  const json = (await res.json()) as Record<string, unknown>;
  const data =
    json.data && typeof json.data === 'object'
      ? (json.data as Record<string, unknown>)
      : json;
  const token =
    typeof data.token === 'string'
      ? data.token
      : typeof data.access_token === 'string'
      ? data.access_token
      : undefined;

  if (token) {
    setStoredToken(token);
  }

  return {
    token,
    user: normalizeUser(data),
  };
}

export async function logoutSession(): Promise<void> {
  const token = getStoredToken();
  clearStoredToken();
  try {
    await fetch(`${API_BASE_URL}/auth/logout`, {
      method: 'POST',
      credentials: 'include',
      headers: token ? { Authorization: `Bearer ${token}` } : undefined,
    });
  } catch {
    // 即使后端未连通也清理本地状态
  }
}
