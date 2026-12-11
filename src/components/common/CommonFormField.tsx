'use client';

import { useEffect, useRef, useState } from 'react';
import type {
  InputHTMLAttributes,
  ReactNode,
  SelectHTMLAttributes,
  TextareaHTMLAttributes,
} from 'react';

export const COMMON_FIELD_BASE =
  'w-full rounded-xl border border-slate-200 bg-slate-50/60 text-sm text-slate-900 placeholder:text-slate-400 transition-all focus:border-[#0162FD] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#0162FD]/15 disabled:opacity-60';

export const COMMON_INPUT_CLASS = `${COMMON_FIELD_BASE} h-10 px-3.5`;
const SELECT_CHEVRON =
  "bg-[url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 20 20' fill='none' stroke='%2364748b' stroke-width='1.8' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='m5 7.5 5 5 5-5'/%3E%3C/svg%3E\")] bg-[length:1.1rem] bg-[position:right_0.75rem_center] bg-no-repeat";

export const COMMON_SELECT_CLASS = `${COMMON_FIELD_BASE} h-10 appearance-none pl-3.5 pr-10 cursor-pointer ${SELECT_CHEVRON}`;
export const COMMON_TEXTAREA_CLASS = `${COMMON_FIELD_BASE} px-3.5 py-2.5`;

interface CommonFormFieldProps {
  label: string;
  required?: boolean;
  hint?: string;
  error?: string | null;
  rightLabel?: ReactNode;
  children: ReactNode;
  className?: string;
}

export function CommonFormField({
  label,
  required = false,
  hint,
  error,
  rightLabel,
  children,
  className = '',
}: CommonFormFieldProps) {
  return (
    <div className={className}>
      <div className="flex items-center justify-between gap-2 mb-1.5">
        <label className="block text-xs font-semibold text-slate-700">
          {label}
          {required ? <span className="text-red-500 ml-0.5">*</span> : null}
        </label>
        {rightLabel ? (
          <span className="text-[11px] font-medium text-slate-500">
            {rightLabel}
          </span>
        ) : null}
      </div>
      {children}
      {error ? (
        <p className="mt-1 text-[11px] font-medium text-red-600">{error}</p>
      ) : hint ? (
        <p className="mt-1 text-[11px] text-slate-400">{hint}</p>
      ) : null}
    </div>
  );
}

interface CommonInputProps extends InputHTMLAttributes<HTMLInputElement> {
  leftIcon?: ReactNode;
  rightElement?: ReactNode;
  /** Shows a red border/ring when the value failed validation. */
  invalid?: boolean;
}

const INVALID_CLASS =
  '!border-red-500 !bg-red-50/40 focus:!border-red-500 focus:!ring-red-500/20';

export function CommonInput({
  leftIcon,
  rightElement,
  invalid = false,
  className = '',
  ...props
}: CommonInputProps) {
  // Number fields keep their own text so the user can clear them completely
  // (the parent usually coerces "" to 0, which would otherwise snap back).
  const isNumber = props.type === 'number' && props.value !== undefined;
  const [text, setText] = useState(String(props.value ?? ''));
  const emitted = useRef(false);

  useEffect(() => {
    if (isNumber && !emitted.current) setText(String(props.value ?? ''));
  }, [props.value, isNumber]);
  useEffect(() => {
    emitted.current = false;
  });

  const numberProps = isNumber
    ? {
        value: text,
        onChange: (e: React.ChangeEvent<HTMLInputElement>) => {
          emitted.current = true;
          setText(e.target.value);
          props.onChange?.(e);
        },
        onBlur: (e: React.FocusEvent<HTMLInputElement>) => {
          if (text.trim() === '') setText(String(props.value ?? ''));
          props.onBlur?.(e);
        },
      }
    : {};

  return (
    <div className="relative">
      {leftIcon ? (
        <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none flex items-center">
          {leftIcon}
        </span>
      ) : null}
      <input
        {...props}
        {...numberProps}
        aria-invalid={invalid || undefined}
        className={`${COMMON_INPUT_CLASS} ${leftIcon ? 'pl-10' : ''} ${
          rightElement ? 'pr-10' : ''
        } ${invalid ? INVALID_CLASS : ''} ${className}`}
      />
      {rightElement ? (
        <span className="absolute right-3 top-1/2 -translate-y-1/2 flex items-center">
          {rightElement}
        </span>
      ) : null}
    </div>
  );
}

export function CommonSelect({
  className = '',
  children,
  invalid = false,
  ...props
}: SelectHTMLAttributes<HTMLSelectElement> & { invalid?: boolean }) {
  return (
    <select
      {...props}
      aria-invalid={invalid || undefined}
      className={`${COMMON_SELECT_CLASS} ${invalid ? INVALID_CLASS : ''} ${className}`}
    >
      {children}
    </select>
  );
}

export function CommonTextarea({
  className = '',
  invalid = false,
  ...props
}: TextareaHTMLAttributes<HTMLTextAreaElement> & { invalid?: boolean }) {
  return (
    <textarea
      {...props}
      aria-invalid={invalid || undefined}
      className={`${COMMON_TEXTAREA_CLASS} ${invalid ? INVALID_CLASS : ''} ${className}`}
    />
  );
}

interface CommonCheckboxProps
  extends Omit<InputHTMLAttributes<HTMLInputElement>, 'type'> {
  label: string;
}

export function CommonCheckbox({
  label,
  className = '',
  ...props
}: CommonCheckboxProps) {
  return (
    <label
      className={`inline-flex items-center gap-2 text-sm font-medium text-slate-700 cursor-pointer select-none ${className}`}
    >
      <input
        type="checkbox"
        {...props}
        className="h-4 w-4 rounded border-slate-300 text-[#0162FD] accent-[#0162FD] cursor-pointer"
      />
      <span>{label}</span>
    </label>
  );
}
