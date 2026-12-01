import { useState } from 'react';
import type { QuizQuestion } from '../types/scenario';

interface QuizProps {
  scenarioName: string;
  questions: QuizQuestion[];
  completed: boolean;
  onPass: () => void;
}

const PASS_RATIO = 2 / 3;

export function Quiz({ scenarioName, questions, completed, onPass }: QuizProps) {
  const [index, setIndex] = useState(0);
  const [picked, setPicked] = useState<number | null>(null);
  const [score, setScore] = useState(0);
  const [finished, setFinished] = useState(false);

  const question = questions[index];
  const answered = picked !== null;
  const isLast = index === questions.length - 1;
  const passed = score / questions.length >= PASS_RATIO;

  const choose = (option: number) => {
    if (answered) return;
    setPicked(option);
    if (option === question.answer) setScore((s) => s + 1);
  };

  const next = () => {
    if (!isLast) {
      setIndex(index + 1);
      setPicked(null);
      return;
    }
    setFinished(true);
    if (passed) onPass();
  };

  const restart = () => {
    setIndex(0);
    setPicked(null);
    setScore(0);
    setFinished(false);
  };

  return (
    <section className="card quiz">
      <div className="quiz-head">
        <h3>Knowledge check</h3>
        {completed && <span className="badge-done">✓ Completed</span>}
      </div>

      {finished ? (
        <div className="quiz-result">
          <p className="quiz-score">
            You scored {score} / {questions.length}
          </p>
          <p className="muted">
            {passed
              ? `Nice work — ${scenarioName} is marked complete.`
              : `Get ${Math.ceil(questions.length * PASS_RATIO)} or more right to complete ${scenarioName}.`}
          </p>
          <button className="btn pill" onClick={restart}>
            ↻ Try again
          </button>
        </div>
      ) : (
        <>
          <p className="quiz-progress">
            Question {index + 1} of {questions.length}
          </p>
          <p className="quiz-question">{question.question}</p>

          <div className="quiz-options">
            {question.options.map((option, i) => {
              let className = 'quiz-option';
              if (answered && i === question.answer) className += ' correct';
              else if (answered && i === picked) className += ' wrong';
              return (
                <button key={option} className={className} disabled={answered} onClick={() => choose(i)}>
                  <span className="quiz-letter">{String.fromCharCode(65 + i)}</span>
                  {option}
                </button>
              );
            })}
          </div>

          {answered && (
            <div className="quiz-feedback">
              <p className={picked === question.answer ? 'feedback-good' : 'feedback-bad'}>
                <strong>{picked === question.answer ? 'Correct! ' : 'Not quite. '}</strong>
                {question.explanation}
              </p>
              <button className="btn pill primary" onClick={next}>
                {isLast ? 'See result' : 'Next question →'}
              </button>
            </div>
          )}
        </>
      )}
    </section>
  );
}