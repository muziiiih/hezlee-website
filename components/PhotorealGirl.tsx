"use client";

import React from "react";

export type GirlPoseKey =
  | "back"
  | "side-right"
  | "front"
  | "side-left"
  | "pointing"
  | "cheer"
  | "namaste"
  | "thinking";

export const POSE_LIST: { key: GirlPoseKey; src: string; alt: string }[] = [
  { key: "back", src: "/images/character/back.png", alt: "Girl facing web page (back view)" },
  { key: "side-right", src: "/images/character/side-right.png", alt: "Girl side right" },
  { key: "front", src: "/images/character/front.png", alt: "Girl front view" },
  { key: "side-left", src: "/images/character/side-left.png", alt: "Girl side left" },
  { key: "pointing", src: "/images/character/pointing.png", alt: "Girl pointing happily" },
  { key: "cheer", src: "/images/character/cheer.png", alt: "Girl cheering pose" },
  { key: "namaste", src: "/images/character/namaste.png", alt: "Girl classical namaste pose" },
  { key: "thinking", src: "/images/character/thinking.png", alt: "Girl admiring pose" },
];

export interface PhotorealGirlRefs {
  wrapRef: React.RefObject<HTMLDivElement>;
  bodyRef: React.RefObject<HTMLDivElement>;
  shadowRef: React.RefObject<HTMLDivElement>;
  poseElsRef: React.MutableRefObject<Partial<Record<GirlPoseKey, HTMLImageElement | null>>>;
  armOverlayRef: React.RefObject<SVGSVGElement>;
  upperArmRef: React.RefObject<SVGPathElement>;
  forearmRef: React.RefObject<SVGPathElement>;
  handGroupRef: React.RefObject<SVGGElement>;
  penGroupRef: React.RefObject<SVGGElement>;
  eraserGroupRef: React.RefObject<SVGGElement>;
  sparkRef: React.RefObject<SVGGElement>;
  notesRef: React.RefObject<HTMLDivElement>;
}

export default function PhotorealGirl({ refs }: { refs: PhotorealGirlRefs }) {
  return (
    <div ref={refs.wrapRef} className="hz-photo-girl" aria-hidden="true">
      <div ref={refs.shadowRef} className="hz-photo-girl-shadow" />

      <div ref={refs.bodyRef} className="hz-photo-girl-body">
        {/* Stacked preloaded transparent PNG poses for seamless 60fps crossfading */}
        {POSE_LIST.map((pose) => (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            key={pose.key}
            ref={(el) => {
              refs.poseElsRef.current[pose.key] = el;
            }}
            src={pose.src}
            alt=""
            className="hz-photo-pose-img"
            style={{ opacity: pose.key === "back" ? 1 : 0 }}
            draggable={false}
          />
        ))}

        {/* Articulated 2-bone IK writing/erasing arm peeking from behind back.png */}
        <svg
          ref={refs.armOverlayRef}
          viewBox="0 0 120 150"
          className="hz-photo-arm-svg"
          role="presentation"
        >
          <defs>
            <linearGradient id="hzArmSkin" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#f4cbb0" />
              <stop offset="100%" stopColor="#dea682" />
            </linearGradient>
          </defs>

          <path
            ref={refs.upperArmRef}
            d="M 80 68 L 94 74"
            fill="none"
            stroke="url(#hzArmSkin)"
            strokeWidth="6.2"
            strokeLinecap="round"
          />
          <path
            ref={refs.forearmRef}
            d="M 94 74 L 106 64"
            fill="none"
            stroke="url(#hzArmSkin)"
            strokeWidth="5.4"
            strokeLinecap="round"
          />

          <g ref={refs.handGroupRef} transform="translate(106, 64)">
            {/* Pen */}
            <g ref={refs.penGroupRef}>
              <ellipse cx="0" cy="0" rx="3.8" ry="2.8" fill="#f3c5a7" />
              <path d="M-2 3 L 13 -13" stroke="#3b2516" strokeWidth="2.6" strokeLinecap="round" />
              <path d="M 10 -10 L 16 -16 L 13 -11 Z" fill="#c89448" />
            </g>

            {/* Eraser */}
            <g ref={refs.eraserGroupRef} style={{ opacity: 0 }}>
              <ellipse cx="0" cy="0" rx="3.8" ry="2.8" fill="#f3c5a7" />
              <g transform="translate(9, -8) rotate(-35)">
                <rect x="-6.5" y="-3.8" width="13" height="7.6" rx="1.8" fill="#d98791" stroke="#9f565f" strokeWidth="0.9" />
                <rect x="-1.5" y="-3.8" width="8" height="7.6" rx="1.4" fill="#fffaf3" stroke="#cab299" strokeWidth="0.7" />
              </g>
            </g>
          </g>

          <g ref={refs.sparkRef} style={{ opacity: 0 }}>
            <circle cx="0" cy="0" r="2.4" fill="#d59646" opacity="0.78" />
            <path d="M0 -5 L0 5 M-5 0 L5 0" stroke="#c88334" strokeWidth="1.1" strokeLinecap="round" />
          </g>
        </svg>
      </div>

      {/* Floating classical dance musical accents */}
      <div ref={refs.notesRef} className="hz-photo-girl-notes" style={{ opacity: 0 }}>
        <span>♪</span>
        <span>♫</span>
        <span>♪</span>
      </div>
    </div>
  );
}
