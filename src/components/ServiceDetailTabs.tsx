import { useState } from 'react';
import {
  Activity,
  Check,
  Copy,
  Eye,
  EyeOff,
  FileCode2,
  RefreshCw,
  Terminal,
} from 'lucide-react';
import type { ServiceInstance } from '@/data/mock';
import CodeTabs from './CodeTabs';

type TabKey = 'overview' | 'config' | 'logs' | 'integration';

export default function ServiceDetailTabs({ service }: { service: ServiceInstance }) {
  const [tab, setTab] = useState<TabKey>('overview');
  const [logLevel, setLogLevel] = useState<'ALL' | 'INFO' | 'WARN' | 'ERROR'>('ALL');
  const [revealedSecrets, setRevealedSecrets] = useState<Record<string, boolean>>({});
  const [copiedYaml, setCopiedYaml] = useState(false);
  const [deployNotice, setDeployNotice] = useState<string | null>(null);

  const filteredLogs = service.logs.filter(
    (log) => logLevel === 'ALL' || log.level === logLevel
  );

  const copyYaml = async () => {
    try {
      await navigator.clipboard.writeText(service.configYaml);
      setCopiedYaml(true);
      setTimeout(() => setCopiedYaml(false), 1800);
    } catch {
      // ignore
    }
  };

  const triggerMockRollout = () => {
    setDeployNotice(`已向 ${service.id} 下发滚动重启演练指令（纯前端状态预览）`);
    setTimeout(() => setDeployNotice(null), 3000);
  };

  const tabs: Array<{ key: TabKey; label: string; icon: typeof Activity }> = [
    { key: 'overview', label: '运行概览', icon: Activity },
    { key: 'config', label: '声明式配置', icon: FileCode2 },
    { key: 'logs', label: '实时日志', icon: Terminal },
    { key: 'integration', label: '接入说明', icon: Copy },
  ];

  return (
    <div className="space-y-5">
      {deployNotice && (
        <div className="flex items-center gap-2 rounded-lg border border-blue-500/25 bg-blue-500/10 px-3.5 py-2.5 text-xs font-medium text-blue-700 dark:text-blue-300">
          <RefreshCw className="h-3.5 w-3.5 animate-spin" />
          <span>{deployNotice}</span>
        </div>
      )}

      {/* Tab Header */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-zinc-200 dark:border-zinc-800">
        <div className="-mb-px flex items-center gap-1 overflow-x-auto">
          {tabs.map((t) => {
            const Icon = t.icon;
            const active = tab === t.key;
            return (
              <button
                key={t.key}
                type="button"
                onClick={() => setTab(t.key)}
                className={`inline-flex items-center gap-1.5 border-b-2 px-3.5 py-2.5 text-xs font-medium whitespace-nowrap transition-colors ${
                  active
                    ? 'border-zinc-950 text-zinc-950 dark:border-zinc-50 dark:text-zinc-50'
                    : 'border-transparent text-zinc-500 hover:border-zinc-300 hover:text-zinc-900 dark:text-zinc-400 dark:hover:border-zinc-700 dark:hover:text-zinc-200'
                }`}
              >
                <Icon className="h-3.5 w-3.5" />
                {t.label}
              </button>
            );
          })}
        </div>

        <button
          type="button"
          onClick={triggerMockRollout}
          className="mb-2 inline-flex items-center gap-1.5 rounded-lg border border-zinc-200 bg-white px-3 py-1.5 text-xs font-medium text-zinc-700 transition-colors hover:bg-zinc-50 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-200 dark:hover:bg-zinc-800"
        >
          <RefreshCw className="h-3.5 w-3.5" />
          触发滚动发布
        </button>
      </div>

      {/* Tab 1: Overview */}
      {tab === 'overview' && (
        <div className="grid gap-5 lg:grid-cols-3">
          <div className="space-y-5 lg:col-span-2">
            <div className="overflow-hidden rounded-xl border border-zinc-200 bg-white dark:border-zinc-800 dark:bg-zinc-900/40">
              <div className="border-b border-zinc-200 px-4 py-3 dark:border-zinc-800">
                <h3 className="text-xs font-semibold tracking-wide text-zinc-900 uppercase dark:text-zinc-100">
                  活跃节点拓扑 ({service.nodes.length})
                </h3>
              </div>

              {service.nodes.length === 0 ? (
                <div className="px-4 py-10 text-center text-xs text-zinc-500">
                  当前服务处于已停止状态，无活跃计算节点。
                </div>
              ) : (
                <div className="divide-y divide-zinc-100 dark:divide-zinc-800/80">
                  {service.nodes.map((node) => (
                    <div
                      key={node.id}
                      className="flex flex-wrap items-center justify-between gap-4 px-4 py-3.5"
                    >
                      <div className="flex items-center gap-3">
                        <span
                          className={`h-2 w-2 rounded-full ${
                            node.status === 'healthy' ? 'bg-emerald-500' : 'bg-amber-500'
                          }`}
                        />
                        <div>
                          <div className="font-mono text-xs font-semibold text-zinc-900 dark:text-zinc-100">
                            {node.id}
                          </div>
                          <div className="mt-0.5 font-mono text-[11px] text-zinc-500">
                            {node.zone} · {node.ip} · 运行 {node.uptime}
                          </div>
                        </div>
                      </div>

                      <div className="flex items-center gap-5 font-mono text-xs">
                        <div className="w-24">
                          <div className="mb-1 flex justify-between text-[11px] text-zinc-500">
                            <span>CPU</span>
                            <span className="text-zinc-900 dark:text-zinc-200">{node.cpu}%</span>
                          </div>
                          <div className="h-1.5 overflow-hidden rounded-full bg-zinc-100 dark:bg-zinc-800">
                            <div
                              className="h-full rounded-full bg-zinc-900 dark:bg-zinc-200"
                              style={{ width: `${node.cpu}%` }}
                            />
                          </div>
                        </div>

                        <div className="w-24">
                          <div className="mb-1 flex justify-between text-[11px] text-zinc-500">
                            <span>MEM</span>
                            <span className="text-zinc-900 dark:text-zinc-200">{node.mem}%</span>
                          </div>
                          <div className="h-1.5 overflow-hidden rounded-full bg-zinc-100 dark:bg-zinc-800">
                            <div
                              className="h-full rounded-full bg-blue-600 dark:bg-blue-400"
                              style={{ width: `${node.mem}%` }}
                            />
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Right Metadata Rail (Doc Style) */}
          <div className="rounded-xl border border-zinc-200 bg-zinc-50/60 p-4 dark:border-zinc-800 dark:bg-zinc-900/40">
            <h3 className="text-xs font-semibold tracking-wide text-zinc-900 uppercase dark:text-zinc-100">
              元数据规范
            </h3>
            <dl className="mt-3 divide-y divide-zinc-200/70 text-xs dark:divide-zinc-800">
              {[
                ['服务标识', service.slug],
                ['负责人团队', service.owner],
                ['目标环境', service.env],
                ['主部署区域', service.region],
                ['当前版本', service.version],
                ['最近同步', service.updatedAt],
              ].map(([k, v]) => (
                <div key={k} className="flex items-center justify-between py-2.5">
                  <dt className="text-zinc-500 dark:text-zinc-400">{k}</dt>
                  <dd className="font-mono font-medium text-zinc-900 dark:text-zinc-100">{v}</dd>
                </div>
              ))}
            </dl>
            <div className="mt-4 flex flex-wrap gap-1.5">
              {service.tags.map((tag) => (
                <span
                  key={tag}
                  className="rounded-md border border-zinc-200 bg-white px-2 py-0.5 font-mono text-[11px] text-zinc-600 dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-400"
                >
                  #{tag}
                </span>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Tab 2: Config */}
      {tab === 'config' && (
        <div className="grid gap-5 lg:grid-cols-3">
          <div className="overflow-hidden rounded-xl border border-zinc-200 bg-zinc-950 text-zinc-100 lg:col-span-2 dark:border-zinc-800">
            <div className="flex items-center justify-between border-b border-zinc-800 bg-zinc-900/70 px-4 py-2.5">
              <span className="font-mono text-xs text-zinc-400">
                manifests/{service.id}.yaml
              </span>
              <button
                type="button"
                onClick={copyYaml}
                className="inline-flex items-center gap-1.5 rounded-md border border-zinc-800 bg-zinc-900 px-2.5 py-1 text-[11px] text-zinc-300 hover:bg-zinc-800 hover:text-white"
              >
                {copiedYaml ? (
                  <>
                    <Check className="h-3 w-3 text-emerald-400" />
                    已复制 YAML
                  </>
                ) : (
                  <>
                    <Copy className="h-3 w-3" />
                    复制配置
                  </>
                )}
              </button>
            </div>
            <pre className="overflow-x-auto p-4 font-mono text-[13px] leading-6 text-zinc-200">
              <code>{service.configYaml}</code>
            </pre>
          </div>

          <div className="rounded-xl border border-zinc-200 bg-white p-4 dark:border-zinc-800 dark:bg-zinc-900/40">
            <h3 className="text-xs font-semibold tracking-wide text-zinc-900 uppercase dark:text-zinc-100">
              环境变量与密钥
            </h3>
            <div className="mt-3 space-y-2.5">
              {service.envVars.map((env) => {
                const isShown = !env.secret || revealedSecrets[env.key];
                return (
                  <div
                    key={env.key}
                    className="rounded-lg border border-zinc-200/80 bg-zinc-50/70 p-2.5 dark:border-zinc-800 dark:bg-zinc-950/60"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-mono text-[11px] font-semibold text-zinc-800 dark:text-zinc-200">
                        {env.key}
                      </span>
                      {env.secret && (
                        <button
                          type="button"
                          onClick={() =>
                            setRevealedSecrets((prev) => ({
                              ...prev,
                              [env.key]: !prev[env.key],
                            }))
                          }
                          className="text-zinc-400 hover:text-zinc-700 dark:hover:text-zinc-200"
                          title={isShown ? '隐藏密钥' : '查看密钥'}
                        >
                          {isShown ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
                        </button>
                      )}
                    </div>
                    <div className="mt-1 truncate font-mono text-xs text-zinc-500 dark:text-zinc-400">
                      {isShown ? env.value : '••••••••••••••••••••'}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* Tab 3: Logs */}
      {tab === 'logs' && (
        <div className="overflow-hidden rounded-xl border border-zinc-200 bg-zinc-950 text-zinc-100 dark:border-zinc-800">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-zinc-800 bg-zinc-900/80 px-4 py-2.5">
            <div className="flex items-center gap-2 font-mono text-xs text-zinc-400">
              <span className="h-2 w-2 rounded-full bg-emerald-400" />
              <span>stream://{service.id}/stdout</span>
            </div>
            <div className="flex items-center gap-1">
              {(['ALL', 'INFO', 'WARN', 'ERROR'] as const).map((lvl) => (
                <button
                  key={lvl}
                  type="button"
                  onClick={() => setLogLevel(lvl)}
                  className={`rounded px-2 py-0.5 font-mono text-[11px] transition-colors ${
                    logLevel === lvl
                      ? 'bg-zinc-700 text-white'
                      : 'text-zinc-400 hover:bg-zinc-800 hover:text-zinc-200'
                  }`}
                >
                  {lvl}
                </button>
              ))}
            </div>
          </div>
          <div className="divide-y divide-zinc-900 p-2 font-mono text-xs">
            {filteredLogs.length === 0 ? (
              <div className="py-8 text-center text-zinc-500">当前日志级别下暂无记录</div>
            ) : (
              filteredLogs.map((log, i) => (
                <div
                  key={i}
                  className="flex flex-col gap-1 rounded px-2.5 py-2 hover:bg-zinc-900/80 sm:flex-row sm:items-baseline sm:gap-3"
                >
                  <span className="shrink-0 text-zinc-500">{log.ts}</span>
                  <span
                    className={`w-12 shrink-0 font-semibold ${
                      log.level === 'ERROR'
                        ? 'text-rose-400'
                        : log.level === 'WARN'
                        ? 'text-amber-400'
                        : 'text-emerald-400'
                    }`}
                  >
                    {log.level}
                  </span>
                  <span className="w-28 shrink-0 truncate text-blue-400">{log.node}</span>
                  <span className="text-zinc-200">{log.message}</span>
                </div>
              ))
            )}
          </div>
        </div>
      )}

      {/* Tab 4: Integration */}
      {tab === 'integration' && (
        <div className="space-y-4">
          <div className="rounded-xl border border-zinc-200 bg-zinc-50/70 p-4 text-xs leading-6 text-zinc-600 dark:border-zinc-800 dark:bg-zinc-900/40 dark:text-zinc-400">
            以下为 <strong className="font-mono text-zinc-900 dark:text-zinc-100">{service.id}</strong>{' '}
            的前后端分离接入参考片段。当前阶段仅展示文档形态，待后端接口就绪后可替换对应环境变量即可直接联调。
          </div>
          <CodeTabs
            title={`快速调用 · ${service.id}`}
            tabs={[
              {
                id: 'cli',
                label: 'Noah CLI',
                language: 'bash',
                code: `# 查看服务实时状态与副本健康度
noahctl service inspect ${service.id} --env ${service.env}

# 下发声明式配置并执行灰度发布
noahctl apply -f manifests/${service.id}.yaml --canary 20%`,
              },
              {
                id: 'rest',
                label: 'REST API',
                language: 'bash',
                code: `curl -X GET "${service.endpoint}/v1/status" \\
  -H "Authorization: Bearer $NOAH_API_TOKEN" \\
  -H "X-Noah-Workspace: airdb-prod"`,
              },
              {
                id: 'ts',
                label: 'TypeScript',
                language: 'ts',
                code: `import { apiRequest } from '@/lib/api';

const res = await apiRequest('/services/${service.id}', {
  params: { env: '${service.env}' },
});

console.log(res.data);`,
              },
            ]}
          />
        </div>
      )}
    </div>
  );
}
