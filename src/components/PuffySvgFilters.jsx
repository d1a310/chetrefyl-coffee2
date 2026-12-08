import React from 'react';

/**
 * Studio 3D Pillow / Inflated Balloon Typography SVG Lighting Filters.
 * Gives the giant background "CHETREFYL ROASTERY" (cream) and "CHETREFYL" (mocha)
 * authentic rounded 3D specular domes & soft ambient extrusion shadows.
 */
export default function PuffySvgFilters() {
  return (
    <svg
      width="0"
      height="0"
      style={{ position: 'absolute', pointerEvents: 'none' }}
      aria-hidden="true"
    >
      <defs>
        {/* Cream 3D Puffy Filter for Hero "CHETREFYL ROASTERY" */}
        <filter id="puffy-cream-3d" x="-15%" y="-15%" width="130%" height="135%">
          <feGaussianBlur in="SourceAlpha" stdDeviation="6.5" result="pillowBlur" />
          <feSpecularLighting
            in="pillowBlur"
            surfaceScale="11"
            specularConstant="0.62"
            specularExponent="26"
            lightingColor="#fffaf4"
            result="specOut"
          >
            <fePointLight x="-260" y="-320" z="420" />
          </feSpecularLighting>
          <feComposite
            in="specOut"
            in2="SourceAlpha"
            operator="in"
            result="specClipped"
          />
          <feGaussianBlur in="SourceAlpha" stdDeviation="4" result="innerShadeBlur" />
          <feOffset in="innerShadeBlur" dx="0" dy="-4" result="innerShadeOffset" />
          <feComposite
            in="SourceGraphic"
            in2="specClipped"
            operator="arithmetic"
            k1="0"
            k2="1"
            k3="0.75"
            k4="0"
            result="litText"
          />
          <feDropShadow
            in="litText"
            dx="0"
            dy="10"
            stdDeviation="7"
            floodColor="#200d04"
            floodOpacity="0.52"
          />
        </filter>

        {/* Mocha 3D Puffy Filter for Section 03 "CHETREFYL" on Cream Backdrop */}
        <filter id="puffy-mocha-3d" x="-15%" y="-15%" width="130%" height="135%">
          <feGaussianBlur in="SourceAlpha" stdDeviation="6.5" result="pillowBlurM" />
          <feSpecularLighting
            in="pillowBlurM"
            surfaceScale="12"
            specularConstant="0.55"
            specularExponent="24"
            lightingColor="#ffe5cc"
            result="specOutM"
          >
            <fePointLight x="-200" y="-340" z="440" />
          </feSpecularLighting>
          <feComposite
            in="specOutM"
            in2="SourceAlpha"
            operator="in"
            result="specClippedM"
          />
          <feComposite
            in="SourceGraphic"
            in2="specClippedM"
            operator="arithmetic"
            k1="0"
            k2="1"
            k3="0.65"
            k4="0"
            result="litMocha"
          />
          <feDropShadow
            in="litMocha"
            dx="0"
            dy="12"
            stdDeviation="9"
            floodColor="#3b1d0b"
            floodOpacity="0.28"
          />
        </filter>
      </defs>
    </svg>
  );
}
