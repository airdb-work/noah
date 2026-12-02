import { useMemo, useState, type SubmitEvent } from 'react';
import {
  ArrowUpRight,
  Check,
  Filter,
  Plus,
  Search,
  Server,
  SlidersHorizontal,
  X,
} from 'lucide-react';
import {
  MOCK_SERVICES,
  STATUS_META,
  type ServiceInstance,
  type ServiceStatus,
} from '@/data/mock';
import { withBase } from '@/lib/url';

const STATUS_OPTIONS: Array<{ value: 'all' | ServiceStatus; label: string }> = [
  { value: 'all', label: '全部状态' },
  { value: 'running', label: '运行中' },
  { value: 'syncing', label: '同步中' },
  { value: 'degraded', label: '性能告警' },
  { value: 'stopped', label: '已停止' },
];

export default function ServiceListPanel() {
  const [services, setServices] = useState<ServiceInstance[]>(MOCK_SERVICES);
  const [query, setQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | ServiceStatus>('all');
  const [envFilter, setEnvFilter] = useState<'all' | 'production' | 'staging' | 'development'>('all');
  const [drawerOpen, setDrawerOpen] = useState(false);

  // Mock create drawer state
  const [newName, setNewName] = useState('');
  const [newRegion, setNewRegion] = useState('ap-east-1');
  const [newEnv, setNewEnv] = useState<'production' | 'staging' | 'development'>('production');
  const [newReplicas, setNewReplicas] = useState(2);
  const [toast, setToast] = useState<string | null>(null);

  const filtered = useMemo(() => {
    return services.filter((svc) => {
      if (statusFilter !== 'all' && svc.status !== statusFilter) return false;
      if (envFilter !== 'all' && svc.env !== envFilter) return false;
      if (!query.trim()) return true;
      const q = query.toLowerCase();
      return (
        svc.name.toLowerCase().includes(q) ||
        svc.id.toLowerCase().includes(q) ||
        svc.slug.toLowerCase().includes(q) ||
        svc.region.toLowerCase().includes(q) ||
        svc.tags.some((t) => t.toLowerCase().includes(q))
      );
    });
  }, [services, query, statusFilter, envFilter]);

  const counts = useMemo(() => {
    const map: Record<string, number> = { all: services.length };
    for (const s of services) {
      map[s.status] = (map[s.status] ?? 0) + 1;
    }
    return map;
  }, [services]);

  const handleCreate = (e: SubmitEvent<HTMLFormElement>) => {
    e.preventDefault();
    const trimmed = newName.trim();
    if (!trimmed) return;
    const id = trimmed
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '') || `noah-svc-${services.length + 1}`;

    const created: ServiceInstance = {
      ...MOCK_SERVICES[0],
      id: MOCK_SERVICES[0].id, // fallback detail link for newly mocked row in SSG mode
      name: trimmed,
      slug: `svc_${Math.random().toString(36).slice(2, 10)}`,
      status: 'syncing',
      env: newEnv,
      region: newRegion,
      version: 'v0.0.4',
      replicas: { ready: 0, desired: newReplicas },
      endpoint: `https://${id}.noah.airdb.dev`,
      p99LatencyMs: 18,
      rps: 0,
      updatedAt: '刚刚',
      tags: ['custom', newEnv],
    };

    setServices([created, ...services]);
    setNewName('');
    setDrawerOpen(false);
    setToast(`已创建预览服务「${trimmed}」（本地模拟状态，尚未提交后端）`);
    setTimeout(() => setToast(null), 3200);
  };

  return (
    <div className="space-y-4">
      {toast && (
        <div className="flex items-center justify-between rounded-lg border border-emerald-500/30 bg-emerald-500/10 px-3.5 py-2.5 text-xs font-medium text-emerald-800 dark:text-emerald-200">
          <span className="inline-flex items-center gap-2">
            <Check className="h-4 w-4" />
            {toast}
          </span>
          <button type="button" onClick={() => setToast(null)}>
            <X className="h-3.5 w-3.5" />
          </button>
        </div>
      )}

      {/* Toolbar */}
      <div className="flex flex-col gap-3 rounded-xl border border-zinc-200 bg-white p-3.5 dark:border-zinc-800 dark:bg-zinc-900/40">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="relative min-w-[240px] flex-1 max-w-md">
            <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-zinc-400" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="按名称、ID、区域或标签过滤..."
              className="h-9 w-full rounded-lg border border-zinc-200 bg-zinc-50/70 pr-3 pl-9 text-sm text-zinc-900 placeholder:text-zinc-400 focus:border-zinc-400 focus:bg-white focus:outline-none dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-100 dark:focus:border-zinc-600"
            />
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div className="inline-flex items-center gap-1.5 rounded-lg border border-zinc-200 bg-white px-2.5 py-1.5 text-xs text-zinc-600 dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-300">
              <SlidersHorizontal className="h-3.5 w-3.5 text-zinc-400" />
              <select
                value={envFilter}
                onChange={(e) =>
                  setEnvFilter(e.target.value as 'all' | 'production' | 'staging' | 'development')
                }
                aria-label="筛选环境"
                className="bg-transparent focus:outline-none"
              >
                <option value="all">全部环境</option>
                <option value="production">Production</option>
                <option value="staging">Staging</option>
                <option value="development">Development</option>
              </select>
            </div>

            <button
              type="button"
              onClick={() => setDrawerOpen(true)}
              className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-zinc-950 px-3.5 text-xs font-medium text-white transition-colors hover:bg-zinc-800 dark:bg-zinc-50 dark:text-zinc-950 dark:hover:bg-zinc-200"
            >
              <Plus className="h-3.5 w-3.5" />
              新建服务
            </button>
          </div>
        </div>

        {/* Status pills */}
        <div className="flex flex-wrap items-center gap-1.5 border-t border-zinc-100 pt-3 dark:border-zinc-800/80">
          <Filter className="mr-1 h-3.5 w-3.5 text-zinc-400" />
          {STATUS_OPTIONS.map((opt) => {
            const active = statusFilter === opt.value;
            const count = counts[opt.value] ?? 0;
            return (
              <button
                key={opt.value}
                type="button"
                onClick={() => setStatusFilter(opt.value)}
                className={`inline-flex items-center gap-1.5 rounded-md px-2.5 py-1 text-xs font-medium transition-colors ${
                  active
                    ? 'bg-zinc-900 text-white dark:bg-zinc-100 dark:text-zinc-950'
                    : 'bg-zinc-100/80 text-zinc-600 hover:bg-zinc-200/70 hover:text-zinc-900 dark:bg-zinc-900 dark:text-zinc-400 dark:hover:bg-zinc-800 dark:hover:text-zinc-200'
                }`}
              >
                <span>{opt.label}</span>
                <span
                  className={`font-mono text-[11px] ${
                    active ? 'text-zinc-300 dark:text-zinc-600' : 'text-zinc-400'
                  }`}
                >
                  {count}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Data Table */}
      <div className="overflow-hidden rounded-xl border border-zinc-200 bg-white dark:border-zinc-800 dark:bg-zinc-900/40">
        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-zinc-200 bg-zinc-50/80 text-xs font-medium text-zinc-500 dark:border-zinc-800 dark:bg-zinc-900/80 dark:text-zinc-400">
                <th className="px-4 py-3">服务实例</th>
                <th className="px-4 py-3">状态</th>
                <th className="px-4 py-3">环境 / 区域</th>
                <th className="px-4 py-3">副本</th>
                <th className="px-4 py-3">P99 / RPS</th>
                <th className="px-4 py-3">版本</th>
                <th className="px-4 py-3 text-right">更新时间</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-100 dark:divide-zinc-800/80">
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={7} className="px-4 py-12 text-center text-sm text-zinc-500">
                    当前筛选条件下暂无服务实例
                  </td>
                </tr>
              ) : (
                filtered.map((svc) => {
                  const meta = STATUS_META[svc.status];
                  return (
                    <tr
                      key={svc.slug}
                      className="group transition-colors hover:bg-zinc-50/90 dark:hover:bg-zinc-900/70"
                    >
                      <td className="px-4 py-3.5">
                        <a
                          href={withBase(`/console/services/${svc.id}`)}
                          className="flex items-start gap-3"
                        >
                          <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-zinc-200 bg-zinc-50 text-zinc-600 transition-colors group-hover:border-zinc-300 group-hover:bg-white dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-400">
                            <Server className="h-4 w-4" />
                          </span>
                          <div className="min-w-0">
                            <div className="flex items-center gap-1.5 font-medium text-zinc-950 group-hover:text-blue-600 dark:text-zinc-100 dark:group-hover:text-blue-400">
                              <span>{svc.name}</span>
                              <ArrowUpRight className="h-3.5 w-3.5 opacity-0 transition-opacity group-hover:opacity-100" />
                            </div>
                            <div className="mt-0.5 flex items-center gap-2 font-mono text-xs text-zinc-500 dark:text-zinc-400">
                              <span>{svc.slug}</span>
                              <span className="text-zinc-300 dark:text-zinc-700">·</span>
                              <span className="truncate max-w-[200px]">{svc.owner}</span>
                            </div>
                          </div>
                        </a>
                      </td>

                      <td className="px-4 py-3.5">
                        <span
                          className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-medium ${meta.badgeClass}`}
                        >
                          <span className={`h-1.5 w-1.5 rounded-full ${meta.dotClass}`} />
                          {meta.label}
                        </span>
                      </td>

                      <td className="px-4 py-3.5">
                        <div className="flex flex-col gap-0.5">
                          <span className="font-mono text-xs font-medium text-zinc-800 dark:text-zinc-200">
                            {svc.env}
                          </span>
                          <span className="font-mono text-[11px] text-zinc-500">{svc.region}</span>
                        </div>
                      </td>

                      <td className="px-4 py-3.5 font-mono text-xs">
                        <span className="font-medium text-zinc-900 dark:text-zinc-100">
                          {svc.replicas.ready}
                        </span>
                        <span className="text-zinc-400"> / {svc.replicas.desired}</span>
                      </td>

                      <td className="px-4 py-3.5 font-mono text-xs">
                        <div className="text-zinc-900 dark:text-zinc-100">
                          {svc.p99LatencyMs > 0 ? `${svc.p99LatencyMs} ms` : '—'}
                        </div>
                        <div className="text-[11px] text-zinc-500">
                          {svc.rps > 0 ? `${svc.rps.toLocaleString()} rps` : 'idle'}
                        </div>
                      </td>

                      <td className="px-4 py-3.5">
                        <span className="rounded-md border border-zinc-200 bg-zinc-50 px-2 py-0.5 font-mono text-xs text-zinc-700 dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-300">
                          {svc.version}
                        </span>
                      </td>

                      <td className="px-4 py-3.5 text-right text-xs text-zinc-500 dark:text-zinc-400">
                        {svc.updatedAt}
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        <div className="flex items-center justify-between border-t border-zinc-200 bg-zinc-50/60 px-4 py-2.5 text-xs text-zinc-500 dark:border-zinc-800 dark:bg-zinc-950/40 dark:text-zinc-400">
          <span>
            显示 <strong className="font-medium text-zinc-900 dark:text-zinc-200">{filtered.length}</strong> /{' '}
            {services.length} 个服务实例
          </span>
          <span className="font-mono text-[11px]">Mock Dataset · Static Mode</span>
        </div>
      </div>

      {/* Create Service Slide-Over Drawer */}
      {drawerOpen && (
        <div
          className="fixed inset-0 z-50 flex justify-end bg-zinc-950/40 backdrop-blur-[2px]"
          onClick={() => setDrawerOpen(false)}
        >
          <div
            className="flex h-full w-full max-w-md flex-col border-l border-zinc-200 bg-white shadow-2xl dark:border-zinc-800 dark:bg-zinc-950"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-zinc-200 px-5 py-4 dark:border-zinc-800">
              <div>
                <h3 className="text-sm font-semibold text-zinc-950 dark:text-zinc-50">
                  新建控制面服务
                </h3>
                <p className="mt-0.5 text-xs text-zinc-500 dark:text-zinc-400">
                  前端样式交互预览，提交后将在本地列表即时呈现
                </p>
              </div>
              <button
                type="button"
                onClick={() => setDrawerOpen(false)}
                className="rounded-md p-1.5 text-zinc-400 hover:bg-zinc-100 hover:text-zinc-800 dark:hover:bg-zinc-900 dark:hover:text-zinc-200"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <form onSubmit={handleCreate} className="flex flex-1 flex-col justify-between p-5">
              <div className="space-y-4">
                <div>
                  <label className="mb-1.5 block text-xs font-medium text-zinc-700 dark:text-zinc-300">
                    服务名称
                  </label>
                  <input
                    type="text"
                    required
                    value={newName}
                    onChange={(e) => setNewName(e.target.value)}
                    placeholder="例如：Noah Webhook Relay"
                    className="h-9 w-full rounded-lg border border-zinc-200 bg-white px-3 text-sm text-zinc-950 placeholder:text-zinc-400 focus:border-zinc-400 focus:outline-none dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-100"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="mb-1.5 block text-xs font-medium text-zinc-700 dark:text-zinc-300">
                      目标环境
                    </label>
                    <select
                      value={newEnv}
                      onChange={(e) =>
                        setNewEnv(e.target.value as 'production' | 'staging' | 'development')
                      }
                      className="h-9 w-full rounded-lg border border-zinc-200 bg-white px-2.5 text-sm text-zinc-950 focus:border-zinc-400 focus:outline-none dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-100"
                    >
                      <option value="production">production</option>
                      <option value="staging">staging</option>
                      <option value="development">development</option>
                    </select>
                  </div>

                  <div>
                    <label className="mb-1.5 block text-xs font-medium text-zinc-700 dark:text-zinc-300">
                      部署区域
                    </label>
                    <select
                      value={newRegion}
                      onChange={(e) => setNewRegion(e.target.value)}
                      className="h-9 w-full rounded-lg border border-zinc-200 bg-white px-2.5 font-mono text-xs text-zinc-950 focus:border-zinc-400 focus:outline-none dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-100"
                    >
                      <option value="ap-east-1">ap-east-1</option>
                      <option value="ap-northeast-1">ap-northeast-1</option>
                      <option value="us-west-2">us-west-2</option>
                      <option value="eu-central-1">eu-central-1</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="mb-1.5 block text-xs font-medium text-zinc-700 dark:text-zinc-300">
                    期望副本数 ({newReplicas})
                  </label>
                  <input
                    type="range"
                    min={1}
                    max={8}
                    value={newReplicas}
                    onChange={(e) => setNewReplicas(Number(e.target.value))}
                    className="w-full accent-blue-600"
                  />
                  <div className="mt-1 flex justify-between font-mono text-[11px] text-zinc-400">
                    <span>1</span>
                    <span>4</span>
                    <span>8</span>
                  </div>
                </div>

                <div className="rounded-lg border border-zinc-200 bg-zinc-50 p-3 text-xs leading-5 text-zinc-600 dark:border-zinc-800 dark:bg-zinc-900/60 dark:text-zinc-400">
                  后续接入后端后，该表单将调用{' '}
                  <code className="rounded bg-zinc-200/70 px-1 py-0.5 font-mono text-[11px] text-zinc-900 dark:bg-zinc-800 dark:text-zinc-200">
                    POST /api/v1/services
                  </code>{' '}
                  并触发控制面异步编排。
                </div>
              </div>

              <div className="flex items-center justify-end gap-2 border-t border-zinc-200 pt-4 dark:border-zinc-800">
                <button
                  type="button"
                  onClick={() => setDrawerOpen(false)}
                  className="h-9 rounded-lg border border-zinc-200 px-3.5 text-xs font-medium text-zinc-700 hover:bg-zinc-100 dark:border-zinc-800 dark:text-zinc-300 dark:hover:bg-zinc-900"
                >
                  取消
                </button>
                <button
                  type="submit"
                  className="h-9 rounded-lg bg-zinc-950 px-4 text-xs font-medium text-white hover:bg-zinc-800 dark:bg-zinc-50 dark:text-zinc-950 dark:hover:bg-zinc-200"
                >
                  确认创建
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
