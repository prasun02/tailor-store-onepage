import type { LucideIcon } from 'lucide-react';
import type { ReactNode } from 'react';

type PageScaffoldProps = {
  title: string;
  description: string;
  icon: LucideIcon;
  children?: ReactNode;
};

export function PageScaffold({ title, description, icon: Icon, children }: PageScaffoldProps) {
  return (
    <div className="space-y-3">
      <header className="software-page-header">
        <span className="flex h-8 w-8 shrink-0 items-center justify-center border border-brand-200 bg-brand-50 text-brand-800">
          <Icon aria-hidden="true" className="h-4 w-4" />
        </span>
        <div className="min-w-0">
          <h1 className="text-lg font-semibold leading-5 text-[var(--section-heading)]">{title}</h1>
          <p className="mt-0.5 max-w-4xl text-xs leading-4 text-slate-600">{description}</p>
        </div>
      </header>
      {children}
    </div>
  );
}