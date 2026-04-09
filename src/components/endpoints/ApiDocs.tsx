import { useSpec } from '../../context/SpecContext';
import { OpenAPIV3 } from 'openapi-types';
import { EndpointSection } from './EndpointSection';

export function ApiDocs() {
    const { spec, loading, error } = useSpec();

    if (loading) {
        return (
            <div className="flex items-center justify-center h-[50vh]">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
            </div>
        );
    }

    if (error || !spec) {
        return (
            <div className="flex flex-col items-center justify-center p-8 text-center min-h-[50vh]">
                <h2 className="text-xl font-bold text-destructive mb-2">Error loading API documentation</h2>
                <p className="text-muted-foreground">{error?.message || 'Invalid OpenAPI specification'}</p>
            </div>
        );
    }

    const v3Spec = spec as OpenAPIV3.Document;
    const tags = v3Spec.tags || [];
    const paths = v3Spec.paths || {};

    // Group endpoints
    const endpointsByTag: Record<string, any[]> = {};
    tags.forEach(t => { endpointsByTag[t.name] = []; });
    endpointsByTag['Default'] = [];

    Object.entries(paths).forEach(([pathKey, pathObj]) => {
        if (!pathObj) return;
        ['get', 'post', 'put', 'delete', 'patch'].forEach((method) => {
            const op = (pathObj as any)[method] as OpenAPIV3.OperationObject;
            if (op) {
                const itemTags = op.tags && op.tags.length > 0 ? op.tags : ['Default'];
                const id = op.operationId || `${method}-${pathKey.replace(/[^a-zA-Z0-9]/g, '-')}`;

                itemTags.forEach(t => {
                    if (!endpointsByTag[t]) endpointsByTag[t] = [];
                    const item = { id, method: method.toUpperCase(), path: pathKey, tag: t, op };
                    endpointsByTag[t].push(item);
                });
            }
        });
    });

    return (
        <div className="px-4 md:px-8 xl:px-12 max-w-[1400px] mx-auto w-full">
            <div className="prose dark:prose-invert max-w-3xl mb-24 pt-8" id="overview">
                <h1 className="text-4xl md:text-5xl font-extrabold tracking-tight mb-4">{spec.info.title}</h1>
                <p className="text-lg md:text-xl text-muted-foreground leading-relaxed">{spec.info.description}</p>
            </div>

            <div className="space-y-32">
                {Object.entries(endpointsByTag).map(([tag, endpoints]) => {
                    if (endpoints.length === 0) return null;
                    const tagInfo = tags.find(t => t.name === tag);

                    return (
                        <div key={tag} className="scroll-mt-24">
                            <div className="pb-8 mb-8 border-b">
                                <h2 className="text-3xl font-bold tracking-tight mb-3 capitalize">{tag}</h2>
                                {tagInfo?.description && (
                                    <p className="text-muted-foreground text-lg max-w-3xl">{tagInfo.description}</p>
                                )}
                            </div>

                            <div className="space-y-24">
                                {endpoints.map(ep => (
                                    <EndpointSection key={ep.id} endpoint={ep} />
                                ))}
                            </div>
                        </div>
                    );
                })}
            </div>
        </div>
    );
}
