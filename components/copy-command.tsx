'use client';

import { Check, Copy } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { SweepText } from '@/components/sweep-text';

/**
 * Commands to paste into Terminal, for Thaw's install tabs (install-tabs.tsx) and Floe's
 * install box (floe-parts.tsx). Set apart as a line of their own, with a prompt, so they read
 * as something to run and not as a sentence. The whole line copies, as well as the button.
 */
export function CopyCommand({ commands }: { commands: readonly string[] }) {
  const [copyState, setCopyState] = useState<'idle' | 'copied' | 'failed'>('idle');
  const [swaps, setSwaps] = useState(0);
  const copyTimer = useRef<number | undefined>(undefined);
  useEffect(() => () => window.clearTimeout(copyTimer.current), []);
  const text = commands.join('\n');

  async function copy() {
    // A browser can refuse the clipboard, for one when the page is not in focus.
    try {
      await navigator.clipboard.writeText(text);
      setCopyState('copied');
    } catch {
      setCopyState('failed');
    }
    setSwaps((count) => count + 1);
    // A second copy starts the wait again, so the label does not go back early.
    window.clearTimeout(copyTimer.current);
    copyTimer.current = window.setTimeout(() => {
      setCopyState('idle');
      setSwaps((count) => count + 1);
    }, 1800);
  }

  return (
    <div className="flex items-stretch border bg-fd-foreground/[0.04]">
      <button
        type="button"
        onClick={copy}
        aria-label={`Copy the ${commands.length > 1 ? 'commands' : 'command'} ${commands.join(', then ')}`}
        className="grid min-w-0 flex-1 grid-cols-[auto_minmax(0,1fr)] content-center gap-x-3 gap-y-1.5 px-4 py-3 leading-6 text-left font-mono text-[0.9375rem] transition-colors hover:bg-fd-foreground/[0.04] active:bg-fd-foreground/[0.08]"
      >
        {/* A line each, with its prompt; a line too long for a phone wraps, so all of
            it is read, rather than being cut short. */}
        {commands.map((line) => (
          <span key={line} className="contents">
            <span aria-hidden className="text-fd-muted-foreground select-none">
              $
            </span>
            <code className="[overflow-wrap:anywhere]">
              <SweepText>{line}</SweepText>
            </code>
          </span>
        ))}
      </button>
      <button
        type="button"
        onClick={copy}
        aria-live="polite"
        // On a phone the icon alone, so the command beside it is not cut short to make room.
        className="tap flex items-center justify-center gap-2 border-l px-4 text-sm font-medium transition-colors hover:bg-fd-foreground/[0.06] active:bg-fd-foreground/[0.12] sm:min-w-24"
      >
        {/* Changed by a copy, the icon comes in; on the page's first drawing it is just there. */}
        <span key={swaps} className={`flex ${swaps > 0 ? 'icon-swap' : ''}`}>
          {copyState === 'copied' ? (
            <Check aria-hidden className="size-4" />
          ) : (
            <Copy aria-hidden className="size-4" />
          )}
        </span>
        <span className="max-sm:sr-only">
          {copyState === 'copied' ? 'Copied' : copyState === 'failed' ? 'Couldn’t copy' : 'Copy'}
        </span>
      </button>
    </div>
  );
}
