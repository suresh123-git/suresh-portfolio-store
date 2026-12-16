import { useState } from 'react';

const close = <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18" /></svg>;

// Three questions, one at a time. Tapping an option locks it in, shows right or
// wrong and a one-line reason, then "Next". Finishing calls onDone(correct, total).
export default function Quiz({ script, onDone, onExit }) {
  const [index, setIndex] = useState(0);
  const [picked, setPicked] = useState(null);
  const [correct, setCorrect] = useState(0);
  const q = script.quiz[index];
  const total = script.quiz.length;
  const answered = picked !== null;
  const last = index === total - 1;

  const pick = (i) => {
    if (answered) return;
    setPicked(i);
    if (i === q.answer) setCorrect((c) => c + 1);
  };
  const next = () => {
    if (last) { onDone(correct, total); return; }
    setIndex(index + 1);
    setPicked(null);
  };

  return (
    <div className="screen quiz">
      <header className="player__top">
        <button className="icon-btn" onClick={onExit} aria-label="Leave the quiz">{close}</button>
        <div className="player__titles">
          <h1>Quiz: {script.title}</h1>
          <p>Question {index + 1} of {total}</p>
        </div>
        <span className="chip">+20 XP</span>
      </header>

      <div className="quiz__steps" aria-hidden="true">
        {script.quiz.map((_, i) => <span key={i} className={i < index || (i === index && answered) ? 'is-done' : i === index ? 'is-now' : ''} />)}
      </div>

      <h2 className="quiz__q">{q.q}</h2>
      <div className="quiz__options" role="group" aria-label="Answers">
        {q.options.map((o, i) => {
          const state = !answered ? '' : i === q.answer ? 'is-right' : i === picked ? 'is-wrong' : 'is-faded';
          return (
            <button key={i} className={`option ${state}`} onClick={() => pick(i)} aria-pressed={picked === i} disabled={answered && i !== picked && i !== q.answer}>
              <span className="option__letter">{String.fromCharCode(65 + i)}</span>
              <span>{o}</span>
            </button>
          );
        })}
      </div>

      <div className="quiz__foot" aria-live="polite">
        {answered && (
          <>
            <p className={`quiz__verdict ${picked === q.answer ? 'is-right' : 'is-wrong'}`}>{picked === q.answer ? 'Correct' : 'Not quite'}</p>
            <p className="quiz__why">{q.why}</p>
            <button className="cta" onClick={next}>{last ? 'See results' : 'Next question'}</button>
          </>
        )}
      </div>
    </div>
  );
}
