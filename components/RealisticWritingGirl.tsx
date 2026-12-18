"use client";

import React from "react";

export interface RealisticGirlRefs {
  wrapRef: React.RefObject<HTMLDivElement>;
  groundShadowRef: React.RefObject<SVGEllipseElement>;
  bodyRootRef: React.RefObject<SVGGElement>;
  // Hair & Dress
  backHairRef: React.RefObject<SVGGElement>;
  skirtGroupRef: React.RefObject<SVGGElement>;
  skirtLeftRef: React.RefObject<SVGPathElement>;
  skirtRightRef: React.RefObject<SVGPathElement>;
  torsoRef: React.RefObject<SVGGElement>;
  frontRibbonRef: React.RefObject<SVGGElement>;
  backRibbonRef: React.RefObject<SVGGElement>;
  // Head & Expressions
  headGroupRef: React.RefObject<SVGGElement>;
  eyesOpenRef: React.RefObject<SVGGElement>;
  pupilsRef: React.RefObject<SVGGElement>;
  eyelidsRef: React.RefObject<SVGGElement>;
  smileSoftRef: React.RefObject<SVGPathElement>;
  smileHappyRef: React.RefObject<SVGPathElement>;
  // Legs & Mary-Jane Shoes (walking & classical footwork)
  leftLegRef: React.RefObject<SVGGElement>;
  rightLegRef: React.RefObject<SVGGElement>;
  leftShinRef: React.RefObject<SVGGElement>;
  rightShinRef: React.RefObject<SVGGElement>;
  // Left & Right 2-Bone IK Arms
  leftUpperArmRef: React.RefObject<SVGPathElement>;
  leftSleeveRef: React.RefObject<SVGPathElement>;
  leftForearmRef: React.RefObject<SVGPathElement>;
  leftHandRef: React.RefObject<SVGGElement>;
  rightUpperArmRef: React.RefObject<SVGPathElement>;
  rightSleeveRef: React.RefObject<SVGPathElement>;
  rightForearmRef: React.RefObject<SVGPathElement>;
  rightHandRef: React.RefObject<SVGGElement>;
  // Right Hand Modes (Pen, Eraser, Classical Mudras)
  rightPenRef: React.RefObject<SVGGElement>;
  rightEraserRef: React.RefObject<SVGGElement>;
  rightMudraPatakaRef: React.RefObject<SVGGElement>;
  rightMudraAlapadmaRef: React.RefObject<SVGGElement>;
  // Left Hand Modes (Neutral, Classical Mudra)
  leftHandNeutralRef: React.RefObject<SVGGElement>;
  leftMudraAlapadmaRef: React.RefObject<SVGGElement>;
  leftMudraPatakaRef: React.RefObject<SVGGElement>;
  // Sparkle at nib/eraser
  sparkRef: React.RefObject<SVGGElement>;
}

export default function RealisticWritingGirl({ refs }: { refs: RealisticGirlRefs }) {
  return (
    <div ref={refs.wrapRef} className="hz-real-girl" aria-hidden="true">
      <svg viewBox="0 0 130 165" className="hz-real-girl-svg" role="presentation">
        <defs>
          <radialGradient id="hzRealSkin" cx="42%" cy="35%" r="65%">
            <stop offset="0%" stopColor="#fde1cd" />
            <stop offset="62%" stopColor="#f2c4a6" />
            <stop offset="100%" stopColor="#dca17e" />
          </radialGradient>
          <linearGradient id="hzRealHair" x1="0.2" y1="0" x2="0.8" y2="1">
            <stop offset="0%" stopColor="#3c261c" />
            <stop offset="55%" stopColor="#24150f" />
            <stop offset="100%" stopColor="#160c08" />
          </linearGradient>
          <linearGradient id="hzRealDress" x1="0.1" y1="0" x2="0.9" y2="1">
            <stop offset="0%" stopColor="#fffcf7" />
            <stop offset="55%" stopColor="#f5e7d6" />
            <stop offset="100%" stopColor="#e5cfb8" />
          </linearGradient>
          <linearGradient id="hzRealDressShade" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#edd8c2" />
            <stop offset="100%" stopColor="#d9be9f" />
          </linearGradient>
          <linearGradient id="hzRoseRibbon" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#c97d85" />
            <stop offset="100%" stopColor="#9f565f" />
          </linearGradient>
          <linearGradient id="hzCreamBow" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#fffbf4" />
            <stop offset="100%" stopColor="#e6d2bc" />
          </linearGradient>
          <linearGradient id="hzShoeLeather" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#5a3829" />
            <stop offset="100%" stopColor="#2e1911" />
          </linearGradient>
        </defs>

        {/* Ground Shadow (moves gently with jumps/steps) */}
        <ellipse
          ref={refs.groundShadowRef}
          cx="65"
          cy="156"
          rx="20"
          ry="4.2"
          fill="#3f2818"
          opacity="0.17"
        />

        {/* Skeletal Root */}
        <g ref={refs.bodyRootRef}>
          {/* Long Wavy Back Hair (with natural secondary motion) */}
          <g ref={refs.backHairRef} style={{ transformOrigin: "65px 38px" }}>
            <path
              d="M42 36 C33 50, 32 76, 39 95 C44 102, 53 102, 58 97 C62 99, 68 99, 72 97 C77 102, 86 102, 91 95 C98 76, 97 50, 88 36 Z"
              fill="url(#hzRealHair)"
            />
            {/* Soft wavy curl highlights */}
            <path
              d="M40 58 Q36 74 42 90 M90 58 Q94 74 88 90"
              fill="none"
              stroke="#52372a"
              strokeWidth="1.4"
              strokeLinecap="round"
              opacity="0.5"
            />
          </g>

          {/* Articulated Legs + Cream Socks + Brown Mary-Jane Shoes */}
          <g ref={refs.leftLegRef} style={{ transformOrigin: "57px 115px" }}>
            <rect x="53" y="114" width="7.5" height="22" rx="3.4" fill="url(#hzRealSkin)" />
            <g ref={refs.leftShinRef} style={{ transformOrigin: "56.8px 132px" }}>
              {/* Cream ankle sock */}
              <rect x="52.4" y="132" width="8.6" height="12" rx="2.2" fill="#fbf3e7" stroke="#dfd0be" strokeWidth="0.7" />
              <path d="M52.4 134.5 Q56.7 136 61 134.5" fill="none" stroke="#d9c6b1" strokeWidth="0.8" />
              {/* Brown Mary-Jane shoe + strap */}
              <ellipse cx="56.2" cy="149.5" rx="6.5" ry="4.1" fill="url(#hzShoeLeather)" />
              <path d="M52 146.5 Q56.5 148 60.5 146.5" fill="none" stroke="#3a2218" strokeWidth="1.4" />
              <ellipse cx="54.2" cy="148.3" rx="1.8" ry="0.9" fill="#825a46" opacity="0.45" />
            </g>
          </g>

          <g ref={refs.rightLegRef} style={{ transformOrigin: "73px 115px" }}>
            <rect x="69.5" y="114" width="7.5" height="22" rx="3.4" fill="url(#hzRealSkin)" />
            <g ref={refs.rightShinRef} style={{ transformOrigin: "73.2px 132px" }}>
              <rect x="69" y="132" width="8.6" height="12" rx="2.2" fill="#fbf3e7" stroke="#dfd0be" strokeWidth="0.7" />
              <path d="M69 134.5 Q73.3 136 77.6 134.5" fill="none" stroke="#d9c6b1" strokeWidth="0.8" />
              <ellipse cx="73.8" cy="149.5" rx="6.5" ry="4.1" fill="url(#hzShoeLeather)" />
              <path d="M69.5 146.5 Q73.5 148 78 146.5" fill="none" stroke="#3a2218" strokeWidth="1.4" />
              <ellipse cx="71.8" cy="148.3" rx="1.8" ry="0.9" fill="#825a46" opacity="0.45" />
            </g>
          </g>

          {/* Gathered Cream Skirt (layered pleats for natural movement) */}
          <g ref={refs.skirtGroupRef} style={{ transformOrigin: "65px 89px" }}>
            <path
              d="M52 89 L78 89 L91 124 Q65 130 39 124 Z"
              fill="url(#hzRealDress)"
              stroke="#ceb498"
              strokeWidth="0.9"
            />
            <path
              ref={refs.skirtLeftRef}
              d="M54 90 Q48 106 45 125"
              fill="none"
              stroke="#d7bfa5"
              strokeWidth="1.2"
              opacity="0.75"
            />
            <path
              d="M65 90 Q65 108 65 127"
              fill="none"
              stroke="#d7bfa5"
              strokeWidth="1.2"
              opacity="0.75"
            />
            <path
              ref={refs.skirtRightRef}
              d="M76 90 Q82 106 85 125"
              fill="none"
              stroke="#d7bfa5"
              strokeWidth="1.2"
              opacity="0.75"
            />
            {/* Soft fabric shadow at hem */}
            <path
              d="M41 122 Q65 128 89 122"
              fill="none"
              stroke="url(#hzRealDressShade)"
              strokeWidth="1.5"
              opacity="0.6"
            />
          </g>

          {/* Torso & Cream Puff-Sleeve Bodice + Dusty Rose Waist Ribbon */}
          <g ref={refs.torsoRef} style={{ transformOrigin: "65px 88px" }}>
            <path
              d="M53 62 C52 72, 52 82, 52 89 L78 89 C78 82, 78 72, 77 62 Q65 65 53 62 Z"
              fill="url(#hzRealDress)"
              stroke="#ceb498"
              strokeWidth="0.9"
            />
            {/* Rounded neckline */}
            <path
              d="M57 62 Q65 68 73 62"
              fill="url(#hzRealSkin)"
              stroke="#d7bfa5"
              strokeWidth="0.8"
            />

            {/* Dusty-Rose Waist Sash + Bow (Front) */}
            <g ref={refs.frontRibbonRef}>
              <path d="M51.5 87.5 Q65 89.5 78.5 87.5" stroke="#b66b74" strokeWidth="4" strokeLinecap="round" />
              <g transform="translate(65, 88)">
                <path d="M0 0 L-8 -3.8 C-10 -0.5, -9.5 3, -6.5 3.8 Z" fill="url(#hzRoseRibbon)" />
                <path d="M0 0 L8 -3.8 C10 -0.5, 9.5 3, 6.5 3.8 Z" fill="url(#hzRoseRibbon)" />
                <path d="M-1.5 1.5 L-5.5 10.5 M1.5 1.5 L5.5 10.5" stroke="#9f565f" strokeWidth="2.1" strokeLinecap="round" />
                <circle cx="0" cy="0" r="2.2" fill="#d38790" />
              </g>
            </g>

            {/* Larger Back Bow (subtle hint when turned/writing) */}
            <g ref={refs.backRibbonRef} style={{ opacity: 0 }}>
              <path d="M51.5 87.5 Q65 89.5 78.5 87.5" stroke="#b66b74" strokeWidth="4" strokeLinecap="round" />
              <g transform="translate(65, 88)">
                <path d="M0 0 L-10 -4.5 C-12.5 -0.5, -11.5 4, -8 4.5 Z" fill="url(#hzRoseRibbon)" />
                <path d="M0 0 L10 -4.5 C12.5 -0.5, 11.5 4, 8 4.5 Z" fill="url(#hzRoseRibbon)" />
                <path d="M-2 2 L-7 13 M2 2 L7 13" stroke="#9f565f" strokeWidth="2.4" strokeLinecap="round" />
                <circle cx="0" cy="0" r="2.6" fill="#d38790" />
              </g>
            </g>

            {/* Left Arm (2-Bone IK + Puff Sleeve + Articulated Hand/Mudra) */}
            <path
              ref={refs.leftUpperArmRef}
              d="M 52 66 L 44 79"
              fill="none"
              stroke="url(#hzRealSkin)"
              strokeWidth="5.4"
              strokeLinecap="round"
            />
            <path
              ref={refs.leftSleeveRef}
              d="M 53 64 Q 46 66 47 73"
              fill="none"
              stroke="#fffaf3"
              strokeWidth="9.5"
              strokeLinecap="round"
            />
            <path
              ref={refs.leftForearmRef}
              d="M 44 79 L 47 93"
              fill="none"
              stroke="url(#hzRealSkin)"
              strokeWidth="4.6"
              strokeLinecap="round"
            />
            <g ref={refs.leftHandRef} transform="translate(47, 93)">
              {/* Default Soft Hand */}
              <g ref={refs.leftHandNeutralRef}>
                <ellipse cx="0" cy="1" rx="3.4" ry="2.8" fill="#f3c5a7" />
                <path d="M-1.5 2.5 L-1.5 5 M0.5 2.8 L0.5 5.3 M2.2 2.2 L2.2 4.5" stroke="#dca17e" strokeWidth="1" strokeLinecap="round" />
              </g>
              {/* Alapadma Classical Mudra (Blooming Lotus Hand) */}
              <g ref={refs.leftMudraAlapadmaRef} style={{ opacity: 0 }}>
                <ellipse cx="0" cy="0" rx="3.2" ry="3.2" fill="#f3c5a7" />
                <path d="M-3 -1 L-5.5 -6 M-1 -2.5 L-2 -8 M1.2 -2.5 L2 -7.5 M3 -0.8 L5.5 -5 M-3.2 1.5 L-6 0" stroke="#f3c5a7" strokeWidth="1.4" strokeLinecap="round" />
              </g>
              {/* Pataka Classical Mudra */}
              <g ref={refs.leftMudraPatakaRef} style={{ opacity: 0 }}>
                <ellipse cx="0" cy="0" rx="3.2" ry="3.6" fill="#f3c5a7" />
                <path d="M-2 -3 L-2 -8 M0 -3.4 L0 -8.8 M2 -3 L2 -8 M-3.4 0 L-5.5 -2.5" stroke="#f3c5a7" strokeWidth="1.45" strokeLinecap="round" />
              </g>
            </g>

            {/* Head, Natural Face, Blinking Eyes, Hair & Cream Hair Bow */}
            <g ref={refs.headGroupRef} style={{ transformOrigin: "65px 55px" }}>
              {/* Neck */}
              <rect x="61.5" y="53" width="7" height="10" rx="3.2" fill="url(#hzRealSkin)" />

              {/* Ears */}
              <ellipse cx="47.5" cy="40" rx="2.6" ry="3.9" fill="#eab595" />
              <ellipse cx="82.5" cy="40" rx="2.6" ry="3.9" fill="#eab595" />

              {/* Realistic Soft Child-Like Face Contour */}
              <path
                d="M48 37 C48 21, 82 21, 82 37 C82 50, 74 56.5, 65 57 C56 56.5, 48 50, 48 37 Z"
                fill="url(#hzRealSkin)"
              />

              {/* Subtle Warm Cheek Blush */}
              <ellipse cx="54.5" cy="45" rx="3.8" ry="2" fill="#e68c84" opacity="0.34" />
              <ellipse cx="75.5" cy="45" rx="3.8" ry="2" fill="#e68c84" opacity="0.34" />

              {/* Soft Eyebrows */}
              <path d="M53.5 34.5 Q57.2 32.8 60.8 34.5" fill="none" stroke="#2c1b13" strokeWidth="1.2" strokeLinecap="round" />
              <path d="M69.2 34.5 Q72.8 32.8 76.5 34.5" fill="none" stroke="#2c1b13" strokeWidth="1.2" strokeLinecap="round" />

              {/* Natural Realistic Eyes (Iris, Pupil, Catchlight & Eye Tracking) */}
              <g ref={refs.eyesOpenRef}>
                <ellipse cx="57.2" cy="39" rx="3.3" ry="2.7" fill="#fffdf9" />
                <ellipse cx="72.8" cy="39" rx="3.3" ry="2.7" fill="#fffdf9" />
                <g ref={refs.pupilsRef}>
                  <circle cx="57.2" cy="39.1" r="2.0" fill="#2c1810" />
                  <circle cx="72.8" cy="39.1" r="2.0" fill="#2c1810" />
                  <circle cx="56.5" cy="38.3" r="0.68" fill="#ffffff" />
                  <circle cx="72.1" cy="38.3" r="0.68" fill="#ffffff" />
                </g>
                <path d="M53.8 38.2 Q57.2 36.1 60.6 38.3" fill="none" stroke="#22120b" strokeWidth="1.2" strokeLinecap="round" />
                <path d="M69.4 38.3 Q72.8 36.1 76.2 38.2" fill="none" stroke="#22120b" strokeWidth="1.2" strokeLinecap="round" />
              </g>

              {/* Natural Blinking Eyelids */}
              <g ref={refs.eyelidsRef} style={{ opacity: 0 }}>
                <ellipse cx="57.2" cy="39" rx="3.5" ry="2.8" fill="#f1c2a3" />
                <ellipse cx="72.8" cy="39" rx="3.5" ry="2.8" fill="#f1c2a3" />
                <path d="M53.8 39.4 Q57.2 41 60.6 39.4" fill="none" stroke="#2a1810" strokeWidth="1.2" strokeLinecap="round" />
                <path d="M69.4 39.4 Q72.8 41 76.2 39.4" fill="none" stroke="#2a1810" strokeWidth="1.2" strokeLinecap="round" />
              </g>

              {/* Delicate Nose */}
              <path d="M64.6 41.5 Q63.9 43.8 65.4 44.3" fill="none" stroke="#c88d6c" strokeWidth="1" strokeLinecap="round" />

              {/* Soft Smile & Happy Admiring Smile */}
              <path
                ref={refs.smileSoftRef}
                d="M60.8 48.2 Q65 51.2 69.2 48.2"
                fill="none"
                stroke="#a55a4e"
                strokeWidth="1.35"
                strokeLinecap="round"
              />
              <path
                ref={refs.smileHappyRef}
                d="M60 47.6 Q65 53 70 47.6 Q65 49.4 60 47.6 Z"
                fill="#d47b74"
                stroke="#964940"
                strokeWidth="0.9"
                style={{ opacity: 0 }}
              />

              {/* Front Parted Hair + Soft Curls Framing Face */}
              <path
                d="M46.5 38 C46.5 17, 83.5 17, 83.5 38 C81 26, 70 23, 62 28 C55 25, 49 30, 46.5 38 Z"
                fill="url(#hzRealHair)"
              />
              <path d="M47.5 33 Q44.5 46 47 59 M82.5 33 Q85.5 46 83 59" fill="none" stroke="#261610" strokeWidth="3.2" strokeLinecap="round" />

              {/* Signature Cream Satin Hair Bow on Her Right Side */}
              <g transform="translate(52, 23) rotate(-24)">
                <path d="M0 0 L-6.5 -3.6 C-8.2 -0.5, -7.8 2.8, -5 3.4 Z" fill="url(#hzCreamBow)" stroke="#cbb49a" strokeWidth="0.7" />
                <path d="M0 0 L6.5 -3.6 C8.2 -0.5, 7.8 2.8, 5 3.4 Z" fill="url(#hzCreamBow)" stroke="#cbb49a" strokeWidth="0.7" />
                <circle cx="0" cy="0" r="1.9" fill="#fffaf2" stroke="#cbb49a" strokeWidth="0.6" />
              </g>
            </g>

            {/* Right Arm (2-Bone IK + Puff Sleeve + Pen / Eraser / Classical Mudras) */}
            <path
              ref={refs.rightUpperArmRef}
              d="M 78 66 L 86 79"
              fill="none"
              stroke="url(#hzRealSkin)"
              strokeWidth="5.4"
              strokeLinecap="round"
            />
            <path
              ref={refs.rightSleeveRef}
              d="M 77 64 Q 84 66 83 73"
              fill="none"
              stroke="#fffaf3"
              strokeWidth="9.5"
              strokeLinecap="round"
            />
            <path
              ref={refs.rightForearmRef}
              d="M 86 79 L 83 93"
              fill="none"
              stroke="url(#hzRealSkin)"
              strokeWidth="4.6"
              strokeLinecap="round"
            />

            {/* Right Wrist + Hand + Props */}
            <g ref={refs.rightHandRef} transform="translate(83, 93)">
              {/* Holding Pen (Natural finger grip, nib at local (14, 15)) */}
              <g ref={refs.rightPenRef}>
                <ellipse cx="1" cy="0" rx="3.4" ry="2.7" fill="#f3c5a7" />
                <path d="M-2 -5 L 12 13" stroke="#3c2617" strokeWidth="2.3" strokeLinecap="round" />
                <path d="M10 10.5 L 15 16.5 L 12.2 12 Z" fill="#c7954b" />
                {/* Thumb & index finger wrapping pen */}
                <path d="M-0.5 -1.5 Q2.5 -0.5 3.5 2.2" fill="none" stroke="#dca17e" strokeWidth="1.2" strokeLinecap="round" />
              </g>

              {/* Holding Eraser (Rose & cream block at local (10, 10)) */}
              <g ref={refs.rightEraserRef} style={{ opacity: 0 }}>
                <ellipse cx="1" cy="0" rx="3.4" ry="2.7" fill="#f3c5a7" />
                <g transform="translate(9, 8) rotate(32)">
                  <rect x="-6.5" y="-3.8" width="13" height="7.6" rx="1.8" fill="#d98791" stroke="#9f565f" strokeWidth="0.9" />
                  <rect x="-1.5" y="-3.8" width="8" height="7.6" rx="1.4" fill="#fffaf3" stroke="#cab299" strokeWidth="0.7" />
                </g>
              </g>

              {/* Classical Dance Pataka Mudra */}
              <g ref={refs.rightMudraPatakaRef} style={{ opacity: 0 }}>
                <ellipse cx="0" cy="0" rx="3.2" ry="3.6" fill="#f3c5a7" />
                <path d="M-2 -3 L-2 -8 M0 -3.4 L0 -8.8 M2 -3 L2 -8 M3.4 0 L5.5 -2.5" stroke="#f3c5a7" strokeWidth="1.45" strokeLinecap="round" />
              </g>

              {/* Classical Dance Alapadma Mudra */}
              <g ref={refs.rightMudraAlapadmaRef} style={{ opacity: 0 }}>
                <ellipse cx="0" cy="0" rx="3.2" ry="3.2" fill="#f3c5a7" />
                <path d="M-3 -1 L-5.5 -6 M-1 -2.5 L-2 -8 M1.2 -2.5 L2 -7.5 M3 -0.8 L5.5 -5 M3.2 1.5 L6 0" stroke="#f3c5a7" strokeWidth="1.4" strokeLinecap="round" />
              </g>
            </g>
          </g>

          {/* Subtle Ink / Eraser Sparkle */}
          <g ref={refs.sparkRef} style={{ opacity: 0 }}>
            <circle cx="0" cy="0" r="2.2" fill="#d59646" opacity="0.75" />
            <path d="M0 -5 L0 5 M-5 0 L5 0" stroke="#c88334" strokeWidth="1" strokeLinecap="round" />
          </g>
        </g>
      </svg>
    </div>
  );
}
