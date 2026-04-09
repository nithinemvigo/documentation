import { useState, useMemo } from 'react';
import { OpenAPIV3 } from 'openapi-types';
import clsx from 'clsx';
import { Play, Copy, Check, X } from 'lucide-react';
import Prism from 'prismjs';
import 'prismjs/components/prism-javascript';
import 'prismjs/components/prism-python';
import 'prismjs/components/prism-bash';
import 'prismjs/components/prism-json';

interface Endpoint {
    id: string;
    method: string;
    path: string;
    op: OpenAPIV3.OperationObject;
}

type Tab = 'curl' | 'js' | 'python' | 'node';

const BASE_URL = 'https://api.example.com/v1';

function generateCurl(method: string, path: string, params: Record<string, string>, body: string, token: string): string {
    const url = `${BASE_URL}${path}`;
    const authHeader = token ? ` -H "Authorization: Bearer ${token}"` : '';
    if (method === 'GET') {
        const qs = Object.entries(params).filter(([, v]) => v).map(([k, v]) => `${k}=${encodeURIComponent(v)}`).join('&');
        return `curl -X GET "${url}${qs ? '?' + qs : ''}"${authHeader} \\\n  -H "Content-Type: application/json"`;
    }
    return `curl -X ${method} "${url}"${authHeader} \\\n  -H "Content-Type: application/json" \\\n  -d '${body || '{}'}' `;
}

function generateJs(method: string, path: string, body: string, token: string): string {
    const url = `${BASE_URL}${path}`;
    return `const response = await fetch("${url}", {
  method: "${method}",
  headers: {
    "Content-Type": "application/json",${token ? `\n    "Authorization": "Bearer ${token}",` : ''}
  },${method !== 'GET' ? `\n  body: JSON.stringify(${body || '{}'}),` : ''}
});\nconst data = await response.json();`;
}

function generatePython(method: string, path: string, body: string, token: string): string {
    const url = `${BASE_URL}${path}`;
    return `import requests\n\nheaders = {"Content-Type": "application/json"${token ? `,\n  "Authorization": f"Bearer ${token}"` : ''}}\nresponse = requests.${method.toLowerCase()}(\n  "${url}",\n  headers=headers,${method !== 'GET' ? `\n  json=${body || '{}'},` : ''}\n)\nprint(response.json())`;
}

type CodeSamples = { curl: string; js: string; python: string; node: string };

function CodeBlock({ code, language = 'bash' }: { code: string; language?: string }) {
    const [copied, setCopied] = useState(false);

    const highlightedHtml = useMemo(() => {
        try {
            const lang = Prism.languages[language] ? language : 'bash';
            return Prism.highlight(code, Prism.languages[lang], lang);
        } catch {
            return code;
        }
    }, [code, language]);

    const copy = () => {
        navigator.clipboard.writeText(code);
        setCopied(true);
        setTimeout(() => setCopied(false), 1500);
    };

    return (
        <div className="relative group">
            <pre className={clsx("text-xs font-mono bg-muted/30 dark:bg-zinc-950/50 border border-border dark:border-zinc-800 rounded-lg p-4 overflow-x-auto whitespace-pre leading-relaxed", `language-${language}`)}>
                <code dangerouslySetInnerHTML={{ __html: highlightedHtml }} className={`language-${language}`} />
            </pre>
            <button
                onClick={copy}
                className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity p-1.5 rounded-md bg-background border border-border shadow-sm hover:bg-muted"
            >
                {copied ? <Check className="h-3.5 w-3.5 text-green-500" /> : <Copy className="h-3.5 w-3.5 text-muted-foreground" />}
            </button>
        </div>
    );
}

// ==========================================
// STATIC CODE VIEWER (Right Column)
// ==========================================
export function StaticCodeViewer({ endpoint }: { endpoint: Endpoint }) {
    const { method, path } = endpoint;
    const [activeTab, setActiveTab] = useState<Tab>('curl');
    const [activeResponse, setActiveResponse] = useState<string>('200');

    const code: CodeSamples = {
        curl: generateCurl(method, path, {}, '', ''),
        js: generateJs(method, path, '', ''),
        python: generatePython(method, path, '', ''),
        node: generateJs(method, path, '', ''),
    };

    const tabs: { key: Tab; label: string; lang: string }[] = [
        { key: 'curl', label: 'cURL', lang: 'bash' },
        { key: 'js', label: 'JavaScript', lang: 'javascript' },
        { key: 'python', label: 'Python', lang: 'python' },
        { key: 'node', label: 'Node.js', lang: 'javascript' },
    ];

    const activeLang = tabs.find(t => t.key === activeTab)?.lang || 'bash';

    // A generic mock schema for demonstration
    const mockResponseSchema = `{
  "id": "string",
  "external_id": "string",
  "errors": {
    "invalid_aliases": {
      "external_id": [
        "user_id_1"
      ]
    }
  }
}`;

    return (
        <div className="space-y-4">
            {/* Request Block */}
            <div className="rounded-xl border border-border dark:border-zinc-800 bg-card dark:bg-zinc-900 shadow-sm overflow-hidden text-foreground">
                <div className="border-b border-border dark:border-zinc-800 bg-muted/40 dark:bg-zinc-900/50">
                    <div className="flex gap-1 px-2 pt-2 flex-wrap">
                        {tabs.map(t => (
                            <button
                                key={t.key}
                                onClick={() => setActiveTab(t.key)}
                                className={clsx(
                                    'px-4 py-2 text-xs font-medium transition-colors whitespace-nowrap rounded-t-lg',
                                    activeTab === t.key
                                        ? 'bg-background dark:bg-zinc-800 text-foreground dark:text-zinc-100'
                                        : 'text-muted-foreground hover:text-foreground dark:hover:text-zinc-300'
                                )}
                            >
                                {t.label}
                            </button>
                        ))}
                    </div>
                </div>
                <div className="p-4 bg-background dark:bg-zinc-900">
                    <CodeBlock code={code[activeTab]} language={activeLang} />
                </div>
            </div>

            {/* Response Block */}
            <div className="rounded-xl border border-border dark:border-zinc-800 bg-card dark:bg-zinc-900 shadow-sm overflow-hidden text-foreground p-4">
                <div className="flex gap-4 mb-4 border-b border-border dark:border-zinc-800 pb-2">
                    <button
                        onClick={() => setActiveResponse('200')}
                        className={clsx(
                            "text-xs font-semibold pb-1 cursor-pointer transition-colors -mb-[9px]",
                            activeResponse === '200'
                                ? "text-green-600 dark:text-green-400 border-b-2 border-green-600 dark:border-green-400"
                                : "text-muted-foreground hover:text-foreground"
                        )}
                    >
                        200
                    </button>
                    <button
                        onClick={() => setActiveResponse('400')}
                        className={clsx(
                            "text-xs font-semibold pb-1 cursor-pointer transition-colors -mb-[9px]",
                            activeResponse === '400'
                                ? "text-red-600 dark:text-red-400 border-b-2 border-red-600 dark:border-red-400"
                                : "text-muted-foreground hover:text-foreground"
                        )}
                    >
                        400
                    </button>
                </div>
                {activeResponse === '200' ? (
                    <CodeBlock code={mockResponseSchema} language="json" />
                ) : (
                    <CodeBlock code={'{\n  "error": "Bad Request",\n  "message": "Invalid parameters provided"\n}'} language="json" />
                )}
            </div>
        </div>
    );
}

// ==========================================
// TRY IT OUT PLAYGROUND MODAL
// ==========================================
export function TryOutPanel({ endpoint, open, onClose }: { endpoint: Endpoint, open?: boolean, onClose?: () => void }) {
    const { method, path, op } = endpoint;
    const [token, setToken] = useState('');
    const [params, setParams] = useState<Record<string, string>>({});
    const [body, setBody] = useState('');
    const [loading, setLoading] = useState(false);
    const [result, setResult] = useState<{ status: number; data: any } | null>(null);

    if (!open) return null;

    const queryParams = ((op.parameters || []) as OpenAPIV3.ParameterObject[]).filter(p => p.in === 'query');
    const pathParams = ((op.parameters || []) as OpenAPIV3.ParameterObject[]).filter(p => p.in === 'path');
    const allParams = [...pathParams, ...queryParams];

    const execute = async () => {
        setLoading(true);
        setResult(null);
        await new Promise(r => setTimeout(r, 800));
        setResult({ status: 200, data: { message: 'Mock response generated successfully.', success: true } });
        setLoading(false);
    };

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6" aria-modal="true" role="dialog">
            {/* Backdrop */}
            <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={onClose} />

            {/* Modal */}
            <div className="relative w-full max-w-2xl bg-background rounded-2xl shadow-2xl border overflow-hidden flex flex-col max-h-[90vh]">
                <div className="flex items-center justify-between px-6 py-4 border-b bg-muted/30">
                    <h3 className="font-semibold flex items-center gap-2">
                        <Play className="w-4 h-4 text-primary" /> Try API Call
                    </h3>
                    <button onClick={onClose} className="p-1.5 rounded-full hover:bg-muted text-muted-foreground transition-colors">
                        <X className="w-5 h-5" />
                    </button>
                </div>

                <div className="flex-1 overflow-y-auto p-6 space-y-6">
                    <div>
                        <div className="flex items-center gap-3 mb-4 rounded-xl border bg-muted/40 p-3">
                            <span className="font-mono text-[11px] uppercase font-bold px-2 py-0.5 rounded shrink-0 bg-primary/20 text-primary">
                                {method}
                            </span>
                            <span className="font-mono text-sm truncate">{path}</span>
                        </div>
                    </div>

                    <div className="space-y-4">
                        <h4 className="text-sm font-semibold uppercase tracking-wider text-muted-foreground">Headers</h4>
                        <div>
                            <label className="block text-xs font-medium mb-1">Authorization (Bearer Token)</label>
                            <input
                                type="text"
                                placeholder="YOUR_API_KEY"
                                value={token}
                                onChange={e => setToken(e.target.value)}
                                className="w-full text-sm font-mono rounded-md border border-input bg-background/50 px-3 py-2.5 focus:outline-none focus:ring-2 focus:ring-primary/50"
                            />
                        </div>
                    </div>

                    {allParams.length > 0 && (
                        <div className="space-y-4">
                            <h4 className="text-sm font-semibold uppercase tracking-wider text-muted-foreground">Parameters</h4>
                            {allParams.map(p => (
                                <div key={p.name} className="flex items-center gap-4">
                                    <span className="text-sm font-mono w-32 shrink-0">{p.name}</span>
                                    <input
                                        type="text"
                                        placeholder={`${(p.schema as any)?.type || 'string'}`}
                                        value={params[p.name] || ''}
                                        onChange={e => setParams(prev => ({ ...prev, [p.name]: e.target.value }))}
                                        className="flex-1 text-sm font-mono rounded-md border border-input bg-background/50 px-3 py-2.5 focus:outline-none focus:ring-2 focus:ring-primary/50"
                                    />
                                </div>
                            ))}
                        </div>
                    )}

                    {method !== 'GET' && op.requestBody && (
                        <div className="space-y-4">
                            <h4 className="text-sm font-semibold uppercase tracking-wider text-muted-foreground">Request Body</h4>
                            <textarea
                                rows={6}
                                placeholder='{"key": "value"}'
                                value={body}
                                onChange={e => setBody(e.target.value)}
                                className="w-full text-sm font-mono rounded-md border border-input bg-background/50 px-3 py-2.5 focus:outline-none focus:ring-2 focus:ring-primary/50 resize-y"
                            />
                        </div>
                    )}

                    {result && (
                        <div className="space-y-2 pt-4 border-t">
                            <div className="flex items-center gap-2">
                                <span className={clsx("text-xs font-bold font-mono px-2 py-0.5 rounded", result.status < 300 ? "bg-green-500/20 text-green-600 dark:text-green-400" : "bg-red-500/20 text-red-600 dark:text-red-400")}>
                                    {result.status}
                                </span>
                                <span className="text-sm font-medium">Response</span>
                            </div>
                            <CodeBlock code={JSON.stringify(result.data, null, 2)} language="json" />
                        </div>
                    )}
                </div>

                <div className="p-4 border-t bg-muted/20 flex justify-end">
                    <button
                        onClick={execute}
                        disabled={loading}
                        className="flex items-center gap-2 px-6 py-2.5 text-sm font-semibold rounded-lg bg-primary text-primary-foreground hover:bg-primary/90 transition-colors shadow-sm disabled:opacity-60"
                    >
                        {loading ? <span className="animate-spin h-4 w-4 border-2 border-current border-t-transparent rounded-full" /> : <Play className="h-4 w-4 fill-current" />}
                        Send Request
                    </button>
                </div>
            </div>
        </div>
    );
}
