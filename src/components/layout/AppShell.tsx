import { useState, useEffect } from 'react';
import type { ReactNode } from 'react';
import { TopNav } from './TopNav';
import { SidebarNav } from './SidebarNav';
import { SearchDialog } from './SearchDialog';

export function AppShell({ children }: { children: ReactNode }) {
    const [searchOpen, setSearchOpen] = useState(false);

    // Cmd+K / Ctrl+K shortcut
    useEffect(() => {
        const handler = (e: KeyboardEvent) => {
            if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
                e.preventDefault();
                setSearchOpen(true);
            }
        };
        window.addEventListener('keydown', handler);
        return () => window.removeEventListener('keydown', handler);
    }, []);

    return (
        <div className="min-h-screen bg-background text-foreground flex flex-col">
            <TopNav onSearchOpen={() => setSearchOpen(true)} />
            <div className="flex flex-1 w-full max-w-[1600px] mx-auto">
                <SidebarNav />
                <main className="flex-1 min-w-0 bg-background pt-8 pb-24 outline-none">
                    {children}
                </main>
            </div>
            <SearchDialog open={searchOpen} onClose={() => setSearchOpen(false)} />
        </div>
    );
}
