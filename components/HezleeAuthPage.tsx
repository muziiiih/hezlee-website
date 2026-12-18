"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowRight,
  Facebook,
  Instagram,
  Leaf,
  Mail,
  Moon,
  ShieldCheck,
  ShoppingBag,
  Sun,
  Truck,
  Youtube,
} from "lucide-react";
import { useCart } from "@/components/CartProvider";
import PhotorealGirl, {
  POSE_LIST,
  type GirlPoseKey,
  type PhotorealGirlRefs,
} from "@/components/PhotorealGirl";
import HezleeLogo, { HEZLEE_LOGO_PARTS } from "@/components/HezleeLogo";

type AuthMode = "signin" | "register";
type AuthStage = "input" | "otp";

interface SegmentDef {
  id: string;
  text: string;
}

const WRITING_SEGMENTS: SegmentDef[] = [
  { id: "brandTag", text: "natural cotton feel" },
  { id: "welcomeTitle", text: "Welcome to HEZLEE" },
  { id: "benefit1a", text: "Premium" },
  { id: "benefit1b", text: "Cotton" },
  { id: "benefit2a", text: "Secure" },
  { id: "benefit2b", text: "Shopping" },
  { id: "benefit3a", text: "Fast" },
  { id: "benefit3b", text: "Delivery" },
];

const SEGMENT_INDEX: Record<string, number> = Object.fromEntries(
  WRITING_SEGMENTS.map((seg, idx) => [seg.id, idx])
);

const LOGO_PART_COUNT = HEZLEE_LOGO_PARTS.length;
const TOTAL_CHARS = WRITING_SEGMENTS.reduce((sum, s) => sum + s.text.length, 0);
const TOTAL_STEPS = LOGO_PART_COUNT + TOTAL_CHARS;

// Continuous 40-second loop:
// 0 - 18s: WRITING (0-15.5s back view writing all text, 15.5-18s happy turn admiring text)
// 18 - 30s: DANCE (12s graceful dance cycling her real poses)
// 30 - 40s: ERASING (30-30.8s turn back & move to text, 30.8-38.8s back view erasing all text, 38.8-40s return home)
const WRITE_ACTIVE_MS = 15500;
const WRITE_END_MS = 18000;
const DANCE_END_MS = 30000;
const ERASE_WALK_TO_MS = 30800;
const ERASE_ACTIVE_END_MS = 38800;
const CYCLE_TOTAL_MS = 40000;

function clamp01(v: number): number {
  return Math.min(1, Math.max(0, v));
}

function solveTwoBoneIK(
  sx: number,
  sy: number,
  tx: number,
  ty: number,
  l1: number,
  l2: number,
  bendSign: 1 | -1
) {
  const dx = tx - sx;
  const dy = ty - sy;
  const rawDist = Math.hypot(dx, dy);
  const maxReach = l1 + l2 - 0.6;
  const minReach = Math.abs(l1 - l2) + 1.5;
  const d = Math.min(Math.max(rawDist, minReach), maxReach);

  const clampedTx = rawDist > 0.001 ? sx + (dx / rawDist) * d : sx + d;
  const clampedTy = rawDist > 0.001 ? sy + (dy / rawDist) * d : sy;

  const baseAngle = Math.atan2(clampedTy - sy, clampedTx - sx);
  const cosAngle = Math.min(
    1,
    Math.max(-1, (l1 * l1 + d * d - l2 * l2) / (2 * l1 * d))
  );
  const elbowAngle = baseAngle + bendSign * Math.acos(cosAngle);

  const ex = sx + Math.cos(elbowAngle) * l1;
  const ey = sy + Math.sin(elbowAngle) * l1;

  return { ex, ey, wx: clampedTx, wy: clampedTy };
}

interface WrittenTextProps {
  segId: string;
  reducedMotion: boolean;
  registerCharEl: (segIdx: number, charIdx: number, el: HTMLSpanElement | null) => void;
  registerSuffixEl: (segIdx: number, el: HTMLSpanElement | null) => void;
  suffix?: React.ReactNode;
}

function WrittenText({
  segId,
  reducedMotion,
  registerCharEl,
  registerSuffixEl,
  suffix,
}: WrittenTextProps) {
  const segIndex = SEGMENT_INDEX[segId];
  const text = WRITING_SEGMENTS[segIndex].text;

  return (
    <span className="hz-written-seg">
      {Array.from(text).map((ch, idx) => (
        <span
          key={idx}
          ref={(el) => registerCharEl(segIndex, idx, el)}
          className={`hz-wch ${reducedMotion ? "is-static-shown" : ""}`}
        >
          {ch === " " ? "\u00A0" : ch}
        </span>
      ))}
      {suffix ? (
        <span
          ref={(el) => registerSuffixEl(segIndex, el)}
          className={`hz-wch ${reducedMotion ? "is-static-shown" : ""}`}
        >
          {suffix}
        </span>
      ) : null}
    </span>
  );
}

function GoogleIcon() {
  return (
    <svg width="19" height="19" viewBox="0 0 24 24" aria-hidden="true">
      <path
        fill="#EA4335"
        d="M12 5.04c1.64 0 3.12.56 4.28 1.66l3.2-3.2C17.53 1.69 14.99.6 12 .6 7.42.6 3.47 3.22 1.54 7.04l3.73 2.89C6.16 7.21 8.84 5.04 12 5.04Z"
      />
      <path
        fill="#4285F4"
        d="M23.49 12.27c0-.79-.07-1.55-.2-2.27H12v4.52h6.45a5.52 5.52 0 0 1-2.39 3.62l3.7 2.87c2.16-1.99 3.73-4.93 3.73-8.74Z"
      />
      <path
        fill="#FBBC05"
        d="M5.27 14.07A7.2 7.2 0 0 1 4.89 12c0-.72.13-1.42.38-2.07L1.54 7.04A11.4 11.4 0 0 0 .32 12c0 1.84.44 3.58 1.22 4.96l3.73-2.89Z"
      />
      <path
        fill="#34A853"
        d="M12 23.4c3.24 0 5.96-1.07 7.95-2.9l-3.7-2.87c-1.07.72-2.44 1.15-4.25 1.15-3.16 0-5.84-2.13-6.73-5l-3.73 2.89C3.47 20.78 7.42 23.4 12 23.4Z"
      />
    </svg>
  );
}

function XIcon() {
  return (
    <svg width="15" height="15" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M18.24 2.25h3.3l-7.22 8.25L22.8 21.75h-6.64l-5.2-6.8-5.95 6.8H1.7l7.72-8.83L1.2 2.25h6.8l4.7 6.21 5.54-6.21Zm-1.16 17.52h1.83L7.08 4.13H5.12l11.96 15.64Z" />
    </svg>
  );
}

export default function HezleeAuthPage({
  defaultMode = "signin",
  portraitUrl = "/images/hezlee-login-portrait.png",
}: {
  defaultMode?: AuthMode;
  portraitUrl?: string;
}) {
  const router = useRouter();
  const { count } = useCart();

  const [mode, setMode] = useState<AuthMode>(defaultMode);
  const [stage, setStage] = useState<AuthStage>("input");
  const [email, setEmail] = useState("");
  const [otp, setOtp] = useState("");
  const [busy, setBusy] = useState<null | "google" | "email" | "verify">(null);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [softEvening, setSoftEvening] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(false);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const urlError = params.get("error");
    if (urlError) {
      setError(urlError);
    }
  }, []);

  const stageRef = useRef<HTMLElement | null>(null);
  const welcomeRef = useRef<HTMLDivElement | null>(null);
  const logoPartElsRef = useRef<(SVGPathElement | null)[]>([]);
  const charElsRef = useRef<(HTMLSpanElement | null)[][]>(
    WRITING_SEGMENTS.map(() => [])
  );
  const suffixElsRef = useRef<(HTMLSpanElement | null)[]>([]);
  const inkTrailRef = useRef<SVGPathElement | null>(null);

  const poseElsRef = useRef<Partial<Record<GirlPoseKey, HTMLImageElement | null>>>({});

  const girlRefs: PhotorealGirlRefs = {
    wrapRef: useRef<HTMLDivElement>(null),
    bodyRef: useRef<HTMLDivElement>(null),
    shadowRef: useRef<HTMLDivElement>(null),
    poseElsRef,
    armOverlayRef: useRef<SVGSVGElement>(null),
    upperArmRef: useRef<SVGPathElement>(null),
    forearmRef: useRef<SVGPathElement>(null),
    handGroupRef: useRef<SVGGElement>(null),
    penGroupRef: useRef<SVGGElement>(null),
    eraserGroupRef: useRef<SVGGElement>(null),
    sparkRef: useRef<SVGGElement>(null),
    notesRef: useRef<HTMLDivElement>(null),
  };

  const registerLogoPartEl = (partIdx: number, el: SVGPathElement | null) => {
    logoPartElsRef.current[partIdx] = el;
  };

  const registerCharEl = (segIdx: number, charIdx: number, el: HTMLSpanElement | null) => {
    if (!charElsRef.current[segIdx]) charElsRef.current[segIdx] = [];
    charElsRef.current[segIdx][charIdx] = el;
  };

  const registerSuffixEl = (segIdx: number, el: HTMLSpanElement | null) => {
    suffixElsRef.current[segIdx] = el;
  };

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const sync = () => setReducedMotion(mq.matches);
    sync();
    mq.addEventListener("change", sync);
    return () => mq.removeEventListener("change", sync);
  }, []);

  useEffect(() => {
    if (reducedMotion) return;

    let rafId = 0;
    const loopOrigin = performance.now();
    let girlX = 0;
    let girlY = 0;
    let initialized = false;
    let trailPoints: { x: number; y: number; t: number }[] = [];

    const setActivePose = (activeKey: GirlPoseKey) => {
      for (const p of POSE_LIST) {
        const el = poseElsRef.current[p.key];
        if (el) {
          el.style.opacity = p.key === activeKey ? "1" : "0";
        }
      }
    };

    const setSegmentCharProgress = (globalProgress: number, eraseMode: boolean) => {
      const globalStep = globalProgress * TOTAL_STEPS;

      for (let i = 0; i < LOGO_PART_COUNT; i++) {
        const el = logoPartElsRef.current[i];
        if (!el) continue;
        const partFrac = clamp01(globalStep - i);
        if (!eraseMode) {
          if (partFrac <= 0.01) {
            el.style.opacity = "0";
            el.style.clipPath = "inset(0 100% 0 0)";
          } else if (partFrac >= 0.99) {
            el.style.opacity = "1";
            el.style.clipPath = "none";
          } else {
            el.style.opacity = "1";
            el.style.clipPath = `inset(0 ${Math.round((1 - partFrac) * 100)}% 0 0)`;
          }
        } else {
          const remaining = 1 - partFrac;
          if (remaining <= 0.01) {
            el.style.opacity = "0";
            el.style.clipPath = "inset(0 0 0 100%)";
          } else if (partFrac <= 0.01) {
            el.style.opacity = "1";
            el.style.clipPath = "none";
          } else {
            el.style.opacity = "1";
            el.style.clipPath = `inset(0 0 0 ${Math.round(partFrac * 100)}%)`;
          }
        }
      }

      let cursor = LOGO_PART_COUNT;
      for (let s = 0; s < WRITING_SEGMENTS.length; s++) {
        const list = charElsRef.current[s] || [];
        const len = WRITING_SEGMENTS[s].text.length;
        for (let c = 0; c < len; c++) {
          const el = list[c];
          if (!el) continue;
          const idxPos = cursor + c;
          const charFrac = clamp01(globalStep - idxPos);
          if (!eraseMode) {
            if (charFrac <= 0.01) {
              el.style.opacity = "0";
              el.style.clipPath = "inset(0 100% 0 0)";
            } else if (charFrac >= 0.99) {
              el.style.opacity = "1";
              el.style.clipPath = "none";
            } else {
              el.style.opacity = "1";
              el.style.clipPath = `inset(-2px ${Math.round((1 - charFrac) * 100)}% -2px -2px)`;
            }
          } else {
            const remaining = 1 - charFrac;
            if (remaining <= 0.01) {
              el.style.opacity = "0";
              el.style.clipPath = "inset(0 0 0 100%)";
            } else if (charFrac <= 0.01) {
              el.style.opacity = "1";
              el.style.clipPath = "none";
            } else {
              el.style.opacity = "1";
              el.style.clipPath = `inset(-2px -2px -2px ${Math.round(charFrac * 100)}%)`;
            }
          }
        }
        const sfx = suffixElsRef.current[s];
        if (sfx) {
          const endFrac = clamp01(globalStep - (cursor + len - 0.3));
          const shown = eraseMode ? endFrac < 0.5 : endFrac > 0.5;
          sfx.style.opacity = shown ? "1" : "0";
          sfx.style.clipPath = shown ? "none" : "inset(0 100% 0 0)";
        }
        cursor += len;
      }
    };

    const getCharAtGlobalFraction = (frac: number): {
      el: HTMLElement | SVGElement | null;
      ch: string;
      localFrac: number;
    } => {
      const targetIdx = Math.min(TOTAL_STEPS - 1, Math.max(0, Math.floor(frac * TOTAL_STEPS)));
      if (targetIdx < LOGO_PART_COUNT) {
        return {
          el: logoPartElsRef.current[targetIdx] || null,
          ch: "L",
          localFrac: clamp01(frac * TOTAL_STEPS - targetIdx),
        };
      }
      let cursor = LOGO_PART_COUNT;
      for (let s = 0; s < WRITING_SEGMENTS.length; s++) {
        const len = WRITING_SEGMENTS[s].text.length;
        if (targetIdx < cursor + len) {
          const c = targetIdx - cursor;
          return {
            el: charElsRef.current[s]?.[c] || null,
            ch: WRITING_SEGMENTS[s].text[c],
            localFrac: clamp01(frac * TOTAL_STEPS - targetIdx),
          };
        }
        cursor += len;
      }
      return { el: logoPartElsRef.current[0] || charElsRef.current[0]?.[0] || null, ch: "H", localFrac: 0 };
    };

    const step = (now: number) => {
      const container = stageRef.current;
      if (container) {
        const cRect = container.getBoundingClientRect();
        const isMobile = cRect.width < 860;
        const girlW = isMobile ? 86 : 112;
        const girlH = isMobile ? 108 : 140;
        const scaleX = girlW / 120;
        const scaleY = girlH / 150;

        // Home spot: small beside the HEZLEE welcome heading
        let homeX = isMobile ? cRect.width - girlW - 14 : cRect.width * 0.42 - girlW * 0.5;
        let homeY = isMobile ? 106 : 110;
        if (welcomeRef.current) {
          const wRect = welcomeRef.current.getBoundingClientRect();
          homeX = Math.min(
            cRect.width - girlW - 10,
            Math.max(10, wRect.right - cRect.left + (isMobile ? -girlW * 0.2 : 10))
          );
          homeY = Math.max(12, wRect.top - cRect.top - 14);
        }

        const t = (now - loopOrigin) % CYCLE_TOTAL_MS;

        let desiredGirlX = homeX;
        let desiredGirlY = homeY;
        let moveSpeed = 0.14;

        let showArm = false;
        let armTool: "pen" | "eraser" = "pen";
        let wristTargetX = 104;
        let wristTargetY = 66;
        let handDeg = 0;
        let sparkleOn = false;
        let sparkX = 114;
        let sparkY = 56;
        let showNotes = false;

        let bodyTilt = 0;
        let bodyBounceY = Math.sin(now * 0.003) * 1.4;
        let bodyScaleX = 1;

        // ============================================================
        // 1. WRITING (0 – 18s): Girl faces the web, we see her BACK!
        // ============================================================
        if (t < WRITE_END_MS) {
          if (t < WRITE_ACTIVE_MS) {
            setActivePose("back");
            showArm = true;
            armTool = "pen";

            const writeFrac = t / WRITE_ACTIVE_MS;
            setSegmentCharProgress(writeFrac, false);

            const active = getCharAtGlobalFraction(writeFrac);
            if (active.el) {
              const tRect = active.el.getBoundingClientRect();
              const isSpace = active.ch === " ";
              const waveY = isSpace
                ? 0
                : Math.abs(Math.sin(active.localFrac * Math.PI * 1.8)) *
                  Math.min(10, tRect.height * 0.42);
              const waveX = isSpace ? 0 : Math.cos(active.localFrac * Math.PI * 2.5) * 1.6;

              const worldNibX = tRect.left - cRect.left + tRect.width * active.localFrac + waveX;
              const worldNibY = tRect.bottom - cRect.top - 2 - waveY;

              // Position her slightly left-below the text so her back is visible and her arm reaches onto the letters
              desiredGirlX = Math.min(
                Math.max(6, worldNibX - 96 * scaleX),
                Math.max(6, cRect.width - girlW - 6)
              );
              desiredGirlY = Math.min(
                Math.max(6, worldNibY - 62 * scaleY),
                Math.max(6, cRect.height - girlH - 6)
              );
              moveSpeed = 0.16;

              const localNibX = (worldNibX - girlX) / scaleX;
              const localNibY = (worldNibY - (girlY + bodyBounceY)) / scaleY;

              // Pen tip is at (16, -16) relative to wrist
              wristTargetX = Math.min(118, Math.max(78, localNibX - 14));
              wristTargetY = Math.min(108, Math.max(36, localNibY + 14));
              handDeg = isSpace ? 0 : Math.sin(now * 0.025) * 9;
              bodyTilt = 2.5 + Math.sin(now * 0.008) * 1.2;

              sparkleOn = !isSpace;
              sparkX = wristTargetX + 15;
              sparkY = wristTargetY - 15;

              if (!isSpace) {
                trailPoints.push({
                  x: girlX + sparkX * scaleX,
                  y: girlY + bodyBounceY + sparkY * scaleY,
                  t: now,
                });
              }
            }
          } else {
            // 15.5 – 18s: Finished writing! Turn smoothly to look happily at completed text
            setSegmentCharProgress(1, false);
            desiredGirlX = homeX;
            desiredGirlY = homeY;
            moveSpeed = 0.1;
            const turnT = t - WRITE_ACTIVE_MS;
            if (turnT < 600) setActivePose("side-right");
            else if (turnT < 1300) setActivePose("pointing");
            else setActivePose("front");
            bodyBounceY = -Math.abs(Math.sin(now * 0.006)) * 2.5;
          }
        }
        // ============================================================
        // 2. DANCE (18 – 30s — 12s): Graceful pose dance, text stays visible
        // ============================================================
        else if (t < DANCE_END_MS) {
          setSegmentCharProgress(1, false);
          desiredGirlX = homeX;
          desiredGirlY = homeY;
          moveSpeed = 0.12;
          showNotes = true;

          const danceT = t - WRITE_END_MS; // 0 .. 12000ms
          const danceSequence: GirlPoseKey[] = [
            "namaste",
            "side-right",
            "pointing",
            "front",
            "side-left",
            "cheer",
            "thinking",
            "namaste",
          ];
          const slot = Math.floor((danceT / 1500) % danceSequence.length);
          setActivePose(danceSequence[slot]);

          // Graceful dance sway & bounce
          const beat = danceT * 0.0052;
          bodyBounceY = -Math.abs(Math.sin(beat)) * 9;
          bodyTilt = Math.sin(beat * 0.5) * 5.5;
          desiredGirlX = homeX + Math.sin(beat * 0.5) * (isMobile ? 10 : 18);
          bodyScaleX = 1 + Math.sin(beat) * 0.025;
        }
        // ============================================================
        // 3. ERASING (30 – 40s): Girl turns back to web (back view) & erases all
        // ============================================================
        else {
          if (t < ERASE_WALK_TO_MS) {
            setSegmentCharProgress(1, false);
            setActivePose(t < 30350 ? "side-left" : "back");
            showArm = t >= 30350;
            armTool = "eraser";
            const firstEl = logoPartElsRef.current[0] || charElsRef.current[0]?.[0];
            if (firstEl) {
              const tRect = firstEl.getBoundingClientRect();
              desiredGirlX = Math.max(6, tRect.left - cRect.left - 94 * scaleX);
              desiredGirlY = Math.max(6, tRect.bottom - cRect.top - 64 * scaleY);
            }
            moveSpeed = 0.18;
            bodyBounceY = -Math.abs(Math.sin(now * 0.015)) * 4;
          } else if (t < ERASE_ACTIVE_END_MS) {
            setActivePose("back");
            showArm = true;
            armTool = "eraser";

            const eraseFrac =
              (t - ERASE_WALK_TO_MS) / (ERASE_ACTIVE_END_MS - ERASE_WALK_TO_MS);
            setSegmentCharProgress(eraseFrac, true);

            const active = getCharAtGlobalFraction(eraseFrac);
            if (active.el) {
              const tRect = active.el.getBoundingClientRect();
              const scrubX = Math.sin(now * 0.048) * 5;
              const scrubY = Math.cos(now * 0.058) * 4;
              const worldEraX = tRect.left - cRect.left + tRect.width * active.localFrac + scrubX;
              const worldEraY = tRect.bottom - cRect.top - tRect.height * 0.35 + scrubY;

              desiredGirlX = Math.min(
                Math.max(6, worldEraX - 96 * scaleX),
                Math.max(6, cRect.width - girlW - 6)
              );
              desiredGirlY = Math.min(
                Math.max(6, worldEraY - 62 * scaleY),
                Math.max(6, cRect.height - girlH - 6)
              );
              moveSpeed = 0.2;

              const localEraX = (worldEraX - girlX) / scaleX;
              const localEraY = (worldEraY - (girlY + bodyBounceY)) / scaleY;

              wristTargetX = Math.min(118, Math.max(78, localEraX - 10));
              wristTargetY = Math.min(108, Math.max(36, localEraY + 8));
              handDeg = Math.sin(now * 0.048) * 14;
              bodyTilt = 3 + Math.sin(now * 0.02) * 2;
              bodyBounceY = -Math.abs(Math.sin(now * 0.015)) * 2.5;

              sparkleOn = true;
              sparkX = wristTargetX + 10;
              sparkY = wristTargetY - 8;
            }
          } else {
            // Return to home spot & reset cleanly
            setSegmentCharProgress(1, true);
            setActivePose(t < 39400 ? "back" : "side-right");
            showArm = false;
            desiredGirlX = homeX;
            desiredGirlY = homeY;
            moveSpeed = 0.16;
            bodyBounceY = -Math.abs(Math.sin(now * 0.015)) * 4;
          }
        }

        if (!initialized) {
          girlX = desiredGirlX;
          girlY = desiredGirlY;
          initialized = true;
        } else {
          girlX += (desiredGirlX - girlX) * moveSpeed;
          girlY += (desiredGirlY - girlY) * moveSpeed;
        }

        if (girlRefs.wrapRef.current) {
          girlRefs.wrapRef.current.style.opacity = "1";
          girlRefs.wrapRef.current.style.transform = `translate3d(${girlX.toFixed(1)}px, ${girlY.toFixed(1)}px, 0)`;
        }
        if (girlRefs.bodyRef.current) {
          girlRefs.bodyRef.current.style.transform = `translate3d(0, ${bodyBounceY.toFixed(1)}px, 0) rotate(${bodyTilt.toFixed(2)}deg) scaleX(${bodyScaleX.toFixed(3)})`;
        }
        if (girlRefs.shadowRef.current) {
          const shScale = Math.max(0.76, 1 + bodyBounceY * 0.02);
          girlRefs.shadowRef.current.style.transform = `translateX(-50%) scale(${shScale.toFixed(2)})`;
        }
        if (girlRefs.notesRef.current) {
          girlRefs.notesRef.current.style.opacity = showNotes ? "1" : "0";
          if (showNotes) {
            girlRefs.notesRef.current.style.transform = `translateY(${(Math.sin(now * 0.006) * 5).toFixed(1)}px)`;
          }
        }

        // Articulated 2-Bone IK Arm Overlay (visible during Back-view Writing & Erasing)
        if (girlRefs.armOverlayRef.current) {
          girlRefs.armOverlayRef.current.style.opacity = showArm ? "1" : "0";
        }
        if (showArm) {
          if (girlRefs.penGroupRef.current)
            girlRefs.penGroupRef.current.style.opacity = armTool === "pen" ? "1" : "0";
          if (girlRefs.eraserGroupRef.current)
            girlRefs.eraserGroupRef.current.style.opacity = armTool === "eraser" ? "1" : "0";

          const ik = solveTwoBoneIK(80, 68, wristTargetX, wristTargetY, 18, 19, 1);
          if (girlRefs.upperArmRef.current) {
            girlRefs.upperArmRef.current.setAttribute(
              "d",
              `M 80 68 Q ${(80 + ik.ex) / 2} ${(68 + ik.ey) / 2 + 2} ${ik.ex.toFixed(1)} ${ik.ey.toFixed(1)}`
            );
          }
          if (girlRefs.forearmRef.current) {
            girlRefs.forearmRef.current.setAttribute(
              "d",
              `M ${ik.ex.toFixed(1)} ${ik.ey.toFixed(1)} L ${ik.wx.toFixed(1)} ${ik.wy.toFixed(1)}`
            );
          }
          if (girlRefs.handGroupRef.current) {
            girlRefs.handGroupRef.current.setAttribute(
              "transform",
              `translate(${ik.wx.toFixed(1)}, ${ik.wy.toFixed(1)}) rotate(${handDeg.toFixed(1)})`
            );
          }
          if (girlRefs.sparkRef.current) {
            girlRefs.sparkRef.current.style.opacity = sparkleOn ? "0.9" : "0";
            girlRefs.sparkRef.current.setAttribute(
              "transform",
              `translate(${sparkX.toFixed(1)}, ${sparkY.toFixed(1)}) scale(${(0.8 + Math.sin(now * 0.03) * 0.25).toFixed(2)})`
            );
          }
        }

        trailPoints = trailPoints.filter((pt) => now - pt.t < 420);
        if (inkTrailRef.current) {
          if (trailPoints.length >= 2) {
            inkTrailRef.current.setAttribute(
              "d",
              trailPoints
                .map((pt, i) => `${i === 0 ? "M" : "L"}${pt.x.toFixed(1)} ${pt.y.toFixed(1)}`)
                .join(" ")
            );
          } else {
            inkTrailRef.current.setAttribute("d", "");
          }
        }
      }

      rafId = requestAnimationFrame(step);
    };

    rafId = requestAnimationFrame(step);
    return () => cancelAnimationFrame(rafId);
  }, [reducedMotion]);

  function handleGoogleAuth() {
    setBusy("google");
    setError("");
    setNotice("");
    const next = new URLSearchParams(window.location.search).get("next") || "/";
    const safeNext = next.startsWith("/") ? next : "/";
    window.location.assign(`/api/auth/google?next=${encodeURIComponent(safeNext)}`);
  }

  async function handleSendEmailOtp(e: React.FormEvent) {
    e.preventDefault();
    const cleaned = email.trim();
    if (!cleaned.includes("@")) {
      setError("Please enter a valid email address.");
      return;
    }
    setBusy("email");
    setError("");
    setNotice("");
    try {
      const res = await fetch("/api/auth/otp/send", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: cleaned, mode }),
      });
      const data = (await res.json()) as { error?: string; message?: string };
      if (!res.ok) {
        throw new Error(data.error || "Could not send verification OTP.");
      }
      setOtp("");
      setStage("otp");
      setNotice(data.message || `We sent a 6-digit OTP to ${cleaned}.`);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not send email OTP.");
    } finally {
      setBusy(null);
    }
  }

  async function handleVerifyOtp(e: React.FormEvent) {
    e.preventDefault();
    setBusy("verify");
    setError("");
    try {
      const res = await fetch("/api/auth/otp/verify", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ otp }),
      });
      const data = (await res.json()) as { error?: string };
      if (!res.ok) {
        throw new Error(data.error || "Invalid or expired OTP.");
      }

      const next = new URLSearchParams(window.location.search).get("next") || "/";
      router.replace(next.startsWith("/") ? next : "/");
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Invalid or expired OTP.");
    } finally {
      setBusy(null);
    }
  }

  const wtProps = {
    reducedMotion,
    registerCharEl,
    registerSuffixEl,
  };

  return (
    <main
      ref={stageRef}
      className={`hz-auth hz-silk-auth ${softEvening ? "is-evening" : ""}`}
    >
      {/* Full-height uncropped portrait anchored seamlessly on the left */}
      <div className="hz-full-portrait-bg" aria-hidden="true">
        <div className="hz-full-portrait-frame">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={portraitUrl || "/images/hezlee-login-portrait.png"}
            alt="HEZLEE natural cotton lifestyle"
            className="hz-full-portrait-img"
          />
        </div>
      </div>

      {/* Draped silk background waves on right half */}
      <div className="hz-silk-backdrop" aria-hidden="true">
        <div className="hz-silk-wave hz-silk-wave-1" />
        <div className="hz-silk-wave hz-silk-wave-2" />
      </div>

      {/* Live wet-ink calligraphic ribbon drawn by the pen nib */}
      {!reducedMotion ? (
        <svg className="hz-ink-trail-layer" aria-hidden="true">
          <path ref={inkTrailRef} className="hz-ink-trail-path" />
        </svg>
      ) : null}

      {/* Top-right floating shopping bag */}
      <Link href="/cart" className="hz-top-cart" aria-label={`Shopping bag with ${count} items`}>
        <ShoppingBag size={22} strokeWidth={1.6} />
        <span className="hz-top-cart-badge">{count}</span>
      </Link>

      {/* Bottom-left ambient contrast toggle */}
      <button
        type="button"
        className="hz-corner-toggle"
        onClick={() => setSoftEvening((v) => !v)}
        aria-label={softEvening ? "Switch to warm cream mood" : "Switch to warm evening mood"}
        title={softEvening ? "Warm cream mood" : "Warm evening mood"}
      >
        <span className="hz-toggle-icon">
          {softEvening ? <Sun size={14} /> : <Moon size={14} />}
        </span>
        <span className="hz-toggle-dot" />
      </button>

      {/* Floating leaves & soft cotton petals */}
      <div className="hz-petals-layer" aria-hidden="true">
        <span className="hz-leaf hz-l1" />
        <span className="hz-leaf hz-l2" />
        <span className="hz-leaf hz-l3" />
        <span className="hz-leaf hz-l4" />
        <span className="hz-leaf hz-l5" />
        <span className="hz-petal hz-p1" />
        <span className="hz-petal hz-p2" />
        <span className="hz-petal hz-p3" />
        <span className="hz-petal hz-p4" />
      </div>

      {/* Main two-column stage */}
      <div className="hz-silk-grid">
        {/* LEFT SIDE: Brand, Welcome & Benefits */}
        <section className="hz-silk-hero">
          <div className="hz-silk-hero-top">
            <div className="hz-silk-brand">
              <div className="hz-auth-logo-wrap">
                <HezleeLogo
                  className="hz-auth-logo-svg"
                  animated
                  reducedMotion={reducedMotion}
                  registerPartEl={registerLogoPartEl}
                />
              </div>
              <div className="hz-silk-tagline">
                <WrittenText segId="brandTag" {...wtProps} />
              </div>
            </div>

            <div ref={welcomeRef} className="hz-silk-welcome">
              <h1>
                <WrittenText segId="welcomeTitle" {...wtProps} />
              </h1>
            </div>
          </div>

          <div className="hz-glass-benefits">
            <div className="hz-benefit-item">
              <Leaf size={22} strokeWidth={1.6} />
              <span>
                <WrittenText segId="benefit1a" {...wtProps} />
                <br />
                <WrittenText segId="benefit1b" {...wtProps} />
              </span>
            </div>
            <span className="hz-benefit-divider" aria-hidden="true" />
            <div className="hz-benefit-item">
              <ShieldCheck size={22} strokeWidth={1.6} />
              <span>
                <WrittenText segId="benefit2a" {...wtProps} />
                <br />
                <WrittenText segId="benefit2b" {...wtProps} />
              </span>
            </div>
            <span className="hz-benefit-divider" aria-hidden="true" />
            <div className="hz-benefit-item">
              <Truck size={22} strokeWidth={1.6} />
              <span>
                <WrittenText segId="benefit3a" {...wtProps} />
                <br />
                <WrittenText segId="benefit3b" {...wtProps} />
              </span>
            </div>
          </div>
        </section>

        {/* RIGHT SIDE: Login Card Section (Static & Unchanged) */}
        <section className="hz-silk-card-col">
          <div className="hz-glass-card">
            <div className="hz-glass-tabs" role="tablist" aria-label="Authentication mode">
              <button
                type="button"
                role="tab"
                aria-selected={mode === "signin"}
                className={mode === "signin" ? "active" : ""}
                onClick={() => {
                  setMode("signin");
                  setStage("input");
                  setError("");
                  setNotice("");
                }}
              >
                Sign In
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={mode === "register"}
                className={mode === "register" ? "active" : ""}
                onClick={() => {
                  setMode("register");
                  setStage("input");
                  setError("");
                  setNotice("");
                }}
              >
                Create Account
              </button>
            </div>

            <div className="hz-glass-card-body">
              {stage === "input" ? (
                <>
                  <div className="hz-oauth-stack">
                    <button
                      type="button"
                      className="hz-oauth-btn"
                      disabled={busy !== null}
                      onClick={handleGoogleAuth}
                    >
                      <GoogleIcon />
                      <span>
                        {busy === "google"
                          ? "Connecting to Google…"
                          : "Continue with Google"}
                      </span>
                    </button>
                  </div>

                  <div className="hz-glass-or">
                    <span>or</span>
                  </div>

                  <form onSubmit={handleSendEmailOtp} className="hz-otp-block">
                    <label htmlFor="hz-email-input" className="hz-field-head">
                      <Mail size={17} strokeWidth={1.7} />
                      <span>Email Address</span>
                    </label>
                    <input
                      id="hz-email-input"
                      type="email"
                      autoComplete="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="Enter your email address"
                      className="hz-glass-input"
                    />
                    <button
                      type="submit"
                      className="hz-espresso-btn"
                      disabled={busy !== null}
                    >
                      <span>{busy === "email" ? "Sending OTP…" : "Send OTP"}</span>
                      <ArrowRight size={17} />
                    </button>
                  </form>
                </>
              ) : (
                <form onSubmit={handleVerifyOtp} className="hz-otp-verify-form">
                  <p className="hz-verify-desc">
                    Enter the 6-digit OTP sent to <strong>{email}</strong>.
                  </p>
                  <label htmlFor="hz-otp-code" className="hz-field-head">
                    <ShieldCheck size={17} strokeWidth={1.7} />
                    <span>Verification Code</span>
                  </label>
                  <input
                    id="hz-otp-code"
                    inputMode="numeric"
                    autoComplete="one-time-code"
                    required
                    maxLength={6}
                    pattern="[0-9]{6}"
                    value={otp}
                    onChange={(e) => setOtp(e.target.value.replace(/\D/g, "").slice(0, 6))}
                    placeholder="Enter 6-digit OTP"
                    className="hz-glass-input hz-otp-digits"
                  />
                  <button
                    type="submit"
                    className="hz-espresso-btn"
                    disabled={busy !== null || otp.length !== 6}
                  >
                    <span>{busy === "verify" ? "Verifying…" : "Verify & Continue"}</span>
                    <ArrowRight size={17} />
                  </button>
                  <button
                    type="button"
                    className="hz-back-link"
                    onClick={() => {
                      setStage("input");
                      setOtp("");
                      setError("");
                    }}
                  >
                    Use a different email address
                  </button>
                </form>
              )}

              {notice ? (
                <p className="hz-glass-notice" role="status">
                  {notice}
                </p>
              ) : null}
              {error ? (
                <p className="hz-glass-error" role="alert">
                  {error}
                </p>
              ) : null}
            </div>
          </div>
        </section>
      </div>

      {/* Bottom bar: center tagline + right social icons */}
      <footer className="hz-silk-footer">
        <div className="hz-silk-footer-spacer" aria-hidden="true" />
        <div className="hz-silk-footer-copy" />
        <div className="hz-silk-socials">
          <a
            href="https://www.instagram.com/hezlee_official?utm_source=ig_web_button_share_sheet&cnvx=ZDNlZDc0MzIxNw=="
            target="_blank"
            rel="noreferrer"
            aria-label="HEZLEE Instagram"
          >
            <Instagram size={16} />
          </a>
          <a
            href="https://www.facebook.com/1499297046597443?ref=PROFILE_EDIT_xav_ig_profile_page_web"
            target="_blank"
            rel="noreferrer"
            aria-label="HEZLEE Facebook"
          >
            <Facebook size={16} />
          </a>
          <a
            href="https://www.youtube.com/@hezlee"
            target="_blank"
            rel="noreferrer"
            aria-label="HEZLEE YouTube"
          >
            <Youtube size={16} />
          </a>
          <a href="https://x.com/hezlee" target="_blank" rel="noreferrer" aria-label="HEZLEE X">
            <XIcon />
          </a>
        </div>
      </footer>

      {/* Exact Photorealistic Girl: Back-view Writing -> Dance -> Back-view Erasing -> Repeat */}
      {!reducedMotion ? <PhotorealGirl refs={girlRefs} /> : null}
    </main>
  );
}
