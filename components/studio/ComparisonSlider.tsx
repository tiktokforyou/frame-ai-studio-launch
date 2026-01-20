"use client";

import React, { useState, useRef, useEffect, useCallback } from "react";
import { cn } from "@/lib/utils";

export function ComparisonSlider() {
    const [sliderPosition, setSliderPosition] = useState(50);
    const containerRef = useRef<HTMLDivElement>(null);
    const isDragging = useRef(false);

    const handleMove = useCallback((event: MouseEvent | TouchEvent) => {
        if (!containerRef.current) return;

        // Prevent default scrolling on touch devices while dragging
        // event.preventDefault(); // Careful with blocking scroll if not needed, but for slider control usually desired.

        const containerRect = containerRef.current.getBoundingClientRect();
        let clientX;

        if ('touches' in event) {
            clientX = event.touches[0].clientX;
        } else {
            clientX = (event as MouseEvent).clientX;
        }

        // Calculate position
        const x = Math.max(0, Math.min(clientX - containerRect.left, containerRect.width));
        const percent = (x / containerRect.width) * 100;

        setSliderPosition(percent);
    }, []);

    // Global event listeners for drag while mouse is down anywhere
    useEffect(() => {
        const onMove = (e: MouseEvent | TouchEvent) => {
            if (!isDragging.current) return;
            handleMove(e);
        };

        const onEnd = () => {
            isDragging.current = false;
        };

        window.addEventListener("mousemove", onMove);
        window.addEventListener("touchmove", onMove);
        window.addEventListener("mouseup", onEnd);
        window.addEventListener("touchend", onEnd);

        return () => {
            window.removeEventListener("mousemove", onMove);
            window.removeEventListener("touchmove", onMove);
            window.removeEventListener("mouseup", onEnd);
            window.removeEventListener("touchend", onEnd);
        };
    }, [handleMove]);

    return (
        <div className="w-full max-w-[600px] flex flex-col gap-6">
            <div
                className="relative w-full aspect-[4/5] overflow-hidden rounded-xl bg-gray-200 dark:bg-gray-800 shadow-2xl select-none cursor-ew-resize group"
                ref={containerRef}
                onMouseDown={(e) => { isDragging.current = true; handleMove(e.nativeEvent); }}
                onTouchStart={(e) => { isDragging.current = true; handleMove(e.nativeEvent); }}
            >
                {/* After Image (Background) */}
                <div
                    className="absolute inset-0 bg-center bg-cover"
                    style={{ backgroundImage: `url("https://lh3.googleusercontent.com/aida-public/AB6AXuDktNwGWkVnQHzr6q0srPvhifxTUkuy3fsl2iYW-_wpHQuUqlg5fZd8lGg_yBITsX9lgSxt_FkXaqIzzdBPif2Lr5ZrRRvC1_hq2KWtWgMWvj0_c3p7UFm50c9AOiowehA40dHPbQaA5H-LFlMWU-tG5ED34DkjwqIJRgZDwIa_ujgTKWFjx0oxkJ9vtWJBdBwZV7nslCK3IhJJQNElqzmFtAzwwCm9egyEu6ZZqSsPTJ7NbYWo_QVm1nbocVxjNWcXOdyanGnwyec")` }}
                >
                    <div className="absolute top-4 right-4 bg-primary/80 backdrop-blur-md px-2 py-1 rounded text-[10px] text-white uppercase tracking-widest font-bold shadow-sm">
                        AI EDIT
                    </div>
                </div>

                {/* Before Image (Clipped Overlay) */}
                <div
                    className="absolute inset-0 bg-center bg-cover border-r-2 border-white/50"
                    style={{
                        backgroundImage: `url("https://lh3.googleusercontent.com/aida-public/AB6AXuD8NuVPuf0rIOFt6FAznpCFWVQUp1raz-4O8eMxOxRbIppxd5thyMn03xOXBw_mtPIQcP0GU1VN3hYfqvfH9jWywq0Tp4O690a-21P4OMt43XMw2cmpsjwteTGAZ4paIEt5Hr30xGUKUcdYzZB6rs5ySOD5XjuQmppyD5widZxEle7WFZH8bXMGuZuz_CQGMwzOlKCxsx15opTMfvDU7Q0ptADxl4lqYceKqmg3_AkKcQCuqPbTrseW-m4iPVSMicyrrTAW1RPQZMw")`,
                        width: `${sliderPosition}%`
                    }}
                >
                    <div className="absolute top-4 left-4 bg-black/40 backdrop-blur-md px-2 py-1 rounded text-[10px] text-white uppercase tracking-widest font-bold shadow-sm">
                        RAW
                    </div>
                </div>

                {/* Slider Handle */}
                <div
                    className="absolute top-0 bottom-0 -translate-x-1/2 flex flex-col items-center justify-center pointer-events-none"
                    style={{ left: `${sliderPosition}%` }}
                >
                    <div className="h-full w-0.5 bg-white shadow-[0_0_10px_rgba(0,0,0,0.5)]"></div>
                    <div className="size-10 rounded-full bg-white shadow-xl flex items-center justify-center -my-5 z-10 border-4 border-primary transition-transform group-active:scale-110">
                        <span className="material-symbols-outlined text-primary text-xl select-none">unfold_more_double</span>
                    </div>
                    <div className="h-full w-0.5 bg-white shadow-[0_0_10px_rgba(0,0,0,0.5)]"></div>
                </div>
            </div>

            {/* Control Description */}
            <div className="flex flex-col items-center gap-2">
                <div className="flex items-center gap-3 text-sm font-medium text-[#111318] dark:text-white">
                    <span className="opacity-40">Original</span>
                    <div className="w-24 h-1.5 bg-gray-200 dark:bg-gray-700 rounded-full relative">
                        <div className="absolute left-0 top-0 h-full bg-primary rounded-full transition-all duration-75" style={{ width: `${sliderPosition}%` }}></div>
                        <div
                            className="absolute -translate-x-1/2 -top-1 size-3 bg-primary border-2 border-white dark:border-gray-900 rounded-full transition-all duration-75"
                            style={{ left: `${sliderPosition}%` }}
                        ></div>
                    </div>
                    <span className="text-primary">AI Studio</span>
                </div>
                <p className="text-xs text-[#636d88] dark:text-gray-500 font-medium uppercase tracking-widest mt-2">Drag to compare transformation</p>
            </div>
        </div>
    );
}
