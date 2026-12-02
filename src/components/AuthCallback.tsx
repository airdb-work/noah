import { useEffect, useState } from 'react';
import { AlertCircle, CheckCircle2, Loader2 } from 'lucide-react';
import {
  exchangeAuthTicket,
  fetchCurrentUser,
  setStoredToken,
} from '@/lib/api';
import { withBase } from '@/lib/url';

type CallbackState = 'processing' | 'success' | 'error';

export default function AuthCallback() {
  const [state, setState] = useState<CallbackState>('processing');
  const [message, setMessage] = useState('正在校验 GitHub 授权凭证...');

  useEffect(() => {
    let active = true;

    const completeLogin = async () => {
      const search = new URLSearchParams(window.location.search);
      const hash = new URLSearchParams(window.location.hash.replace(/^#/, ''));

      const error = search.get('error') || hash.get('error');
      const errorDesc =
        search.get('error_description') || hash.get('error_description');
      const nextPath = search.get('next') || '/console';
      const safeNext = nextPath.startsWith('/') ? nextPath : '/console';

      if (error) {
        if (!active) return;
        setState('error');
        setMessage(errorDesc || `GitHub 授权未完成：${error}`);
        return;
      }

      const token =
        search.get('token') ||
        search.get('access_token') ||
        hash.get('token') ||
        hash.get('access_token');
      const ticket = search.get('ticket');

      try {
        if (token) {
          setStoredToken(token);
          // 清理 URL 中的敏感参数
          window.history.replaceState({}, document.title, window.location.pathname);
        } else if (ticket) {
          setMessage('正在向控制面后端换取会话...');
          await exchangeAuthTicket(ticket);
          window.history.replaceState({}, document.title, window.location.pathname);
        } else {
          // 纯 Cookie 会话模式：确认后端会话是否生效
          const user = await fetchCurrentUser();
          if (!user) {
            throw new Error('未检测到有效登录会话，请确认后端已返回 token/ticket 或写入跨域 Cookie');
          }
        }

        if (!active) return;
        setState('success');
        setMessage('GitHub 登录成功，正在进入控制台...');
        setTimeout(() => {
          window.location.href = withBase(safeNext);
        }, 500);
      } catch (err) {
        if (!active) return;
        setState('error');
        setMessage(err instanceof Error ? err.message : '登录回调校验失败，请重试');
      }
    };

    completeLogin();
    return () => {
      active = false;
    };
  }, []);

  return (
    <div className="w-full max-w-[400px] rounded-xl border border-zinc-200 bg-white p-6 text-center shadow-xs dark:border-zinc-800 dark:bg-zinc-900/50">
      <div className="mx-auto mb-4 flex h-11 w-11 items-center justify-center rounded-full border border-zinc-200 bg-zinc-50 dark:border-zinc-800 dark:bg-zinc-900">
        {state === 'processing' && (
          <Loader2 className="h-5 w-5 animate-spin text-blue-600 dark:text-blue-400" />
        )}
        {state === 'success' && (
          <CheckCircle2 className="h-5 w-5 text-emerald-600 dark:text-emerald-400" />
        )}
        {state === 'error' && (
          <AlertCircle className="h-5 w-5 text-rose-600 dark:text-rose-400" />
        )}
      </div>

      <h1 className="text-base font-semibold text-zinc-950 dark:text-zinc-50">
        {state === 'processing'
          ? '正在完成 GitHub 登录'
          : state === 'success'
          ? '登录成功'
          : '登录未能完成'}
      </h1>

      <p className="mt-2 text-xs leading-6 text-zinc-500 dark:text-zinc-400">
        {message}
      </p>

      {state === 'error' && (
        <div className="mt-5 flex items-center justify-center gap-2.5">
          <a
            href={withBase('/login')}
            className="inline-flex h-9 items-center rounded-lg bg-zinc-950 px-4 text-xs font-medium text-white hover:bg-zinc-800 dark:bg-zinc-50 dark:text-zinc-950 dark:hover:bg-zinc-200"
          >
            返回登录页
          </a>
          <a
            href={withBase('/console')}
            className="inline-flex h-9 items-center rounded-lg border border-zinc-200 px-3.5 text-xs font-medium text-zinc-700 hover:bg-zinc-50 dark:border-zinc-800 dark:text-zinc-300 dark:hover:bg-zinc-900"
          >
            先预览控制台
          </a>
        </div>
      )}
    </div>
  );
}
