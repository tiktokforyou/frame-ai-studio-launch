import React from "react";
import { cn } from "@/lib/utils";

export function StudioMain({ children }: { children: React.ReactNode }) {
    return (
        <div className="flex h-screen w-full bg-background overflow-hidden relative">
            {/* Background Grid Pattern */}
            <div className="hidden dark:block absolute inset-0 bg-[linear-gradient(to_right,#80808012_1px,transparent_1px),linear-gradient(to_bottom,#80808012_1px,transparent_1px)] bg-[size:24px_24px] pointer-events-none"></div>

            {/* Content Layer */}
            <div className="relative z-10 flex w-full h-full p-4 gap-4">
                {children}
            </div>
        </div>
    );
}

export function StudioSidebar({
    children,
    className
}: {
    children: React.ReactNode,
    className?: string
}) {
    return (
        <aside className={cn(
            "w-80 h-full flex flex-col rounded-xl glass-panel p-4 overflow-y-auto shrink-0",
            "transition-all duration-300 ease-in-out",
            className
        )}>
            {children}
        </aside>
    );
}

export function StudioStage({ children }: { children: React.ReactNode }) {
    return (
        <main className="flex-1 h-full rounded-xl border border-white/5 bg-black/5 dark:bg-black/20 relative flex flex-col items-center justify-center overflow-hidden">
            {children}
        </main>
    );
}
