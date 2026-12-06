"use client";

import { useState } from "react";
import { Award, CheckCircle2, RotateCcw, XCircle } from "lucide-react";
import { otQuizQuestions } from "@/data/quizData";

export default function QuizPage() {
  const [selectedAnswers, setSelectedAnswers] = useState<Record<number, number>>({});
  const [submitted, setSubmitted] = useState(false);
  const score = otQuizQuestions.reduce((total, question) => total + (selectedAnswers[question.id] === question.correctIndex ? 1 : 0), 0);
  const allAnswered = otQuizQuestions.every((question) => selectedAnswers[question.id] !== undefined);

  const resetQuiz = () => {
    setSelectedAnswers({});
    setSubmitted(false);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return <main className="page-shell quiz-page">
    <div className="page-hero">
      <div className="eyebrow"><span className="eyebrow-line" /> KNOWLEDGE CHECK / 10 QUESTIONS</div>
      <div className="page-hero-row"><div><h1>OT fundamentals <em>assessment.</em></h1><p>Check your understanding of Purdue levels, OT security, industrial protocols, field instrumentation, and control logic.</p></div><div className="page-stamp"><Award size={17} /><span>LEARNING<br />CHECK</span></div></div>
    </div>

    {submitted && <section className="result-card" aria-live="polite">
      <div className="result-icon"><Award size={24} /></div><div className="eyebrow">ASSESSMENT COMPLETE</div>
      <h2>{score >= 8 ? "Strong foundation." : score >= 5 ? "Good progress." : "A great place to start."}</h2>
      <p>You answered <strong>{score} out of {otQuizQuestions.length}</strong> questions correctly ({score * 10}%). Explore the guides to keep building your OT mental model.</p>
      <div className="score-track"><span style={{ width: `${score / otQuizQuestions.length * 100}%` }} /></div>
      <div className="result-actions"><button className="button button-primary" onClick={resetQuiz}><RotateCcw size={15} /> Retake assessment</button></div>
    </section>}

    <div className="quiz-assessment-list">{otQuizQuestions.map((question, questionIndex) => {
      const choice = selectedAnswers[question.id];
      return <section className="quiz-card" key={question.id}>
        <div className="quiz-card-top"><div><span className="eyebrow">QUESTION {String(questionIndex + 1).padStart(2, "0")} / {otQuizQuestions.length}</span></div><span className="topic-pill">{choice === undefined ? "Not answered" : submitted ? (choice === question.correctIndex ? "Correct" : "Review") : "Answered"}</span></div>
        <h2 className="quiz-question">{question.question}</h2>
        <div className="answer-list">{question.options.map((option, optionIndex) => {
          const isCorrect = optionIndex === question.correctIndex;
          const isSelected = choice === optionIndex;
          const stateClass = submitted && isCorrect ? "answer-correct" : submitted && isSelected ? "answer-incorrect" : isSelected ? "chosen" : "";
          return <button key={option} type="button" className={`answer-option ${stateClass}`} onClick={() => !submitted && setSelectedAnswers((previous) => ({ ...previous, [question.id]: optionIndex }))} disabled={submitted}>
            <span className="answer-letter">{String.fromCharCode(65 + optionIndex)}</span><span className="answer-text">{option}</span><span className="answer-check">{submitted && isCorrect ? <CheckCircle2 size={17} /> : submitted && isSelected ? <XCircle size={17} /> : null}</span>
          </button>;
        })}</div>
        {submitted && <div className="answer-feedback feedback-correct"><span><CheckCircle2 size={16} /></span><p><strong>Explanation</strong> {question.explanation}</p></div>}
      </section>;
    })}</div>

    {!submitted && <div className="quiz-submit-bar"><span>Answered: {Object.keys(selectedAnswers).length} / {otQuizQuestions.length}</span><button className="button button-primary" onClick={() => { setSubmitted(true); window.scrollTo({ top: 0, behavior: "smooth" }); }} disabled={!allAnswered}>Submit answers</button></div>}
    <div className="quiz-disclaimer"><span className="eyebrow">LEARNING TOOL</span><p>This assessment is educational, not a certification or operational readiness test. Always follow your organization&apos;s safety and security procedures.</p></div>
  </main>;
}
