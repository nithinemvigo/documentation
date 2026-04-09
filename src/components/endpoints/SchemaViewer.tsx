import { OpenAPIV3 } from 'openapi-types';
import { useState } from 'react';
import { ChevronDown, ChevronRight } from 'lucide-react';
import clsx from 'clsx';

interface SchemaViewerProps {
    responses?: OpenAPIV3.ResponsesObject;
}

function SchemaObject({ schema, depth = 0 }: { schema: OpenAPIV3.SchemaObject; depth?: number }) {
    const properties = schema.properties || {};
    const requiredList = schema.required || [];
    const entries = Object.entries(properties);

    if (entries.length === 0) {
        if (schema.type === 'array' && schema.items) {
            return <SchemaObject schema={schema.items as OpenAPIV3.SchemaObject} depth={depth} />;
        }
        return (
            <span className="text-xs font-mono text-muted-foreground bg-muted/50 px-1.5 py-0.5 rounded">
                {schema.type || 'any'}
            </span>
        );
    }

    return (
        <table className="w-full text-sm">
            <tbody>
                {entries.map(([name, propSchema]) => {
                    const s = propSchema as OpenAPIV3.SchemaObject;
                    return (
                        <tr key={name} className="border-b border-muted/30 last:border-0">
                            <td className="py-2 pr-4 align-top w-36">
                                <code className="text-xs font-mono font-semibold">{name}</code>
                                {requiredList.includes(name) && (
                                    <span className="ml-1 text-[9px] font-bold text-destructive uppercase">req</span>
                                )}
                            </td>
                            <td className="py-2 pr-4 align-top w-28">
                                <span className="text-xs font-mono text-muted-foreground bg-muted px-1.5 py-0.5 rounded">
                                    {s.type === 'array' ? `${(s.items as any)?.type || 'object'}[]` : s.type || 'any'}
                                </span>
                            </td>
                            <td className="py-2 text-xs text-muted-foreground align-top">
                                {s.description}
                                {s.example !== undefined && (
                                    <code className="block mt-1 text-[11px] font-mono bg-muted px-1 py-0.5 rounded">
                                        ex: {JSON.stringify(s.example)}
                                    </code>
                                )}
                            </td>
                        </tr>
                    );
                })}
            </tbody>
        </table>
    );
}

function CollapsibleResponse({
    code,
    response,
}: {
    code: string;
    response: OpenAPIV3.ResponseObject | OpenAPIV3.ReferenceObject;
}) {
    const [open, setOpen] = useState(code === '200' || code === '201');
    const resp = response as OpenAPIV3.ResponseObject;
    if ('$ref' in response) return null;

    const jsonContent = resp.content?.['application/json'];
    const schema = jsonContent?.schema as OpenAPIV3.SchemaObject;

    const isSuccess = code.startsWith('2');
    const isError = code.startsWith('4') || code.startsWith('5');

    const codeColor = isSuccess
        ? 'bg-green-100 text-green-700 dark:bg-green-500/20 dark:text-green-400'
        : isError
            ? 'bg-red-100 text-red-700 dark:bg-red-500/20 dark:text-red-400'
            : 'bg-muted text-muted-foreground';

    return (
        <div className="border rounded-lg overflow-hidden">
            <button
                onClick={() => setOpen(!open)}
                className="w-full flex items-center gap-3 px-4 py-3 bg-muted/30 hover:bg-muted/50 transition-colors text-left"
            >
                {open ? (
                    <ChevronDown className="h-4 w-4 text-muted-foreground shrink-0" />
                ) : (
                    <ChevronRight className="h-4 w-4 text-muted-foreground shrink-0" />
                )}
                <span className={clsx('text-xs font-mono font-bold px-2 py-0.5 rounded', codeColor)}>
                    {code}
                </span>
                <span className="text-sm text-muted-foreground">{resp.description}</span>
            </button>

            {open && schema && (
                <div className="p-4 bg-background border-t border-muted/30">
                    <SchemaObject schema={schema} />
                </div>
            )}
        </div>
    );
}

export function SchemaViewer({ responses }: SchemaViewerProps) {
    if (!responses) return null;

    return (
        <div>
            <h4 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-3">Responses</h4>
            <div className="space-y-2">
                {Object.entries(responses).map(([code, response]) => (
                    <CollapsibleResponse key={code} code={code} response={response} />
                ))}
            </div>
        </div>
    );
}
