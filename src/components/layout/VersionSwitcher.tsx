import { useState, useRef, useEffect } from 'react';
import { ChevronDown, CheckCircle2, AlertTriangle, Clock } from 'lucide-react';
import { useVersion, type ApiVersion, type VersionStatus } from '../../context/VersionContext';
import clsx from 'clsx';

const STATUS_CONFIG: Record<VersionStatus, { label: string; color: string; Icon: typeof CheckCircle2 }> = {
    current: {
        label: 'Current',
        color: 'text-green-600 dark:text-green-400 bg-green-50 dark:bg-green-500/10 border-green-200 dark:border-green-500/20',
        Icon: CheckCircle2,
    },
    stable: {
        label: 'Stable',
        color: 'text-blue-600 dark:text-blue-400 bg-blue-50 dark:bg-blue-500/10 border-blue-200 dark:border-blue-500/20',
        Icon: Clock,
    },
    deprecated: {
        label: 'Deprecated',
        color: 'text-red-600 dark:text-red-400 bg-red-50 dark:bg-red-500/10 border-red-200 dark:border-red-500/20',
        Icon: AlertTriangle,
    },
};

function VersionBadge({ status }: { status: VersionStatus }) {
    const { label, color, Icon } = STATUS_CONFIG[status];
    return (
        <span className={clsx('inline-flex items-center gap-1 text-[10px] font-semibold px-1.5 py-0.5 rounded border', color)}>
            <Icon className="h-2.5 w-2.5" />
            {label}
        </span>
    );
}

export function VersionSwitcher() {
    const { versions, activeVersion, setActiveVersion } = useVersion();
    const [open, setOpen] = useState(false);
    const ref = useRef<HTMLDivElement>(null);

    // Close on outside click
    useEffect(() => {
        function handler(e: MouseEvent) {
            if (ref.current && !ref.current.contains(e.target as Node)) {
                setOpen(false);
            }
        }
        document.addEventListener('mousedown', handler);
        return () => document.removeEventListener('mousedown', handler);
    }, []);

    const handleSelect = (v: ApiVersion) => {
        setActiveVersion(v);
        setOpen(false);
    };

    return (
        <div className="relative" ref={ref}>
            <button
                onClick={() => setOpen(!open)}
                className="inline-flex items-center gap-1.5 h-8 px-3 rounded-md border border-input bg-background text-sm font-medium shadow-sm hover:bg-accent hover:text-accent-foreground transition-colors"
            >
                <span className="font-mono text-xs">{activeVersion.label}</span>
                <VersionBadge status={activeVersion.status} />
                <ChevronDown className={clsx('h-3.5 w-3.5 text-muted-foreground transition-transform', open && 'rotate-180')} />
            </button>

            {open && (
                <div className="absolute right-0 top-full mt-1.5 z-50 w-56 rounded-xl border bg-popover shadow-lg ring-1 ring-black/5 overflow-hidden animate-in fade-in slide-in-from-top-2">
                    <div className="px-3 py-2 border-b">
                        <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">API Version</p>
                    </div>
                    <ul className="py-1">
                        {versions.map((v) => {
                            const isActive = v.version === activeVersion.version;
                            return (
                                <li key={v.version}>
                                    <button
                                        onClick={() => handleSelect(v)}
                                        className={clsx(
                                            'w-full flex items-center justify-between px-3 py-2.5 text-sm transition-colors hover:bg-accent',
                                            isActive ? 'bg-accent/50 font-medium' : 'text-muted-foreground'
                                        )}
                                    >
                                        <div className="flex items-center gap-2">
                                            {isActive && <span className="h-1.5 w-1.5 rounded-full bg-primary shrink-0" />}
                                            {!isActive && <span className="h-1.5 w-1.5 rounded-full shrink-0" />}
                                            <span className="font-mono">{v.label}</span>
                                        </div>
                                        <VersionBadge status={v.status} />
                                    </button>
                                </li>
                            );
                        })}
                    </ul>

                    <div className="px-3 py-2 border-t bg-muted/30">
                        <p className="text-[11px] text-muted-foreground leading-snug">
                            Deprecated versions will be sunset on{' '}
                            <span className="font-medium text-destructive">Dec 31, 2025</span>.
                        </p>
                    </div>
                </div>
            )}
        </div>
    );
}
