const RAW_BASE = import.meta.env.BASE_URL || '/';
const NORMALIZED_BASE = RAW_BASE.endsWith('/') ? RAW_BASE.slice(0, -1) : RAW_BASE;

/**
 * 为站内路由和静态资源自动拼接 Astro 配置的 base 路径（如 /noah-web）
 */
export function withBase(path: string): string {
  if (!path) return NORMALIZED_BASE || '/';
  if (
    path.startsWith('http://') ||
    path.startsWith('https://') ||
    path.startsWith('mailto:') ||
    path.startsWith('#')
  ) {
    return path;
  }

  const cleanPath = path.startsWith('/') ? path : `/${path}`;
  if (
    NORMALIZED_BASE &&
    (cleanPath === NORMALIZED_BASE || cleanPath.startsWith(`${NORMALIZED_BASE}/`))
  ) {
    return cleanPath;
  }

  if (cleanPath === '/') {
    return NORMALIZED_BASE ? `${NORMALIZED_BASE}/` : '/';
  }

  return `${NORMALIZED_BASE}${cleanPath}`;
}
