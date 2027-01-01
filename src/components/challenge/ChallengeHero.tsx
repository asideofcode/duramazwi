'use client';

import SpeechBubble from './SpeechBubble';
import Character1 from '@/assets/characters/group-5.svg';
import Character2 from '@/assets/characters/group-4.svg';
import Character3 from '@/assets/characters/group-7.svg';
import Character4 from '@/assets/characters/group-6.svg';
import Character5 from '@/assets/characters/group-8.svg';
import Character6 from '@/assets/characters/group-9.svg';
import Character7 from '@/assets/characters/group-10.svg';
import Character8 from '@/assets/characters/group-11.svg';

/** Character variation options (1-8) */
export type CharacterVariation = 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8;

/**
 * Randomly select a character variation (1-8)
 * Use this in useState to ensure stable character across re-renders
 */
export function randomiseCharacter(): CharacterVariation {
  return (Math.floor(Math.random() * 8) + 1) as CharacterVariation;
}

interface ChallengeHeroProps {
  /** The question/prompt to display in the speech bubble */
  question: string;
  /** Character variation to display (1-8) */
  characterVariation?: CharacterVariation;
  /** Optional subtitle or context (e.g., difficulty, points) */
  subtitle?: string;
  /** Gap between character and speech bubble (Tailwind spacing: 1-12) */
  gap?: number;
}

/**
 * Standardized hero section for all challenge types
 * Shows character + speech bubble with the question
 */
export default function ChallengeHero({ 
  question, 
  characterVariation = 1, 
  subtitle, 
  gap = 0,
}: ChallengeHeroProps) {
  // Map character variations to SVG components
  const characterComponents = {
    1: Character1,
    2: Character2,
    3: Character3,
    4: Character4,
    5: Character5,
    6: Character6,
    7: Character7,
    8: Character8,
  };

  // Get the selected character component
  const CharacterComponent = characterComponents[characterVariation];

  // Map gap number to Tailwind class
  const gapClass = `gap-${gap}`;

  return (
    <div className="mb-4 sm:mb-6">
      {/* Character and speech bubble - horizontal layout */}
      <div className={`mb-2 flex items-start ${gapClass} sm:mb-3`}>
        <div className="h-20 w-20 flex-shrink-0 sm:h-24 sm:w-24">
          <CharacterComponent 
            width="100%"
            height="100%"
            className="w-full h-full"
            aria-label="Character"
          />
        </div>
        
        <div
          className="min-w-0 flex-1 sm:translate-x-[-12px] sm:translate-y-3"
        >
          <SpeechBubble text={question} />
        </div>
      </div>

      {/* Subtitle if provided */}
      {subtitle && (
        <p className="text-sm text-[var(--color-muted)] text-center">
          {subtitle}
        </p>
      )}
    </div>
  );
}
