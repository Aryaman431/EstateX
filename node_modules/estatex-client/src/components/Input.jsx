import { forwardRef } from "react";

export const Input = forwardRef(function Input({ 
  label, error, hint, className = "", id, ...props 
}, ref) {
  const inputId = id || label?.toLowerCase().replace(/\s+/g, "-");
  return (
    <div className="w-full">
      {label && <label htmlFor={inputId} className="label-text">{label}</label>}
      <input
        ref={ref}
        id={inputId}
        className={`input-field ${error ? "border-red-300 focus:ring-red-400" : ""} ${className}`}
        aria-invalid={error ? "true" : "false"}
        aria-describedby={error ? `${inputId}-error` : hint ? `${inputId}-hint` : undefined}
        {...props}
      />
      {error && <p id={`${inputId}-error`} className="mt-1 text-sm text-red-600" role="alert">{error}</p>}
      {hint && !error && <p id={`${inputId}-hint`} className="mt-1 text-sm text-textMuted">{hint}</p>}
    </div>
  );
});

export const Textarea = forwardRef(function Textarea({ 
  label, error, hint, className = "", id, rows = 4, ...props 
}, ref) {
  const inputId = id || label?.toLowerCase().replace(/\s+/g, "-");
  return (
    <div className="w-full">
      {label && <label htmlFor={inputId} className="label-text">{label}</label>}
      <textarea
        ref={ref}
        id={inputId}
        rows={rows}
        className={`input-field resize-y min-h-[100px] ${error ? "border-red-300 focus:ring-red-400" : ""} ${className}`}
        aria-invalid={error ? "true" : "false"}
        aria-describedby={error ? `${inputId}-error` : hint ? `${inputId}-hint` : undefined}
        {...props}
      />
      {error && <p id={`${inputId}-error`} className="mt-1 text-sm text-red-600" role="alert">{error}</p>}
      {hint && !error && <p id={`${inputId}-hint`} className="mt-1 text-sm text-textMuted">{hint}</p>}
    </div>
  );
});

export const Select = forwardRef(function Select({ 
  label, error, hint, options = [], className = "", id, placeholder, ...props 
}, ref) {
  const inputId = id || label?.toLowerCase().replace(/\s+/g, "-");
  return (
    <div className="w-full">
      {label && <label htmlFor={inputId} className="label-text">{label}</label>}
      <select
        ref={ref}
        id={inputId}
        className={`input-field appearance-none bg-[url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' fill='none' viewBox='0 0 20 20'%3E%3Cpath stroke='%2357534E' stroke-linecap='round' stroke-linejoin='round' stroke-width='1.5' d='M6 8l4 4 4-4'/%3E%3C/svg%3E")] bg-right-3 bg-no-repeat pr-10 ${error ? "border-red-300 focus:ring-red-400" : ""} ${className}`}
        aria-invalid={error ? "true" : "false"}
        aria-describedby={error ? `${inputId}-error` : hint ? `${inputId}-hint` : undefined}
        {...props}
      >
        {placeholder && <option value="" disabled>{placeholder}</option>}
        {options.map((opt) => (
          <option key={opt.value} value={opt.value}>{opt.label}</option>
        ))}
      </select>
      {error && <p id={`${inputId}-error`} className="mt-1 text-sm text-red-600" role="alert">{error}</p>}
      {hint && !error && <p id={`${inputId}-hint`} className="mt-1 text-sm text-textMuted">{hint}</p>}
    </div>
  );
});

export const Checkbox = forwardRef(function Checkbox({ 
  label, error, className = "", id, ...props 
}, ref) {
  const inputId = id || label?.toLowerCase().replace(/\s+/g, "-");
  return (
    <div className="flex items-start gap-3">
      <input
        ref={ref}
        type="checkbox"
        id={inputId}
        className="mt-1 w-4 h-4 rounded border-border text-accentBronze focus:ring-2 focus:ring-accentBronze focus:ring-offset-2 transition-colors"
        aria-invalid={error ? "true" : "false"}
        {...props}
      />
      {label && <label htmlFor={inputId} className="text-textSecondary cursor-pointer leading-relaxed">{label}</label>}
      {error && <p className="mt-1 text-sm text-red-600" role="alert">{error}</p>}
    </div>
  );
});
