'use client';

import { useEffect, useRef, type ReactNode } from 'react';
import {
  AlignCenter,
  AlignLeft,
  AlignRight,
  Bold,
  Eraser,
  Italic,
  Link2,
  List,
  ListOrdered,
  Redo2,
  Strikethrough,
  Underline,
  Undo2,
} from 'lucide-react';

interface ToolButton {
  title: string;
  icon: ReactNode;
  command: string;
  arg?: string;
}

const GROUPS: ToolButton[][] = [
  [
    { title: 'Bold', icon: <Bold className="h-4 w-4" />, command: 'bold' },
    { title: 'Italic', icon: <Italic className="h-4 w-4" />, command: 'italic' },
    { title: 'Underline', icon: <Underline className="h-4 w-4" />, command: 'underline' },
    { title: 'Strikethrough', icon: <Strikethrough className="h-4 w-4" />, command: 'strikeThrough' },
  ],
  [
    { title: 'Heading', icon: <span className="text-xs font-bold">H</span>, command: 'formatBlock', arg: 'H3' },
    { title: 'Paragraph', icon: <span className="text-xs font-bold">¶</span>, command: 'formatBlock', arg: 'P' },
    { title: 'Bulleted list', icon: <List className="h-4 w-4" />, command: 'insertUnorderedList' },
    { title: 'Numbered list', icon: <ListOrdered className="h-4 w-4" />, command: 'insertOrderedList' },
  ],
  [
    { title: 'Align left', icon: <AlignLeft className="h-4 w-4" />, command: 'justifyLeft' },
    { title: 'Align center', icon: <AlignCenter className="h-4 w-4" />, command: 'justifyCenter' },
    { title: 'Align right', icon: <AlignRight className="h-4 w-4" />, command: 'justifyRight' },
  ],
  [
    { title: 'Clear formatting', icon: <Eraser className="h-4 w-4" />, command: 'removeFormat' },
    { title: 'Undo', icon: <Undo2 className="h-4 w-4" />, command: 'undo' },
    { title: 'Redo', icon: <Redo2 className="h-4 w-4" />, command: 'redo' },
  ],
];

/** Lightweight WYSIWYG editor (no external dependency). Value is an HTML string. */
export function RichTextEditor({
  value,
  onChange,
  invalid = false,
  minHeight = 380,
}: {
  value: string;
  onChange: (html: string) => void;
  invalid?: boolean;
  minHeight?: number;
}) {
  const ref = useRef<HTMLDivElement>(null);

  // Sync external value (initial load / tab switch) without disturbing the caret while typing.
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (el.innerHTML !== value && document.activeElement !== el) {
      el.innerHTML = value;
    }
  }, [value]);

  const exec = (command: string, arg?: string) => {
    ref.current?.focus();
    document.execCommand(command, false, arg);
    emit();
  };

  const emit = () => {
    const el = ref.current;
    if (el) onChange(el.innerHTML);
  };

  const addLink = () => {
    const url = window.prompt('Link URL', 'https://');
    if (url) exec('createLink', url);
  };

  const text = ref.current?.innerText ?? '';
  const words = text.trim() ? text.trim().split(/\s+/).length : 0;

  return (
    <div
      className={`rounded-xl border overflow-hidden bg-white ${
        invalid ? 'border-red-500' : 'border-slate-200'
      }`}
    >
      <div className="flex flex-wrap items-center gap-x-1 gap-y-1 border-b border-slate-200 bg-slate-50 px-2 py-1.5">
        {GROUPS.map((group, gi) => (
          <div
            key={gi}
            className="flex items-center gap-0.5 pr-1.5 mr-1 border-r border-slate-200 last:border-r-0"
          >
            {group.map((b) => (
              <button
                key={b.title}
                type="button"
                title={b.title}
                onMouseDown={(e) => e.preventDefault()}
                onClick={() => exec(b.command, b.arg)}
                className="h-8 w-8 inline-flex items-center justify-center rounded-md text-slate-600 hover:bg-white hover:text-slate-950 cursor-pointer"
              >
                {b.icon}
              </button>
            ))}
            {gi === 1 ? (
              <button
                type="button"
                title="Link"
                onMouseDown={(e) => e.preventDefault()}
                onClick={addLink}
                className="h-8 w-8 inline-flex items-center justify-center rounded-md text-slate-600 hover:bg-white hover:text-slate-950 cursor-pointer"
              >
                <Link2 className="h-4 w-4" />
              </button>
            ) : null}
          </div>
        ))}
      </div>

      <div
        ref={ref}
        contentEditable
        suppressContentEditableWarning
        onInput={emit}
        onBlur={emit}
        style={{ minHeight }}
        className="px-4 py-3 text-sm leading-relaxed text-slate-800 focus:outline-none [&_h3]:text-base [&_h3]:font-bold [&_h3]:my-2 [&_ul]:list-disc [&_ul]:pl-6 [&_ol]:list-decimal [&_ol]:pl-6 [&_a]:text-blue-600 [&_a]:underline [&_p]:my-1"
      />

      <div className="flex justify-end gap-3 border-t border-slate-200 bg-slate-50 px-3 py-1 text-[10px] font-semibold uppercase tracking-wide text-slate-400">
        <span>Words: {words}</span>
      </div>
    </div>
  );
}
