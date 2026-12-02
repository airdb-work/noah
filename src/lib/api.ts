/**
 * Noah Control Plane API Client (前后端分离适配层占位)
 *
 * 当前阶段聚焦 UI 样式与交互原型，页面数据暂由 src/data/mock.ts 提供。
 * 后续接入后端接口时，可直接在此处配置鉴权 Token、错误拦截及请求封装。
 */

export const API_BASE_URL =
  import.meta.env.PUBLIC_API_BASE_URL || 'http://localhost:8080/api/v1';

export interface ApiRequestOptions extends RequestInit {
  params?: Record<string, string | number | boolean | undefined>;
}

export interface ApiResponse<T> {
  code: number;
  message: string;
  data: T;
  requestId?: string;
}

export async function apiRequest<T>(
  endpoint: string,
  options: ApiRequestOptions = {}
): Promise<ApiResponse<T>> {
  const { params, headers, ...rest } = options;
  const url = new URL(endpoint.replace(/^\//, ''), `${API_BASE_URL.replace(/\/$/, '')}/`);

  if (params) {
    Object.entries(params).forEach(([key, value]) => {
      if (value !== undefined) {
        url.searchParams.set(key, String(value));
      }
    });
  }

  const response = await fetch(url.toString(), {
    ...rest,
    headers: {
      'Content-Type': 'application/json',
      ...headers,
    },
  });

  if (!response.ok) {
    throw new Error(`API Error (${response.status}): ${response.statusText}`);
  }

  return response.json() as Promise<ApiResponse<T>>;
}
