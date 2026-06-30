import React from 'react';
import { motion } from 'motion/react';
import { DinoBreed, BackpackColor } from '../types';

interface DinoVectorProps {
  breed: DinoBreed;
  backpackColor: BackpackColor;
  action: 'chirp' | 'squeak' | 'sneeze' | 'splash' | 'crunch' | 'draw' | 'laugh' | 'win' | 'hug' | 'idle';
  className?: string;
}

export default function DinoVector({ breed, backpackColor, action, className = "" }: DinoVectorProps) {
  // Map backpack color string to hex color codes
  const backpackColors: Record<BackpackColor, string> = {
    Red: '#EF4444',
    Green: '#10B981',
    Blue: '#3B82F6',
    Yellow: '#FBBF24',
    Pink: '#EC4899',
    Purple: '#8B5CF6'
  };

  const backpackHex = backpackColors[backpackColor] || '#EF4444';

  // Base dino skin colors depending on breed
  const skinColors: Record<DinoBreed, { primary: string; secondary: string; belly: string }> = {
    'T-Rex': { primary: '#4ADE80', secondary: '#22C55E', belly: '#DCFCE7' }, // Friendly green
    'Triceratops': { primary: '#60A5FA', secondary: '#2563EB', belly: '#DBEAFE' }, // Oceanic blue
    'Brachiosaurus': { primary: '#FB7185', secondary: '#E11D48', belly: '#FFE4E6' }, // Warm pink/orange
    'Stegosaurus': { primary: '#FBBF24', secondary: '#D97706', belly: '#FEF3C7' }, // Sunny yellow
    'Velociraptor': { primary: '#A78BFA', secondary: '#7C3AED', belly: '#F3E8FF' } // Purple speedster
  };

  const skin = skinColors[breed] || skinColors['T-Rex'];

  // Define framer motion animations for different actions
  const getAnimationProps = () => {
    switch (action) {
      case 'chirp':
        return {
          animate: { y: [0, -10, 0, -10, 0], rotate: [0, 5, -5, 5, 0] },
          transition: { duration: 1.5, repeat: Infinity, ease: "easeInOut" }
        };
      case 'squeak':
        return {
          animate: { scaleX: [1, 0.7, 1.2, 0.8, 1], scaleY: [1, 1.3, 0.8, 1.1, 1] },
          transition: { duration: 2, repeat: Infinity, ease: "easeInOut" }
        };
      case 'sneeze':
        return {
          animate: { 
            scale: [1, 1.05, 0.9, 1.3, 0.95, 1], 
            rotate: [0, -5, -8, 15, -2, 0] 
          },
          transition: { duration: 2.2, repeat: Infinity, times: [0, 0.3, 0.5, 0.6, 0.8, 1] }
        };
      case 'splash':
        return {
          animate: { y: [0, -15, 5, -5, 0], scaleY: [1, 1.1, 0.9, 1.05, 1] },
          transition: { duration: 1.8, repeat: Infinity }
        };
      case 'crunch':
        return {
          animate: { rotate: [0, -3, 3, -3, 0], scaleY: [1, 0.95, 1.02, 0.97, 1] },
          transition: { duration: 0.8, repeat: Infinity, ease: "linear" }
        };
      case 'draw':
        return {
          animate: { x: [0, 15, -10, 15, 0], y: [0, -5, 5, -5, 0] },
          transition: { duration: 2, repeat: Infinity }
        };
      case 'laugh':
        return {
          animate: { y: [0, -12, 0, -12, 0], scaleY: [1, 1.1, 0.95, 1.1, 1] },
          transition: { duration: 1, repeat: Infinity }
        };
      case 'win':
        return {
          animate: { scale: [1, 1.12, 1, 1.12, 1], rotate: [0, 360, 360, 0] },
          transition: { duration: 3, repeat: Infinity, times: [0, 0.25, 0.5, 0.75, 1] }
        };
      case 'hug':
        return {
          animate: { scale: [1, 1.05, 1], rotate: [0, 3, -3, 0] },
          transition: { duration: 2, repeat: Infinity, ease: "easeInOut" }
        };
      default:
        return {
          animate: { y: [0, -4, 0] },
          transition: { duration: 2.5, repeat: Infinity, ease: "easeInOut" }
        };
    }
  };

  const anim = getAnimationProps();

  return (
    <div className={`relative flex items-center justify-center w-full h-full ${className}`}>
      {/* Background glowing aura based on action */}
      <motion.div 
        className="absolute w-44 h-44 rounded-full blur-3xl opacity-30 pointer-events-none"
        style={{
          backgroundColor: action === 'win' ? '#F59E0B' : action === 'sneeze' ? '#A78BFA' : action === 'splash' ? '#3B82F6' : skin.primary
        }}
        animate={{ scale: [1, 1.2, 1] }}
        transition={{ duration: 3, repeat: Infinity }}
      />

      <motion.svg
        viewBox="0 0 200 200"
        className="w-48 h-48 drop-shadow-xl"
        {...anim}
      >
        {/* SNEEZE EFFECT (wind/snot particles) */}
        {action === 'sneeze' && (
          <g>
            <motion.circle cx="70" cy="115" r="4" fill="#A7F3D0" animate={{ x: [0, -50], y: [0, 20], opacity: [1, 0] }} transition={{ duration: 1.1, repeat: Infinity }} />
            <motion.circle cx="70" cy="120" r="5" fill="#A7F3D0" animate={{ x: [0, -60], y: [0, 40], opacity: [1, 0] }} transition={{ duration: 0.9, repeat: Infinity }} />
            <motion.circle cx="75" cy="110" r="3" fill="#A7F3D0" animate={{ x: [0, -40], y: [0, -10], opacity: [1, 0] }} transition={{ duration: 1.3, repeat: Infinity }} />
          </g>
        )}

        {/* SPLASH WATER DRIPS */}
        {action === 'splash' && (
          <g>
            <motion.path d="M 50,150 Q 30,120 20,130 Q 30,150 50,150" fill="#60A5FA" animate={{ y: [0, -20, 10], opacity: [0, 1, 0] }} transition={{ duration: 1.2, repeat: Infinity }} />
            <motion.path d="M 150,150 Q 170,120 180,130 Q 170,150 150,150" fill="#60A5FA" animate={{ y: [0, -25, 5], opacity: [0, 1, 0] }} transition={{ duration: 1, repeat: Infinity }} />
            <motion.circle cx="100" cy="50" r="5" fill="#93C5FD" animate={{ y: [0, -30], scale: [1, 1.5], opacity: [1, 0] }} transition={{ duration: 0.8, repeat: Infinity }} />
          </g>
        )}

        {/* CHALK DUST PARTICLES */}
        {action === 'crunch' && (
          <g>
            <motion.circle cx="110" cy="120" r="3" fill="#FFFFFF" animate={{ x: [0, 20], y: [0, 20], opacity: [1, 0] }} transition={{ duration: 0.5, repeat: Infinity }} />
            <motion.circle cx="90" cy="125" r="4" fill="#FFFFFF" animate={{ x: [0, -20], y: [0, 25], opacity: [1, 0] }} transition={{ duration: 0.6, repeat: Infinity }} />
          </g>
        )}

        {/* WINNING STARS */}
        {action === 'win' && (
          <g>
            <motion.polygon points="100,20 105,35 120,35 107,45 112,60 100,50 88,60 93,45 80,35 95,35" fill="#FBBF24" animate={{ scale: [0.5, 1.2, 0.5], rotate: [0, 180, 360] }} transition={{ duration: 2, repeat: Infinity }} />
            <motion.polygon points="30,60 33,70 43,70 35,76 38,86 30,80 22,86 25,76 17,70 27,70" fill="#FBBF24" animate={{ scale: [0.4, 1, 0.4], y: [0, -10, 0] }} transition={{ duration: 1.5, repeat: Infinity }} />
            <motion.polygon points="170,70 173,80 183,80 175,86 178,96 170,90 162,96 165,86 157,80 167,80" fill="#FBBF24" animate={{ scale: [0.3, 0.9, 0.3], y: [0, -15, 0] }} transition={{ duration: 1.7, repeat: Infinity }} />
          </g>
        )}

        {/* HUG HEARTS */}
        {action === 'hug' && (
          <g>
            <motion.path d="M 100,40 C 90,20 70,25 70,45 C 70,65 100,85 100,85 C 100,85 130,65 130,45 C 130,25 110,20 100,40" fill="#EF4444" animate={{ scale: [0.5, 0.9, 0.5], y: [0, -15], opacity: [1, 0.4, 0] }} transition={{ duration: 2, repeat: Infinity }} />
            <motion.path d="M 40,80 C 35,70 20,72 20,85 C 20,95 40,110 40,110 C 40,110 60,95 60,85 C 60,72 45,70 40,80" fill="#EC4899" animate={{ scale: [0.4, 0.8, 0.4], y: [5, -10], opacity: [0, 1, 0] }} transition={{ duration: 1.6, repeat: Infinity, delay: 0.4 }} />
            <motion.path d="M 160,80 C 155,70 140,72 140,85 C 140,95 160,110 160,110 C 160,110 180,95 180,85 C 180,72 165,70 160,80" fill="#EC4899" animate={{ scale: [0.4, 0.8, 0.4], y: [5, -10], opacity: [0, 1, 0] }} transition={{ duration: 1.8, repeat: Infinity, delay: 0.8 }} />
          </g>
        )}

        {/* TAIL (Customized layout based on breed) */}
        <path
          d={breed === 'T-Rex' 
            ? "M 140,140 Q 185,130 190,105 Q 165,115 140,135 Z" // Thick strong tail
            : breed === 'Stegosaurus'
            ? "M 140,140 Q 180,120 185,95 Q 160,110 140,135 Z" // Pointy tail
            : "M 140,140 Q 175,145 180,120 Q 155,120 140,135 Z"
          }
          fill={skin.primary}
        />

        {/* STEGOSAURUS PLATES / TAIL SPIKES */}
        {breed === 'Stegosaurus' && (
          <g fill="#EF4444">
            {/* Plates on back */}
            <polygon points="120,65 130,45 140,60" />
            <polygon points="140,80 155,60 160,80" />
            <polygon points="155,100 175,85 170,105" />
            {/* Tail spikes */}
            <line x1="180" y1="95" x2="195" y2="85" stroke="#E2E8F0" strokeWidth="4" />
            <line x1="183" y1="102" x2="200" y2="100" stroke="#E2E8F0" strokeWidth="4" />
          </g>
        )}

        {/* BACKPACK */}
        <rect
          x="125"
          y="90"
          width="35"
          height="40"
          rx="10"
          fill={backpackHex}
          stroke="#1E293B"
          strokeWidth="3"
        />
        {/* Backpack pocket */}
        <rect
          x="132"
          y="105"
          width="21"
          height="18"
          rx="5"
          fill="#FFFFFF"
          opacity="0.25"
        />
        {/* Backpack straps */}
        <path d="M 125,95 C 115,95 115,115 125,120" stroke="#1E293B" strokeWidth="4" fill="none" />
        <path d="M 125,100 C 118,100 118,112 125,115" stroke={backpackHex} strokeWidth="2.5" fill="none" />

        {/* DINO BODY */}
        <ellipse
          cx="100"
          cy="125"
          rx="45"
          ry="35"
          fill={skin.primary}
          stroke="#1E293B"
          strokeWidth="3"
        />

        {/* DINO BELLY PATCH */}
        <ellipse
          cx="90"
          cy="128"
          rx="25"
          ry="20"
          fill={skin.belly}
        />

        {/* BRACHIOSAURUS LONG NECK */}
        {breed === 'Brachiosaurus' && (
          <path
            d="M 65,110 Q 55,60 60,35 Q 75,35 80,110 Z"
            fill={skin.primary}
            stroke="#1E293B"
            strokeWidth="3"
          />
        )}

        {/* DINO HEAD (Customized by breed) */}
        <g>
          {breed === 'Brachiosaurus' ? (
            // Brachiosaurus head (high up)
            <g>
              <ellipse cx="55" cy="35" rx="20" ry="14" fill={skin.primary} stroke="#1E293B" strokeWidth="3" />
              {/* Eye */}
              <circle cx="48" cy="32" r="4.5" fill="#1E293B" />
              <circle cx="46.5" cy="30.5" r="1.5" fill="#FFFFFF" />
              {/* Mouth */}
              <path d="M 38,38 Q 48,43 55,38" stroke="#1E293B" strokeWidth="2.5" fill="none" />
            </g>
          ) : (
            // Standard / Big heads (T-Rex, Triceratops, Raptor, Stego)
            <g>
              {/* Head Base */}
              <rect
                x="45"
                y="55"
                width="65"
                height="55"
                rx="22"
                fill={skin.primary}
                stroke="#1E293B"
                strokeWidth="3"
              />

              {/* TRICERATOPS FRIL & HORNS */}
              {breed === 'Triceratops' && (
                <g>
                  {/* Head shield / frill */}
                  <path
                    d="M 115,75 Q 125,45 105,35 Q 85,25 75,55 Z"
                    fill={skin.secondary}
                    stroke="#1E293B"
                    strokeWidth="3.5"
                  />
                  {/* Spikes on shield */}
                  <circle cx="113" cy="53" r="4" fill="#FDE047" />
                  <circle cx="120" cy="65" r="4" fill="#FDE047" />
                  <circle cx="98" cy="33" r="4" fill="#FDE047" />

                  {/* 3 Horns */}
                  {/* Horn 1 (above eye L) */}
                  <polygon points="58,58 43,40 53,53" fill="#E2E8F0" stroke="#1E293B" strokeWidth="2.5" />
                  {/* Horn 2 (above eye R) */}
                  <polygon points="78,58 70,38 75,53" fill="#E2E8F0" stroke="#1E293B" strokeWidth="2.5" />
                  {/* Nose Horn */}
                  <polygon points="45,82 30,82 43,87" fill="#E2E8F0" stroke="#1E293B" strokeWidth="2.5" />
                </g>
              )}

              {/* CUTE SPARKLING EYES (Depends on Action) */}
              <g>
                {action === 'sneeze' ? (
                  // Closed squeezed eyes "X X"
                  <g stroke="#1E293B" strokeWidth="4" strokeLinecap="round">
                    <line x1="60" y1="70" x2="70" y2="80" />
                    <line x1="70" y1="70" x2="60" y2="80" />
                    <line x1="85" y1="70" x2="95" y2="80" />
                    <line x1="95" y1="70" x2="85" y2="80" />
                  </g>
                ) : action === 'laugh' ? (
                  // Happy curved arc eyes "^ ^"
                  <g stroke="#1E293B" strokeWidth="4.5" strokeLinecap="round" fill="none">
                    <path d="M 58,80 Q 65,70 72,80" />
                    <path d="M 83,80 Q 90,70 97,80" />
                  </g>
                ) : action === 'crunch' ? (
                  // Crazy munching asymmetric eyes
                  <g>
                    <circle cx="65" cy="76" r="6" fill="#1E293B" />
                    <circle cx="63.5" cy="74.5" r="2" fill="#FFFFFF" />
                    <circle cx="88" cy="74" r="9" fill="#1E293B" />
                    <circle cx="86" cy="71" r="3" fill="#FFFFFF" />
                  </g>
                ) : (
                  // Default giant sparkling baby eyes
                  <g>
                    <circle cx="65" cy="76" r="8" fill="#1E293B" />
                    <circle cx="62" cy="73" r="3" fill="#FFFFFF" />
                    <circle cx="67.5" cy="78.5" r="1.2" fill="#FFFFFF" />

                    <circle cx="90" cy="76" r="8" fill="#1E293B" />
                    <circle cx="87" cy="73" r="3" fill="#FFFFFF" />
                    <circle cx="92.5" cy="78.5" r="1.2" fill="#FFFFFF" />
                  </g>
                )}
              </g>

              {/* ROSY BLUSH CHEEKS */}
              <ellipse cx="54" cy="88" rx="5" ry="3" fill="#FB7185" opacity="0.6" />
              <ellipse cx="101" cy="88" rx="5" ry="3" fill="#FB7185" opacity="0.6" />

              {/* MOUTH & TEETH */}
              <g>
                {action === 'crunch' ? (
                  // Chewing mouth
                  <path d="M 65,95 Q 78,105 91,95 Z" fill="#EF4444" stroke="#1E293B" strokeWidth="2.5" />
                ) : action === 'laugh' ? (
                  // Huge wide open happy mouth with cute tongue
                  <g>
                    <path d="M 62,94 Q 78,118 94,94 Z" fill="#EF4444" stroke="#1E293B" strokeWidth="2.5" />
                    <path d="M 68,103 Q 78,110 88,103 Q 78,118 68,103" fill="#F472B6" />
                  </g>
                ) : action === 'sneeze' ? (
                  // Open sneezing mouth
                  <path d="M 68,96 Q 78,108 88,96" fill="#1E293B" stroke="#1E293B" strokeWidth="3" strokeLinecap="round" />
                ) : (
                  // Sweet happy smile
                  <path d="M 65,93 Q 78,101 91,93" stroke="#1E293B" strokeWidth="3" strokeLinecap="round" fill="none" />
                )}
              </g>

              {/* T-REX TEETH (If breed is T-Rex) */}
              {breed === 'T-Rex' && action !== 'idle' && (
                <g fill="#FFFFFF">
                  <polygon points="68,93 72,97 76,93" />
                  <polygon points="80,93 84,97 88,93" />
                </g>
              )}
            </g>
          )}
        </g>

        {/* LEGS / FEET */}
        <g fill={skin.primary} stroke="#1E293B" strokeWidth="3">
          {/* Left Foot */}
          <rect
            x="70"
            y="150"
            width="22"
            height="18"
            rx="5"
            transform="rotate(0)"
          />
          {/* Right Foot */}
          <rect
            x="108"
            y="150"
            width="22"
            height="18"
            rx="5"
            transform="rotate(0)"
          />
        </g>
        {/* Toe Nails (white) */}
        <g fill="#F1F5F9">
          <circle cx="76" cy="162" r="2.5" />
          <circle cx="81" cy="162" r="2.5" />
          <circle cx="86" cy="162" r="2.5" />

          <circle cx="114" cy="162" r="2.5" />
          <circle cx="119" cy="162" r="2.5" />
          <circle cx="124" cy="162" r="2.5" />
        </g>

        {/* TINY HANDS (Customized by breed) */}
        {breed === 'T-Rex' ? (
          // Tiny silly T-Rex arms
          <g fill={skin.primary} stroke="#1E293B" strokeWidth="2.5">
            <path d="M 65,122 C 55,122 50,130 55,133" />
            <path d="M 120,122 C 130,122 135,130 130,133" />
          </g>
        ) : (
          // Standard cute chubby hands
          <g fill={skin.primary} stroke="#1E293B" strokeWidth="3">
            <circle cx="60" cy="132" r="10" />
            <circle cx="125" cy="132" r="10" />
          </g>
        )}
      </motion.svg>
    </div>
  );
}
