export type ServiceStatus = 'running' | 'syncing' | 'degraded' | 'stopped';

export interface ServiceInstance {
  id: string;
  name: string;
  slug: string;
  category: 'gateway' | 'scheduler' | 'storage' | 'worker' | 'auth';
  description: string;
  status: ServiceStatus;
  env: 'production' | 'staging' | 'development';
  region: string;
  version: string;
  replicas: {
    ready: number;
    desired: number;
  };
  endpoint: string;
  p99LatencyMs: number;
  rps: number;
  cpuUsage: number;
  memoryUsage: number;
  updatedAt: string;
  owner: string;
  tags: string[];
  configYaml: string;
  envVars: Array<{
    key: string;
    value: string;
    secret?: boolean;
  }>;
  nodes: Array<{
    id: string;
    zone: string;
    ip: string;
    status: 'healthy' | 'warning';
    cpu: number;
    mem: number;
    uptime: string;
  }>;
  logs: Array<{
    ts: string;
    level: 'INFO' | 'WARN' | 'ERROR';
    node: string;
    message: string;
  }>;
}

export interface ActivityEvent {
  id: string;
  action: string;
  target: string;
  actor: string;
  time: string;
  status: 'success' | 'warning' | 'info';
  detail: string;
}

export const WORKSPACES = [
  { id: 'ws-prod', name: 'airdb / production', plan: 'Enterprise', region: 'ap-east-1' },
  { id: 'ws-stage', name: 'airdb / staging', plan: 'Team', region: 'ap-east-1' },
  { id: 'ws-lab', name: 'airdb / sandbox', plan: 'Dev', region: 'us-west-2' },
];

export const MOCK_SERVICES: ServiceInstance[] = [
  {
    id: 'noah-gateway',
    name: 'Noah Edge Gateway',
    slug: 'svc_01j9gw82k',
    category: 'gateway',
    description: '统一入口网关，负责 TLS 终止、动态路由分发、限流与熔断策略下发。',
    status: 'running',
    env: 'production',
    region: 'ap-east-1',
    version: 'v0.0.4',
    replicas: { ready: 6, desired: 6 },
    endpoint: 'https://edge.noah.airdb.dev',
    p99LatencyMs: 14,
    rps: 18420,
    cpuUsage: 38,
    memoryUsage: 54,
    updatedAt: '8 分钟前',
    owner: 'platform-core',
    tags: ['ingress', 'mtls', 'edge'],
    configYaml: `apiVersion: noah.airdb.io/v1alpha1
kind: ControlService
metadata:
  name: noah-gateway
  namespace: production
  labels:
    tier: edge
    managed-by: noah-control-plane
spec:
  replicas: 6
  region: ap-east-1
  strategy:
    type: Canary
    maxUnavailable: 1
  routing:
    tlsMode: STRICT_MTLS
    rateLimit:
      requestsPerSecond: 25000
      burst: 5000
  healthCheck:
    path: /healthz
    intervalSeconds: 10`,
    envVars: [
      { key: 'NOAH_CLUSTER_ID', value: 'cls-ap-east-prod-01' },
      { key: 'NOAH_LOG_LEVEL', value: 'info' },
      { key: 'NOAH_OTLP_ENDPOINT', value: 'http://otel-collector.internal:4317' },
      { key: 'NOAH_SIGNING_SECRET', value: 'nh_live_98f2a4c7e1d0b3a6f8c9', secret: true },
    ],
    nodes: [
      { id: 'gw-node-01', zone: 'ap-east-1a', ip: '10.24.1.12', status: 'healthy', cpu: 36, mem: 52, uptime: '24d 11h' },
      { id: 'gw-node-02', zone: 'ap-east-1b', ip: '10.24.2.18', status: 'healthy', cpu: 41, mem: 57, uptime: '24d 11h' },
      { id: 'gw-node-03', zone: 'ap-east-1c', ip: '10.24.3.25', status: 'healthy', cpu: 37, mem: 53, uptime: '19d 04h' },
    ],
    logs: [
      { ts: '23:54:18.204', level: 'INFO', node: 'gw-node-01', message: 'Config snapshot rev=4821 synced in 11ms across 6 peers' },
      { ts: '23:53:42.881', level: 'INFO', node: 'gw-node-02', message: 'Upstream pool [noah-scheduler] health probe passed (RTT 2.4ms)' },
      { ts: '23:51:09.112', level: 'WARN', node: 'gw-node-03', message: 'Rate limiter soft-throttled burst traffic on route /v1/dispatch (client=edge-kr-2)' },
      { ts: '23:48:33.540', level: 'INFO', node: 'gw-node-01', message: 'TLS certificate rotation verified; next renewal in 41 days' },
    ],
  },
  {
    id: 'noah-scheduler',
    name: 'Noah Task Scheduler',
    slug: 'svc_01j9sc44p',
    category: 'scheduler',
    description: '分布式任务与工作负载调度引擎，支持亲和性约束、优先级队列与自动故障转移。',
    status: 'running',
    env: 'production',
    region: 'ap-east-1',
    version: 'v0.0.3',
    replicas: { ready: 4, desired: 4 },
    endpoint: 'https://scheduler.noah.airdb.dev',
    p99LatencyMs: 28,
    rps: 6210,
    cpuUsage: 49,
    memoryUsage: 61,
    updatedAt: '32 分钟前',
    owner: 'runtime-team',
    tags: ['raft', 'scheduler', 'core'],
    configYaml: `apiVersion: noah.airdb.io/v1alpha1
kind: ControlService
metadata:
  name: noah-scheduler
  namespace: production
spec:
  replicas: 4
  consensus:
    protocol: raft
    electionTimeoutMs: 1200
  queue:
    maxInflight: 4096
    retryBackoff: exponential`,
    envVars: [
      { key: 'RAFT_DATA_DIR', value: '/var/lib/noah/raft' },
      { key: 'SCHEDULER_WORKERS', value: '32' },
      { key: 'SCHEDULER_API_TOKEN', value: 'nh_sched_55a9c12e0d4b', secret: true },
    ],
    nodes: [
      { id: 'sch-leader-01', zone: 'ap-east-1a', ip: '10.24.4.10', status: 'healthy', cpu: 52, mem: 64, uptime: '41d 02h' },
      { id: 'sch-follow-02', zone: 'ap-east-1b', ip: '10.24.4.11', status: 'healthy', cpu: 46, mem: 59, uptime: '41d 02h' },
    ],
    logs: [
      { ts: '23:54:02.011', level: 'INFO', node: 'sch-leader-01', message: 'Dispatched batch #90412 (128 workloads) across 14 active workers' },
      { ts: '23:50:19.442', level: 'INFO', node: 'sch-follow-02', message: 'Raft snapshot compacted at index 1849201' },
    ],
  },
  {
    id: 'noah-config-sync',
    name: 'Config Distribution Hub',
    slug: 'svc_01j9cf91m',
    category: 'storage',
    description: '控制面配置版本中心与增量下发管道，支持灰度发布与秒级回滚。',
    status: 'syncing',
    env: 'production',
    region: 'ap-northeast-1',
    version: 'v0.0.4-rc2',
    replicas: { ready: 2, desired: 3 },
    endpoint: 'https://config.noah.airdb.dev',
    p99LatencyMs: 36,
    rps: 3180,
    cpuUsage: 44,
    memoryUsage: 48,
    updatedAt: '刚刚',
    owner: 'platform-core',
    tags: ['config', 'xds', 'canary'],
    configYaml: `apiVersion: noah.airdb.io/v1alpha1
kind: ControlService
metadata:
  name: noah-config-sync
  namespace: production
spec:
  replicas: 3
  stream:
    protocol: gRPC-xDS
    compression: zstd
  retention:
    revisions: 50`,
    envVars: [
      { key: 'CONFIG_STORE_DSN', value: 'postgres://noah-meta.internal:5432/config' },
      { key: 'CONFIG_ENC_KEY', value: 'nh_kms_e92c88b71a44f', secret: true },
    ],
    nodes: [
      { id: 'cfg-node-01', zone: 'ap-northeast-1a', ip: '10.30.1.8', status: 'healthy', cpu: 43, mem: 47, uptime: '12d 07h' },
      { id: 'cfg-node-02', zone: 'ap-northeast-1b', ip: '10.30.1.9', status: 'warning', cpu: 68, mem: 62, uptime: '0d 00h' },
    ],
    logs: [
      { ts: '23:55:01.903', level: 'INFO', node: 'cfg-node-02', message: 'Warming xDS snapshot cache for revision v0.0.4-rc2 (74%)' },
      { ts: '23:54:47.120', level: 'WARN', node: 'cfg-node-02', message: 'Replica 3 waiting for readiness probe /readyz' },
    ],
  },
  {
    id: 'noah-audit-pipeline',
    name: 'Audit & Telemetry Pipeline',
    slug: 'svc_01j9au17x',
    category: 'worker',
    description: '全链路操作审计、指标聚合与异常告警消费管道，写入冷热分层存储。',
    status: 'degraded',
    env: 'production',
    region: 'us-west-2',
    version: 'v0.0.2',
    replicas: { ready: 2, desired: 3 },
    endpoint: 'https://audit.noah.airdb.dev',
    p99LatencyMs: 142,
    rps: 9450,
    cpuUsage: 79,
    memoryUsage: 82,
    updatedAt: '1 小时前',
    owner: 'observability',
    tags: ['audit', 'otel', 'clickhouse'],
    configYaml: `apiVersion: noah.airdb.io/v1alpha1
kind: ControlService
metadata:
  name: noah-audit-pipeline
  namespace: production
spec:
  replicas: 3
  sink:
    driver: clickhouse
    batchSize: 5000
    flushIntervalMs: 2000`,
    envVars: [
      { key: 'SINK_ENDPOINT', value: 'clickhouse://telemetry.internal:9000' },
      { key: 'AUDIT_RETENTION_DAYS', value: '180' },
    ],
    nodes: [
      { id: 'aud-node-01', zone: 'us-west-2a', ip: '10.42.8.14', status: 'healthy', cpu: 72, mem: 76, uptime: '15d 18h' },
      { id: 'aud-node-02', zone: 'us-west-2b', ip: '10.42.8.15', status: 'warning', cpu: 88, mem: 89, uptime: '15d 18h' },
    ],
    logs: [
      { ts: '23:53:12.667', level: 'ERROR', node: 'aud-node-02', message: 'Upstream sink write latency exceeded 120ms threshold; enabling backpressure' },
      { ts: '23:52:40.119', level: 'WARN', node: 'aud-node-02', message: 'Consumer lag on partition audit-events-04 reached 1,420 messages' },
    ],
  },
  {
    id: 'noah-identity-broker',
    name: 'Identity & Policy Broker',
    slug: 'svc_01j9id60q',
    category: 'auth',
    description: '控制面零信任身份代理，管理 OIDC 联合登录、API Key 签发与 RBAC 策略校验。',
    status: 'running',
    env: 'staging',
    region: 'ap-east-1',
    version: 'v0.0.4',
    replicas: { ready: 2, desired: 2 },
    endpoint: 'https://auth.staging.noah.airdb.dev',
    p99LatencyMs: 19,
    rps: 1420,
    cpuUsage: 22,
    memoryUsage: 34,
    updatedAt: '3 小时前',
    owner: 'security-eng',
    tags: ['oidc', 'rbac', 'zero-trust'],
    configYaml: `apiVersion: noah.airdb.io/v1alpha1
kind: ControlService
metadata:
  name: noah-identity-broker
  namespace: staging
spec:
  replicas: 2
  auth:
    oidcProviders: [github, google, okta]
    tokenTtlMinutes: 60`,
    envVars: [
      { key: 'OIDC_ISSUER', value: 'https://auth.staging.noah.airdb.dev' },
      { key: 'JWT_PRIVATE_KEY', value: 'nh_jwt_pk_staging_masked', secret: true },
    ],
    nodes: [
      { id: 'id-node-01', zone: 'ap-east-1a', ip: '10.28.1.4', status: 'healthy', cpu: 21, mem: 33, uptime: '9d 14h' },
      { id: 'id-node-02', zone: 'ap-east-1b', ip: '10.28.1.5', status: 'healthy', cpu: 23, mem: 35, uptime: '9d 14h' },
    ],
    logs: [
      { ts: '23:44:12.005', level: 'INFO', node: 'id-node-01', message: 'Policy bundle rbac-v19 compiled (84 rules, 0 conflicts)' },
    ],
  },
  {
    id: 'noah-sandbox-runner',
    name: 'Isolated Sandbox Runner',
    slug: 'svc_01j9sb03w',
    category: 'worker',
    description: '按需启停的轻量级隔离执行节点池，用于开发预演与配置干跑验证。',
    status: 'stopped',
    env: 'development',
    region: 'eu-central-1',
    version: 'v0.0.1',
    replicas: { ready: 0, desired: 2 },
    endpoint: 'https://sandbox.dev.noah.airdb.dev',
    p99LatencyMs: 0,
    rps: 0,
    cpuUsage: 0,
    memoryUsage: 0,
    updatedAt: '1 天前',
    owner: 'devex',
    tags: ['sandbox', 'ephemeral'],
    configYaml: `apiVersion: noah.airdb.io/v1alpha1
kind: ControlService
metadata:
  name: noah-sandbox-runner
  namespace: development
spec:
  replicas: 0
  autoSuspendAfterMinutes: 30`,
    envVars: [{ key: 'SANDBOX_IDLE_TTL', value: '1800' }],
    nodes: [],
    logs: [
      { ts: '昨天 19:20:00', level: 'INFO', node: 'control-plane', message: 'Scaled replicas to 0 due to idle policy (30m inactivity)' },
    ],
  },
];

export const RECENT_ACTIVITIES: ActivityEvent[] = [
  {
    id: 'act-1',
    action: '灰度发布启动',
    target: 'noah-config-sync@v0.0.4-rc2',
    actor: 'dean@airdb.io',
    time: '2 分钟前',
    status: 'info',
    detail: 'ap-northeast-1 区域 1/3 副本进入预热阶段',
  },
  {
    id: 'act-2',
    action: '配置快照推送完成',
    target: 'noah-gateway (rev 4821)',
    actor: 'noah-bot',
    time: '8 分钟前',
    status: 'success',
    detail: '6 个边缘节点在 11ms 内完成一致性收敛',
  },
  {
    id: 'act-3',
    action: '延迟告警触发',
    target: 'noah-audit-pipeline',
    actor: 'alert-engine',
    time: '27 分钟前',
    status: 'warning',
    detail: 'us-west-2 写入 P99 延迟达到 142ms（阈值 120ms）',
  },
  {
    id: 'act-4',
    action: 'RBAC 策略更新',
    target: 'noah-identity-broker',
    actor: 'security-ci',
    time: '3 小时前',
    status: 'success',
    detail: '合并 4 条只读运维角色规则至 rbac-v19',
  },
];

export const TRAFFIC_SERIES = {
  '1H': [34, 41, 39, 48, 52, 47, 58, 63, 61, 69, 64, 72, 76, 71, 79, 84],
  '24H': [28, 24, 22, 26, 35, 48, 62, 74, 81, 79, 86, 92, 88, 84, 78, 82],
  '7D': [54, 58, 61, 57, 68, 75, 73, 79, 82, 80, 88, 91, 86, 94, 89, 96],
};

export const STATUS_META: Record<
  ServiceStatus,
  { label: string; dotClass: string; badgeClass: string }
> = {
  running: {
    label: '运行中',
    dotClass: 'bg-emerald-500',
    badgeClass:
      'bg-emerald-500/10 text-emerald-700 border-emerald-500/20 dark:text-emerald-300 dark:border-emerald-500/30',
  },
  syncing: {
    label: '同步中',
    dotClass: 'bg-blue-500 animate-pulse',
    badgeClass:
      'bg-blue-500/10 text-blue-700 border-blue-500/20 dark:text-blue-300 dark:border-blue-500/30',
  },
  degraded: {
    label: '性能告警',
    dotClass: 'bg-amber-500',
    badgeClass:
      'bg-amber-500/10 text-amber-700 border-amber-500/20 dark:text-amber-300 dark:border-amber-500/30',
  },
  stopped: {
    label: '已停止',
    dotClass: 'bg-zinc-400',
    badgeClass:
      'bg-zinc-500/10 text-zinc-600 border-zinc-500/20 dark:text-zinc-400 dark:border-zinc-700',
  },
};
