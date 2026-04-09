import { createContext, useContext, useState } from 'react';
import type { ReactNode } from 'react';

export type VersionStatus = 'current' | 'stable' | 'deprecated';

export interface ApiVersion {
    version: string;
    label: string;
    status: VersionStatus;
    specUrl: string;
}

const DEFAULT_VERSIONS: ApiVersion[] = [
    {
        version: '2',
        label: 'v2.1.0',
        status: 'current',
        specUrl: '/openapi.yaml',
    },
    {
        version: '1',
        label: 'v1.0.0',
        status: 'deprecated',
        specUrl: '/openapi.yaml', // In a real app, would point to /openapi-v1.yaml
    },
];

interface VersionContextType {
    versions: ApiVersion[];
    activeVersion: ApiVersion;
    setActiveVersion: (v: ApiVersion) => void;
}

const VersionContext = createContext<VersionContextType>({
    versions: DEFAULT_VERSIONS,
    activeVersion: DEFAULT_VERSIONS[0],
    setActiveVersion: () => { },
});

export function VersionProvider({ children }: { children: ReactNode }) {
    const [activeVersion, setActiveVersion] = useState<ApiVersion>(DEFAULT_VERSIONS[0]);

    return (
        <VersionContext.Provider value={{ versions: DEFAULT_VERSIONS, activeVersion, setActiveVersion }}>
            {children}
        </VersionContext.Provider>
    );
}

export function useVersion() {
    return useContext(VersionContext);
}
