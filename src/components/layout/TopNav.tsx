import { Search, Moon, Sun, Code2 } from 'lucide-react';
import { useSpec } from '../../context/SpecContext';
import { useTheme } from '../../context/ThemeContext';
import { VersionSwitcher } from './VersionSwitcher';
import { OpenAPIV3 } from 'openapi-types';

export function TopNav({ onSearchOpen }: { onSearchOpen?: () => void }) {
    const { spec } = useSpec();
    const { theme, toggleTheme } = useTheme();
    const v3Spec = spec as OpenAPIV3.Document;

    return (
        <header className="sticky top-0 z-50 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
            <div className="flex h-14 items-center px-4 md:px-6">
                <div className="flex w-full items-center justify-between">
                    {/* Left side: Logo / Title */}
                    <div className="flex items-center gap-2 font-semibold w-full md:w-1/3 justify-start shrink-0">
                        <Code2 className="h-5 w-5 text-primary" />
                        <span className="hidden sm:inline">{v3Spec?.info?.title || 'API Docs'}</span>
                    </div>

                    {/* Middle: Centered Search bar for Desktop */}
                    <div className="hidden md:flex w-1/3 justify-center">
                        <button
                            onClick={onSearchOpen}
                            className="w-full max-w-md inline-flex h-9 items-center justify-start rounded-md border border-input bg-muted/40 px-3 py-2 text-sm shadow-sm transition-colors hover:bg-accent hover:text-accent-foreground"
                        >
                            <Search className="mr-2 h-4 w-4 opacity-50 shrink-0" />
                            <span className="opacity-50 text-sm">Search...</span>
                            <kbd className="pointer-events-none ml-auto h-5 select-none items-center gap-1 rounded border bg-background px-1.5 font-mono text-[10px] font-medium text-muted-foreground shadow-sm flex">
                                <span className="text-xs">⌘</span>K
                            </kbd>
                        </button>
                    </div>

                    {/* Right side: Controls */}
                    <div className="flex items-center gap-2 w-auto md:w-1/3 justify-end shrink-0">
                        {/* Mobile Search Button */}
                        <button
                            onClick={onSearchOpen}
                            className="md:hidden inline-flex h-9 w-9 items-center justify-center rounded-md border border-input bg-background shadow-sm hover:bg-accent hover:text-accent-foreground"
                        >
                            <Search className="h-4 w-4" />
                        </button>

                        {/* Version Switcher */}
                        <VersionSwitcher />

                        {/* Theme Toggle */}
                        <button
                            onClick={toggleTheme}
                            aria-label="Toggle theme"
                            className="inline-flex h-9 w-9 items-center justify-center rounded-md border border-input bg-background shadow-sm hover:bg-accent hover:text-accent-foreground transition-colors"
                        >
                            {theme === 'dark' ? (
                                <Sun className="h-4 w-4 text-yellow-400" />
                            ) : (
                                <Moon className="h-4 w-4 text-slate-600" />
                            )}
                        </button>
                    </div>
                </div>
            </div>
        </header>
    );
}
