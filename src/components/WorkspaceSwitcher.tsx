import { useState } from 'react';
import { Check, ChevronsUpDown } from 'lucide-react';
import { WORKSPACES } from '@/data/mock';

export default function WorkspaceSwitcher() {
  const [selected, setSelected] = useState(WORKSPACES[0]);
  const [open, setOpen] = useState(false);

  return (
    <div className="relative">
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        className="flex w-full items-center justify-between gap-2 rounded-lg border border-zinc-200 bg-zinc-50/70 px-2.5 py-2 text-left transition-colors hover:border-zinc-300 hover:bg-zinc-100/80 dark:border-zinc-800 dark:bg-zinc-900/70 dark:hover:border-zinc-700 dark:hover:bg-zinc-900"
      >
        <div className="min-w-0">
          <div className="truncate font-mono text-xs font-medium text-zinc-900 dark:text-zinc-100">
            {selected.name}
          </div>
          <div className="mt-0.5 flex items-center gap-1.5 text-[11px] text-zinc-500 dark:text-zinc-400">
            <span>{selected.plan}</span>
            <span>·</span>
            <span className="font-mono">{selected.region}</span>
          </div>
        </div>
        <ChevronsUpDown className="h-3.5 w-3.5 shrink-0 text-zinc-400" />
      </button>

      {open && (
        <>
          <div className="fixed inset-0 z-20" onClick={() => setOpen(false)} />
          <div className="absolute right-0 left-0 z-30 mt-1.5 overflow-hidden rounded-lg border border-zinc-200 bg-white p-1 shadow-lg dark:border-zinc-800 dark:bg-zinc-950">
            {WORKSPACES.map((ws) => {
              const active = ws.id === selected.id;
              return (
                <button
                  key={ws.id}
                  type="button"
                  onClick={() => {
                    setSelected(ws);
                    setOpen(false);
                  }}
                  className={`flex w-full items-center justify-between rounded-md px-2.5 py-2 text-left text-xs transition-colors ${
                    active
                      ? 'bg-zinc-100 text-zinc-950 dark:bg-zinc-900 dark:text-zinc-50'
                      : 'text-zinc-600 hover:bg-zinc-50 hover:text-zinc-950 dark:text-zinc-400 dark:hover:bg-zinc-900/60 dark:hover:text-zinc-100'
                  }`}
                >
                  <div>
                    <div className="font-mono font-medium">{ws.name}</div>
                    <div className="text-[10px] text-zinc-400">
                      {ws.plan} · {ws.region}
                    </div>
                  </div>
                  {active && <Check className="h-3.5 w-3.5 text-blue-600 dark:text-blue-400" />}
                </button>
              );
            })}
          </div>
        </>
      )}
    </div>
  );
}
