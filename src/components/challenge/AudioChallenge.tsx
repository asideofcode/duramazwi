'use client';

import { useState, useRef, useEffect } from 'react';
import { Challenge } from '@/types/challenge';
import { useSoundEffects } from '@/hooks/useSoundEffects';
import { useAudioPreload } from '@/hooks/useAudioPreload';
import AudioPlayerWithProgress from '@/components/AudioPlayerWithProgress';

interface AudioChallengeProps {
  challenge: Challenge;
  onComplete: (userAnswer: string, isCorrect: boolean) => void;
  onAnswerChecked?: (isCorrect: boolean) => void;
}

export default function AudioChallenge({ challenge, onComplete, onAnswerChecked }: AudioChallengeProps) {
  const [selectedAnswer, setSelectedAnswer] = useState<string | null>(null);
  const [showResult, setShowResult] = useState(false);
  const [isCorrect, setIsCorrect] = useState(false);
  const { playSound } = useSoundEffects();
  const resultRef = useRef<HTMLDivElement>(null);
  
  // Preload the challenge audio
  const audioPreload = useAudioPreload(challenge.audioUrl || '');

  // Scroll continue button into view when result is shown
  useEffect(() => {
    if (showResult && resultRef.current) {
      setTimeout(() => {
        resultRef.current?.scrollIntoView({
          behavior: 'smooth',
          block: 'nearest'
        });
      }, 100);
    }
  }, [showResult]);

  const handleAnswerSelect = (answer: string) => {
    if (showResult) return;
    setSelectedAnswer(answer);
  };

  const handleCheck = () => {
    if (!selectedAnswer || showResult) return;
    
    const correct = selectedAnswer === challenge.correctAnswer;
    setIsCorrect(correct);
    setShowResult(true);
    
    // Notify parent that answer has been checked
    onAnswerChecked?.(correct);
    
    // Play sound effect with slight delay for better UX
    setTimeout(() => {
      playSound(correct ? 'correct' : 'incorrect');
    }, 300);
  };

  const handleContinue = () => {
    if (selectedAnswer) {
      onComplete(selectedAnswer, isCorrect);
    }
  };

  return (
    <div className="theme-card scroll-mt-24 rounded-lg p-4 sm:p-5">
      {/* Question */}
      <div className="mb-4 text-center">
        <h2 className="mb-2 text-xl font-bold text-[var(--color-primary)] sm:text-2xl">
          {challenge.question}
        </h2>
      </div>

      {/* Audio Player */}
      <div className="mb-3 flex flex-col items-center gap-1">
        <AudioPlayerWithProgress src={audioPreload} />
        <p className="text-sm font-medium text-[var(--color-muted)]">
          {audioPreload.loadState === 'loading'
            ? 'Loading recording…'
            : audioPreload.loadState === 'error'
              ? 'Recording unavailable'
              : 'Play the recording'}
        </p>
      </div>

      {/* Options */}
      <fieldset className="mb-3 pb-2 sm:mb-4">
        <legend className="sr-only">Choose the correct answer</legend>
      <div className="grid grid-cols-1 gap-2" role="radiogroup" aria-label="Choose the correct answer">
        {challenge.options?.map((option, index) => {
          let buttonClass = "w-full px-3 py-3 text-left rounded-lg border-2 transition-colors duration-200 touch-manipulation select-none sm:px-4 ";
          
          if (!showResult) {
            buttonClass += selectedAnswer === option
              ? "theme-option-selected"
              : "theme-option";
          } else if (option === challenge.correctAnswer) {
            buttonClass += "theme-option-correct";
          } else if (option === selectedAnswer && !isCorrect) {
            buttonClass += "theme-option-incorrect";
          } else {
            buttonClass += "theme-option-disabled";
          }

          return (
            <button
              key={index}
              onClick={() => handleAnswerSelect(option)}
              disabled={showResult}
              className={buttonClass}
              role="radio"
              aria-checked={selectedAnswer === option}
              aria-label={`Option ${String.fromCharCode(65 + index)}: ${option}`}
            >
              <div className="flex items-center">
                <div className="mr-4 flex h-8 w-8 items-center justify-center rounded-full border-2 border-current text-sm font-bold">
                  {String.fromCharCode(65 + index)}
                </div>
                <span className="flex-1 text-lg font-medium">{option}</span>
                <div className="ml-auto flex h-6 w-6 items-center justify-center">
                  {showResult && option === challenge.correctAnswer && (
                    <svg className="h-6 w-6 text-[var(--color-primary)]" fill="currentColor" viewBox="0 0 20 20" aria-label="Correct answer">
                      <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                    </svg>
                  )}
                  {showResult && option === selectedAnswer && !isCorrect && (
                    <svg className="h-6 w-6 text-[var(--color-danger)]" fill="currentColor" viewBox="0 0 20 20" aria-label="Incorrect answer">
                      <path fillRule="evenodd" d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z" clipRule="evenodd" />
                    </svg>
                  )}
                </div>
              </div>
            </button>
          );
        })}
      </div>
      </fieldset>

      {/* Check Button */}
      {!showResult && (
        <div className="sticky bottom-0 z-20 -mx-4 border-t border-[var(--color-border)] bg-[var(--color-surface)] px-4 pb-[max(0.75rem,env(safe-area-inset-bottom))] pt-3 sm:-mx-5 sm:px-5">
          <button
            onClick={handleCheck}
            disabled={!selectedAnswer}
            className="theme-button-cta w-full rounded-lg border-2 border-b-4 py-3.5 text-base transition-colors select-none"
            aria-label={selectedAnswer ? 'Check your answer' : 'Select an answer first'}
          >
            {selectedAnswer ? 'Check Answer' : 'Choose an answer'}
          </button>
        </div>
      )}

      {/* Result */}
      {showResult && (
        <div
          ref={resultRef}
          role="status"
          aria-live="polite"
          className={`scroll-mt-24 p-4 rounded-lg ${isCorrect ? 'theme-feedback-correct' : 'theme-feedback-incorrect'}`}
        >
          <div className="flex items-center mb-2">
            <div className={`w-6 h-6 rounded-full flex items-center justify-center mr-3 ${isCorrect ? 'bg-[var(--color-primary-fill)]' : 'bg-[var(--color-danger-fill)]'}`}>
              {isCorrect ? (
                <svg className="w-4 h-4 text-[var(--color-hero-text)]" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                </svg>
              ) : (
                <svg className="w-4 h-4 text-white" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z" clipRule="evenodd" />
                </svg>
              )}
            </div>
            <span className={`font-bold ${isCorrect ? 'text-[var(--color-primary)]' : 'text-[var(--color-danger)]'}`}>
              {isCorrect ? 'Correct!' : 'Incorrect'}
            </span>
          </div>
          {challenge.explanation && (
            <p className="text-sm mb-4 text-[var(--color-muted)]">
              {challenge.explanation}
            </p>
          )}
          
          {/* Continue Button inside feedback */}
          <div className="sticky bottom-0 z-20 mt-4 bg-[var(--color-surface-raised)] pb-[max(0.25rem,env(safe-area-inset-bottom))] sm:static sm:bg-transparent sm:pb-0">
            <button
              onClick={handleContinue}
              className={`w-full py-3 rounded-lg font-medium transition-colors select-none border-b-4 ${
                isCorrect 
                  ? 'theme-button-primary hover:brightness-95'
                  : 'theme-button-danger hover:brightness-95'
              }`}
              aria-label="Continue to next question"
            >
              Continue
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
