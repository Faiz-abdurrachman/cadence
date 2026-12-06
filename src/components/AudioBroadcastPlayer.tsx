"use client";

import React, { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ChevronDown, ChevronUp, Pause, Play, RotateCcw, Volume2 } from "lucide-react";
import type { EditorialBroadcast, MediaAssetBundle } from "@/lib/types";
import { JELLY_GENTLE, jellyButtonProps, jellyPillProps, jellyTileProps } from "@/lib/jelly";

interface Props {
  editorial: EditorialBroadcast;
  media: MediaAssetBundle;
}

export function AudioBroadcastPlayer({ editorial, media }: Props) {
  const [isPlaying, setIsPlaying] = useState(false);
  const [rate, setRate] = useState<1 | 1.25>(1);
  const [activeSegIdx, setActiveSegIdx] = useState(0);
  const [progress, setProgress] = useState(0);
  const [showScript, setShowScript] = useState(false);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const rafRef = useRef<number | null>(null);
  const speechActiveRef = useRef(false);

  useEffect(() => {
    stopPlayback();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [editorial.fullScript, media.audioUrl]);

  useEffect(() => {
    return () => stopPlayback();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Luminous liquid-glass rounded pill waveform
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let phase = 0;
    const bars = 56;

    const draw = () => {
      const dpr = window.devicePixelRatio || 1;
      const w = canvas.clientWidth;
      const h = canvas.clientHeight;
      if (canvas.width !== w * dpr || canvas.height !== h * dpr) {
        canvas.width = w * dpr;
        canvas.height = h * dpr;
      }
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, w, h);

      const gap = 4;
      const barW = Math.max(2.6, (w - gap * (bars - 1)) / bars);
      const playedBars = Math.floor(progress * bars);

      const activeGrad = ctx.createLinearGradient(0, 0, w, 0);
      activeGrad.addColorStop(0, "#635BFF");
      activeGrad.addColorStop(0.6, "#8378FF");
      activeGrad.addColorStop(1, "#14B8A6");

      for (let i = 0; i < bars; i++) {
        const seed = Math.sin(i * 0.42 + 0.8) * 0.45 + Math.cos(i * 0.19) * 0.25;
        const motionVal = isPlaying
          ? Math.sin(phase * 0.14 + i * 0.36) * 0.34 + 0.52
          : 0.28 + Math.abs(seed) * 0.34;
        const amp = Math.max(0.16, Math.min(0.92, motionVal * (0.65 + Math.abs(seed) * 0.45)));
        const barH = amp * (h - 6);
        const x = i * (barW + gap);
        const y = (h - barH) / 2;

        ctx.fillStyle =
          i <= playedBars
            ? activeGrad
            : isPlaying
              ? "rgba(99, 91, 255, 0.3)"
              : "rgba(155, 166, 200, 0.42)";
        ctx.beginPath();
        ctx.roundRect(x, y, barW, barH, 99);
        ctx.fill();
      }

      if (isPlaying) {
        phase += 1;
        rafRef.current = requestAnimationFrame(draw);
      }
    };

    draw();
    return () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
    };
  }, [isPlaying, progress]);

  const stopPlayback = () => {
    speechActiveRef.current = false;
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current.currentTime = 0;
    }
    if (typeof window !== "undefined" && "speechSynthesis" in window) {
      window.speechSynthesis.cancel();
    }
    setIsPlaying(false);
    setProgress(0);
    setActiveSegIdx(0);
  };

  const speakSegment = (idx: number, playbackRate: number) => {
    if (typeof window === "undefined" || !("speechSynthesis" in window)) {
      setIsPlaying(false);
      return;
    }
    if (idx >= editorial.scriptSegments.length || !speechActiveRef.current) {
      speechActiveRef.current = false;
      setIsPlaying(false);
      setProgress(1);
      return;
    }
    setActiveSegIdx(idx);
    setProgress(idx / editorial.scriptSegments.length);
    const seg = editorial.scriptSegments[idx];
    const utter = new SpeechSynthesisUtterance(seg.text);
    utter.rate = playbackRate;
    utter.onend = () => {
      if (speechActiveRef.current) speakSegment(idx + 1, playbackRate);
    };
    utter.onerror = () => {
      speechActiveRef.current = false;
      setIsPlaying(false);
    };
    window.speechSynthesis.speak(utter);
  };

  const togglePlay = () => {
    if (isPlaying) {
      if (audioRef.current && media.audioUrl) {
        audioRef.current.pause();
      } else if (typeof window !== "undefined" && "speechSynthesis" in window) {
        speechActiveRef.current = false;
        window.speechSynthesis.cancel();
      }
      setIsPlaying(false);
      return;
    }
    if (media.audioUrl && audioRef.current) {
      audioRef.current.playbackRate = rate;
      audioRef.current.play().catch(() => setIsPlaying(false));
      setIsPlaying(true);
    } else if (typeof window !== "undefined" && "speechSynthesis" in window) {
      window.speechSynthesis.cancel();
      speechActiveRef.current = true;
      setIsPlaying(true);
      speakSegment(activeSegIdx >= editorial.scriptSegments.length ? 0 : activeSegIdx, rate);
    }
  };

  const toggleRate = () => {
    const next: 1 | 1.25 = rate === 1 ? 1.25 : 1;
    setRate(next);
    if (audioRef.current) audioRef.current.playbackRate = next;
  };

  return (
    <div className="liquid-subcard p-4">
      <div className="flex flex-wrap items-center gap-4">
        {/* Squishy Glossy Indigo Jelly Play Orb */}
        <motion.button
          type="button"
          onClick={togglePlay}
          aria-label={isPlaying ? "Pause audio briefing" : "Play audio briefing"}
          {...jellyButtonProps}
          className="jelly-btn-primary w-12 h-12 rounded-full flex items-center justify-center shrink-0 cursor-pointer"
        >
          {isPlaying ? (
            <Pause className="w-4 h-4 relative z-10" strokeWidth={2.3} />
          ) : (
            <Play className="w-4 h-4 ml-0.5 relative z-10" strokeWidth={2.3} />
          )}
        </motion.button>

        {/* Smooth Waveform & Clean Subtitle */}
        <div className="flex-1 min-w-[200px]">
          <div className="flex items-center justify-between gap-2 mb-1">
            <div className="flex items-center gap-2 text-[12.5px] font-semibold text-[#121521]">
              <Volume2 className="w-3.5 h-3.5 text-[#635BFF]" strokeWidth={1.9} />
              <span>Audio Briefing</span>
              <span className="jelly-btn-glass text-[11px] font-medium px-2.5 py-0.5 rounded-full text-[#4F566B]">
                {media.audioUrl ? "SN117 ElevenLabs Live" : "SN117 Ready · Browser Preview"}
              </span>
            </div>
            <span className="font-mono-num text-[11.5px] text-[#7C849B]">
              ~{media.audioDurationSec}s
            </span>
          </div>
          <canvas ref={canvasRef} className="w-full h-8 block" />
        </div>

        {/* Squishy Glass Controls */}
        <div className="flex items-center gap-2 shrink-0">
          <motion.button
            type="button"
            onClick={toggleRate}
            {...jellyPillProps}
            className="jelly-btn-glass font-mono-num text-[12px] font-semibold px-3 py-1.5 rounded-full text-[#121521] cursor-pointer"
          >
            {rate}×
          </motion.button>
          <motion.button
            type="button"
            onClick={stopPlayback}
            title="Restart briefing"
            {...jellyPillProps}
            className="jelly-btn-glass w-8 h-8 rounded-full text-[#4F566B] flex items-center justify-center cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" strokeWidth={1.8} />
          </motion.button>
          <motion.button
            type="button"
            onClick={() => setShowScript((v) => !v)}
            {...jellyPillProps}
            className="jelly-btn-glass inline-flex items-center gap-1 text-[12px] font-semibold px-3.5 py-1.5 rounded-full text-[#121521] cursor-pointer"
          >
            Transcript
            {showScript ? (
              <ChevronUp className="w-3.5 h-3.5 text-[#635BFF]" />
            ) : (
              <ChevronDown className="w-3.5 h-3.5 text-[#4F566B]" />
            )}
          </motion.button>
        </div>
      </div>

      {media.audioUrl && (
        <audio
          ref={audioRef}
          src={media.audioUrl}
          onTimeUpdate={(e) => {
            const el = e.currentTarget;
            if (el.duration > 0) {
              const pct = el.currentTime / el.duration;
              setProgress(pct);
              setActiveSegIdx(
                Math.min(
                  editorial.scriptSegments.length - 1,
                  Math.floor(pct * editorial.scriptSegments.length)
                )
              );
            }
          }}
          onEnded={() => {
            setIsPlaying(false);
            setProgress(1);
          }}
          className="hidden"
        />
      )}

      {/* Bouncy Spring Expandable Transcript */}
      <AnimatePresence initial={false}>
        {showScript && (
          <motion.div
            initial={{ opacity: 0, height: 0, scale: 0.98 }}
            animate={{ opacity: 1, height: "auto", scale: 1 }}
            exit={{ opacity: 0, height: 0, scale: 0.98 }}
            transition={JELLY_GENTLE}
            className="overflow-hidden"
          >
            <div className="mt-4 pt-4 border-t border-white/75 grid grid-cols-1 md:grid-cols-2 gap-3">
              {editorial.scriptSegments.map((seg, idx) => {
                const active = isPlaying && activeSegIdx === idx;
                return (
                  <motion.div
                    key={seg.id}
                    onClick={() => setActiveSegIdx(idx)}
                    {...jellyTileProps}
                    className={`p-3.5 rounded-2xl border cursor-pointer transition-colors ${
                      active
                        ? "jelly-badge-indigo"
                        : "jelly-btn-glass"
                    }`}
                  >
                    <div className="text-[11px] font-semibold text-[#635BFF]">
                      {seg.cue.replace(/·/g, "—")}
                    </div>
                    <p className="text-[13px] text-[#353A4A] mt-1 leading-relaxed">
                      {seg.text}
                    </p>
                  </motion.div>
                );
              })}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
