import { buildChoicesForQuestion } from './distractors';
import { generateQuestion } from './engines';
import type { GameMode, GameSettings, Question } from './types';


export type QuestionInPlay = {
  question: Question;
  correctValue: number | number[];
  options?: number[];
  correctIndex?: number;
  recallTargetIndex?: number;
};


export function buildQuestionInPlay(
  mode: GameMode,
  settings: GameSettings,
): QuestionInPlay {
  const question = generateQuestion(mode, {
    settings,
    rng: Math.random,
  });

  if (settings.common.answerMode === 'multipleChoice') {
    const targetIndex =
      question.mode === 'recall' && question.displayItems.length > 0
        ? Math.floor(Math.random() * question.displayItems.length)
        : undefined;

    const choices = buildChoicesForQuestion(question, { targetIndex });
    if (!choices) {
      throw new Error(
        'buildQuestionInPlay: failed to build choices (unexpected)',
      );
    }

    return {
      question,
      correctValue: choices.correctValue,
      options: choices.options,
      correctIndex: choices.correctIndex,
      recallTargetIndex: targetIndex,
    };
  }
  return {
    question,
    correctValue: question.correctAnswer,
  };
}