import { useEffect, useMemo, useState } from 'react';
import {
  ArrowRight,
  BookOpen,
  Boxes,
  LayoutDashboard,
  LogIn,
  Search,
  Server,
  UserPlus,
  X,
} from 'lucide-react';
import { MOCK_SERVICES, STATUS_META } from '@/data/mock';
import { withBase } from '@/lib/url';

interface CommandItem {
  id: string;
  group: string;
  title: string;
  subtitle: string;
  href: string;
  badge?: string;
  icon: 'dashboard' | 'services' | 'docs' | 'service' | 'login' | 'register';
}

const STATIC_COMMANDS: CommandItem[] = [
  {
    id: 'nav-console',
    group: '快捷导航',
    title: '控制台总览',
    subtitle: '查看集群健康度、请求指标与最新事件',
    href: '/console',
    icon: 'dashboard',
  },
  {
    id: 'nav-services',
    group: '快捷导航',
    title: '服务实例列表',
    subtitle: '管理与筛选所有 Noah 控制面工作负载',
    href: '/console/services',
    icon: 'services',
  },
  {
    id: 'nav-docs',
    group: '快捷导航',
    title: '控制面文档',
    subtitle: '极简架构说明、前后端分离规范与 API 约定',
    href: '/docs',
    icon: 'docs',
  },
  {
    id: 'nav-login',
    group: '账户与鉴权',
    title: '登录控制台',
    subtitle: '邮箱密码或 OIDC 单点登录页面',
    href: '/login',
    icon: 'login',
  },
  {
    id: 'nav-register',
    group: '账户与鉴权',
    title: '注册工作区账户',
    subtitle: '创建新的组织空间与控制面管理员账号',
    href: '/register',
    icon: 'register',
  },
];

export default function CommandPalette({ compact = false }: { compact?: boolean }) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setOpen((prev) => !prev);
      } else if (e.key === 'Escape') {
        setOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const items = useMemo<CommandItem[]>(() => {
    const serviceItems: CommandItem[] = MOCK_SERVICES.map((svc) => ({
      id: `svc-${svc.id}`,
      group: '服务实例',
      title: svc.name,
      subtitle: `${svc.id} · ${svc.region} · ${svc.version}`,
      href: `/console/services/${svc.id}`,
      badge: STATUS_META[svc.status].label,
      icon: 'service',
    }));

    const all = [...STATIC_COMMANDS, ...serviceItems];
    if (!query.trim()) return all;
    const q = query.toLowerCase();
    return all.filter(
      (item) =>
        item.title.toLowerCase().includes(q) ||
        item.subtitle.toLowerCase().includes(q) ||
        item.group.toLowerCase().includes(q)
    );
  }, [query]);

  const grouped = useMemo(() => {
    const map = new Map<string, CommandItem[]>();
    for (const item of items) {
      const list = map.get(item.group) ?? [];
      list.push(item);
      map.set(item.group, list);
    }
    return Array.from(map.entries());
  }, [items]);

  const renderIcon = (icon: CommandItem['icon']) => {
    const cls = 'h-4 w-4 text-zinc-500 dark:text-zinc-400';
    switch (icon) {
      case 'dashboard':
        return <LayoutDashboard className={cls} />;
      case 'services':
        return <Boxes className={cls} />;
      case 'docs':
        return <BookOpen className={cls} />;
      case 'login':
        return <LogIn className={cls} />;
      case 'register':
        return <UserPlus className={cls} />;
      default:
        return <Server className={cls} />;
    }
  };

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className={`inline-flex items-center justify-between gap-3 rounded-md border border-zinc-200 bg-zinc-50/80 text-xs text-zinc-500 transition-colors hover:border-zinc-300 hover:bg-zinc-100 hover:text-zinc-800 dark:border-zinc-800 dark:bg-zinc-900/70 dark:text-zinc-400 dark:hover:border-zinc-700 dark:hover:bg-zinc-800 dark:hover:text-zinc-200 ${
          compact ? 'h-8 px-2.5' : 'h-8 w-52 px-2.5 lg:w-64'
        }`}
      >
        <span className="inline-flex items-center gap-2 truncate">
          <Search className="h-3.5 w-3.5 shrink-0" />
          <span className="truncate">{compact ? '搜索...' : '搜索服务、页面或文档...'}</span>
        </span>
        <kbd className="hidden rounded border border-zinc-200 bg-white px-1.5 py-0.5 font-mono text-[10px] font-medium text-zinc-500 sm:inline-block dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-400">
          ⌘K
        </kbd>
      </button>

      {open && (
        <div
          className="fixed inset-0 z-50 flex items-start justify-center bg-zinc-950/40 px-4 pt-20 backdrop-blur-[2px]"
          onClick={() => setOpen(false)}
        >
          <div
            className="w-full max-w-xl overflow-hidden rounded-xl border border-zinc-200 bg-white shadow-2xl dark:border-zinc-800 dark:bg-zinc-950"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center gap-2.5 border-b border-zinc-200 px-3.5 py-3 dark:border-zinc-800">
              <Search className="h-4 w-4 text-zinc-400" />
              <input
                type="text"
                autoFocus
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="输入服务名称、页面路径或关键词..."
                className="w-full bg-transparent text-sm text-zinc-900 placeholder:text-zinc-400 focus:outline-none dark:text-zinc-100"
              />
              <button
                type="button"
                onClick={() => setOpen(false)}
                className="rounded p-1 text-zinc-400 hover:bg-zinc-100 hover:text-zinc-700 dark:hover:bg-zinc-800 dark:hover:text-zinc-200"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="max-h-[380px] overflow-y-auto p-2">
              {grouped.length === 0 ? (
                <div className="py-12 text-center text-sm text-zinc-500">
                  没有找到与 &ldquo;{query}&rdquo; 匹配的结果
                </div>
              ) : (
                grouped.map(([groupName, groupItems]) => (
                  <div key={groupName} className="mb-2 last:mb-0">
                    <div className="px-2.5 py-1.5 text-[11px] font-medium tracking-wide text-zinc-400 uppercase">
                      {groupName}
                    </div>
                    <div className="space-y-0.5">
                      {groupItems.map((item) => (
                        <a
                          key={item.id}
                          href={withBase(item.href)}
                          onClick={() => setOpen(false)}
                          className="group flex items-center justify-between gap-3 rounded-lg px-2.5 py-2 transition-colors hover:bg-zinc-100 dark:hover:bg-zinc-900"
                        >
                          <div className="flex min-w-0 items-center gap-3">
                            <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-md border border-zinc-200 bg-white dark:border-zinc-800 dark:bg-zinc-900">
                              {renderIcon(item.icon)}
                            </span>
                            <div className="min-w-0">
                              <div className="truncate text-sm font-medium text-zinc-900 dark:text-zinc-100">
                                {item.title}
                              </div>
                              <div className="truncate font-mono text-xs text-zinc-500 dark:text-zinc-400">
                                {item.subtitle}
                              </div>
                            </div>
                          </div>
                          <div className="flex shrink-0 items-center gap-2">
                            {item.badge && (
                              <span className="rounded-full border border-zinc-200 bg-zinc-50 px-2 py-0.5 text-[11px] text-zinc-600 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-400">
                                {item.badge}
                              </span>
                            )}
                            <ArrowRight className="h-3.5 w-3.5 text-zinc-400 opacity-0 transition-opacity group-hover:opacity-100" />
                          </div>
                        </a>
                      ))}
                    </div>
                  </div>
                ))
              )}
            </div>

            <div className="flex items-center justify-between border-t border-zinc-200 bg-zinc-50/70 px-3.5 py-2 text-[11px] text-zinc-500 dark:border-zinc-800 dark:bg-zinc-900/50 dark:text-zinc-400">
              <span>Noah Control Plane 快速跳转</span>
              <span className="font-mono">ESC 关闭</span>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
