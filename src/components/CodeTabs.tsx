import { useState } from 'react';
import { Check, Copy, Terminal } from 'lucide-react';

export interface CodeTabItem {
  id: string;
  label: string;
  language: string;
  code: string;
}

export default function CodeTabs({
  tabs,
  title,
}: {
  tabs: CodeTabItem[];
  title?: string;
}) {
  const [activeId, setActiveId] = useState(tabs[0]?.id ?? '');
  const [copied, setCopied] = useState(false);

  const activeTab = tabs.find((t) => t.id === activeId) ?? tabs[0];

  const handleCopy = async () => {
    if (!activeTab) return;
    try {
      await navigator.clipboard.writeText(activeTab.code);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // fallback ignored
    }
  };

  if (!activeTab) return null;

  return (
    <div className="overflow-hidden rounded-xl border border-zinc-200 bg-zinc-950 text-zinc-100 shadow-sm dark:border-zinc-800">
      <div className="flex items-center justify-between border-b border-zinc-800/90 bg-zinc-900/70 px-3 py-2">
        <div className="flex items-center gap-1">
          {title && (
            <span className="mr-2 inline-flex items-center gap-1.5 text-xs font-medium text-zinc-400">
              <Terminal className="h-3.5 w-3.5" />
              {title}
            </span>
          )}
          {tabs.map((tab) => {
            const isActive = tab.id === activeTab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveId(tab.id)}
                className={`rounded-md px-2.5 py-1 text-xs font-medium transition-colors ${
                  isActive
                    ? 'bg-zinc-800 text-white'
                    : 'text-zinc-400 hover:bg-zinc-800/50 hover:text-zinc-200'
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        <button
          type="button"
          onClick={handleCopy}
          className="inline-flex items-center gap-1.5 rounded-md border border-zinc-800 bg-zinc-900 px-2 py-1 text-[11px] font-medium text-zinc-300 transition-colors hover:border-zinc-700 hover:bg-zinc-800 hover:text-white"
        >
          {copied ? (
            <>
              <Check className="h-3 w-3 text-emerald-400" />
              已复制
            </>
          ) : (
            <>
              <Copy className="h-3 w-3" />
              复制
            </>
          )}
        </button>
      </div>

      <pre className="overflow-x-auto p-4 font-mono text-[13px] leading-6 text-zinc-200">
        <code>{activeTab.code}</code>
      </pre>
    </div>
  );
}
