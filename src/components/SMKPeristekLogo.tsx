import React from 'react';

interface LogoProps {
  className?: string;
  width?: number;
  height?: number;
}

export default function SMKPeristekLogo({ className = '', width = 120, height = 120 }: LogoProps) {
  return (
    <svg
      id="smk-peristek-logo-svg"
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 400 400"
      className={className}
      width={width}
      height={height}
      style={{ display: 'block' }}
    >
      {/* Background/Shield Shadow style */}
      <defs>
        <filter id="shieldShadow" x="-10%" y="-10%" width="120%" height="120%">
          <feDropShadow dx="0" dy="8" stdDeviation="6" floodOpacity="0.15" />
        </filter>
        <linearGradient id="shieldGrad" x1="0%" y1="0%" x2="0%" y2="100%">
          <feComponentTransfer />
          <stop offset="0%" stopColor="#10a342" />
          <stop offset="100%" stopColor="#0a692a" />
        </linearGradient>
        <path
          id="textCurvePath"
          d="M 60 145 A 145 145 0 0 1 340 145"
          fill="none"
        />
      </defs>

      {/* Main Shield Shape */}
      <g filter="url(#shieldShadow)">
        {/* Outer White/Black Contour border */}
        <path
          d="M 200,30 
             C 270,30 350,50 350,110 
             C 350,220 280,310 200,375 
             C 120,310 50,220 50,110 
             C 50,50 130,30 200,30 Z"
          fill="url(#shieldGrad)"
          stroke="#FFFFFF"
          strokeWidth="6"
          strokeLinejoin="round"
        />
        <path
          d="M 200,35 
             C 266,35 342,54 342,110 
             C 342,216 275,304 200,367 
             C 125,304 58,216 58,110 
             C 58,54 134,35 200,35 Z"
          fill="none"
          stroke="#000000"
          strokeWidth="2"
          strokeLinejoin="round"
        />
      </g>

      {/* Curved Text "SEKOLAH MENENGAH KEJURUAN" */}
      <text fill="#ffffff" fontSize="15" fontWeight="900" fontFamily="sans-serif" letterSpacing="2.8">
        <textPath href="#textCurvePath" startOffset="50%" textAnchor="middle">
          SEKOLAH MENENGAH KEJURUAN
        </textPath>
      </text>

      {/* Arc of 5 Golden Stars (Top) */}
      <g fill="#FFD700" stroke="#000" strokeWidth="0.5">
        {/* Star Center */}
        <polygon points="200,105 203,114 212,114 205,120 207,129 200,123 193,129 195,120 188,114 197,114" />
        {/* Star Top-Left */}
        <polygon points="152,115 155,124 164,124 157,130 159,139 152,133 145,139 147,130 140,124 149,124" />
        {/* Star Top-Right */}
        <polygon points="248,115 251,124 260,124 253,130 255,139 248,133 241,139 243,130 236,124 245,124" />
        {/* Star Left */}
        <polygon points="112,141 115,150 124,150 117,156 119,165 112,159 105,165 107,156 100,150 109,150" />
        {/* Star Right */}
        <polygon points="288,141 291,150 300,150 293,156 295,165 288,159 281,165 283,156 276,150 285,150" />
      </g>

      {/* World Globe Assembly */}
      <g transform="translate(200, 203)">
        {/* Globe Base Sphere */}
        <circle cx="0" cy="-22" r="48" fill="#ffffff" stroke="#000000" strokeWidth="2.5" />
        
        {/* Latitude lines */}
        <path d="M -48,-22 L 48,-22" stroke="#64748B" strokeWidth="1" />
        <path d="M -42,-37 C -20,-28 20,-28 42,-37" fill="none" stroke="#64748B" strokeWidth="1" />
        <path d="M -42,-7 C -20,-16 20,-16 42,-7" fill="none" stroke="#64748B" strokeWidth="1" />
        
        {/* Longitude lines */}
        <path d="M 0,-70 A 48,48 0 0,0 0,26" fill="none" stroke="#64748B" strokeWidth="1" />
        <path d="M 0,-70 A 48,48 0 0,1 0,26" fill="none" stroke="#64748B" strokeWidth="1" />
        <path d="M 0,-70 B 30,30 0" fill="none" stroke="#64748B" strokeWidth="1" />
        <path d="M 0,-70 A 24,48 0 0,0 0,26" fill="none" stroke="#64748B" strokeWidth="1" />
        <path d="M 0,-70 A 24,48 0 0,1 0,26" fill="none" stroke="#64748B" strokeWidth="1" />

        {/* Map of Indonesia (Minimalist silhouette) */}
        <path 
          d="M -35,-28 L -30,-26 L -25,-29 M -22,-24 L -15,-22 M -10,-24 L -3,-24 L 3,-23 M 8,-26 L 15,-27 L 22,-25 M 26,-28 L 34,-24" 
          stroke="#334155" 
          strokeWidth="3.5" 
          strokeLinecap="round" 
          fill="none" 
        />
        <path 
          d="M -23,-16 L -16,-17 M -5,-16 L 2,-18 M 12,-18 L 19,-17" 
          stroke="#334155" 
          strokeWidth="2.5" 
          strokeLinecap="round" 
          fill="none" 
        />
      </g>

      {/* Styled Black wings on top left & right of globe */}
      <g fill="#1e1b18" stroke="#000" strokeWidth="1" strokeLinejoin="round">
        {/* Left Wing */}
        <path d="M 152,152 
                 C 100,165 80,215 125,270
                 C 135,250 145,240 152,238
                 C 138,232 128,212 148,198
                 C 142,192 135,178 152,171 Z" />
        {/* Right Wing */}
        <path d="M 248,152 
                 C 300,165 320,215 275,270
                 C 265,250 255,240 248,238
                 C 262,232 272,212 252,198
                 C 258,192 265,178 248,171 Z" />
      </g>

      {/* Open book at the center below the globe */}
      <g transform="translate(200, 235)">
        {/* Ribbon/Pages */}
        <path 
          d="M -50,5 C -25,-12 0,0 0,0 C 0,0 25,-12 50,5 L 45,22 C 20,4 0,12 0,12 C 0,12 -20,4 -45,22 Z" 
          fill="#FFFFFF" 
          stroke="#000000" 
          strokeWidth="2.5" 
          strokeLinejoin="round" 
        />
        {/* Separator Book binding */}
        <line x1="0" y1="2" x2="0" y2="12" stroke="#000" strokeWidth="2" />
        <path d="M -38,9 C -19,-3 -2,4 -2,4" fill="none" stroke="#94a3b8" strokeWidth="1" />
        <path d="M 38,9 C 19,-3 2,4 2,4" fill="none" stroke="#94a3b8" strokeWidth="1" />
      </g>

      {/* The Central Pencil representing Education / Science */}
      <g transform="translate(200, 215)">
        {/* Pencil body */}
        <rect x="-7" y="-60" width="14" height="48" fill="#FFCC00" stroke="#000000" strokeWidth="2.5" />
        <line x1="0" y1="-60" x2="0" y2="-12" stroke="#d97706" strokeWidth="1.5" />
        
        {/* Pencil Tip (Cone) */}
        <polygon points="-7,-60 7,-60 0,-78" fill="#FFEBB3" stroke="#000000" strokeWidth="2" strokeLinejoin="round" />
        {/* Pencil lead tip */}
        <polygon points="-2.5,-67 2.5,-67 0,-78" fill="#1E293B" />
        
        {/* Pencil eraser metallic ring */}
        <rect x="-7" y="-12" width="14" height="6" fill="#A1A1AA" stroke="#000" strokeWidth="1.5" />
        {/* Eraser */}
        <rect x="-7" y="-6" width="14" height="6" fill="#F472B6" stroke="#000" strokeWidth="1.5" />
      </g>

      {/* 4 Golden Stars below the wings/book */}
      <g fill="#FFD700" stroke="#000" strokeWidth="0.5" transform="translate(200, 282)">
        <polygon points="-54,0 -52,6 -45,6 -50,10 -48,16 -54,12 -60,16 -58,10 -63,6 -56,6" />
        <polygon points="-18,4 -16,10 -9,10 -14,14 -12,20 -18,16 -24,20 -22,14 -27,10 -20,10" />
        <polygon points="18,4 20,10 27,10 22,14 24,20 18,16 12,20 14,14 9,10 16,10" />
        <polygon points="54,0 56,6 63,6 58,10 60,16 54,12 48,16 50,10 45,6 52,6" />
      </g>

      {/* Dynamic Ribbon Banner "SMK PERISTEK" */}
      <g transform="translate(200, 312)">
        {/* Ribbon curves shadow/backs */}
        <path d="M -115,10 L -95,-10 L -95,20 Z" fill="#b5c4ad" stroke="#000" strokeWidth="1.5" />
        <path d="M 115,10 L 95,-10 L 95,20 Z" fill="#b5c4ad" stroke="#000" strokeWidth="1.5" />
        
        <path d="M -115,10 L -130,-5 L -95,-10 L -95,15 L -130,20 Z" fill="#e2e8f0" stroke="#000000" strokeWidth="2" />
        <path d="M 115,10 L 130,-5 L 95,-10 L 95,15 L 130,20 Z" fill="#e2e8f0" stroke="#000000" strokeWidth="2" />

        {/* Ribbon main face */}
        <path 
          d="M -100,-10 
             C -50,3 50,3 100,-10 
             L 90,20 
             C 45,33 -45,33 -90,20 Z" 
          fill="#FFFFFF" 
          stroke="#000000" 
          strokeWidth="3" 
          strokeLinejoin="round" 
        />
        
        {/* Text inside banner */}
        <text 
          x="0" 
          y="11" 
          textAnchor="middle" 
          fill="#000000" 
          fontSize="17" 
          fontWeight="900" 
          fontFamily="sans-serif"
          letterSpacing="1.2"
        >
          SMK PERISTEK
        </text>
      </g>

      {/* Reg wilayah: "KAB. TEGAL" text */}
      <text 
        x="200" 
        y="360" 
        textAnchor="middle" 
        fill="#FFFFFF" 
        fontSize="14" 
        fontWeight="800" 
        fontFamily="sans-serif"
        letterSpacing="2.5"
      >
        KAB. TEGAL
      </text>
    </svg>
  );
}
