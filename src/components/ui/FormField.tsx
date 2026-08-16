import type { InputHTMLAttributes, ReactNode, TextareaHTMLAttributes } from 'react';
import { cn } from '../../utils/cn';

type FieldShellProps = {
  label: string;
  error?: string;
  description?: string;
  required?: boolean;
  children: ReactNode;
};

export function FieldShell({ label, error, description, required = false, children }: FieldShellProps) {
  const labelMarksRequired = /\*\s*$/.test(label);
  const cleanLabel = label.replace(/\s*\*\s*$/, '');
  const isRequired = required || labelMarksRequired;

  return (
    <label className="group block space-y-1" data-field-state={error ? 'error' : 'default'}>
      <span className="flex min-h-5 items-center gap-1.5 border-l-2 border-[var(--section-heading)] bg-[var(--table-header)] px-2 text-[0.68rem] font-semibold uppercase tracking-[0.025em] text-slate-700">
        <span>{cleanLabel}</span>
        {isRequired ? <span className="text-[0.62rem] font-bold text-red-700">Required</span> : null}
      </span>
      {children}
      {description ? <span className="block text-[0.72rem] leading-4 text-slate-500">{description}</span> : null}
      {error ? <span className="block text-xs font-semibold text-red-700" role="alert">{error}</span> : null}
    </label>
  );
}

type TextFieldProps = InputHTMLAttributes<HTMLInputElement> & {
  label: string;
  error?: string;
  description?: string;
};

export function TextField({ label, error, description, className, required, ...props }: TextFieldProps) {
  return (
    <FieldShell label={label} error={error} description={description} required={required}>
      <input
        required={required}
        aria-invalid={error ? true : undefined}
        className={cn(
          'min-h-8 w-full rounded-sm border border-[var(--input-border)] bg-white px-2 py-1 text-sm text-slate-950 outline-none transition placeholder:text-xs placeholder:text-slate-400 hover:border-slate-500 focus:border-[var(--section-heading)] focus:ring-1 focus:ring-brand-100',
          error ? 'border-red-500 bg-red-50/30 focus:border-red-600 focus:ring-red-100' : null,
          className,
        )}
        {...props}
      />
    </FieldShell>
  );
}

type TextAreaFieldProps = TextareaHTMLAttributes<HTMLTextAreaElement> & {
  label: string;
  error?: string;
  description?: string;
};

export function TextAreaField({ label, error, description, className, required, ...props }: TextAreaFieldProps) {
  return (
    <FieldShell label={label} error={error} description={description} required={required}>
      <textarea
        required={required}
        aria-invalid={error ? true : undefined}
        className={cn(
          'min-h-16 w-full rounded-sm border border-[var(--input-border)] bg-white px-2 py-1 text-sm text-slate-950 outline-none transition placeholder:text-xs placeholder:text-slate-400 hover:border-slate-500 focus:border-[var(--section-heading)] focus:ring-1 focus:ring-brand-100',
          error ? 'border-red-500 bg-red-50/30 focus:border-red-600 focus:ring-red-100' : null,
          className,
        )}
        {...props}
      />
    </FieldShell>
  );
}