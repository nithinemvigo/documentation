import { createContext, useContext, useState, useEffect } from 'react';
import type { ReactNode } from 'react';
import type { OpenAPI } from 'openapi-types';
import { loadOpenApiSpec } from '../lib/openapi';

interface SpecContextType {
    spec: OpenAPI.Document | null;
    loading: boolean;
    error: Error | null;
}

const SpecContext = createContext<SpecContextType>({
    spec: null,
    loading: true,
    error: null,
});

export function SpecProvider({ children, specUrl = "/openapi.yaml" }: { children: ReactNode, specUrl?: string }) {
    const [spec, setSpec] = useState<OpenAPI.Document | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<Error | null>(null);

    useEffect(() => {
        async function loadSpec() {
            try {
                setLoading(true);
                const parsedSpec = await loadOpenApiSpec(specUrl);
                setSpec(parsedSpec);
            } catch (err) {
                setError(err as Error);
            } finally {
                setLoading(false);
            }
        }

        loadSpec();
    }, [specUrl]);

    return (
        <SpecContext.Provider value={{ spec, loading, error }}>
            {children}
        </SpecContext.Provider>
    );
}

export function useSpec() {
    return useContext(SpecContext);
}
