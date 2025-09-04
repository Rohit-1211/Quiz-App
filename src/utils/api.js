// API utility for fetching questions from Open Trivia DB
const API_BASE_URL = 'https://opentdb.com/api.php';

// Default parameters for the API
const DEFAULT_PARAMS = {
  amount: 10,
  type: 'multiple',
  encode: 'url3986'
};

// Simple API URL for basic testing
const SIMPLE_API_URL = 'https://opentdb.com/api.php?amount=10';

// Configuration for data source
const USE_LOCAL_JSON = false; // Set to true to use local JSON instead of API

// Question tracking to prevent repeats
let usedQuestionIds = new Set();
let currentQuestionPool = [];

// Fallback questions in case API fails
const FALLBACK_QUESTIONS = {
  easy: [
    {
      id: 'fallback_1',
      category: 'General Knowledge',
      type: 'multiple',
      difficulty: 'easy',
      question: 'What is the capital of France?',
      correct_answer: 'Paris',
      incorrect_answers: ['London', 'Berlin', 'Madrid'],
      timestamp: Date.now(),
      source: 'fallback'
    },
    {
      id: 'fallback_2',
      category: 'General Knowledge',
      type: 'multiple',
      difficulty: 'easy',
      question: 'What is 2 + 2?',
      correct_answer: '4',
      incorrect_answers: ['3', '5', '6'],
      timestamp: Date.now(),
      source: 'fallback'
    },
    {
      id: 'fallback_3',
      category: 'General Knowledge',
      type: 'multiple',
      difficulty: 'easy',
      question: 'What color is the sun?',
      correct_answer: 'Yellow',
      incorrect_answers: ['Blue', 'Green', 'Red'],
      timestamp: Date.now(),
      source: 'fallback'
    },
    {
      id: 'fallback_4',
      category: 'General Knowledge',
      type: 'multiple',
      difficulty: 'easy',
      question: 'How many days are in a week?',
      correct_answer: '7',
      incorrect_answers: ['5', '6', '8'],
      timestamp: Date.now(),
      source: 'fallback'
    },
    {
      id: 'fallback_5',
      category: 'General Knowledge',
      type: 'multiple',
      difficulty: 'easy',
      question: 'What is the largest planet in our solar system?',
      correct_answer: 'Jupiter',
      incorrect_answers: ['Saturn', 'Earth', 'Mars'],
      timestamp: Date.now(),
      source: 'fallback'
    }
  ],
  medium: [
    {
      id: 'fallback_6',
      category: 'Science',
      type: 'multiple',
      difficulty: 'medium',
      question: 'What is the chemical symbol for gold?',
      correct_answer: 'Au',
      incorrect_answers: ['Go', 'Gd', 'Ag'],
      timestamp: Date.now(),
      source: 'fallback'
    },
    {
      id: 'fallback_7',
      category: 'Science',
      type: 'multiple',
      difficulty: 'medium',
      question: 'What is the speed of light in vacuum?',
      correct_answer: '299,792,458 m/s',
      incorrect_answers: ['300,000,000 m/s', '299,000,000 m/s', '301,000,000 m/s'],
      timestamp: Date.now(),
      source: 'fallback'
    },
    {
      id: 'fallback_8',
      category: 'Science',
      type: 'multiple',
      difficulty: 'medium',
      question: 'What is the largest organ in the human body?',
      correct_answer: 'Skin',
      incorrect_answers: ['Liver', 'Lung', 'Heart'],
      timestamp: Date.now(),
      source: 'fallback'
    },
    {
      id: 'fallback_9',
      category: 'Science',
      type: 'multiple',
      difficulty: 'medium',
      question: 'What is the hardest natural substance on Earth?',
      correct_answer: 'Diamond',
      incorrect_answers: ['Quartz', 'Topaz', 'Ruby'],
      timestamp: Date.now(),
      source: 'fallback'
    },
    {
      id: 'fallback_10',
      category: 'Science',
      type: 'multiple',
      difficulty: 'medium',
      question: 'What is the smallest unit of matter?',
      correct_answer: 'Atom',
      incorrect_answers: ['Molecule', 'Cell', 'Electron'],
      timestamp: Date.now(),
      source: 'fallback'
    }
  ],
  hard: [
    {
      id: 'fallback_11',
      category: 'Advanced Science',
      type: 'multiple',
      difficulty: 'hard',
      question: 'What is the Heisenberg Uncertainty Principle?',
      correct_answer: 'You cannot simultaneously know the exact position and momentum of a particle',
      incorrect_answers: [
        'Energy cannot be created or destroyed',
        'Light behaves as both wave and particle',
        'Time dilation occurs at high speeds'
      ],
      timestamp: Date.now(),
      source: 'fallback'
    },
    {
      id: 'fallback_12',
      category: 'Advanced Science',
      type: 'multiple',
      difficulty: 'hard',
      question: 'What is the Schwarzschild radius?',
      correct_answer: 'The radius at which a mass becomes a black hole',
      incorrect_answers: [
        'The radius of the event horizon',
        'The distance light travels in one second',
        'The radius of a neutron star'
      ],
      timestamp: Date.now(),
      source: 'fallback'
    },
    {
      id: 'fallback_13',
      category: 'Advanced Science',
      type: 'multiple',
      difficulty: 'hard',
      question: 'What is quantum entanglement?',
      correct_answer: 'When particles become connected and share properties instantaneously',
      incorrect_answers: [
        'When particles collide and merge',
        'When particles orbit each other',
        'When particles have the same charge'
      ],
      timestamp: Date.now(),
      source: 'fallback'
    },
    {
      id: 'fallback_14',
      category: 'Advanced Science',
      type: 'multiple',
      difficulty: 'hard',
      question: 'What is the Riemann Hypothesis?',
      correct_answer: 'A conjecture about the distribution of prime numbers',
      incorrect_answers: [
        'A theorem about calculus',
        'A law about thermodynamics',
        'A principle about relativity'
      ],
      timestamp: Date.now(),
      source: 'fallback'
    },
    {
      id: 'fallback_15',
      category: 'Advanced Science',
      type: 'multiple',
      difficulty: 'hard',
      question: 'What is dark matter?',
      correct_answer: 'Matter that does not emit or interact with electromagnetic radiation',
      incorrect_answers: [
        'Matter that is completely invisible',
        'Matter that exists in another dimension',
        'Matter that moves faster than light'
      ],
      timestamp: Date.now(),
      source: 'fallback'
    }
  ]
};

/**
 * Load questions from local JSON file
 * @param {string} difficulty - 'easy', 'medium', or 'hard'
 * @param {number} amount - Number of questions to fetch (default: 10)
 * @returns {Promise<Array>} Array of question objects
 */
export const loadLocalQuestions = async (difficulty = 'medium', amount = 10) => {
  try {
    const response = await fetch('/src/data/questions.json');
    if (!response.ok) {
      throw new Error('Failed to load local questions');
    }
    
    const data = await response.json();
    const questions = data[difficulty] || data.medium;
    
    if (!questions || questions.length === 0) {
      throw new Error(`No questions found for difficulty: ${difficulty}`);
    }
    
    // Shuffle and select the requested amount
    const shuffled = shuffleArray([...questions]);
    const selected = shuffled.slice(0, Math.min(amount, shuffled.length));
    
    // Add metadata
    return selected.map((question, index) => ({
      ...question,
      id: `local_${question.id}_${index}`,
      timestamp: Date.now(),
      source: 'local'
    }));
    
  } catch (error) {
    console.error('Error loading local questions:', error);
    throw new Error('Failed to load local questions');
  }
};

/**
 * Fetch questions from Open Trivia DB API
 * @param {string} difficulty - 'easy', 'medium', or 'hard'
 * @param {number} amount - Number of questions to fetch (default: 10)
 * @returns {Promise<Array>} Array of question objects
 */
export const fetchQuestions = async (difficulty = 'medium', amount = 10) => {
  // Validate difficulty parameter
  const validDifficulties = ['easy', 'medium', 'hard'];
  if (!validDifficulties.includes(difficulty)) {
    throw new Error(`Invalid difficulty. Must be one of: ${validDifficulties.join(', ')}`);
  }

  // Validate amount parameter
  if (amount < 1 || amount > 50) {
    throw new Error('Amount must be between 1 and 50');
  }

  let questions = [];

  // Use local JSON if configured
  if (USE_LOCAL_JSON) {
    try {
      questions = await loadLocalQuestions(difficulty, amount);
    } catch (error) {
      console.warn('Local questions failed, trying API:', error.message);
      // Fall through to API attempt
    }
  }

  // Try API if local JSON failed or not configured
  if (questions.length === 0) {
    try {
      // First try the simple API URL
      console.log('Trying simple API first...');
      questions = await fetchSimpleQuestions();
      
      // If we need more questions, try the advanced API
      if (questions.length < amount) {
        console.log('Simple API returned fewer questions, trying advanced API...');
        
        // Build query parameters - fetch more questions to have a larger pool
        const poolSize = Math.max(amount * 3, 20); // Get 3x the amount or minimum 20
        const params = new URLSearchParams({
          ...DEFAULT_PARAMS,
          amount: poolSize.toString(),
          difficulty: difficulty
        });

        // Make API request with timeout
        const controller = new AbortController();
        const timeoutId = setTimeout(() => controller.abort(), 5000); // 5 second timeout

        const response = await fetch(`${API_BASE_URL}?${params}`, {
          signal: controller.signal,
          headers: {
            'Accept': 'application/json',
            'Content-Type': 'application/json'
          }
        });

        clearTimeout(timeoutId);

        if (!response.ok) {
          throw new Error(`HTTP error! status: ${response.status}`);
        }

        const data = await response.json();

        // Check for API errors
        if (data.response_code !== 0) {
          throw new Error(getErrorMessage(data.response_code));
        }

        // Validate response data
        if (!data.results || !Array.isArray(data.results)) {
          throw new Error('Invalid response format from API');
        }

        if (data.results.length === 0) {
          throw new Error('No questions available for the selected difficulty');
        }

        // Process and normalize questions
        const advancedQuestions = data.results.map((question, index) => ({
          id: `api_${difficulty}_${Date.now()}_${index}`,
          category: question.category,
          type: question.type,
          difficulty: question.difficulty,
          question: question.question,
          correct_answer: question.correct_answer,
          incorrect_answers: question.incorrect_answers || [],
          // Add additional metadata
          timestamp: Date.now(),
          source: 'opentdb'
        }));
        
        // Combine simple and advanced questions
        questions = [...questions, ...advancedQuestions];
      }

    } catch (error) {
      console.warn('API failed, using fallback questions:', error.message);
      
      // Use fallback questions if API fails
      const fallbackQuestions = FALLBACK_QUESTIONS[difficulty] || FALLBACK_QUESTIONS.medium;
      
      // Create a larger pool from fallback questions
      const poolSize = Math.max(amount * 3, 20);
      questions = [];
      
      // Repeat fallback questions to create a larger pool
      while (questions.length < poolSize) {
        const randomIndex = Math.floor(Math.random() * fallbackQuestions.length);
        const question = { ...fallbackQuestions[randomIndex] };
        question.id = `fallback_${difficulty}_${Date.now()}_${Math.random()}`;
        questions.push(question);
      }
    }
  }

  // Filter out already used questions
  const availableQuestions = questions.filter(q => !usedQuestionIds.has(q.id));
  
  // If we don't have enough unused questions, reset the used questions set
  if (availableQuestions.length < amount) {
    console.log('Not enough unused questions, resetting used questions pool');
    usedQuestionIds.clear();
    // Use all questions since we reset the pool
    const shuffled = shuffleArray([...questions]);
    const selected = shuffled.slice(0, amount);
    
    // Mark these questions as used
    selected.forEach(q => usedQuestionIds.add(q.id));
    
    return selected;
  }

  // Select random questions from available pool
  const shuffled = shuffleArray([...availableQuestions]);
  const selected = shuffled.slice(0, amount);
  
  // Mark these questions as used
  selected.forEach(q => usedQuestionIds.add(q.id));
  
  return selected;
};

/**
 * Get user-friendly error message based on API response code
 * @param {number} responseCode - API response code
 * @returns {string} Error message
 */
const getErrorMessage = (responseCode) => {
  const errorMessages = {
    1: 'No results found for the specified parameters',
    2: 'Invalid parameter in the request',
    3: 'Token not found. Please try again.',
    4: 'Session token has returned all possible questions. Please try again.',
    5: 'Too many requests. Please wait a moment and try again.'
  };

  return errorMessages[responseCode] || 'Unknown API error occurred';
};

/**
 * Fetch questions with retry logic
 * @param {string} difficulty - Difficulty level
 * @param {number} amount - Number of questions
 * @param {number} maxRetries - Maximum number of retry attempts
 * @returns {Promise<Array>} Array of question objects
 */
export const fetchQuestionsWithRetry = async (difficulty = 'medium', amount = 10, maxRetries = 3) => {
  let lastError;
  
  for (let attempt = 1; attempt <= maxRetries; attempt++) {
    try {
      return await fetchQuestions(difficulty, amount);
    } catch (error) {
      lastError = error;
      
      // Don't retry for certain errors
      if (error.message.includes('Invalid difficulty') || 
          error.message.includes('Amount must be')) {
        throw error;
      }
      
      // Wait before retrying (exponential backoff)
      if (attempt < maxRetries) {
        const delay = Math.pow(2, attempt) * 1000; // 2s, 4s, 8s
        await new Promise(resolve => setTimeout(resolve, delay));
      }
    }
  }
  
  throw lastError;
};

/**
 * Get available categories from Open Trivia DB
 * @returns {Promise<Array>} Array of category objects
 */
export const fetchCategories = async () => {
  try {
    const response = await fetch('https://opentdb.com/api_category.php', {
      headers: {
        'Accept': 'application/json',
        'Content-Type': 'application/json'
      }
    });

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    const data = await response.json();
    return data.trivia_categories || [];

  } catch (error) {
    console.error('Error fetching categories:', error);
    throw new Error('Failed to load categories');
  }
};

/**
 * Validate question data structure
 * @param {Object} question - Question object to validate
 * @returns {boolean} True if valid
 */
export const validateQuestion = (question) => {
  const requiredFields = ['question', 'correct_answer', 'incorrect_answers', 'difficulty'];
  
  return requiredFields.every(field => {
    if (field === 'incorrect_answers') {
      return Array.isArray(question[field]) && question[field].length >= 2;
    }
    return question[field] && typeof question[field] === 'string';
  });
};

/**
 * Shuffle array using Fisher-Yates algorithm
 * @param {Array} array - Array to shuffle
 * @returns {Array} Shuffled array
 */
export const shuffleArray = (array) => {
  const shuffled = [...array];
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
  }
  return shuffled;
};

/**
 * Decode HTML entities in text
 * @param {string} html - HTML string to decode
 * @returns {string} Decoded string
 */
export const decodeHtml = (html) => {
  const txt = document.createElement('textarea');
  txt.innerHTML = html;
  return txt.value;
};

/**
 * Test API connection with the simple URL
 * @returns {Promise<boolean>} True if API is accessible
 */
export const testApiConnection = async () => {
  try {
    console.log('Testing API with URL:', SIMPLE_API_URL);
    const response = await fetch(SIMPLE_API_URL, {
      method: 'GET',
      headers: {
        'Accept': 'application/json',
      },
      signal: AbortSignal.timeout(5000) // 5 second timeout
    });
    
    if (!response.ok) {
      console.error('API response not OK:', response.status, response.statusText);
      return false;
    }
    
    const data = await response.json();
    console.log('API test response:', data);
    
    const isValid = data.response_code === 0 && data.results && data.results.length > 0;
    console.log('API test result:', isValid);
    
    return isValid;
    
  } catch (error) {
    console.warn('API connection test failed:', error.message);
    return false;
  }
};

/**
 * Fetch questions using the simple API URL
 * @returns {Promise<Array>} Array of question objects
 */
export const fetchSimpleQuestions = async () => {
  try {
    console.log('Fetching questions from:', SIMPLE_API_URL);
    const response = await fetch(SIMPLE_API_URL, {
      method: 'GET',
      headers: {
        'Accept': 'application/json',
      },
      signal: AbortSignal.timeout(10000) // 10 second timeout
    });
    
    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }
    
    const data = await response.json();
    console.log('API response:', data);
    
    if (data.response_code !== 0) {
      throw new Error(getErrorMessage(data.response_code));
    }
    
    if (!data.results || !Array.isArray(data.results)) {
      throw new Error('Invalid response format from API');
    }
    
    if (data.results.length === 0) {
      throw new Error('No questions available');
    }
    
    // Process and normalize questions
    const processedQuestions = data.results.map((question, index) => ({
      id: `simple_api_${Date.now()}_${index}`,
      category: question.category,
      type: question.type,
      difficulty: question.difficulty,
      question: question.question,
      correct_answer: question.correct_answer,
      incorrect_answers: question.incorrect_answers || [],
      timestamp: Date.now(),
      source: 'opentdb_simple'
    }));
    
    console.log('Processed questions:', processedQuestions.length);
    return processedQuestions;
    
  } catch (error) {
    console.error('Simple API fetch failed:', error);
    throw error;
  }
};

/**
 * Get available data sources and their status
 * @returns {Promise<Object>} Status of different data sources
 */
export const getDataSourceStatus = async () => {
  const status = {
    api: false,
    local: false,
    fallback: true
  };
  
  // Test API
  try {
    status.api = await testApiConnection();
  } catch (error) {
    console.warn('API test failed:', error.message);
  }
  
  // Test local JSON
  try {
    const response = await fetch('/src/data/questions.json');
    status.local = response.ok;
  } catch (error) {
    console.warn('Local JSON test failed:', error.message);
  }
  
  return status;
};

/**
 * Reset the used questions pool to get fresh questions
 */
export const resetQuestionPool = () => {
  usedQuestionIds.clear();
  currentQuestionPool = [];
  console.log('Question pool reset - fresh questions will be loaded');
};

/**
 * Get fresh questions (resets pool first)
 * @param {string} difficulty - 'easy', 'medium', or 'hard'
 * @param {number} amount - Number of questions to fetch (default: 10)
 * @returns {Promise<Array>} Array of fresh question objects
 */
export const getFreshQuestions = async (difficulty = 'medium', amount = 10) => {
  resetQuestionPool();
  return await fetchQuestions(difficulty, amount);
};

/**
 * Get statistics about the question pool
 * @returns {Object} Statistics about used and available questions
 */
export const getQuestionPoolStats = () => {
  return {
    usedQuestions: usedQuestionIds.size,
    poolSize: currentQuestionPool.length,
    availableQuestions: currentQuestionPool.length - usedQuestionIds.size
  };
};
