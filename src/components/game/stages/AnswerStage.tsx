import type { GameSettings, Question } from '../../../game/types';
import type { QuestionInPlay } from '../../../game/questionBuilder';
import AnswerInput from '../AnswerInput';

export default function AnswerStage({
  questionInPlay,
  settings,
  onSubmit,
  onSkip,
}: {
  questionInPlay: QuestionInPlay;
  settings: GameSettings;
  onSubmit: (answer: number | number[] | null) => void;
  onSkip: () => void;
}) {
  const question: Question = questionInPlay.question;

  return (
    <div
      data-orb-native-cursor
      className="flex w-full flex-col items-center px-4 pb-4"
    >
      <AnswerInput
        question={question}
        settings={settings}
        options={questionInPlay.options}
        onSubmit={onSubmit}
        onSkip={onSkip}
        autoFocus
      />
    </div>
  );
}