import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { testApiConnection, resetQuestionPool, fetchSimpleQuestions } from '../utils/api';

const Home = () => {
  const navigate = useNavigate();
  const [difficulty, setDifficulty] = useState('medium');
  const [isLoading, setIsLoading] = useState(false);
  const [apiStatus, setApiStatus] = useState('unknown');
  const [simpleApiStatus, setSimpleApiStatus] = useState('unknown');

  const difficulties = [
    { value: 'easy', label: 'Easy', color: '#10b981' },
    { value: 'medium', label: 'Medium', color: '#f59e0b' },
    { value: 'hard', label: 'Hard', color: '#ef4444' }
  ];

  const handleStartQuiz = () => {
    setIsLoading(true);
    // Small delay for better UX
    setTimeout(() => {
      navigate('/quiz', { state: { difficulty } });
    }, 500);
  };

  const handleTestQuiz = () => {
    navigate('/quiz', { state: { difficulty: 'easy' } });
  };

  const handleTestApi = async () => {
    setApiStatus('testing');
    try {
      const isConnected = await testApiConnection();
      setApiStatus(isConnected ? 'connected' : 'failed');
    } catch (error) {
      setApiStatus('error');
    }
  };

  const handleFreshQuiz = () => {
    resetQuestionPool();
    navigate('/quiz', { state: { difficulty, fresh: true } });
  };

  const handleTestSimpleApi = async () => {
    setSimpleApiStatus('testing');
    try {
      const questions = await fetchSimpleQuestions();
      setSimpleApiStatus(questions.length > 0 ? 'success' : 'failed');
      console.log('Simple API test successful:', questions.length, 'questions loaded');
    } catch (error) {
      setSimpleApiStatus('error');
      console.error('Simple API test failed:', error);
    }
  };

  return (
    <div className="quiz-container fade-in">
      <h1 className="quiz-title">🧠 Quiz Master</h1>
      <p className="quiz-subtitle">
        Test your knowledge with our interactive quiz! Choose your difficulty level and see how many questions you can answer correctly.
      </p>
      
      <div className="difficulty-selector">
        {difficulties.map((diff) => (
          <button
            key={diff.value}
            className={`difficulty-btn ${difficulty === diff.value ? 'selected' : ''}`}
            onClick={() => setDifficulty(diff.value)}
            style={{
              borderColor: difficulty === diff.value ? diff.color : undefined,
              backgroundColor: difficulty === diff.value ? diff.color : undefined
            }}
          >
            {diff.label}
          </button>
        ))}
      </div>

      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-number">10</div>
          <div className="stat-label">Questions</div>
        </div>
        <div className="stat-card">
          <div className="stat-number">30s</div>
          <div className="stat-label">Per Question</div>
        </div>
        <div className="stat-card">
          <div className="stat-number">4</div>
          <div className="stat-label">Options Each</div>
        </div>
      </div>

      <div style={{ textAlign: 'center' }}>
        <button
          className="btn btn-primary btn-large btn-hover"
          onClick={handleStartQuiz}
          disabled={isLoading}
        >
          {isLoading ? (
            <>
              <div className="loading-spinner" style={{ display: 'inline-block', width: '20px', height: '20px', marginRight: '8px' }}></div>
              Starting...
            </>
          ) : (
            '🚀 Start Quiz'
          )}
        </button>
        
        <div style={{ marginTop: '1rem', display: 'flex', gap: '8px', justifyContent: 'center', flexWrap: 'wrap' }}>
          <button
            className="btn btn-secondary btn-small"
            onClick={handleTestQuiz}
            style={{ fontSize: '0.8rem' }}
          >
            🧪 Test Navigation (Quick)
          </button>
          <button
            className="btn btn-secondary btn-small"
            onClick={handleTestApi}
            disabled={apiStatus === 'testing'}
            style={{ fontSize: '0.8rem' }}
          >
            {apiStatus === 'testing' ? '🔄 Testing...' :
             apiStatus === 'connected' ? '✅ API Connected' :
             apiStatus === 'failed' ? '❌ API Failed' :
             apiStatus === 'error' ? '⚠️ API Error' :
             '🌐 Test API'}
          </button>
          <button
            className="btn btn-primary btn-small"
            onClick={handleTestSimpleApi}
            disabled={simpleApiStatus === 'testing'}
            style={{ fontSize: '0.8rem' }}
          >
            {simpleApiStatus === 'testing' ? '🔄 Testing Simple...' :
             simpleApiStatus === 'success' ? '✅ Simple API Works' :
             simpleApiStatus === 'failed' ? '❌ Simple API Failed' :
             simpleApiStatus === 'error' ? '⚠️ Simple API Error' :
             '🎯 Test Simple API'}
          </button>
          <button
            className="btn btn-success btn-small"
            onClick={handleFreshQuiz}
            style={{ fontSize: '0.8rem' }}
          >
            🆕 Fresh Questions
          </button>
        </div>
      </div>

      <div style={{ textAlign: 'center', marginTop: '2rem', color: '#666', fontSize: '0.9rem' }}>
        <p>💡 <strong>Tip:</strong> You have 30 seconds per question. Choose wisely!</p>
      </div>
    </div>
  );
};

export default Home;
