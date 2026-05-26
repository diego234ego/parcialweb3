'use client';
import { useState, useEffect } from 'react';
import { useGameStore } from '@/store/useGameStore';
import { socketInstance } from '@/hooks/useSocket';
import Timer from './Timer';
import PowerUps from './PowerUps';
import Scoreboard from './Scoreboard';
import Chat from './Chat';

const OPTION_LABELS = ['A', 'B', 'C', 'D'];
const OPTION_COLORS = [
  'border-blue-500/50 hover:bg-blue-500/20 hover:border-blue-400',
  'border-red-500/50 hover:bg-red-500/20 hover:border-red-400',
  'border-yellow-500/50 hover:bg-yellow-500/20 hover:border-yellow-400',
  'border-green-500/50 hover:bg-green-500/20 hover:border-green-400',
];
const OPTION_SELECTED = [
  'bg-blue-500/30 border-blue-400',
  'bg-red-500/30 border-red-400',
  'bg-yellow-500/30 border-yellow-400',
  'bg-green-500/30 border-green-400',
];

export default function QuestionCard() {
  const question = useGameStore(s => s.currentQuestion);
  const questionIndex = useGameStore(s => s.questionIndex);
  const totalQuestions = useGameStore(s => s.totalQuestions);
  const hasAnswered = useGameStore(s => s.hasAnswered);
  const lastAnswerCorrect = useGameStore(s => s.lastAnswerCorrect);
  const lastPoints = useGameStore(s => s.lastPoints);
  const timeLeft = useGameStore(s => s.timeLeft);

  const [selectedIndex, setSelectedIndex] = useState<number | null>(null);

  useEffect(() => {
    setSelectedIndex(null);
  }, [question?.id]);

  if (!question) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-center">
          <div className="text-4xl mb-4 animate-spin">⚡</div>
          <p className="text-gray-400">Loading question...</p>
        </div>
      </div>
    );
  }

  function selectAnswer(index: number) {
    if (hasAnswered || selectedIndex !== null) return;
    setSelectedIndex(index);
    socketInstance?.emit('game:answer', {
      questionId: question!.id,
      answerIndex: index,
      timeLeft,
    });
  }

  const categoryIcons: Record<string, string> = {
    mixed: '🎲', programming: '💻', videogames: '🎮',
    anime: '⛩️', general: '🌍', math: '📐', movies: '🎬',
  };

  const difficultyColors: Record<string, string> = {
    easy: 'text-green-400 bg-green-400/10',
    medium: 'text-yellow-400 bg-yellow-400/10',
    hard: 'text-red-400 bg-red-400/10',
  };

  return (
    <div className="min-h-screen bg-gray-950 p-4 flex flex-col lg:flex-row gap-4 max-w-6xl mx-auto">
      {/* Main question area */}
      <div className="flex-1 flex flex-col gap-4">
        {/* Progress bar */}
        <div className="bg-gray-900 rounded-2xl p-4 border border-gray-800">
          <div className="flex items-center justify-between mb-3">
            <span className="text-gray-400 text-sm">
              Question {questionIndex + 1} of {totalQuestions}
            </span>
            <div className="flex gap-2">
              <span className={`text-xs px-2 py-1 rounded-full font-medium ${difficultyColors[question.difficulty]}`}>
                {question.difficulty}
              </span>
              <span className="text-xs px-2 py-1 rounded-full bg-purple-500/10 text-purple-400 font-medium">
                {categoryIcons[question.category]} {question.category}
              </span>
              <span className="text-xs px-2 py-1 rounded-full bg-yellow-500/10 text-yellow-400 font-medium">
                +{question.points} pts
              </span>
            </div>
          </div>
          {/* Progress dots */}
          <div className="flex gap-1">
            {Array.from({ length: totalQuestions }).map((_, i) => (
              <div
                key={i}
                className={`h-1.5 flex-1 rounded-full transition ${
                  i < questionIndex ? 'bg-purple-500' :
                  i === questionIndex ? 'bg-purple-400 animate-pulse' :
                  'bg-gray-800'
                }`}
              />
            ))}
          </div>
        </div>

        {/* Timer */}
        <div className="bg-gray-900 rounded-2xl p-4 border border-gray-800">
          <Timer />
        </div>

        {/* Power-ups */}
        <div className="bg-gray-900 rounded-2xl p-4 border border-gray-800">
          <p className="text-gray-500 text-xs uppercase tracking-wider mb-3 text-center">Power-ups</p>
          <PowerUps />
        </div>

        {/* Question */}
        <div className="bg-gray-900 rounded-2xl p-6 border border-gray-800 flex-1">
          <p className="text-white text-xl font-bold leading-snug mb-6">{question.text}</p>

          {/* Answer feedback */}
          {hasAnswered && lastAnswerCorrect !== null && (
            <div className={`mb-4 rounded-xl px-4 py-3 text-center font-bold text-lg ${
              lastAnswerCorrect
                ? 'bg-green-500/20 border border-green-500/50 text-green-400'
                : 'bg-red-500/20 border border-red-500/50 text-red-400'
            }`}>
              {lastAnswerCorrect
                ? `✓ Correct! +${lastPoints} points`
                : '✗ Wrong answer!'}
            </div>
          )}

          {hasAnswered && lastAnswerCorrect === null && (
            <div className="mb-4 rounded-xl px-4 py-3 text-center font-bold text-gray-400 bg-gray-800">
              Time&apos;s up!
            </div>
          )}

          {/* Options */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {question.options.map((opt, i) => {
              const isSelected = selectedIndex === i;
              let cls = `flex items-center gap-3 p-4 rounded-xl border-2 text-left transition cursor-pointer `;

              if (isSelected) {
                cls += OPTION_SELECTED[i];
              } else if (!hasAnswered && selectedIndex === null) {
                cls += `border-gray-700 bg-gray-800 text-gray-200 ${OPTION_COLORS[i]}`;
              } else {
                cls += 'border-gray-800 bg-gray-900 text-gray-600 cursor-not-allowed';
              }

              return (
                <button
                  key={i}
                  onClick={() => selectAnswer(i)}
                  disabled={hasAnswered || selectedIndex !== null}
                  className={cls}
                >
                  <span className={`w-8 h-8 rounded-lg flex items-center justify-center font-black text-sm flex-shrink-0 ${
                    isSelected ? 'bg-white/20 text-white' : 'bg-gray-700 text-gray-400'
                  }`}>
                    {OPTION_LABELS[i]}
                  </span>
                  <span className="font-medium">{opt}</span>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Right sidebar */}
      <div className="w-full lg:w-72 flex flex-col gap-4">
        <Scoreboard />
        <div className="flex-1">
          <Chat />
        </div>
      </div>
    </div>
  );
}
