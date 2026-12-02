import { useEffect, useState } from 'react';
import { LogIn, LogOut } from 'lucide-react';
import {
  fetchCurrentUser,
  getGithubLoginUrl,
  logoutSession,
  type AuthUser,
} from '@/lib/api';
import { withBase } from '@/lib/url';

export default function ConsoleUserPanel() {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [loading, setLoading] = useState(true);
  const [loggingOut, setLoggingOut] = useState(false);

  useEffect(() => {
    let active = true;
    fetchCurrentUser().then((u) => {
      if (!active) return;
      setUser(u);
      setLoading(false);
    });
    return () => {
      active = false;
    };
  }, []);

  const handleLogout = async () => {
    setLoggingOut(true);
    await logoutSession();
    window.location.href = withBase('/login');
  };

  const githubLogin = user?.login?.trim() || '';
  const displayName = user?.name?.trim() || githubLogin || 'GitHub User';
  const initials = (githubLogin || displayName || 'NW').slice(0, 2).toUpperCase();

  return (
    <div className="border-t border-zinc-200/80 p-3 dark:border-zinc-800/80">
      <div className="mb-2.5 flex items-center justify-between rounded-lg border border-zinc-200/80 bg-zinc-50/70 px-2.5 py-2 text-[11px] dark:border-zinc-800 dark:bg-zinc-900/50">
        <span className="inline-flex min-w-0 items-center gap-1.5 text-zinc-600 dark:text-zinc-300">
          <span
            className={`h-1.5 w-1.5 shrink-0 rounded-full ${
              user ? 'bg-emerald-500' : 'bg-amber-500'
            }`}
          />
          <span className="truncate">
            {loading
              ? '检查会话...'
              : user
              ? githubLogin
                ? `GitHub · @${githubLogin}`
                : 'GitHub 已登录'
              : '未登录 · 预览模式'}
          </span>
        </span>
        <a
          href={withBase('/docs#auth')}
          className="shrink-0 font-mono text-blue-600 hover:underline dark:text-blue-400"
        >
          OAuth
        </a>
      </div>

      {user ? (
        <div className="flex items-center justify-between gap-2 px-1">
          <div className="flex min-w-0 items-center gap-2.5">
            {user.avatarUrl ? (
              <img
                src={user.avatarUrl}
                alt={githubLogin ? `@${githubLogin}` : displayName}
                className="h-7 w-7 shrink-0 rounded-full border border-zinc-200 object-cover dark:border-zinc-700"
              />
            ) : (
              <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-zinc-900 font-mono text-[11px] font-semibold text-white dark:bg-zinc-100 dark:text-zinc-950">
                {initials}
              </div>
            )}
            <div className="min-w-0">
              {githubLogin ? (
                <a
                  href={`https://github.com/${encodeURIComponent(githubLogin)}`}
                  target="_blank"
                  rel="noreferrer"
                  title={
                    user.email
                      ? `${displayName} (@${githubLogin}) · ${user.email}`
                      : `${displayName} (@${githubLogin})`
                  }
                  className="block truncate font-mono text-xs font-medium text-zinc-900 hover:text-blue-600 dark:text-zinc-100 dark:hover:text-blue-400"
                >
                  @{githubLogin}
                </a>
              ) : (
                <div className="truncate text-xs font-medium text-zinc-900 dark:text-zinc-100">
                  {displayName}
                </div>
              )}
              <div
                className="truncate text-[10px] text-zinc-500"
                title={user.email || displayName}
              >
                {user.name && githubLogin && user.name !== githubLogin
                  ? user.name
                  : user.email || user.id}
              </div>
            </div>
          </div>

          <button
            type="button"
            disabled={loggingOut}
            onClick={handleLogout}
            title="退出登录"
            className="inline-flex shrink-0 items-center gap-1 rounded-md px-2 py-1 text-[11px] text-zinc-500 transition-colors hover:bg-zinc-100 hover:text-zinc-900 disabled:opacity-50 dark:hover:bg-zinc-900 dark:hover:text-zinc-100"
          >
            <LogOut className="h-3 w-3" />
            <span>退出</span>
          </button>
        </div>
      ) : (
        <a
          href={getGithubLoginUrl('/console')}
          className="flex h-8 w-full items-center justify-center gap-1.5 rounded-lg border border-zinc-200 bg-white text-xs font-medium text-zinc-800 transition-colors hover:bg-zinc-50 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-200 dark:hover:bg-zinc-800"
        >
          <LogIn className="h-3.5 w-3.5" />
          <span>使用 GitHub 登录</span>
        </a>
      )}
    </div>
  );
}
