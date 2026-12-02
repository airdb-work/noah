import { useEffect, useState } from 'react';
import { ChevronDown, ExternalLink, LayoutDashboard, LogIn, LogOut } from 'lucide-react';
import {
  fetchCurrentUser,
  getGithubLoginUrl,
  logoutSession,
  type AuthUser,
} from '@/lib/api';
import { withBase } from '@/lib/url';

interface HeaderUserMenuProps {
  variant?: 'console' | 'site';
}

export default function HeaderUserMenu({ variant = 'console' }: HeaderUserMenuProps) {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [loading, setLoading] = useState(true);
  const [open, setOpen] = useState(false);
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

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open]);

  const handleLogout = async () => {
    setLoggingOut(true);
    setOpen(false);
    await logoutSession();
    window.location.href = withBase('/login');
  };

  if (loading) {
    return (
      <div
        aria-hidden="true"
        className="h-8 w-24 animate-pulse rounded-md border border-zinc-200/80 bg-zinc-100/80 dark:border-zinc-800 dark:bg-zinc-900"
      />
    );
  }

  if (!user) {
    if (variant === 'site') {
      return (
        <a
          href={withBase('/login')}
          className="inline-flex h-8 items-center rounded-md px-3 text-xs font-medium text-zinc-600 transition-colors hover:bg-zinc-100 hover:text-zinc-950 dark:text-zinc-400 dark:hover:bg-zinc-900 dark:hover:text-zinc-100"
        >
          登录
        </a>
      );
    }

    return (
      <a
        href={getGithubLoginUrl('/console')}
        className="inline-flex h-8 items-center gap-1.5 rounded-md border border-zinc-200 bg-white px-2.5 text-xs font-medium text-zinc-800 transition-colors hover:bg-zinc-100 hover:text-zinc-950 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-200 dark:hover:bg-zinc-800 dark:hover:text-zinc-50"
      >
        <LogIn className="h-3.5 w-3.5" />
        <span>GitHub 登录</span>
      </a>
    );
  }

  const githubLogin = user.login?.trim() || '';
  const displayName = user.name?.trim() || githubLogin || 'GitHub User';
  const triggerLabel = githubLogin ? `@${githubLogin}` : displayName;
  const initials = (githubLogin || displayName || 'NW').slice(0, 2).toUpperCase();

  return (
    <div className="relative">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        aria-haspopup="menu"
        title={user.email ? `${displayName} (${triggerLabel}) · ${user.email}` : `${displayName} (${triggerLabel})`}
        className="inline-flex h-8 max-w-[180px] items-center gap-2 rounded-md border border-zinc-200 bg-white px-2 text-xs font-medium text-zinc-800 transition-colors hover:bg-zinc-100 hover:text-zinc-950 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-200 dark:hover:bg-zinc-800 dark:hover:text-zinc-50"
      >
        {user.avatarUrl ? (
          <img
            src={user.avatarUrl}
            alt={triggerLabel}
            className="h-5 w-5 shrink-0 rounded-full border border-zinc-200 object-cover dark:border-zinc-700"
          />
        ) : (
          <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-zinc-900 font-mono text-[10px] font-semibold text-white dark:bg-zinc-100 dark:text-zinc-950">
            {initials}
          </span>
        )}
        <span className="truncate font-mono text-xs">{triggerLabel}</span>
        <ChevronDown className="h-3.5 w-3.5 shrink-0 text-zinc-400" />
      </button>

      {open && (
        <>
          <div className="fixed inset-0 z-40" onClick={() => setOpen(false)} />
          <div
            role="menu"
            className="absolute right-0 z-50 mt-1.5 w-56 overflow-hidden rounded-lg border border-zinc-200 bg-white p-1 shadow-lg dark:border-zinc-800 dark:bg-zinc-950"
          >
            <div className="border-b border-zinc-100 px-2.5 py-2 dark:border-zinc-800/80">
              <div className="flex items-center gap-1.5 text-[10px] text-emerald-600 dark:text-emerald-400">
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                <span>GitHub 已登录</span>
              </div>
              <div className="mt-1 truncate text-xs font-medium text-zinc-900 dark:text-zinc-100">
                {displayName}
              </div>
              {githubLogin && (
                <div className="truncate font-mono text-[11px] text-zinc-500 dark:text-zinc-400">
                  @{githubLogin}
                </div>
              )}
              {user.email && (
                <div className="truncate font-mono text-[10px] text-zinc-400 dark:text-zinc-500">
                  {user.email}
                </div>
              )}
            </div>

            <div className="py-1">
              {variant === 'site' && (
                <a
                  href={withBase('/console')}
                  role="menuitem"
                  className="flex w-full items-center gap-2 rounded-md px-2.5 py-1.5 text-xs text-zinc-700 transition-colors hover:bg-zinc-100 hover:text-zinc-950 dark:text-zinc-300 dark:hover:bg-zinc-900 dark:hover:text-zinc-50"
                >
                  <LayoutDashboard className="h-3.5 w-3.5 text-zinc-400" />
                  <span>控制台</span>
                </a>
              )}

              {githubLogin && (
                <a
                  href={`https://github.com/${encodeURIComponent(githubLogin)}`}
                  target="_blank"
                  rel="noreferrer"
                  role="menuitem"
                  onClick={() => setOpen(false)}
                  className="flex w-full items-center gap-2 rounded-md px-2.5 py-1.5 text-xs text-zinc-700 transition-colors hover:bg-zinc-100 hover:text-zinc-950 dark:text-zinc-300 dark:hover:bg-zinc-900 dark:hover:text-zinc-50"
                >
                  <ExternalLink className="h-3.5 w-3.5 text-zinc-400" />
                  <span>GitHub 主页</span>
                </a>
              )}

              <button
                type="button"
                role="menuitem"
                disabled={loggingOut}
                onClick={handleLogout}
                className="flex w-full items-center gap-2 rounded-md px-2.5 py-1.5 text-left text-xs text-rose-600 transition-colors hover:bg-rose-50 disabled:opacity-50 dark:text-rose-400 dark:hover:bg-rose-950/40"
              >
                <LogOut className="h-3.5 w-3.5" />
                <span>{loggingOut ? '正在退出...' : '退出登录'}</span>
              </button>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
