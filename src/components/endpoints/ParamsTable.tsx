import { OpenAPIV3 } from 'openapi-types';


interface ParamsTableProps {
    parameters?: OpenAPIV3.ParameterObject[];
    requestBody?: OpenAPIV3.RequestBodyObject | OpenAPIV3.ReferenceObject;
}

function typeLabel(schema: OpenAPIV3.SchemaObject): string {
    if (schema.type === 'array' && schema.items) {
        const items = schema.items as OpenAPIV3.SchemaObject;
        return `${items.type || 'object'}[]`;
    }
    if (schema.enum) return `${schema.type} [${schema.enum.map(e => JSON.stringify(e)).join(', ')}]`;
    return schema.type || 'any';
}

function SchemaRow({ name, schema, required }: { name: string; schema: OpenAPIV3.SchemaObject; required: boolean }) {
    return (
        <tr className="border-b border-muted/40 hover:bg-muted/20 transition-colors">
            <td className="py-2.5 pr-4 align-top">
                <code className="text-xs font-mono font-semibold text-foreground">{name}</code>
                {required && (
                    <span className="ml-1.5 text-[10px] font-bold text-destructive uppercase tracking-wider">req</span>
                )}
            </td>
            <td className="py-2.5 pr-4 align-top">
                <span className="text-xs font-mono text-muted-foreground bg-muted px-1.5 py-0.5 rounded">
                    {typeLabel(schema)}
                </span>
                {schema.default !== undefined && (
                    <span className="ml-2 text-[11px] text-muted-foreground">
                        default: <code className="font-mono">{JSON.stringify(schema.default)}</code>
                    </span>
                )}
            </td>
            <td className="py-2.5 text-sm text-muted-foreground align-top max-w-xs">
                {schema.description}
            </td>
        </tr>
    );
}

export function ParamsTable({ parameters, requestBody }: ParamsTableProps) {
    // Group parameters by `in`
    const queryParams = (parameters || []).filter(p => p.in === 'query');
    const pathParams = (parameters || []).filter(p => p.in === 'path');
    const headerParams = (parameters || []).filter(p => p.in === 'header');

    const renderTable = (title: string, params: OpenAPIV3.ParameterObject[]) => {
        if (!params.length) return null;
        return (
            <div>
                <h4 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-2">{title}</h4>
                <div className="border rounded-lg overflow-hidden">
                    <table className="w-full text-left text-sm">
                        <thead>
                            <tr className="bg-muted/40 border-b border-muted/40">
                                <th className="py-2 px-4 text-xs font-semibold text-muted-foreground w-36">Name</th>
                                <th className="py-2 px-4 text-xs font-semibold text-muted-foreground w-36">Type</th>
                                <th className="py-2 px-4 text-xs font-semibold text-muted-foreground">Description</th>
                            </tr>
                        </thead>
                        <tbody className="bg-background divide-y divide-border">
                            {params.map((p) => (
                                <SchemaRow
                                    key={p.name}
                                    name={p.name}
                                    schema={(p.schema as OpenAPIV3.SchemaObject) || {}}
                                    required={!!p.required}
                                />
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>
        );
    };

    const renderRequestBody = (rb: OpenAPIV3.RequestBodyObject) => {
        const jsonContent = rb.content?.['application/json'];
        if (!jsonContent?.schema) return null;

        const schema = jsonContent.schema as OpenAPIV3.SchemaObject;
        const requiredList = schema.required || [];
        const properties = schema.properties || {};

        return (
            <div>
                <h4 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-2">
                    Request Body {rb.required && <span className="text-destructive ml-1">*</span>}
                </h4>
                {rb.description && (
                    <p className="text-sm text-muted-foreground mb-2">{rb.description}</p>
                )}
                <div className="border rounded-lg overflow-hidden">
                    <table className="w-full text-left text-sm">
                        <thead>
                            <tr className="bg-muted/40 border-b border-muted/40">
                                <th className="py-2 px-4 text-xs font-semibold text-muted-foreground w-36">Field</th>
                                <th className="py-2 px-4 text-xs font-semibold text-muted-foreground w-36">Type</th>
                                <th className="py-2 px-4 text-xs font-semibold text-muted-foreground">Description</th>
                            </tr>
                        </thead>
                        <tbody className="bg-background divide-y divide-border">
                            {Object.entries(properties).map(([propName, propSchema]) => (
                                <SchemaRow
                                    key={propName}
                                    name={propName}
                                    schema={propSchema as OpenAPIV3.SchemaObject}
                                    required={requiredList.includes(propName)}
                                />
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>
        );
    };

    const hasAny =
        queryParams.length > 0 ||
        pathParams.length > 0 ||
        headerParams.length > 0 ||
        !!requestBody;

    if (!hasAny) return null;

    return (
        <div className="space-y-6">
            {renderTable('Path Parameters', pathParams)}
            {renderTable('Query Parameters', queryParams)}
            {renderTable('Header Parameters', headerParams)}
            {requestBody && !('$ref' in requestBody) && renderRequestBody(requestBody as OpenAPIV3.RequestBodyObject)}
        </div>
    );
}
