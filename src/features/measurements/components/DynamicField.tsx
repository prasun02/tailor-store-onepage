import type { MeasurementFieldType, StyleFieldType } from '../../../types/database';
import { cn } from '../../../utils/cn';
import type { DynamicFieldValue } from '../dynamicValidation';
import { displayFieldLabel } from '../labelUtils';

type DynamicOption = {
  label: string;
  value: string;
};

type DynamicFieldProps = {
  id: string;
  label: string;
  labelBn?: string | null;
  type: MeasurementFieldType | StyleFieldType;
  value: DynamicFieldValue | undefined;
  required?: boolean;
  unitLabel?: string | null;
  placeholder?: string | null;
  helpText?: string | null;
  minimum?: number | null;
  maximum?: number | null;
  step?: number | null;
  options?: unknown;
  error?: string;
  onChange: (value: DynamicFieldValue) => void;
};

export function DynamicField({
  id,
  label,
  labelBn,
  type,
  value,
  required = false,
  unitLabel,
  placeholder,
  helpText,
  minimum,
  maximum,
  step,
  options = [],
  error,
  onChange,
}: DynamicFieldProps) {
  const labelText = displayFieldLabel(label, labelBn);
  const normalizedOptions = normalizeDynamicOptions(options);

  return (
    <label className="group block space-y-1" htmlFor={id}>
      <span className="flex min-h-6 flex-wrap items-center gap-1.5 border-l-2 border-brand-600 bg-slate-50 px-2 text-[0.7rem] font-semibold uppercase tracking-[0.03em] text-slate-700">
        {labelText}
        {required ? <span className="border border-brand-200 bg-brand-50 px-1.5 py-0.5 text-[0.68rem] text-brand-800">Required</span> : null}
        {unitLabel ? <span className="border border-slate-300 bg-slate-50 px-1.5 py-0.5 text-[0.68rem] font-semibold text-slate-600">{unitLabel}</span> : null}
      </span>
      <DynamicControl
        id={id}
        type={type}
        value={value}
        placeholder={placeholder}
        minimum={minimum}
        maximum={maximum}
        step={step}
        options={normalizedOptions}
        error={error}
        onChange={onChange}
      />
      {helpText ? <span className="block text-xs leading-5 text-slate-500">{helpText}</span> : null}
      {error ? <span className="block text-xs font-semibold text-red-700" role="alert">{error}</span> : null}
    </label>
  );
}

function DynamicControl({
  id,
  type,
  value,
  placeholder,
  minimum,
  maximum,
  step,
  options = [],
  error,
  onChange,
}: Omit<DynamicFieldProps, 'label' | 'labelBn' | 'required' | 'unitLabel' | 'helpText'>) {
  const normalizedOptions = normalizeDynamicOptions(options);
  const baseClass = cn(
    'min-h-9 w-full rounded-sm border border-slate-400 bg-white px-2.5 py-1.5 text-sm text-slate-950 outline-none transition placeholder:text-[0.78rem] placeholder:text-slate-400 hover:border-slate-500 focus:border-brand-700 focus:ring-1 focus:ring-brand-200',
    error ? 'border-red-500 bg-red-50/30 focus:border-red-600 focus:ring-red-100' : null,
  );

  if (type === 'number') {
    return (
      <input
        id={id}
        type="number"
        inputMode="decimal"
        min={minimum ?? undefined}
        max={maximum ?? undefined}
        step={step ?? undefined}
        value={typeof value === 'number' || typeof value === 'string' ? value : ''}
        placeholder={placeholder ?? undefined}
        className={baseClass}
        onChange={(event) => onChange(event.target.value)}
      />
    );
  }

  if (type === 'textarea') {
    return (
      <textarea
        id={id}
        value={typeof value === 'string' ? value : ''}
        placeholder={placeholder ?? undefined}
        className={cn(baseClass, 'min-h-20')}
        onChange={(event) => onChange(event.target.value)}
      />
    );
  }

  if (type === 'select') {
    return (
      <select
        id={id}
        value={typeof value === 'string' ? value : ''}
        className={baseClass}
        onChange={(event) => onChange(event.target.value)}
      >
        <option value="">Select</option>
        {normalizedOptions.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
    );
  }

  if (type === 'multiselect') {
    const selectedValues = Array.isArray(value) ? value : [];

    return (
      <div className="grid gap-1.5 rounded-sm border border-slate-300 p-2.5">
        {normalizedOptions.length === 0 ? <p className="text-sm text-slate-500">No options configured.</p> : null}
        {normalizedOptions.map((option) => (
          <label key={option.value} className="flex min-h-9 items-center gap-2 text-sm text-slate-700">
            <input
              type="checkbox"
              checked={selectedValues.includes(option.value)}
              onChange={(event) => {
                const next = event.target.checked
                  ? [...selectedValues, option.value]
                  : selectedValues.filter((selectedValue) => selectedValue !== option.value);
                onChange(next);
              }}
              className="h-4 w-4 rounded border-slate-300 text-brand-600 focus:ring-brand-600"
            />
            {option.label}
          </label>
        ))}
      </div>
    );
  }

  if (type === 'checkbox') {
    return (
      <label className="flex min-h-10 items-center gap-2 rounded-sm border border-slate-300 bg-white px-2.5 text-sm font-medium text-slate-700">
        <input
          id={id}
          type="checkbox"
          checked={Boolean(value)}
          onChange={(event) => onChange(event.target.checked)}
          className="h-4 w-4 rounded border-slate-300 text-brand-600 focus:ring-brand-600"
        />
        Yes
      </label>
    );
  }

  return (
    <input
      id={id}
      type="text"
      value={typeof value === 'string' || typeof value === 'number' ? value : ''}
      placeholder={placeholder ?? undefined}
      className={baseClass}
      onChange={(event) => onChange(event.target.value)}
    />
  );
}

export function MissingValue({ label = 'Missing' }: { label?: string }) {
  return <span className="text-slate-400">{label}</span>;
}

function isDynamicOptionRecord(option: unknown): option is { label: unknown; value: unknown } {
  return option !== null && typeof option === 'object' && !Array.isArray(option) && 'label' in option && 'value' in option;
}

function normalizeDynamicOptions(options: unknown): DynamicOption[] {
  if (!Array.isArray(options)) {
    return [];
  }

  return options.flatMap((option) => {
    if (!isDynamicOptionRecord(option)) {
      return [];
    }

    const value = String(option.value).trim();
    const label = String(option.label).trim();

    return value && label ? [{ label, value }] : [];
  });
}
