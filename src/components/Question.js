import React, { useState, useEffect } from 'react';

const Question = ({ 
  question, 
  questionNumber, 
  onAnswerSelect, 
  selectedAnswer, 
  isAnswered, 
  showResult,
  timeLeft 
}) => {
  const [shuffledOptions, setShuffledOptions] = useState([]);

  // Shuffle options when question changes
  useEffect(() => {
    if (question) {
      const options = [
        question.correct_answer,
        ...question.incorrect_answers
      ];
      
      // Shuffle array using Fisher-Yates algorithm
      const shuffled = [...options];
      for (let i = shuffled.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
      }
      
      setShuffledOptions(shuffled);
    }
  }, [question]);

  const handleOptionClick = (option) => {
    if (!isAnswered) {
      onAnswerSelect(option);
    }
  };

  const getOptionClass = (option) => {
    if (!showResult) {
      return selectedAnswer === option ? 'option selected' : 'option';
    }

    // Show results
    if (option === question.correct_answer) {
      return 'option correct';
    }
    if (option === selectedAnswer && option !== question.correct_answer) {
      return 'option incorrect';
    }
    return 'option';
  };

  const getOptionLetter = (index) => {
    return String.fromCharCode(65 + index); // A, B, C, D
  };

  const decodeHtml = (html) => {
    const txt = document.createElement('textarea');
    txt.innerHTML = html;
    return txt.value;
  };

  if (!question) return null;

  return (
    <div className="question-container">
      <div className="question-number">
        Question {questionNumber}
      </div>
      
      <div className="question-text">
        {decodeHtml(question.question)}
      </div>

      <div className="options-container">
        {shuffledOptions.map((option, index) => (
          <div
            key={index}
            className={`${getOptionClass(option)} ${isAnswered ? 'pulse' : ''}`}
            onClick={() => handleOptionClick(option)}
            style={{ cursor: isAnswered ? 'default' : 'pointer' }}
          >
            <span className="option-letter">
              {getOptionLetter(index)}
            </span>
            <span>{decodeHtml(option)}</span>
          </div>
        ))}
      </div>

      {/* Show feedback after answering */}
      {showResult && (
        <div className="fade-in" style={{ 
          textAlign: 'center', 
          marginTop: '1rem',
          padding: '1rem',
          borderRadius: '12px',
          background: selectedAnswer === question.correct_answer 
            ? 'linear-gradient(135deg, #ecfdf5, #d1fae5)' 
            : 'linear-gradient(135deg, #fef2f2, #fee2e2)',
          border: `2px solid ${selectedAnswer === question.correct_answer ? '#10b981' : '#ef4444'}`,
          color: selectedAnswer === question.correct_answer ? '#059669' : '#dc2626'
        }}>
          {selectedAnswer === question.correct_answer ? (
            <div>
              <div style={{ fontSize: '1.5rem', marginBottom: '0.5rem' }}>🎉</div>
              <strong>Correct!</strong>
            </div>
          ) : selectedAnswer === 'skipped' ? (
            <div>
              <div style={{ fontSize: '1.5rem', marginBottom: '0.5rem' }}>⏭️</div>
              <strong>Question Skipped</strong>
            </div>
          ) : selectedAnswer === 'timeout' ? (
            <div>
              <div style={{ fontSize: '1.5rem', marginBottom: '0.5rem' }}>⏰</div>
              <strong>Time's Up!</strong>
            </div>
          ) : (
            <div>
              <div style={{ fontSize: '1.5rem', marginBottom: '0.5rem' }}>❌</div>
              <strong>Incorrect</strong>
              <div style={{ marginTop: '0.5rem', fontSize: '0.9rem' }}>
                The correct answer was: <strong>{decodeHtml(question.correct_answer)}</strong>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Difficulty indicator */}
      <div style={{ 
        textAlign: 'center', 
        marginTop: '1rem',
        fontSize: '0.8rem',
        color: '#666',
        textTransform: 'capitalize'
      }}>
        Difficulty: <strong>{question.difficulty}</strong> | 
        Category: <strong>{decodeHtml(question.category)}</strong>
      </div>
    </div>
  );
};

export default Question;
