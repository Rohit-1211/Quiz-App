import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';

const Results = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { questions, userAnswers, difficulty } = location.state || {};

  const [score, setScore] = useState(0);
  const [totalQuestions, setTotalQuestions] = useState(0);
  const [results, setResults] = useState([]);
  const [highScore, setHighScore] = useState(null);

  useEffect(() => {
    if (!questions || !userAnswers) {
      navigate('/');
      return;
    }

    calculateResults();
    updateHighScore();
  }, [questions, userAnswers, navigate]);

  const calculateResults = () => {
    const total = questions.length;
    let correct = 0;
    const resultData = [];

    questions.forEach((question, index) => {
      const userAnswer = userAnswers[index];
      const isCorrect = userAnswer === question.correct_answer;
      
      if (isCorrect) correct++;

      resultData.push({
        question,
        userAnswer,
        isCorrect,
        questionNumber: index + 1
      });
    });

    setScore(correct);
    setTotalQuestions(total);
    setResults(resultData);
  };

  const updateHighScore = () => {
    const scorePercentage = (score / totalQuestions) * 100;
    const highScoreKey = `quiz_high_score_${difficulty}`;
    const currentHighScore = localStorage.getItem(highScoreKey);
    
    if (!currentHighScore || scorePercentage > parseFloat(currentHighScore)) {
      localStorage.setItem(highScoreKey, scorePercentage.toString());
      setHighScore(scorePercentage);
    } else {
      setHighScore(parseFloat(currentHighScore));
    }
  };

  const getScoreMessage = () => {
    const percentage = (score / totalQuestions) * 100;
    
    if (percentage >= 90) return { message: "Outstanding! 🌟", color: "#10b981" };
    if (percentage >= 80) return { message: "Excellent! 🎉", color: "#10b981" };
    if (percentage >= 70) return { message: "Great job! 👏", color: "#f59e0b" };
    if (percentage >= 60) return { message: "Good work! 👍", color: "#f59e0b" };
    if (percentage >= 50) return { message: "Not bad! 😊", color: "#f59e0b" };
    return { message: "Keep practicing! 💪", color: "#ef4444" };
  };

  const getScoreColor = () => {
    const percentage = (score / totalQuestions) * 100;
    if (percentage >= 70) return "#10b981";
    if (percentage >= 50) return "#f59e0b";
    return "#ef4444";
  };

  const decodeHtml = (html) => {
    const txt = document.createElement('textarea');
    txt.innerHTML = html;
    return txt.value;
  };

  const handleRestart = () => {
    navigate('/');
  };

  const handleRetry = () => {
    navigate('/quiz', { state: { difficulty } });
  };

  if (!questions || !userAnswers) {
    return (
      <div className="quiz-container">
        <div className="error">
          <div className="error-icon">⚠️</div>
          <h3>No results found</h3>
          <p>Please start a new quiz to see results.</p>
          <button className="btn btn-primary" onClick={handleRestart}>
            Start New Quiz
          </button>
        </div>
      </div>
    );
  }

  const scoreMessage = getScoreMessage();
  const scoreColor = getScoreColor();

  return (
    <div className="quiz-container results-container fade-in">
      <h1 className="quiz-title">Quiz Results</h1>
      
      {/* Score Display */}
      <div className="score-display">
        <div 
          className="score-number" 
          style={{ 
            background: `linear-gradient(135deg, ${scoreColor}, ${scoreColor}dd)`,
            WebkitBackgroundClip: 'text',
            WebkitTextFillColor: 'transparent',
            backgroundClip: 'text'
          }}
        >
          {score}/{totalQuestions}
        </div>
        <div className="score-text">
          {Math.round((score / totalQuestions) * 100)}% Correct
        </div>
        <div 
          style={{ 
            fontSize: '1.2rem', 
            fontWeight: '600', 
            color: scoreMessage.color,
            marginTop: '0.5rem'
          }}
        >
          {scoreMessage.message}
        </div>
      </div>

      {/* Stats Grid */}
      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-number" style={{ color: scoreColor }}>
            {score}
          </div>
          <div className="stat-label">Correct</div>
        </div>
        <div className="stat-card">
          <div className="stat-number" style={{ color: "#ef4444" }}>
            {totalQuestions - score}
          </div>
          <div className="stat-label">Incorrect</div>
        </div>
        <div className="stat-card">
          <div className="stat-number" style={{ color: "#667eea" }}>
            {Math.round((score / totalQuestions) * 100)}%
          </div>
          <div className="stat-label">Accuracy</div>
        </div>
        <div className="stat-card">
          <div className="stat-number" style={{ color: "#10b981" }}>
            {highScore ? Math.round(highScore) : 0}%
          </div>
          <div className="stat-label">Best Score</div>
        </div>
      </div>

      {/* Detailed Results */}
      <div style={{ marginBottom: '2rem' }}>
        <h3 style={{ 
          textAlign: 'center', 
          marginBottom: '1.5rem', 
          color: '#1f2937',
          fontSize: '1.3rem'
        }}>
          📋 Detailed Results
        </h3>
        
        {results.map((result, index) => (
          <div 
            key={index} 
            className={`result-item ${result.isCorrect ? 'correct' : 'incorrect'} slide-in`}
            style={{ animationDelay: `${index * 0.1}s` }}
          >
            <div className="result-question">
              <strong>Q{result.questionNumber}:</strong> {decodeHtml(result.question.question)}
            </div>
            
            <div className="result-answers">
              <div className={`result-answer ${result.isCorrect ? 'correct' : 'incorrect'}`}>
                <span className="result-label">Your Answer:</span>
                {result.userAnswer === 'skipped' ? 'Skipped' : 
                 result.userAnswer === 'timeout' ? 'Time Out' : 
                 decodeHtml(result.userAnswer)}
              </div>
              
              {!result.isCorrect && (
                <div className="result-answer correct">
                  <span className="result-label">Correct Answer:</span>
                  {decodeHtml(result.question.correct_answer)}
                </div>
              )}
            </div>
          </div>
        ))}
      </div>

      {/* Action Buttons */}
      <div style={{ 
        display: 'flex', 
        gap: '16px', 
        justifyContent: 'center',
        flexWrap: 'wrap'
      }}>
        <button 
          className="btn btn-primary btn-large btn-hover"
          onClick={handleRetry}
        >
          🔄 Try Again
        </button>
        <button 
          className="btn btn-secondary btn-large btn-hover"
          onClick={handleRestart}
        >
          🏠 New Quiz
        </button>
      </div>

      {/* Additional Info */}
      <div style={{ 
        textAlign: 'center', 
        marginTop: '2rem', 
        color: '#666', 
        fontSize: '0.9rem',
        lineHeight: '1.6'
      }}>
        <p>
          <strong>Difficulty:</strong> {difficulty.charAt(0).toUpperCase() + difficulty.slice(1)} | 
          <strong> Category:</strong> Mixed Topics
        </p>
        {highScore && highScore === (score / totalQuestions) * 100 && (
          <p style={{ color: '#10b981', fontWeight: '600', marginTop: '0.5rem' }}>
            🏆 New High Score!
          </p>
        )}
      </div>
    </div>
  );
};

export default Results;
