import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import Question from './Question';
import { fetchQuestions, getDataSourceStatus, getFreshQuestions, getQuestionPoolStats } from '../utils/api';

const Quiz = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const difficulty = location.state?.difficulty || 'medium';

  const [questions, setQuestions] = useState([]);
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [userAnswers, setUserAnswers] = useState({});
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);
  const [timeLeft, setTimeLeft] = useState(30);
  const [isAnswered, setIsAnswered] = useState(false);
  const [showResult, setShowResult] = useState(false);
  const [dataSource, setDataSource] = useState('loading');
  const [questionPoolStats, setQuestionPoolStats] = useState({ usedQuestions: 0, availableQuestions: 0 });

  const currentQuestion = questions[currentQuestionIndex];
  const progress = ((currentQuestionIndex + 1) / questions.length) * 100;

  // Fetch questions on component mount
  useEffect(() => {
    const loadQuestions = async () => {
      try {
        setIsLoading(true);
        setError(null);
        console.log('Loading questions for difficulty:', difficulty);
        
        // Check data source status
        const status = await getDataSourceStatus();
        console.log('Data source status:', status);
        
        const fetchedQuestions = await fetchQuestions(difficulty);
        console.log('Loaded questions:', fetchedQuestions.length);
        
        // Determine data source from first question
        if (fetchedQuestions.length > 0) {
          const source = fetchedQuestions[0].source;
          setDataSource(source === 'opentdb' ? 'Open Trivia DB API' : 
                       source === 'local' ? 'Local JSON File' : 'Fallback Questions');
        }
        
        setQuestions(fetchedQuestions);
        
        // Update question pool stats
        const stats = getQuestionPoolStats();
        setQuestionPoolStats(stats);
        
      } catch (err) {
        console.error('Error loading questions:', err);
        setError(err.message);
        setDataSource('Error');
      } finally {
        setIsLoading(false);
      }
    };

    loadQuestions();
  }, [difficulty]);

  // Timer effect
  useEffect(() => {
    if (!isLoading && questions.length > 0 && !isAnswered && timeLeft > 0) {
      const timer = setTimeout(() => {
        setTimeLeft(timeLeft - 1);
      }, 1000);

      return () => clearTimeout(timer);
    } else if (timeLeft === 0 && !isAnswered) {
      // Auto-submit when time runs out
      handleAnswerSelect('timeout');
    }
  }, [timeLeft, isAnswered, isLoading, questions.length]);

  // Reset timer for new question
  useEffect(() => {
    if (currentQuestionIndex < questions.length) {
      setTimeLeft(30);
      setIsAnswered(false);
      setShowResult(false);
    }
  }, [currentQuestionIndex, questions.length]);

  const handleAnswerSelect = useCallback(async (selectedAnswer) => {
    if (isAnswered) return;

    setIsAnswered(true);
    setShowResult(true);
    
    const newAnswers = {
      ...userAnswers,
      [currentQuestionIndex]: selectedAnswer
    };
    setUserAnswers(newAnswers);

    // Auto-advance after showing result
    setTimeout(async () => {
      if (currentQuestionIndex < questions.length - 1) {
        setCurrentQuestionIndex(currentQuestionIndex + 1);
      } else {
        // Check if we should load more questions or finish quiz
        const stats = getQuestionPoolStats();
        console.log('Quiz completed. Pool stats:', stats);
        
        // If we have enough available questions, load 10 more
        if (stats.availableQuestions >= 10) {
          console.log('Loading 10 more questions...');
          try {
            setIsLoading(true);
            const newQuestions = await fetchQuestions(difficulty, 10);
            
            if (newQuestions.length > 0) {
              // Reset for new set of questions
              setCurrentQuestionIndex(0);
              setUserAnswers({});
              setQuestions(newQuestions);
              setIsAnswered(false);
              setShowResult(false);
              setTimeLeft(30);
              
              // Update stats
              const newStats = getQuestionPoolStats();
              setQuestionPoolStats(newStats);
              
              console.log('Loaded new questions:', newQuestions.length);
            } else {
              // No more questions available, go to results
              navigate('/results', { 
                state: { 
                  questions, 
                  userAnswers: newAnswers,
                  difficulty 
                } 
              });
            }
          } catch (error) {
            console.error('Error loading new questions:', error);
            // Go to results if we can't load more questions
            navigate('/results', { 
              state: { 
                questions, 
                userAnswers: newAnswers,
                difficulty 
              } 
            });
          } finally {
            setIsLoading(false);
          }
        } else {
          // Not enough questions available, finish quiz
          navigate('/results', { 
            state: { 
              questions, 
              userAnswers: newAnswers,
              difficulty 
            } 
          });
        }
      }
    }, 2000);
  }, [isAnswered, currentQuestionIndex, questions.length, userAnswers, questions, navigate, difficulty]);

  const handleNext = () => {
    if (currentQuestionIndex < questions.length - 1) {
      setCurrentQuestionIndex(currentQuestionIndex + 1);
    } else {
      navigate('/results', { 
        state: { 
          questions, 
          userAnswers,
          difficulty 
        } 
      });
    }
  };

  const handlePrevious = () => {
    if (currentQuestionIndex > 0) {
      setCurrentQuestionIndex(currentQuestionIndex - 1);
    }
  };

  const getTimerClass = () => {
    if (timeLeft <= 5) return 'timer-danger';
    if (timeLeft <= 10) return 'timer-warning';
    return '';
  };

  if (isLoading) {
    return (
      <div className="quiz-container">
        <div className="loading">
          <div className="loading-spinner"></div>
          <p>Loading questions for {difficulty} difficulty...</p>
          <p style={{ fontSize: '0.9rem', color: '#666', marginTop: '1rem' }}>
            If this takes too long, we'll use backup questions.
          </p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="quiz-container">
        <div className="error">
          <div className="error-icon">⚠️</div>
          <h3>Oops! Something went wrong</h3>
          <p>{error}</p>
          <button 
            className="btn btn-primary" 
            onClick={() => window.location.reload()}
            style={{ marginTop: '1rem' }}
          >
            Try Again
          </button>
        </div>
      </div>
    );
  }

  if (questions.length === 0) {
    return (
      <div className="quiz-container">
        <div className="error">
          <div className="error-icon">📝</div>
          <h3>No questions available</h3>
          <p>We couldn't find any questions for the selected difficulty.</p>
          <button 
            className="btn btn-primary" 
            onClick={() => navigate('/')}
            style={{ marginTop: '1rem' }}
          >
            Go Back
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="quiz-container slide-in">
      {/* Header */}
      <div className="progress-container">
        <div className="progress-bar">
          <div 
            className="progress-fill" 
            style={{ width: `${progress}%` }}
          ></div>
        </div>
        <div className="progress-text">
          Question {currentQuestionIndex + 1} of {questions.length}
        </div>
      </div>

      {/* Timer and Data Source */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
        <div className={`timer ${getTimerClass()}`}>
          ⏱️ {timeLeft}s
        </div>
        <div style={{ 
          fontSize: '0.8rem', 
          color: '#666', 
          background: '#f8fafc', 
          padding: '4px 8px', 
          borderRadius: '12px',
          border: '1px solid #e2e8f0'
        }}>
          📡 {dataSource}
        </div>
        <div style={{ 
          fontSize: '0.7rem', 
          color: '#666', 
          background: '#f0f9ff', 
          padding: '2px 6px', 
          borderRadius: '8px',
          border: '1px solid #bae6fd'
        }}>
          🎯 Pool: {questionPoolStats.availableQuestions} left
        </div>
      </div>

      {/* Question */}
      {currentQuestion && (
        <Question
          question={currentQuestion}
          questionNumber={currentQuestionIndex + 1}
          onAnswerSelect={handleAnswerSelect}
          selectedAnswer={userAnswers[currentQuestionIndex]}
          isAnswered={isAnswered}
          showResult={showResult}
          timeLeft={timeLeft}
        />
      )}

      {/* Navigation */}
      <div className="navigation">
        <button
          className="btn btn-secondary"
          onClick={handlePrevious}
          disabled={currentQuestionIndex === 0}
        >
          ← Previous
        </button>

        <div className="navigation-center">
          <span style={{ color: '#666', fontSize: '0.9rem' }}>
            {Object.keys(userAnswers).length} / {questions.length} answered
          </span>
        </div>

        <button
          className="btn btn-primary"
          onClick={handleNext}
          disabled={currentQuestionIndex === questions.length - 1}
        >
          Next →
        </button>
      </div>

      {/* Skip button (if not answered) */}
      {!isAnswered && (
        <div style={{ textAlign: 'center', marginTop: '1rem' }}>
          <button
            className="btn btn-secondary btn-small"
            onClick={() => handleAnswerSelect('skipped')}
          >
            Skip Question
          </button>
        </div>
      )}
    </div>
  );
};

export default Quiz;
