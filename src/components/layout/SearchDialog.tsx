import { useState, useEffect, useRef, useMemo } from 'react';
import { OpenAPIV3 } from 'openapi-types';
import { Search, X, ArrowRight } from 'lucide-react';
import clsx from 'clsx';
import { useSpec } from '../../context/SpecContext';

interface SearchResult {
    id: string;
    method: string;
    path: string;
    summary: string;
    tag: string;
    description?: string;
}

function buildSearchIndex(spec: OpenAPIV3.Document): SearchResult[] {
    const results: SearchResult[] = [];
    const paths = spec.paths || {};

    Object.entries(paths).forEach(([pathKey, pathObj]) => {
        if (!pathObj) return;
        ['get', 'post', 'put', 'delete', 'patch'].forEach((method) => {
            const op = (pathObj as any)[method] as OpenAPIV3.OperationObject;
            if (!op) return;
            const tag = op.tags?.[0] || 'Default';
            const id = op.operationId || `${method}-${pathKey.replace(/[^a-zA-Z0-9]/g, '-')}`;
            results.push({
                id,
                method: method.toUpperCase(),
                path: pathKey,
                summary: op.summary || id,
                tag,
                description: op.description,
            });
        });
    });

    return results;
}

function highlight(text: string, query: string) {
    if (!query.trim()) return <span>{text}</span>;
    const idx = text.toLowerCase().indexOf(query.toLowerCase());
    if (idx === -1) return <span>{text}</span>;
    return (
        <span>
            {text.slice(0, idx)}
            <mark className="bg-yellow-200 dark:bg-yellow-500/30 text-foreground rounded px-0.5">
                {text.slice(idx, idx + query.length)}
            </mark>
            {text.slice(idx + query.length)}
        </span>
    );
}

const METHOD_COLOR: Record<string, string> = {
    GET: 'bg-blue-100 text-blue-700 dark:bg-blue-500/20 dark:text-blue-400',
    POST: 'bg-green-100 text-green-700 dark:bg-green-500/20 dark:text-green-400',
    PUT: 'bg-orange-100 text-orange-700 dark:bg-orange-500/20 dark:text-orange-400',
    PATCH: 'bg-yellow-100 text-yellow-700 dark:bg-yellow-500/20 dark:text-yellow-400',
    DELETE: 'bg-red-100 text-red-700 dark:bg-red-500/20 dark:text-red-400',
};

interface SearchDialogProps {
    open: boolean;
    onClose: () => void;
}

export function SearchDialog({ open, onClose }: SearchDialogProps) {
    const { spec } = useSpec();
    const [query, setQuery] = useState('');
    const [cursor, setCursor] = useState(0);
    const inputRef = useRef<HTMLInputElement>(null);
    const listRef = useRef<HTMLUListElement>(null);

    const index = useMemo(
        () => (spec ? buildSearchIndex(spec as OpenAPIV3.Document) : []),
        [spec]
    );

    const results = useMemo(() => {
        if (!query.trim()) return index.slice(0, 8); // show first 8 when no query
        const q = query.toLowerCase();
        return index.filter(
            (r) =>
                r.path.toLowerCase().includes(q) ||
                r.summary.toLowerCase().includes(q) ||
                r.method.toLowerCase().includes(q) ||
                r.tag.toLowerCase().includes(q) ||
                r.id.toLowerCase().includes(q) ||
                (r.description && r.description.toLowerCase().includes(q))
        );
    }, [query, index]);

    // Reset on open/close
    useEffect(() => {
        if (open) {
            setQuery('');
            setCursor(0);
            setTimeout(() => inputRef.current?.focus(), 50);
        }
    }, [open]);

    // Keyboard navigation
    useEffect(() => {
        if (!open) return;
        const handler = (e: KeyboardEvent) => {
            if (e.key === 'ArrowDown') {
                e.preventDefault();
                setCursor((c) => Math.min(c + 1, results.length - 1));
            } else if (e.key === 'ArrowUp') {
                e.preventDefault();
                setCursor((c) => Math.max(c - 1, 0));
            } else if (e.key === 'Enter') {
                if (results[cursor]) selectResult(results[cursor]);
            } else if (e.key === 'Escape') {
                onClose();
            }
        };
        window.addEventListener('keydown', handler);
        return () => window.removeEventListener('keydown', handler);
    }, [open, cursor, results]);

    const selectResult = (r: SearchResult) => {
        onClose();
        // Scroll to element
        setTimeout(() => {
            const el = document.getElementById(r.id);
            if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }, 100);
    };

    if (!open) return null;

    return (
        <div
            className="fixed inset-0 z-[100] flex items-start justify-center pt-[10vh] px-4"
            aria-modal="true"
            role="dialog"
        >
            {/* Backdrop */}
            <div
                className="absolute inset-0 bg-zinc-900/50 backdrop-blur-sm"
                onClick={onClose}
            />

            {/* Dialog */}
            <div className="relative w-full max-w-xl bg-card text-foreground rounded-xl shadow-2xl border border-border overflow-hidden animate-in fade-in zoom-in-95 duration-150">
                {/* Search input */}
                <div className="flex items-center gap-3 px-4 py-3 border-b border-border bg-background">
                    <Search className="h-5 w-5 text-muted-foreground shrink-0" />
                    <input
                        ref={inputRef}
                        value={query}
                        onChange={(e) => { setQuery(e.target.value); setCursor(0); }}
                        placeholder="Search endpoints, paths, tags…"
                        className="flex-1 bg-transparent text-base outline-none placeholder:text-muted-foreground"
                    />
                    {query && (
                        <button onClick={() => setQuery('')} className="text-muted-foreground hover:text-foreground">
                            <X className="h-5 w-5" />
                        </button>
                    )}
                    <kbd className="hidden sm:flex h-6 items-center px-2 rounded-md border border-border bg-muted font-mono text-[10px] text-muted-foreground">
                        ESC
                    </kbd>
                </div>

                {/* Results */}
                <ul ref={listRef} className="max-h-[min(60vh,400px)] overflow-y-auto py-2 bg-background">
                    {results.length === 0 ? (
                        <li className="px-4 py-8 text-center text-sm text-muted-foreground">
                            No results for <strong>"{query}"</strong>
                        </li>
                    ) : (
                        results.map((r, i) => (
                            <li key={r.id}>
                                <button
                                    onMouseEnter={() => setCursor(i)}
                                    onClick={() => selectResult(r)}
                                    className={clsx(
                                        'w-full flex items-center gap-3 px-4 py-3 text-left transition-colors',
                                        cursor === i ? 'bg-muted/50' : 'hover:bg-muted/30'
                                    )}
                                >
                                    <span
                                        className={clsx(
                                            'text-[10px] font-mono font-bold px-1.5 py-0.5 rounded shrink-0 w-14 text-center',
                                            METHOD_COLOR[r.method] || 'bg-muted text-muted-foreground'
                                        )}
                                    >
                                        {r.method}
                                    </span>
                                    <div className="flex-1 min-w-0">
                                        <p className="text-sm font-medium truncate">
                                            {highlight(r.summary, query)}
                                        </p>
                                        <p className="text-xs text-muted-foreground font-mono truncate mt-0.5">
                                            {highlight(r.path, query)}
                                        </p>
                                    </div>
                                    <span className="text-[10px] text-muted-foreground shrink-0 hidden sm:block font-medium">
                                        {r.tag}
                                    </span>
                                    {cursor === i && (
                                        <ArrowRight className="h-4 w-4 text-muted-foreground shrink-0" />
                                    )}
                                </button>
                            </li>
                        ))
                    )}
                </ul>

                {/* Footer */}
                <div className="border-t border-border px-4 py-3 flex items-center gap-4 text-[11px] text-muted-foreground bg-muted/40">
                    <span className="flex items-center gap-1.5"><kbd className="font-mono bg-background border border-border px-1 py-0.5 rounded shadow-sm leading-none">↑↓</kbd> navigate</span>
                    <span className="flex items-center gap-1.5"><kbd className="font-mono bg-background border border-border px-1 py-0.5 rounded shadow-sm leading-none">↵</kbd> select</span>
                    <span className="flex items-center gap-1.5"><kbd className="font-mono bg-background border border-border px-1 py-0.5 rounded shadow-sm leading-none">ESC</kbd> close</span>
                    <span className="ml-auto font-medium">{results.length} result{results.length !== 1 ? 's' : ''}</span>
                </div>
            </div>
        </div>
    );
}
