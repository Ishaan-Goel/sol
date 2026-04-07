'use client';

import { AnimatedBeam } from '@/components/magicui/animated-beam';
import { Cpu, User, Settings } from 'lucide-react';
import React, { forwardRef, useRef, useState } from 'react';
import { cn } from '@/lib/utils';

const TOOLTIP_HIDE_DELAY = 300;

const Rectangle = forwardRef<
  HTMLDivElement,
  { className?: string; children?: React.ReactNode }
>(({ className, children }, ref) => {
  return (
    <div
      ref={ref}
      className={cn(
        'z-10 flex min-w-[120px] min-h-[48px] items-center justify-center rounded-lg border-2 border-[#2a2a3a] bg-[#111118] text-[#e2e8f0] px-4 py-2 shadow-[0_0_20px_-12px_rgba(0,0,0,0.4)] text-center',
        className,
      )}
    >
      {children}
    </div>
  );
});
Rectangle.displayName = 'Rectangle';

export function AnimatedBeamDemo({ className }: { className?: string }) {
  const containerRef = useRef<HTMLDivElement>(null);
  const input1Ref = useRef<HTMLDivElement>(null);
  const input2Ref = useRef<HTMLDivElement>(null);
  const input3Ref = useRef<HTMLDivElement>(null);
  const chipRef = useRef<HTMLDivElement>(null);
  const geminiRef = useRef<HTMLDivElement>(null);
  const outputRef = useRef<HTMLDivElement>(null);
  const geeRef = useRef<HTMLDivElement>(null);
  const [showGeminiTooltip, setShowGeminiTooltip] = useState(false);
  const [showVulnTooltip, setShowVulnTooltip] = useState(false);
  const [showTunedTooltip, setShowTunedTooltip] = useState(false);
  const geminiTimeout = useRef<NodeJS.Timeout | null>(null);
  const vulnTimeout = useRef<NodeJS.Timeout | null>(null);
  const tunedTimeout = useRef<NodeJS.Timeout | null>(null);
  const [showGeeTooltip, setShowGeeTooltip] = useState(false);
  const geeTimeout = useRef<NodeJS.Timeout | null>(null);

  function handleGeminiEnter() { if (geminiTimeout.current) clearTimeout(geminiTimeout.current); setShowGeminiTooltip(true); }
  function handleGeminiLeave() { geminiTimeout.current = setTimeout(() => setShowGeminiTooltip(false), TOOLTIP_HIDE_DELAY); }
  function handleVulnEnter() { if (vulnTimeout.current) clearTimeout(vulnTimeout.current); setShowVulnTooltip(true); }
  function handleVulnLeave() { vulnTimeout.current = setTimeout(() => setShowVulnTooltip(false), TOOLTIP_HIDE_DELAY); }
  function handleTunedEnter() { if (tunedTimeout.current) clearTimeout(tunedTimeout.current); setShowTunedTooltip(true); }
  function handleTunedLeave() { tunedTimeout.current = setTimeout(() => setShowTunedTooltip(false), TOOLTIP_HIDE_DELAY); }
  function handleGeeEnter() { if (geeTimeout.current) clearTimeout(geeTimeout.current); setShowGeeTooltip(true); }
  function handleGeeLeave() { geeTimeout.current = setTimeout(() => setShowGeeTooltip(false), TOOLTIP_HIDE_DELAY); }

  return (
    <div
      className={cn(
        'relative flex h-[400px] w-full items-center justify-center overflow-visible p-10',
        className,
      )}
      ref={containerRef}
    >
      <div className="flex size-full flex-row items-stretch justify-start gap-10">
        <div className="flex flex-col justify-center gap-4">
          <Rectangle ref={input1Ref} className="min-w-[180px]">Normalized Difference Vegetation Index (NDVI)</Rectangle>
          <Rectangle ref={input2Ref} className="min-w-[180px]">Land Surface Temperature (LST)</Rectangle>
          <Rectangle ref={input3Ref} className="min-w-[180px] mt-3">Building Footprint Density</Rectangle>
        </div>
        <div className="flex flex-col justify-center ml-16 mb-10">
          <div
            className="relative flex flex-col items-center justify-center"
            onMouseEnter={handleGeeEnter}
            onMouseLeave={handleGeeLeave}
          >
            <Rectangle ref={geeRef} className="font-semibold text-[#FF8C00] border-[#FF8C00] bg-[#111118] flex flex-col items-center justify-center">
              <svg className="w-8 h-8 mb-1" viewBox="0 0 48 48" xmlns="http://www.w3.org/2000/svg">
                <g>
                  <path fill="#FF8C00" d="M43.6 20.5H42V20.4H24V27.6H35.2C34 31.1 30.4 33.6 26 33.6C20.5 33.6 16 29.1 16 23.6C16 18.1 20.5 13.6 26 13.6C28.3 13.6 30.4 14.4 32.1 15.8L37 11C34.1 8.4 30.3 6.8 26 6.8C16.6 6.8 9 14.4 9 23.6C9 32.8 16.6 40.4 26 40.4C34.7 40.4 42 33.6 42 23.6C42 22.5 41.9 21.5 41.7 20.5Z"/>
                </g>
              </svg>
              <span className="text-sm">Google Earth Engine</span>
            </Rectangle>
            {showGeeTooltip && (
              <div className="absolute left-1/2 top-0 z-50 flex flex-col items-center" style={{ transform: 'translate(-50%, -120%)' }}>
                <div className="bg-[#111118] border border-[#2a2a3a] rounded-lg shadow-lg p-6 max-w-xs w-[320px] text-left">
                  <h3 className="text-lg font-bold mb-4 text-[#94a3b8] text-left">Google Earth Engine</h3>
                  <div className="bg-[#1a1a24] rounded p-4 text-[#e2e8f0] text-sm text-left">
                    <div className="mb-2">
                      <div><span className="font-semibold">Exported Data:</span> LST & NDVI rasters, building footprints</div>
                    </div>
                    Downloaded building footprints provided the spatial outlines of buildings in the study area.
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
        <div className="flex flex-col justify-center">
          <div
            className="relative flex flex-col items-center justify-center"
            onMouseEnter={handleVulnEnter}
            onMouseLeave={handleVulnLeave}
          >
            <Rectangle ref={chipRef} className="font-semibold text-[#FF8C00] border-[#FF8C00] bg-[#111118] flex flex-col items-center justify-center">
              <Settings className="w-7 h-7 mb-1 text-[#FF8C00]" />
              Vulnerability ML-Model
            </Rectangle>
            {showVulnTooltip && (
              <div className="absolute left-1/2 top-0 z-50 flex flex-col items-center" style={{ transform: 'translate(-50%, -120%)' }}>
                <div className="bg-[#111118] border border-[#2a2a3a] rounded-lg shadow-lg p-6 max-w-xs w-[260px] text-left">
                  <h3 className="text-lg font-bold mb-4 text-[#94a3b8] text-left">Custom Random Forest Model</h3>
                  <div className="bg-[#1a1a24] rounded p-4 text-[#e2e8f0] text-sm text-left">
                    <div className="mb-2">
                      <div><span className="font-semibold">R² score:</span> 0.87</div>
                      <div><span className="font-semibold">MAE:</span> 0.13</div>
                      <div><span className="font-semibold">Initial weights:</span> {'{ w1: 0.5, w2: 0.3, w3: 0.2 }'}</div>
                    </div>
                    Combines input features (NDVI, LST, Building Density) using a machine learning model to estimate urban heat vulnerability for each location.
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
        <div className="flex flex-col justify-center">
          <div
            className="relative flex flex-col items-center justify-center"
            onMouseEnter={handleGeminiEnter}
            onMouseLeave={handleGeminiLeave}
          >
            <Rectangle ref={geminiRef} className="size-16 border-[#FF8C00]">
              <Cpu className="w-10 h-10 text-[#FF8C00]" />
            </Rectangle>
            <div className="mt-2 text-center text-xs font-semibold text-[#FF8C00]">Gemini-2.5-Flash Tuner</div>
            {showGeminiTooltip && (
              <div className="absolute left-1/2 top-0 z-50 flex flex-col items-center" style={{ transform: 'translate(-50%, -120%)' }}>
                <div className="bg-[#111118] border border-[#2a2a3a] rounded-lg shadow-lg p-6 max-w-md w-[320px] text-left">
                  <h3 className="text-lg font-bold mb-4 text-[#94a3b8] text-left">Gemini RAW JSON Output</h3>
                  <div className="bg-[#1a1a24] rounded p-4 text-[#e2e8f0] text-sm overflow-x-auto text-left max-h-48 overflow-y-auto">
                    <pre className="whitespace-pre-wrap">
{`Full API response: {
  "candidates": [{
    "content": {
      "parts": [{"text": "json\\n{\\"w1\\": 0.6,\\"w2\\": 0.2,\\"w3\\": 0.2}\\n"}],
      "role": "model"
    },
    "finishReason": "STOP"
  }],
  "modelVersion": "gemini-2.0-flash"
}
➜ New weights: { w1: 0.6, w2: 0.2, w3: 0.2 }`}
                    </pre>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
        <div className="flex flex-col justify-center">
          <div
            className="relative flex flex-col items-center justify-center"
            onMouseEnter={handleTunedEnter}
            onMouseLeave={handleTunedLeave}
          >
            <Rectangle ref={outputRef} className="min-w-[260px] max-w-xs p-4 flex flex-col items-center justify-center border-2 border-[#FF8C00] text-[#FF8C00] bg-[#111118] shadow-lg">
              <div className="flex items-center gap-2 mb-2">
                <User className="w-6 h-6 text-[#FF8C00]" />
                <span className="font-semibold text-sm text-[#FF8C00]">Tuned Weights</span>
              </div>
              <pre className="text-xs bg-[#1a1a24] rounded p-2 text-left w-full whitespace-pre-line border border-[#2a2a3a]" style={{ color: '#e2e8f0' }}>
{`{
  w1: 0.6,  // temperature
  w2: 0.2,  // vegetation
  w3: 0.2   // buildings
}`}
              </pre>
            </Rectangle>
            {showTunedTooltip && (
              <div className="absolute left-1/2 top-0 z-50 flex flex-col items-center" style={{ transform: 'translate(-50%, -120%)' }}>
                <div className="bg-[#111118] border border-[#2a2a3a] rounded-lg shadow-lg p-6 max-w-xs w-[260px] text-left">
                  <h3 className="text-lg font-bold mb-4 text-[#94a3b8] text-left">Tuned Weights</h3>
                  <div className="bg-[#1a1a24] rounded p-4 text-[#e2e8f0] text-sm text-left">
                    <div className="mb-2">
                      <div><span className="font-semibold">New R² score:</span> 0.91</div>
                      <div><span className="font-semibold">New MAE:</span> 0.09</div>
                    </div>
                    These weights were optimized by Gemini for improved model performance.
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
      <AnimatedBeam containerRef={containerRef} fromRef={input1Ref} toRef={geeRef} pathColor="#2a2a3a" gradientStartColor="#FF8C00" gradientStopColor="#FF4500" />
      <AnimatedBeam containerRef={containerRef} fromRef={input2Ref} toRef={geeRef} pathColor="#2a2a3a" gradientStartColor="#FF8C00" gradientStopColor="#FF4500" />
      <AnimatedBeam containerRef={containerRef} fromRef={input3Ref} toRef={chipRef} pathColor="#2a2a3a" gradientStartColor="#FF8C00" gradientStopColor="#FF4500" />
      <AnimatedBeam containerRef={containerRef} fromRef={geeRef} toRef={chipRef} pathColor="#FF8C00" gradientStartColor="#FF8C00" gradientStopColor="#FF4500" />
      <AnimatedBeam containerRef={containerRef} fromRef={chipRef} toRef={geminiRef} pathColor="#FF8C00" gradientStartColor="#FF8C00" gradientStopColor="#FF4500" />
      <AnimatedBeam containerRef={containerRef} fromRef={geminiRef} toRef={outputRef} pathColor="#FF8C00" gradientStartColor="#FF8C00" gradientStopColor="#FF4500" />
    </div>
  );
}
