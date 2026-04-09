import { useState } from 'react';
import { OpenAPIV3 } from 'openapi-types';
import clsx from 'clsx';
import { ChevronRight, Copy, Play } from 'lucide-react';
import { SchemaViewer } from './SchemaViewer';
import { ParamsTable } from './ParamsTable';
import { TryOutPanel, StaticCodeViewer } from '../playground/TryOutPanel';


interface EndpointSectionProps {
    endpoint: {
        id: string;
        method: string;
        path: string;
        tag: string;
        op: OpenAPIV3.OperationObject;
    };
}

export function EndpointSection({ endpoint }: EndpointSectionProps) {
    const { id, method, path, tag, op } = endpoint;
    const [tryOutOpen, setTryOutOpen] = useState(false);

    const getMethodColor = (m: string) => {
        switch (m.toUpperCase()) {
            case 'GET': return 'bg-blue-100 text-blue-700 dark:bg-blue-500/20 dark:text-blue-400';
            case 'POST': return 'bg-green-100 text-green-700 dark:bg-green-500/20 dark:text-green-400';
            case 'PUT': return 'bg-orange-100 text-orange-700 dark:bg-orange-500/20 dark:text-orange-400';
            case 'PATCH': return 'bg-yellow-100 text-yellow-700 dark:bg-yellow-500/20 dark:text-yellow-400';
            case 'DELETE': return 'bg-red-100 text-red-700 dark:bg-red-500/20 dark:text-red-400';
            default: return 'bg-gray-100 text-gray-700 dark:bg-gray-500/20 dark:text-gray-400';
        }
    };

    return (
        <section id={id} className="scroll-mt-24 group relative">
            <div className="xl:grid xl:grid-cols-2 xl:gap-12 items-start">
                {/* Left Column: Docs & Params */}
                <div className="flex-1 min-w-0 pr-0 xl:pr-8 mb-8 xl:mb-0">
                    {/* Breadcrumbs & Header */}
                    <div className="mb-6">
                        <div className="flex items-center gap-2 text-sm text-muted-foreground font-medium mb-3">
                            API reference <ChevronRight className="w-3.5 h-3.5 opacity-60" /> {tag}
                        </div>
                        <div className="flex items-start justify-between gap-4">
                            <h2 className="text-3xl font-bold flex flex-wrap items-center gap-3">
                                {op.summary || id}
                                {op.deprecated && (
                                    <span className="text-[10px] uppercase font-bold tracking-wider px-2 py-0.5 rounded-full bg-destructive/10 text-destructive border border-destructive/20">
                                        Deprecated
                                    </span>
                                )}
                            </h2>
                            <button
                                onClick={() => navigator.clipboard.writeText(window.location.href)}
                                className="hidden sm:flex shrink-0 items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-md border text-muted-foreground hover:text-foreground hover:bg-muted/50 transition-colors"
                            >
                                <Copy className="w-3.5 h-3.5" />
                                Copy page
                            </button>
                        </div>
                        {op.description && (
                            <div className="mt-4 text-base text-muted-foreground/90 whitespace-pre-wrap leading-relaxed">
                                {op.description}
                            </div>
                        )}
                    </div>

                    {/* API Path Pill */}
                    <div className="mb-10 flex items-center justify-between p-1 pl-2 pr-1 rounded-xl border bg-card shadow-sm max-w-2xl">
                        <div className="flex items-center gap-2 px-2 overflow-hidden flex-1 group/path">
                            <span className={clsx("font-mono text-[11px] uppercase font-bold px-2 py-0.5 rounded shrink-0", getMethodColor(method))}>
                                {method}
                            </span>
                            <span className="font-mono text-sm truncate opacity-90 select-all">{path}</span>
                            <button
                                onClick={() => navigator.clipboard.writeText(path)}
                                className="opacity-0 group-hover/path:opacity-100 transition-opacity p-1.5 rounded-md hover:bg-muted text-muted-foreground ml-2 hidden sm:block"
                                title="Copy path"
                            >
                                <Copy className="w-3.5 h-3.5" />
                            </button>
                        </div>
                        <button
                            onClick={() => setTryOutOpen(true)}
                            className="shrink-0 ml-4 flex items-center gap-1.5 bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg text-sm font-semibold transition-all shadow-sm"
                        >
                            Try it <Play className="w-3.5 h-3.5 fill-current" />
                        </button>
                    </div>

                    {/* Body/Params Components */}
                    <div className="space-y-8">
                        {op.parameters?.length || op.requestBody ? (
                            <h3 className="text-xl font-semibold mb-4">Parameters</h3>
                        ) : null}
                        <ParamsTable parameters={op.parameters as OpenAPIV3.ParameterObject[]} />
                        {op.requestBody && <ParamsTable requestBody={op.requestBody as OpenAPIV3.RequestBodyObject | OpenAPIV3.ReferenceObject} />}
                        <SchemaViewer responses={op.responses} />
                    </div>
                </div>

                {/* Right Column: Static Code View */}
                <div className="xl:sticky xl:top-24 max-w-full overflow-hidden shrink-0 space-y-4">
                    <StaticCodeViewer endpoint={endpoint} />
                </div>
            </div>

            {/* Try Out Modal */}
            <TryOutPanel
                endpoint={endpoint}
                open={tryOutOpen}
                onClose={() => setTryOutOpen(false)}
            />
        </section>
    );
}
