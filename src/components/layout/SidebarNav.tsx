import { useSpec } from '../../context/SpecContext';
import { OpenAPIV3 } from 'openapi-types';
import clsx from 'clsx';

export function SidebarNav() {
    const { spec, loading } = useSpec();

    if (loading || !spec) {
        return (
            <nav className="w-64 border-r bg-muted/20 h-[calc(100vh-3.5rem)] sticky top-14 hidden md:block p-4">
                <div className="space-y-4">
                    <div className="h-4 w-24 bg-muted animate-pulse rounded" />
                    <div className="space-y-2">
                        <div className="h-3 w-32 bg-muted animate-pulse rounded" />
                        <div className="h-3 w-28 bg-muted animate-pulse rounded" />
                    </div>
                </div>
            </nav>
        );
    }

    const v3Spec = spec as OpenAPIV3.Document;
    const tags = v3Spec.tags || [];
    const paths = v3Spec.paths || {};

    // Map paths to tags
    const endpointsByTag: Record<string, { id: string, method: string, path: string, summary: string }[]> = {};

    // Initialize with known tags
    tags.forEach(t => {
        endpointsByTag[t.name] = [];
    });

    // Default tag grouping if not present
    endpointsByTag['Default'] = [];

    Object.entries(paths).forEach(([pathKey, pathObj]) => {
        if (!pathObj) return;

        // Iterate over HTTP methods
        ['get', 'post', 'put', 'delete', 'patch'].forEach((method) => {
            const op = (pathObj as any)[method] as OpenAPIV3.OperationObject;
            if (op) {
                const itemTags = op.tags && op.tags.length > 0 ? op.tags : ['Default'];
                const summary = op.summary || `${method.toUpperCase()} ${pathKey}`;
                const id = op.operationId || `${method}-${pathKey.replace(/[^a-zA-Z0-9]/g, '-')}`;

                itemTags.forEach(t => {
                    if (!endpointsByTag[t]) endpointsByTag[t] = [];
                    endpointsByTag[t].push({
                        id,
                        method: method.toUpperCase(),
                        path: pathKey,
                        summary
                    });
                });
            }
        });
    });

    const getMethodColor = (method: string) => {
        const map: Record<string, string> = {
            GET: 'text-blue-500',
            POST: 'text-green-500',
            PUT: 'text-orange-500',
            PATCH: 'text-yellow-500',
            DELETE: 'text-red-500',
        };
        return map[method] || 'text-gray-500';
    };

    const STATIC_LINKS = [
        { title: 'Using the REST APIs', href: '#using-rest-apis' },
        { title: 'REST API overview', href: '#rest-api-overview' },
        { title: 'Rate limits and error handling', href: '#rate-limits' },
        { title: 'Idempotent API requests', href: '#idempotent-api' },
    ];

    return (
        <aside className="w-64 border-r bg-muted/10 h-[calc(100vh-3.5rem)] sticky top-14 hidden lg:block overflow-y-auto no-scrollbar">
            <div className="p-4 pb-10">
                {/* Static Docs Section */}
                <div className="mb-8">
                    <ul className="space-y-1">
                        {STATIC_LINKS.map(link => (
                            <li key={link.href}>
                                <a href={link.href} className="flex px-2 py-1.5 text-sm font-medium text-muted-foreground hover:text-foreground hover:bg-accent rounded-md transition-colors block">
                                    {link.title}
                                </a>
                            </li>
                        ))}
                    </ul>
                </div>

                {/* API Reference Section */}
                <div className="mb-6">
                    <h3 className="font-semibold px-2 mb-3 text-xs text-foreground uppercase tracking-wider opacity-80">API reference</h3>

                    {Object.entries(endpointsByTag).map(([tag, endpoints]) => {
                        if (endpoints.length === 0) return null;

                        return (
                            <div key={tag} className="mb-6">
                                <h4 className="font-semibold mb-1.5 px-2 text-sm text-foreground/90">{tag}</h4>
                                <ul className="space-y-0.5">
                                    {endpoints.map((ep) => (
                                        <li key={ep.id}>
                                            <a
                                                href={`#${ep.id}`}
                                                className="group flex flex-col rounded-md px-2 py-1.5 hover:bg-accent hover:text-accent-foreground text-sm transition-colors text-muted-foreground"
                                            >
                                                <span className="truncate">{ep.summary}</span>
                                                <div className="flex items-center gap-1.5 text-[10px] font-mono mt-0.5 opacity-60 group-hover:opacity-100">
                                                    <span className={clsx("font-bold", getMethodColor(ep.method))}>
                                                        {ep.method}
                                                    </span>
                                                    <span className="truncate text-foreground/70">{ep.path}</span>
                                                </div>
                                            </a>
                                        </li>
                                    ))}
                                </ul>
                            </div>
                        );
                    })}
                </div>
            </div>
        </aside>
    );
}
