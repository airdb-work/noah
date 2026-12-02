import { useEffect, useState, type SubmitEvent } from 'react';
import {
  AlertCircle,
  ArrowRight,
  CheckCircle2,
  Eye,
  EyeOff,
  KeyRound,
  Loader2,
  Mail,
} from 'lucide-react';
import { getGithubLoginUrl } from '@/lib/api';
import { withBase } from '@/lib/url';

export default function AuthForm({ mode }: { mode: 'login' | 'register' }) {
  const isLogin = mode === 'login';
  const [name, setName] = useState('');
  const [workspace, setWorkspace] = useState('airdb');
  const [email, setEmail] = useState('dean@airdb.io');
  const [password, setPassword] = useState('••••••••••••');
  const [showPwd, setShowPwd] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [githubLoading, setGithubLoading] = useState(false);
  const [done, setDone] = useState(false);
  const [oauthError, setOauthError] = useState<string | null>(null);
  const [nextPath, setNextPath] = useState('/console');

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const err = params.get('error');
    const errDesc = params.get('error_description');
    const next = params.get('next');
    if (err) {
      setOauthError(errDesc || `GitHub 登录失败：${err}`);
    }
    if (next && next.startsWith('/')) {
      setNextPath(next);
    }
  }, []);

  const handleGithubLogin = () => {
    setOauthError(null);
    setGithubLoading(true);
    window.location.href = getGithubLoginUrl(nextPath);
  };

  const handleSubmit = (e: SubmitEvent<HTMLFormElement>) => {
    e.preventDefault();
    setSubmitting(true);
    setTimeout(() => {
      setSubmitting(false);
      setDone(true);
      setTimeout(() => {
        window.location.href = withBase(nextPath);
      }, 650);
    }, 450);
  };

  return (
    <div className="w-full max-w-[400px]">
      <div className="mb-7">
        <div className="mb-3 inline-flex items-center gap-1.5 rounded-full border border-zinc-200 bg-zinc-50 px-2.5 py-0.5 font-mono text-[11px] text-zinc-600 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-400">
          <KeyRound className="h-3 w-3 text-blue-600 dark:text-blue-400" />
          <span>{isLogin ? 'Control Plane Sign In' : 'Create Workspace'}</span>
        </div>
        <h1 className="text-2xl font-semibold tracking-tight text-zinc-950 dark:text-zinc-50">
          {isLogin ? '登录 Noah 控制面' : '创建你的 Noah 工作区'}
        </h1>
        <p className="mt-1.5 text-sm text-zinc-500 dark:text-zinc-400">
          {isLogin
            ? '支持通过 GitHub OAuth 授权登录，或使用工作邮箱继续。'
            : '推荐使用 GitHub 一键授权创建工作区，几秒内进入控制面。'}
        </p>
      </div>

      {oauthError && (
        <div className="mb-4 flex items-start gap-2 rounded-lg border border-rose-500/25 bg-rose-500/10 px-3 py-2.5 text-xs text-rose-700 dark:text-rose-300">
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
          <span>{oauthError}</span>
        </div>
      )}

      {/* Primary GitHub OAuth Action */}
      <div className="space-y-2.5">
        <button
          type="button"
          disabled={githubLoading}
          onClick={handleGithubLogin}
          className="inline-flex h-10 w-full items-center justify-center gap-2 rounded-lg bg-zinc-950 text-xs font-medium text-white shadow-xs transition-colors hover:bg-zinc-800 disabled:opacity-70 dark:bg-zinc-50 dark:text-zinc-950 dark:hover:bg-zinc-200"
        >
          {githubLoading ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" />
              <span>正在跳转到 GitHub 授权...</span>
            </>
          ) : (
            <>
              <svg className="h-4 w-4" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                <path d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.53 1.032 1.53 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0 1 12 6.844a9.59 9.59 0 0 1 2.504.337c1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.02 10.02 0 0 0 22 12.017C22 6.484 17.522 2 12 2Z" />
              </svg>
              <span>{isLogin ? '使用 GitHub 登录' : '使用 GitHub 快速注册'}</span>
            </>
          )}
        </button>

        <button
          type="button"
          onClick={() => (window.location.href = withBase(nextPath))}
          className="inline-flex h-9 w-full items-center justify-center gap-2 rounded-lg border border-zinc-200 bg-white text-xs font-medium text-zinc-700 transition-colors hover:bg-zinc-50 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-300 dark:hover:bg-zinc-800"
        >
          <Mail className="h-3.5 w-3.5" />
          <span>暂不登录，直接预览控制台</span>
        </button>
      </div>

      <div className="my-5 flex items-center gap-3 text-[11px] text-zinc-400">
        <div className="h-px flex-1 bg-zinc-200 dark:bg-zinc-800" />
        <span>或使用工作邮箱继续</span>
        <div className="h-px flex-1 bg-zinc-200 dark:bg-zinc-800" />
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        {!isLogin && (
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="mb-1.5 block text-xs font-medium text-zinc-700 dark:text-zinc-300">
                你的姓名
              </label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Dean"
                className="h-9 w-full rounded-lg border border-zinc-200 bg-white px-3 text-sm text-zinc-950 placeholder:text-zinc-400 focus:border-zinc-400 focus:outline-none dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-100"
              />
            </div>
            <div>
              <label className="mb-1.5 block text-xs font-medium text-zinc-700 dark:text-zinc-300">
                组织标识
              </label>
              <input
                type="text"
                required
                value={workspace}
                onChange={(e) => setWorkspace(e.target.value)}
                placeholder="airdb"
                className="h-9 w-full rounded-lg border border-zinc-200 bg-white px-3 font-mono text-xs text-zinc-950 placeholder:text-zinc-400 focus:border-zinc-400 focus:outline-none dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-100"
              />
            </div>
          </div>
        )}

        <div>
          <label className="mb-1.5 block text-xs font-medium text-zinc-700 dark:text-zinc-300">
            工作邮箱
          </label>
          <input
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="name@company.com"
            className="h-9 w-full rounded-lg border border-zinc-200 bg-white px-3 text-sm text-zinc-950 placeholder:text-zinc-400 focus:border-zinc-400 focus:outline-none dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-100"
          />
        </div>

        <div>
          <div className="mb-1.5 flex items-center justify-between">
            <label className="text-xs font-medium text-zinc-700 dark:text-zinc-300">
              密码
            </label>
            {isLogin && (
              <a
                href={withBase('/docs#auth')}
                className="text-xs text-zinc-500 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-200"
              >
                忘记密码？
              </a>
            )}
          </div>
          <div className="relative">
            <input
              type={showPwd ? 'text' : 'password'}
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="h-9 w-full rounded-lg border border-zinc-200 bg-white pr-9 pl-3 text-sm text-zinc-950 focus:border-zinc-400 focus:outline-none dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-100"
            />
            <button
              type="button"
              onClick={() => setShowPwd((v) => !v)}
              className="absolute top-1/2 right-2.5 -translate-y-1/2 text-zinc-400 hover:text-zinc-700 dark:hover:text-zinc-200"
              aria-label="切换密码显示"
            >
              {showPwd ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
            </button>
          </div>
        </div>

        <button
          type="submit"
          disabled={submitting || done}
          className="inline-flex h-9 w-full items-center justify-center gap-2 rounded-lg border border-zinc-200 bg-zinc-50 text-xs font-medium text-zinc-900 transition-colors hover:bg-zinc-100 disabled:opacity-70 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-100 dark:hover:bg-zinc-800"
        >
          {done ? (
            <>
              <CheckCircle2 className="h-4 w-4 text-emerald-500" />
              正在进入控制台...
            </>
          ) : submitting ? (
            '验证中...'
          ) : (
            <>
              <span>{isLogin ? '使用邮箱登录（演示）' : '使用邮箱创建（演示）'}</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </>
          )}
        </button>
      </form>

      <p className="mt-6 text-center text-xs text-zinc-500 dark:text-zinc-400">
        {isLogin ? '还没有 Noah 账号？' : '已经有账号了？'}{' '}
        <a
          href={withBase(isLogin ? '/register' : '/login')}
          className="font-medium text-zinc-950 underline underline-offset-4 hover:text-blue-600 dark:text-zinc-100 dark:hover:text-blue-400"
        >
          {isLogin ? '立即注册' : '返回登录'}
        </a>
      </p>
    </div>
  );
}
