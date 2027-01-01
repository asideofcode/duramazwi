'use client';

interface ChallengeResult {
  challengeId: string;
  isCorrect: boolean;
  pointsEarned: number;
}

interface ChallengeProgressProps {
  current: number; // Current question number (doesn't change until continue)
  completed: number; // Number of completed challenges (changes when answered)
  total: number;
  score: number;
  results?: ChallengeResult[]; // Array of completed challenge results
  currentAnswerCorrect?: boolean | null; // Whether current answer is correct (before continue)
}

export default function ChallengeProgress({ current, completed, total, score, results = [], currentAnswerCorrect = null }: ChallengeProgressProps) {
  const progressPercentage = (completed / total) * 100;

  return (
    <div className="theme-card scroll-mt-24 rounded-lg p-3 sm:p-4">
      {/* Progress Bar */}
      <div className="mb-2 flex items-center justify-between">
        <span className="text-sm font-medium text-[var(--color-muted)]">
          Question {current} of {total}
        </span>
        <span className="text-sm font-medium text-[var(--color-primary)]">
          {score} points
        </span>
      </div>
      
      <div className="theme-progress-track mb-3 h-3 w-full rounded-full">
        <div 
          className="theme-progress-fill h-full rounded-full transition-all duration-500 ease-out"
          style={{ width: `${progressPercentage}%` }}
        />
      </div>

      {/* Progress Dots */}
      <ol className="flex list-none justify-center space-x-2" aria-label="Question progress">
        {Array.from({ length: total }, (_, index) => {
          const result = results[index];
          const hasResult = result !== undefined;
          const isCurrentQuestion = index === current - 1;
          
          // If this is the current question and we have an answer (but haven't clicked continue yet)
          const showCurrentAnswer = isCurrentQuestion && currentAnswerCorrect !== null;
          
          const status = hasResult
            ? result.isCorrect ? 'correct' : 'incorrect'
            : showCurrentAnswer
              ? currentAnswerCorrect ? 'correct' : 'incorrect'
              : isCurrentQuestion
                ? 'current'
                : 'upcoming';

          return (
            <li
              key={index}
              aria-current={isCurrentQuestion ? 'step' : undefined}
              aria-label={`Question ${index + 1}, ${status}`}
              className={`rounded-full transition-colors duration-300 ${
                isCurrentQuestion && currentAnswerCorrect === null && !hasResult
                  ? 'h-3.5 w-3.5 outline outline-2 outline-offset-1 outline-[var(--color-selected-border)] '
                  : 'h-3 w-3 '
              }${
                hasResult
                  ? result.isCorrect 
                    ? 'bg-[var(--color-primary)]' // Correct answer (after continue)
                    : 'bg-[var(--color-danger)]' // Wrong answer (after continue)
                  : showCurrentAnswer
                  ? currentAnswerCorrect
                    ? 'bg-[var(--color-primary)]' // Correct answer (before continue)
                    : 'bg-[var(--color-danger)]' // Wrong answer (before continue)
                  : isCurrentQuestion
                  ? 'bg-[var(--color-accent)]' // Current/In progress (not answered yet)
                  : 'bg-[var(--color-progress-idle)]' // Upcoming
              }`}
            />
          );
        })}
      </ol>
    </div>
  );
}
