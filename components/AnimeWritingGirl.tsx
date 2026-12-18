"use client";

import React from "react";

export interface AnimeGirlRefs {
  wrapRef: React.RefObject<HTMLDivElement>;
  backViewRef: React.RefObject<SVGGElement>;
  frontViewRef: React.RefObject<SVGGElement>;
  // Back view animated parts
  backHairTailRef: React.RefObject<SVGPathElement>;
  backRibbonRef: React.RefObject<SVGGElement>;
  backSkirtRef: React.RefObject<SVGPathElement>;
  backHeadRef: React.RefObject<SVGGElement>;
  backUpperArmRef: React.RefObject<SVGPathElement>;
  backForearmRef: React.RefObject<SVGPathElement>;
  backHandGroupRef: React.RefObject<SVGGElement>;
  penGroupRef: React.RefObject<SVGGElement>;
  eraserGroupRef: React.RefObject<SVGGElement>;
  backLeftLegRef: React.RefObject<SVGGElement>;
  backRightLegRef: React.RefObject<SVGGElement>;
  sparkRef: React.RefObject<SVGGElement>;
  // Front view animated parts (dance + pose)
  frontBodyRef: React.RefObject<SVGGElement>;
  frontHeadRef: React.RefObject<SVGGElement>;
  frontHairRef: React.RefObject<SVGPathElement>;
  frontSkirtRef: React.RefObject<SVGPathElement>;
  frontLeftArmRef: React.RefObject<SVGGElement>;
  frontRightArmRef: React.RefObject<SVGGElement>;
  frontPeaceArmRef: React.RefObject<SVGGElement>;
  frontLeftLegRef: React.RefObject<SVGGElement>;
  frontRightLegRef: React.RefObject<SVGGElement>;
  frontBlinkRef: React.RefObject<SVGGElement>;
  frontWinkRef: React.RefObject<SVGGElement>;
  frontOpenEyesRef: React.RefObject<SVGGElement>;
  musicNotesRef: React.RefObject<SVGGElement>;
  poseStarsRef: React.RefObject<SVGGElement>;
}

export default function AnimeWritingGirl({ refs }: { refs: AnimeGirlRefs }) {
  return (
    <div ref={refs.wrapRef} className="hz-anime-girl" aria-hidden="true">
      <svg viewBox="0 0 130 150" className="hz-anime-svg" role="presentation">
        <defs>
          <linearGradient id="hzAnimeSkin" x1="0.2" y1="0" x2="0.8" y2="1">
            <stop offset="0%" stopColor="#ffe8d8" />
            <stop offset="70%" stopColor="#f8ceb6" />
            <stop offset="100%" stopColor="#eab395" />
          </linearGradient>
          <linearGradient id="hzAnimeHair" x1="0" y1="0" x2="0.4" y2="1">
            <stop offset="0%" stopColor="#432838" />
            <stop offset="55%" stopColor="#281622" />
            <stop offset="100%" stopColor="#180c15" />
          </linearGradient>
          <linearGradient id="hzAnimeDress" x1="0" y1="0" x2="0.8" y2="1">
            <stop offset="0%" stopColor="#fffaf4" />
            <stop offset="60%" stopColor="#f7e6d8" />
            <stop offset="100%" stopColor="#ead0bc" />
          </linearGradient>
          <linearGradient id="hzAnimeRibbon" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#d97b84" />
            <stop offset="100%" stopColor="#a94b57" />
          </linearGradient>
          <linearGradient id="hzAnimeEye" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#2b161b" />
            <stop offset="60%" stopColor="#6a363c" />
            <stop offset="100%" stopColor="#c47b69" />
          </linearGradient>
        </defs>

        {/* Ground shadow */}
        <ellipse cx="66" cy="142" rx="22" ry="4.5" fill="#3f2818" opacity="0.16" />

        {/* ================================================================
            1. BACKSIDE VIEW (Writing & Erasing — facing into the web page)
            ================================================================ */}
        <g ref={refs.backViewRef} style={{ opacity: 1 }}>
          {/* Legs & Mary-Jane shoes (seen from behind) */}
          <g ref={refs.backLeftLegRef}>
            <rect x="54" y="108" width="7" height="22" rx="3" fill="url(#hzAnimeSkin)" />
            <rect x="53.5" y="124" width="8" height="8" rx="2" fill="#fffaf4" />
            <ellipse cx="57.5" cy="135" rx="5.5" ry="3.4" fill="#4f2d22" />
          </g>
          <g ref={refs.backRightLegRef}>
            <rect x="69" y="108" width="7" height="22" rx="3" fill="url(#hzAnimeSkin)" />
            <rect x="68.5" y="124" width="8" height="8" rx="2" fill="#fffaf4" />
            <ellipse cx="72.5" cy="135" rx="5.5" ry="3.4" fill="#4f2d22" />
          </g>

          {/* Back of pleated anime skirt */}
          <path
            ref={refs.backSkirtRef}
            d="M52 84 L78 84 L89 113 Q65 119 41 113 Z"
            fill="url(#hzAnimeDress)"
            stroke="#c9a589"
            strokeWidth="1.2"
          />
          {/* Pleat lines */}
          <path
            d="M58 86 L52 114 M65 86 L65 115 M72 86 L78 114"
            stroke="#d4b399"
            strokeWidth="1"
            opacity="0.85"
          />

          {/* Back of upper bodice + waist ribbon */}
          <path
            d="M54 58 L76 58 L78 84 L52 84 Z"
            fill="url(#hzAnimeDress)"
            stroke="#c9a589"
            strokeWidth="1.2"
          />
          {/* Cute sailor collar seen from back */}
          <path
            d="M52 57 L78 57 L74 71 L56 71 Z"
            fill="#f2d6c4"
            stroke="#c99c84"
            strokeWidth="1"
          />
          <path d="M55 68 L75 68" stroke="#fffaf4" strokeWidth="1.1" />
          {/* Waist sash bow */}
          <path d="M53 83 L77 83" stroke="#b95b66" strokeWidth="3.2" strokeLinecap="round" />
          <path d="M65 83 L59 93 M65 83 L71 93" stroke="#b95b66" strokeWidth="2.4" strokeLinecap="round" />

          {/* Left resting arm (from behind) */}
          <path
            d="M76 62 Q86 76 82 91"
            fill="none"
            stroke="url(#hzAnimeSkin)"
            strokeWidth="5.8"
            strokeLinecap="round"
          />
          <path
            d="M76 60 Q82 67 83 73"
            fill="none"
            stroke="#fff7ee"
            strokeWidth="7.5"
            strokeLinecap="round"
          />

          {/* Back of Anime Head & Lush Glossy Hair */}
          <g ref={refs.backHeadRef}>
            <rect x="61" y="49" width="8" height="11" rx="3.5" fill="url(#hzAnimeSkin)" />
            {/* Tiny ear hint on left side while looking slightly toward pen */}
            <ellipse cx="46" cy="39" rx="2.5" ry="3.8" fill="#f3c1a5" />

            {/* Full back anime hair */}
            <path
              d="M44 35 C44 13, 86 13, 86 35 C86 50, 82 60, 77 66 C69 69, 61 69, 53 66 C48 60, 44 50, 44 35 Z"
              fill="url(#hzAnimeHair)"
            />
            {/* Flowing lower hair locks */}
            <path
              ref={refs.backHairTailRef}
              d="M49 52 C43 66, 44 79, 51 87 C57 78, 60 71, 65 73 C70 71, 74 79, 80 87 C86 78, 87 65, 81 52 Z"
              fill="url(#hzAnimeHair)"
            />
            {/* Signature anime hair shine halo on back of head */}
            <path
              d="M52 28 Q58 23 63 27 M67 27 Q73 23 78 28"
              fill="none"
              stroke="#9a7289"
              strokeWidth="2.1"
              strokeLinecap="round"
              opacity="0.65"
            />
            {/* Cute satin bow on the back of her head */}
            <g ref={refs.backRibbonRef} transform="translate(65, 48)">
              <path d="M0 0 L-11 -6 C-14 -1, -13 5, -9 6 Z" fill="url(#hzAnimeRibbon)" />
              <path d="M0 0 L11 -6 C14 -1, 13 5, 9 6 Z" fill="url(#hzAnimeRibbon)" />
              <path d="M-2 2 L-7 15 M2 2 L7 15" stroke="#a94b57" strokeWidth="2.4" strokeLinecap="round" />
              <circle cx="0" cy="0" r="3.2" fill="#e58c94" />
            </g>
          </g>

          {/* 2-Bone IK Writing / Erasing Arm reaching forward onto the webpage */}
          <path
            ref={refs.backUpperArmRef}
            d="M 54 62 Q 44 70 36 78"
            fill="none"
            stroke="url(#hzAnimeSkin)"
            strokeWidth="6"
            strokeLinecap="round"
          />
          <path
            ref={refs.backForearmRef}
            d="M 36 78 L 20 82"
            fill="none"
            stroke="url(#hzAnimeSkin)"
            strokeWidth="5.2"
            strokeLinecap="round"
          />

          {/* Hand + Pen OR Eraser */}
          <g ref={refs.backHandGroupRef} transform="translate(20, 82)">
            <ellipse cx="-2" cy="0" rx="4" ry="3" fill="#f7cab0" />
            {/* Writing Pen */}
            <g ref={refs.penGroupRef}>
              <path d="M 3 -4 L -13 12" stroke="#53321e" strokeWidth="2.8" strokeLinecap="round" />
              <path d="M -10 9 L -17 16 L -12.5 11.5 Z" fill="#d8a85c" />
              <path
                d="M 1 -2 C 5 -11, 12 -14, 15 -11 C 12 -6, 6 -2, 1 -2 Z"
                fill="#fbe6cf"
                stroke="#c79e72"
                strokeWidth="0.9"
              />
            </g>
            {/* Cute Pink-and-Cream Eraser */}
            <g ref={refs.eraserGroupRef} style={{ opacity: 0 }}>
              <g transform="translate(-11, 10) rotate(-32)">
                <rect x="-7" y="-4" width="14" height="8" rx="2" fill="#f5a5b2" stroke="#b55d6d" strokeWidth="1" />
                <rect x="-2" y="-4" width="9" height="8" rx="1.5" fill="#fff7f0" stroke="#c8ab9c" strokeWidth="0.8" />
              </g>
            </g>
          </g>

          {/* Nib / Eraser Sparkle */}
          <g ref={refs.sparkRef} style={{ opacity: 0 }}>
            <circle cx="0" cy="0" r="2.8" fill="#dfa04d" opacity="0.72" />
            <path d="M0 -6 L0 6 M-6 0 L6 0" stroke="#c97d2f" strokeWidth="1.15" strokeLinecap="round" />
          </g>
        </g>

        {/* ================================================================
            2. FRONT VIEW (4-Minute Dance & Cute Victory Pose!)
            ================================================================ */}
        <g ref={refs.frontViewRef} style={{ opacity: 0 }}>
          {/* Front Legs */}
          <g ref={refs.frontLeftLegRef} style={{ transformOrigin: "58px 108px" }}>
            <rect x="54" y="108" width="7" height="22" rx="3" fill="url(#hzAnimeSkin)" />
            <rect x="53.5" y="124" width="8" height="8" rx="2" fill="#fffaf4" />
            <ellipse cx="57" cy="135" rx="6" ry="3.4" fill="#4f2d22" />
          </g>
          <g ref={refs.frontRightLegRef} style={{ transformOrigin: "72px 108px" }}>
            <rect x="69" y="108" width="7" height="22" rx="3" fill="url(#hzAnimeSkin)" />
            <rect x="68.5" y="124" width="8" height="8" rx="2" fill="#fffaf4" />
            <ellipse cx="73" cy="135" rx="6" ry="3.4" fill="#4f2d22" />
          </g>

          <g ref={refs.frontBodyRef} style={{ transformOrigin: "65px 86px" }}>
            {/* Back hair behind shoulders */}
            <path
              ref={refs.frontHairRef}
              d="M44 36 C36 52, 36 74, 44 86 C52 84, 58 84, 65 84 C72 84, 78 84, 86 86 C94 74, 94 52, 86 36 Z"
              fill="url(#hzAnimeHair)"
            />

            {/* Pleated anime skirt */}
            <path
              ref={refs.frontSkirtRef}
              d="M52 84 L78 84 L90 113 Q65 119 40 113 Z"
              fill="url(#hzAnimeDress)"
              stroke="#c9a589"
              strokeWidth="1.2"
            />
            <path
              d="M58 86 L51 114 M65 86 L65 115 M72 86 L79 114"
              stroke="#d4b399"
              strokeWidth="1"
              opacity="0.85"
            />

            {/* Front bodice + sailor collar + ribbon bow */}
            <path
              d="M54 58 L76 58 L78 84 L52 84 Z"
              fill="url(#hzAnimeDress)"
              stroke="#c9a589"
              strokeWidth="1.2"
            />
            <path d="M54 58 L65 71 L76 58" fill="#f2d6c4" stroke="#c99c84" strokeWidth="1" />
            <path d="M65 69 L59 64 L59 73 Z M65 69 L71 64 L71 73 Z" fill="url(#hzAnimeRibbon)" />
            <circle cx="65" cy="69" r="2.3" fill="#e58c94" />
            <path d="M53 83 L77 83" stroke="#b95b66" strokeWidth="3" strokeLinecap="round" />

            {/* Left & Right Dancing Arms */}
            <g ref={refs.frontLeftArmRef} style={{ transformOrigin: "54px 62px" }}>
              <path d="M54 62 Q40 54 32 42" fill="none" stroke="url(#hzAnimeSkin)" strokeWidth="5.6" strokeLinecap="round" />
              <path d="M54 61 Q48 58 44 54" fill="none" stroke="#fff7ee" strokeWidth="7.4" strokeLinecap="round" />
              <circle cx="31" cy="41" r="3.4" fill="#f8ceb6" />
            </g>

            <g ref={refs.frontRightArmRef} style={{ transformOrigin: "76px 62px" }}>
              <path d="M76 62 Q90 54 98 42" fill="none" stroke="url(#hzAnimeSkin)" strokeWidth="5.6" strokeLinecap="round" />
              <path d="M76 61 Q82 58 86 54" fill="none" stroke="#fff7ee" strokeWidth="7.4" strokeLinecap="round" />
              <circle cx="99" cy="41" r="3.4" fill="#f8ceb6" />
            </g>

            {/* Peace-Sign Pose Arm (shown during Pose phase!) */}
            <g ref={refs.frontPeaceArmRef} style={{ opacity: 0 }}>
              {/* Left hand on hip */}
              <path d="M54 62 Q42 74 52 84" fill="none" stroke="url(#hzAnimeSkin)" strokeWidth="5.6" strokeLinecap="round" />
              {/* Right arm up doing Peace Sign */}
              <path d="M76 62 Q92 52 94 34" fill="none" stroke="url(#hzAnimeSkin)" strokeWidth="5.6" strokeLinecap="round" />
              <circle cx="94" cy="33" r="3.6" fill="#f8ceb6" />
              <path d="M92 31 L89 22 M95 31 L98 22" stroke="#f8ceb6" strokeWidth="2.3" strokeLinecap="round" />
            </g>

            {/* Anime Head (Front Face) */}
            <g ref={refs.frontHeadRef} style={{ transformOrigin: "65px 48px" }}>
              <rect x="61" y="49" width="8" height="11" rx="3.5" fill="url(#hzAnimeSkin)" />
              {/* Cute anime chin & cheeks */}
              <path
                d="M46 34 C46 18, 84 18, 84 34 C84 48, 76 55, 65 56 C54 55, 46 48, 46 34 Z"
                fill="url(#hzAnimeSkin)"
              />
              {/* Rosy anime cheek blush */}
              <ellipse cx="53" cy="44" rx="4.2" ry="2.1" fill="#f18b92" opacity="0.45" />
              <ellipse cx="77" cy="44" rx="4.2" ry="2.1" fill="#f18b92" opacity="0.45" />

              {/* Open Sparkling Anime Eyes */}
              <g ref={refs.frontOpenEyesRef}>
                {/* Left eye */}
                <ellipse cx="55.5" cy="38.5" rx="4.4" ry="5" fill="#fffdf9" />
                <ellipse cx="55.8" cy="39" rx="3.2" ry="4.1" fill="url(#hzAnimeEye)" />
                <circle cx="54.6" cy="37" r="1.4" fill="#ffffff" />
                <circle cx="57.2" cy="41.2" r="0.7" fill="#ffffff" />
                <path d="M51 35 Q55.5 32 60 35.5" fill="none" stroke="#22101a" strokeWidth="1.7" strokeLinecap="round" />

                {/* Right eye */}
                <ellipse cx="74.5" cy="38.5" rx="4.4" ry="5" fill="#fffdf9" />
                <ellipse cx="74.2" cy="39" rx="3.2" ry="4.1" fill="url(#hzAnimeEye)" />
                <circle cx="73" cy="37" r="1.4" fill="#ffffff" />
                <circle cx="75.6" cy="41.2" r="0.7" fill="#ffffff" />
                <path d="M70 35.5 Q74.5 32 79 35" fill="none" stroke="#22101a" strokeWidth="1.7" strokeLinecap="round" />
              </g>

              {/* Blinking Eyelids */}
              <g ref={refs.frontBlinkRef} style={{ opacity: 0 }}>
                <path d="M51 39 Q55.5 42 60 39" fill="none" stroke="#22101a" strokeWidth="1.8" strokeLinecap="round" />
                <path d="M70 39 Q74.5 42 79 39" fill="none" stroke="#22101a" strokeWidth="1.8" strokeLinecap="round" />
              </g>

              {/* Cute Wink Eye (for Pose!) */}
              <g ref={refs.frontWinkRef} style={{ opacity: 0 }}>
                {/* Left eye open & sparkling */}
                <ellipse cx="55.5" cy="38.5" rx="4.4" ry="5" fill="#fffdf9" />
                <ellipse cx="55.8" cy="39" rx="3.2" ry="4.1" fill="url(#hzAnimeEye)" />
                <circle cx="54.6" cy="37" r="1.4" fill="#ffffff" />
                <path d="M51 35 Q55.5 32 60 35.5" fill="none" stroke="#22101a" strokeWidth="1.7" strokeLinecap="round" />
                {/* Right eye winking happy arc */}
                <path d="M70 39 Q74.5 34.5 79 39" fill="none" stroke="#22101a" strokeWidth="2" strokeLinecap="round" />
              </g>

              {/* Happy open smile */}
              <path d="M61 47 Q65 52 69 47 Z" fill="#df6e76" stroke="#8c3b42" strokeWidth="0.9" />

              {/* Anime Front Bangs + Hair Shine + Ribbon Bow */}
              <path
                d="M44 35 C44 13, 86 13, 86 35 C81 26, 75 24, 72 31 C68 23, 62 23, 58 31 C55 24, 49 26, 44 35 Z"
                fill="url(#hzAnimeHair)"
              />
              <path d="M46 31 Q43 45 47 58 M84 31 Q87 45 83 58" fill="none" stroke="#281622" strokeWidth="3.4" strokeLinecap="round" />
              <path d="M53 23 Q59 19 64 22 M67 22 Q72 19 77 23" fill="none" stroke="#9a7289" strokeWidth="1.8" strokeLinecap="round" opacity="0.6" />
              {/* Bow peeking at top */}
              <g transform="translate(78, 18) rotate(18)">
                <path d="M0 0 L-8 -4 C-10 0, -9 4, -6 5 Z" fill="url(#hzAnimeRibbon)" />
                <path d="M0 0 L8 -4 C10 0, 9 4, 6 5 Z" fill="url(#hzAnimeRibbon)" />
                <circle cx="0" cy="0" r="2.5" fill="#e58c94" />
              </g>
            </g>
          </g>

          {/* Floating Music Notes (during 4-minute dance) */}
          <g ref={refs.musicNotesRef} style={{ opacity: 0 }}>
            <text x="14" y="34" fontSize="14" fill="#a94b57" fontWeight="700">♪</text>
            <text x="102" y="26" fontSize="15" fill="#8f5a38" fontWeight="700">♫</text>
            <text x="108" y="64" fontSize="12" fill="#c77a52" fontWeight="700">♪</text>
          </g>

          {/* Victory Pose Stars (during Pose phase) */}
          <g ref={refs.poseStarsRef} style={{ opacity: 0 }}>
            <path d="M22 24 L24 30 L30 32 L24 34 L22 40 L20 34 L14 32 L20 30 Z" fill="#e19e49" />
            <path d="M106 18 L107.5 22.5 L112 24 L107.5 25.5 L106 30 L104.5 25.5 L100 24 L104.5 22.5 Z" fill="#d97b84" />
            <circle cx="30" cy="58" r="2.5" fill="#e19e49" />
          </g>
        </g>
      </svg>
    </div>
  );
}
