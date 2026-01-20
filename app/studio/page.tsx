"use client";

import React from "react";
import { StudioMain, StudioSidebar, StudioStage } from "@/components/studio/StudioShell";
import { ComparisonSlider } from "@/components/studio/ComparisonSlider";
import * as tus from "tus-js-client";
import { useState, useCallback } from "react";

export default function StudioPage() {
    const [uploadProgress, setUploadProgress] = useState(0);

    const handleUpload = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file) return;

        const upload = new tus.Upload(file, {
            endpoint: "/api/upload/resumable",
            retryDelays: [0, 3000, 5000, 10000, 20000],
            metadata: {
                filename: file.name,
                filetype: file.type,
            },
            onError: (error) => {
                console.error("Failed because: " + error);
                alert("Upload failed: " + error);
            },
            onProgress: (bytesUploaded, bytesTotal) => {
                const percentage = (bytesUploaded / bytesTotal) * 100;
                setUploadProgress(percentage);
            },
            onSuccess: () => {
                console.log("Download %s from %s", file.name, upload.url);
                setUploadProgress(100);
                // Future: notify parent component or redirect
            },
        });

        // Check if there are any previous uploads to continue.
        upload.findPreviousUploads().then((previousUploads) => {
            // Found previous uploads so we select the first one. 
            if (previousUploads.length) {
                upload.resumeFromPreviousUpload(previousUploads[0]);
            }
            // Start the upload
            upload.start();
        });
    }, []);
    return (
        <StudioMain>
            {/* Left Sidebar: Product Staging */}
            <StudioSidebar>
                <div className="flex flex-col gap-6">
                    <div className="flex items-center gap-2 text-primary mb-2">
                        <span className="material-symbols-outlined">inventory_2</span>
                        <h2 className="text-sm font-bold uppercase tracking-widest">Product Staging</h2>
                    </div>

                    {/* Placeholder Tools */}
                    <div className="flex flex-col gap-4">
                        <div className="p-4 rounded-lg bg-white/5 border border-white/10 relative">
                            <label className="text-xs text-gray-400 font-medium uppercase mb-2 block">Upload Asset</label>
                            <div
                                className="h-32 rounded border-2 border-dashed border-white/20 flex flex-col items-center justify-center text-gray-500 hover:border-primary/50 hover:text-primary transition-colors cursor-pointer relative"
                                role="button"
                                onClick={() => document.getElementById("tus-file-upload")?.click()}
                            >
                                <input
                                    type="file"
                                    id="tus-file-upload"
                                    className="hidden"
                                    onChange={handleUpload}
                                    accept="image/*"
                                />
                                <span className="material-symbols-outlined text-3xl mb-1">cloud_upload</span>
                                <span className="text-[10px]">Drag & Drop</span>
                            </div>
                            {uploadProgress > 0 && uploadProgress < 100 && (
                                <div className="absolute inset-x-4 bottom-4 h-1 bg-gray-700 rounded-full overflow-hidden">
                                    <div className="h-full bg-primary transition-all duration-300" style={{ width: `${uploadProgress}%` }}></div>
                                </div>
                            )}
                        </div>

                        <div className="flex flex-col gap-2">
                            <label className="text-xs text-gray-400 font-medium uppercase">Presets</label>
                            <div className="grid grid-cols-2 gap-2">
                                <button className="h-20 rounded-lg bg-white/5 hover:bg-white/10 border border-white/10 hover:border-primary/50 transition-all flex flex-col items-center justify-center gap-1 group">
                                    <span className="material-symbols-outlined text-gray-400 group-hover:text-primary">studio_lighting</span>
                                    <span className="text-[10px] font-medium text-gray-300">Studio Light</span>
                                </button>
                                <button className="h-20 rounded-lg bg-white/5 hover:bg-white/10 border border-white/10 hover:border-primary/50 transition-all flex flex-col items-center justify-center gap-1 group">
                                    <span className="material-symbols-outlined text-gray-400 group-hover:text-primary">backdrop_replace</span>
                                    <span className="text-[10px] font-medium text-gray-300">Clean Bg</span>
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            </StudioSidebar>

            {/* Center Stage: Comparison Slider */}
            <StudioStage>
                <div className="absolute top-4 left-4 z-20 flex items-center gap-2">
                    <div className="bg-black/50 backdrop-blur-md px-3 py-1.5 rounded-full flex items-center gap-2 border border-white/10">
                        <div className="size-2 rounded-full bg-green-500 animate-pulse"></div>
                        <span className="text-xs font-medium text-white">Live Preview</span>
                    </div>
                </div>

                <ComparisonSlider />
            </StudioStage>

            {/* Right Sidebar: Export Settings */}
            <StudioSidebar>
                <div className="flex flex-col gap-6">
                    <div className="flex items-center gap-2 text-primary mb-2">
                        <span className="material-symbols-outlined">ios_share</span>
                        <h2 className="text-sm font-bold uppercase tracking-widest">Export</h2>
                    </div>

                    <div className="p-4 rounded-xl bg-primary/10 border border-primary/20 flex items-center gap-3">
                        <span className="material-symbols-outlined text-primary">verified_user</span>
                        <div className="flex flex-col">
                            <span className="text-xs font-bold text-white">Distortion Guard™</span>
                            <span className="text-[10px] text-primary/80">Active Protection</span>
                        </div>
                    </div>

                    <div className="flex flex-col gap-4 mt-auto">
                        <div className="space-y-2">
                            <div className="flex justify-between text-xs text-gray-400">
                                <span>Quality</span>
                                <span>Ultra (4K)</span>
                            </div>
                            <div className="h-1 bg-gray-700 rounded-full overflow-hidden">
                                <div className="w-full h-full bg-primary"></div>
                            </div>
                        </div>

                        <button className="w-full py-3 bg-primary hover:bg-primary/90 text-white font-bold rounded-lg shadow-lg shadow-primary/20 flex items-center justify-center gap-2 transition-all">
                            <span className="material-symbols-outlined">download</span>
                            Export Asset
                        </button>
                    </div>
                </div>
            </StudioSidebar>
        </StudioMain>
    );
}
