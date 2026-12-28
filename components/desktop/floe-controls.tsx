'use client';

import { Check, CircleDot, type LucideIcon, X } from 'lucide-react';
import { type KeyboardEvent, type ReactNode, useEffect, useRef, useState } from 'react';
import type { Hotkey } from './model';
import { ring } from './thaw-ui';

// What Floe's settings are drawn with that thaw-ui.tsx does not have: a shortcut and its
// recorder, and the pills, tabs, checkbox, badge and grouped buttons its forms use, set in
// the flow of a form where Thaw's window places its own by measured frames (thaw-pane.tsx).

/** The key's name as Floe prints it (KeyCode.swift), from where it sits on the keyboard. */
function keyLabel(event: globalThis.KeyboardEvent) {
  const named: Record<string, string> = {
    Space: 'Space',
    Tab: '⇥',
    Enter: '⏎',
    Backspace: '⌫',
    Delete: '⌦',
    Escape: '⎋',
    Home: '↖',
    End: '↘',
    PageUp: '⇞',
    PageDown: '⇟',
    ArrowLeft: '←',
    ArrowRight: '→',
    ArrowUp: '↑',
    ArrowDown: '↓',
    Minus: '-',
    Equal: '=',
    BracketLeft: '[',
    BracketRight: ']',
    Backslash: '\\',
    Semicolon: ';',
    Quote: '’',
    Comma: ',',
    Period: '.',
    Slash: '/',
    Backquote: '`',
  };
  const { code } = event;
  if (named[code]) return named[code];
  if (/^Key[A-Z]$/.test(code)) return code.slice(3);
  if (/^Digit\d$/.test(code)) return code.slice(5);
  if (/^F\d+$/.test(code)) return code;
  // A key with no name here is shown as whatever it types.
  return event.key.length === 1 ? event.key.toUpperCase() : event.key;
}

/** A shortcut as the app writes one: the modifiers in Apple's order, then the key. */
export function hotkeyText(hotkey: Hotkey) {
  const modifiers = `${hotkey.control ? '⌃' : ''}${hotkey.option ? '⌥' : ''}${hotkey.shift ? '⇧' : ''}${hotkey.command ? '⌘' : ''}`;
  return `${modifiers} ${hotkey.label}`;
}

/** Whether a key press is the given shortcut. */
export function hotkeyMatches(
  hotkey: Hotkey | undefined,
  event: { ctrlKey: boolean; altKey: boolean; shiftKey: boolean; metaKey: boolean; code: string },
) {
  return (
    !!hotkey &&
    hotkey.code === event.code &&
    hotkey.control === event.ctrlKey &&
    hotkey.option === event.altKey &&
    hotkey.shift === event.shiftKey &&
    hotkey.command === event.metaKey
  );
}

const segment =
  'flex h-full items-center justify-center bg-(--push) text-[12px] hover:bg-(--push-hover)';

/**
 * Floe's shortcut recorder (HotkeyRecorder.swift): the wide half says what is
 * set and starts a recording, the square half backs out of one, clears what is
 * set, or starts one. While it listens every key press is its own, as in the
 * app: a combination needs a modifier other than Shift, and a bare Escape
 * backs out. A combination the browser or macOS keeps for itself never
 * reaches the page, so it cannot be recorded here.
 */
export function HotkeyRecorder({
  label,
  value,
  onChange,
}: {
  label: string;
  value: Hotkey | undefined;
  onChange: (value: Hotkey | undefined) => void;
}) {
  const [listening, setListening] = useState(false);
  const boxRef = useRef<HTMLSpanElement>(null);
  const set = useRef(onChange);
  set.current = onChange;

  useEffect(() => {
    if (!listening) return;
    function onKeyDown(event: globalThis.KeyboardEvent) {
      event.preventDefault();
      event.stopPropagation();
      if (['Control', 'Alt', 'Shift', 'Meta'].includes(event.key)) return;
      if (!event.ctrlKey && !event.altKey && !event.metaKey) {
        if (event.key === 'Escape') setListening(false);
        return;
      }
      set.current({
        control: event.ctrlKey,
        option: event.altKey,
        shift: event.shiftKey,
        command: event.metaKey,
        code: event.code,
        label: keyLabel(event),
      });
      setListening(false);
    }
    function onPointerDown(event: PointerEvent) {
      if (!boxRef.current?.contains(event.target as Node)) setListening(false);
    }
    // Before anything else on the page hears the key.
    document.addEventListener('keydown', onKeyDown, true);
    document.addEventListener('pointerdown', onPointerDown);
    return () => {
      document.removeEventListener('keydown', onKeyDown, true);
      document.removeEventListener('pointerdown', onPointerDown);
    };
  }, [listening]);

  const text = listening ? 'Type Shortcut' : value ? hotkeyText(value) : 'Record Shortcut';
  return (
    <span ref={boxRef} className="flex h-6 w-40 gap-px">
      <button
        type="button"
        aria-label={`${label}: ${text}`}
        aria-pressed={listening}
        onClick={() => setListening(!listening)}
        className={`${segment} ${ring} min-w-0 flex-1 rounded-l-[6px] focus-visible:z-10 ${
          listening ? 'bg-black/[0.16] dark:bg-white/[0.24]' : ''
        }`}
      >
        <span className="truncate px-2">{text}</span>
      </button>
      <button
        type="button"
        aria-label={listening ? 'Cancel' : value ? 'Clear' : 'Record'}
        onClick={() => {
          if (listening) setListening(false);
          else if (value) onChange(undefined);
          else setListening(true);
        }}
        className={`${segment} ${ring} aspect-square rounded-r-[6px] focus-visible:z-10`}
      >
        {listening ? (
          <span aria-hidden className="text-[13px] leading-none">
            ⎋
          </span>
        ) : value ? (
          <X aria-hidden className="size-3" />
        ) : (
          <CircleDot aria-hidden className="size-3.5" />
        )}
      </button>
    </span>
  );
}

/** Left and right move along a row of choices, as in the app's own segmented controls. */
function alongRow(
  event: KeyboardEvent<HTMLDivElement>,
  chosen: number,
  pick: (at: number) => void,
) {
  const by = event.key === 'ArrowRight' ? 1 : event.key === 'ArrowLeft' ? -1 : 0;
  const buttons = event.currentTarget.querySelectorAll('button');
  if (!by || buttons.length === 0) return;
  event.preventDefault();
  const next = (Math.max(chosen, 0) + by + buttons.length) % buttons.length;
  pick(next);
  buttons[next]?.focus();
}

const track = 'flex rounded-full bg-(--track) p-0.5';
const raised = 'bg-(--raised) font-medium [box-shadow:var(--raised-rim)]';

/**
 * A choice of a few, as pills in one capsule (ThawPillPicker): each as wide as its name, the
 * chosen one raised on a lighter capsule.
 */
export function Pills({
  label,
  options,
  chosen,
  disabled,
  onChoose,
}: {
  label: string;
  options: { name: string; title?: string }[] | string[];
  chosen: string;
  disabled?: boolean;
  onChoose: (option: string) => void;
}) {
  const all = options.map((option) => (typeof option === 'string' ? { name: option } : option));
  const at = all.findIndex((option) => option.name === chosen);
  return (
    <div
      role="radiogroup"
      aria-label={label}
      tabIndex={-1}
      onKeyDown={(event) => alongRow(event, at, (next) => onChoose(all[next].name))}
      className={`${track} gap-px`}
    >
      {all.map((option, index) => (
        // biome-ignore lint/a11y/useSemanticElements: a pill of a segmented control, drawn as the app draws it
        <button
          key={option.name}
          type="button"
          role="radio"
          aria-checked={index === at}
          title={option.title}
          disabled={disabled}
          tabIndex={index === Math.max(at, 0) ? 0 : -1}
          onClick={() => onChoose(option.name)}
          className={`h-5 min-w-7 rounded-full px-2.5 text-[12px] whitespace-nowrap ${ring} ${
            index === at ? raised : 'enabled:hover:bg-(--push)'
          }`}
        >
          {option.name}
        </button>
      ))}
    </div>
  );
}

/** The tabs over a page (ThawTabStrip): the same capsule, its tabs sharing the page's width. */
export function Tabs({
  label,
  tabs,
  chosen,
  onChoose,
}: {
  label: string;
  tabs: { name: string; icon: LucideIcon }[];
  chosen: string;
  onChoose: (tab: string) => void;
}) {
  const at = tabs.findIndex((tab) => tab.name === chosen);
  return (
    <div
      role="tablist"
      aria-label={label}
      tabIndex={-1}
      onKeyDown={(event) => alongRow(event, at, (next) => onChoose(tabs[next].name))}
      className={`${track} mb-4 h-[30px] gap-0.5`}
    >
      {tabs.map((tab, index) => (
        <button
          key={tab.name}
          type="button"
          role="tab"
          aria-selected={index === at}
          tabIndex={index === at ? 0 : -1}
          onClick={() => onChoose(tab.name)}
          className={`flex min-w-0 flex-1 items-center justify-center gap-1.5 rounded-full px-2 ${ring} ${
            index === at ? raised : 'hover:bg-(--push)'
          }`}
        >
          <tab.icon aria-hidden className="size-3.5 shrink-0 opacity-70" />
          <span className="truncate">{tab.name}</span>
        </button>
      ))}
    </div>
  );
}

/** A checkbox in the window's accent (ThawCheckboxToggleStyle): a 14 point box and its tick. */
export function Checkbox({
  on,
  label,
  title,
  onChange,
}: {
  on: boolean;
  label: string;
  title?: string;
  onChange: () => void;
}) {
  return (
    // biome-ignore lint/a11y/useSemanticElements: drawn as the app draws its own, which a native checkbox cannot be
    <button
      type="button"
      role="checkbox"
      aria-checked={on}
      aria-label={label}
      title={title}
      onClick={onChange}
      className={`flex size-3.5 shrink-0 items-center justify-center rounded-[4px] ${ring} ring-offset-1 ${
        on ? 'bg-(--accent) text-(--on-accent)' : 'bg-(--switch-off)'
      }`}
    >
      {on && <Check aria-hidden strokeWidth={4} className="size-2.5" />}
    </button>
  );
}

/** A word on a small capsule (ThawBadge): plain beside a name, or tinted green for a state. */
export function Badge({ green, children }: { green?: boolean; children: ReactNode }) {
  return (
    <span
      className={`rounded-full px-1.5 py-px text-[10px] leading-[13px] font-medium whitespace-nowrap ${
        green
          ? 'bg-[#2f9e6b]/15 text-[#1f7a50] ring-1 ring-[#2f9e6b]/30 ring-inset dark:text-[#5fd6a0]'
          : 'bg-(--push) text-(--dim)'
      }`}
    >
      {children}
    </span>
  );
}

/** Buttons that share one capsule, each a symbol alone (ThawActionGroup), with a line between. */
export function ActionGroup({
  actions,
}: {
  actions: { label: string; icon: LucideIcon; disabled?: boolean; onPress: () => void }[];
}) {
  return (
    <span className="flex h-6 shrink-0 items-center rounded-full bg-(--push) p-0.5">
      {actions.map((action, index) => (
        <button
          key={action.label}
          type="button"
          aria-label={action.label}
          title={action.label}
          disabled={action.disabled}
          onClick={action.onPress}
          className={`flex h-5 w-6 items-center justify-center rounded-full enabled:hover:bg-(--push-hover) disabled:opacity-(--dimmed) ${ring} ${
            index > 0 ? 'ml-px' : ''
          }`}
        >
          <action.icon aria-hidden className="size-3.5" />
        </button>
      ))}
    </span>
  );
}
