<<<<<<< HEAD
# 🧠 Quiz Master - React Quiz App

A modern, interactive quiz application built with React that fetches questions from the Open Trivia DB API. Test your knowledge across different difficulty levels with a beautiful, responsive interface.

## ✨ Features

### Core Features
- **Interactive Quiz Interface**: Clean, responsive design that works on desktop and mobile
- **Multiple Difficulty Levels**: Easy, Medium, and Hard questions
- **Real-time Scoring**: Track correct/incorrect answers with instant feedback
- **Timer per Question**: 30-second timer with visual countdown
- **Progress Tracking**: Visual progress bar and question counter
- **Detailed Results**: Comprehensive results page with answer explanations
- **High Score Tracking**: Persistent high scores using localStorage

### Technical Features
- **React Router**: Navigation between Home, Quiz, and Results pages
- **State Management**: Efficient state management with React hooks
- **API Integration**: Fetches questions from Open Trivia DB API
- **Error Handling**: Robust error handling with retry logic
- **Responsive Design**: Mobile-first design with CSS animations
- **Accessibility**: Keyboard navigation and ARIA labels

### Bonus Features
- **Smooth Animations**: Fade-in and slide-in animations for better UX
- **Auto-advance**: Questions auto-advance after showing results
- **Skip Functionality**: Option to skip questions
- **Timeout Handling**: Auto-submit when time runs out
- **High Score Persistence**: Best scores saved per difficulty level
- **Visual Feedback**: Color-coded results and progress indicators

## 🚀 Getting Started

### Prerequisites
- Node.js (version 14 or higher)
- npm or yarn package manager

### Installation

1. **Clone or download the project**
   ```bash
   cd "Quiz App"
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Start the development server**
   ```bash
   npm start
   ```

4. **Open your browser**
   Navigate to `http://localhost:3000` to view the application.

## 🎮 How to Play

1. **Choose Difficulty**: Select Easy, Medium, or Hard on the home page
2. **Start Quiz**: Click "Start Quiz" to begin
3. **Answer Questions**: 
   - Read each question carefully
   - Select your answer from 4 options
   - You have 30 seconds per question
   - Questions auto-advance after 2 seconds
4. **View Results**: See your score and detailed answer breakdown
5. **Try Again**: Retry the same difficulty or start a new quiz

## 🏗️ Project Structure

```
src/
├── components/
│   ├── Home.js          # Landing page with difficulty selection
│   ├── Quiz.js          # Main quiz component with timer and navigation
│   ├── Question.js      # Individual question display component
│   └── Results.js       # Results page with score and answer details
├── utils/
│   └── api.js           # API utilities for fetching questions
├── App.js               # Main app component with routing
├── App.css              # Component styles and animations
├── index.js             # React app entry point
└── index.css            # Global styles and base styles
```

## 🎨 Design Features

- **Modern UI**: Clean, card-based design with gradients and shadows
- **Responsive Layout**: Works seamlessly on desktop, tablet, and mobile
- **Color-coded Feedback**: Green for correct, red for incorrect answers
- **Smooth Animations**: Fade-in, slide-in, and pulse animations
- **Typography**: Inter font family for excellent readability
- **Visual Hierarchy**: Clear information architecture and spacing

## 🔧 Technical Implementation

### State Management
- Uses React hooks (useState, useEffect, useCallback)
- Efficient state updates and re-renders
- Proper cleanup of timers and effects

### API Integration
- Fetches from Open Trivia DB API
- Error handling with retry logic
- Timeout protection (10 seconds)
- Data validation and normalization

### Routing
- React Router for navigation
- State passing between routes
- Browser history management

### Performance
- Optimized re-renders with useCallback
- Efficient array shuffling
- Minimal API calls with caching

## 🎯 Quiz Features

### Question Types
- Multiple choice questions only
- 4 options per question
- Randomized option order
- HTML entity decoding

### Scoring System
- Real-time score tracking
- Percentage calculation
- High score persistence
- Detailed answer breakdown

### Timer System
- 30-second countdown per question
- Visual timer with color changes
- Auto-submit on timeout
- Warning states (10s, 5s)

## 📱 Mobile Responsiveness

- Touch-friendly button sizes
- Responsive grid layouts
- Mobile-optimized navigation
- Swipe-friendly interface
- Optimized for portrait orientation

## 🎨 Customization

### Styling
- CSS custom properties for easy theming
- Modular component styles
- Consistent design system
- Easy color scheme changes

### Configuration
- Adjustable timer duration
- Configurable question count
- Difficulty level customization
- API endpoint configuration

## 🐛 Error Handling

- Network error recovery
- API timeout handling
- Invalid data validation
- User-friendly error messages
- Graceful fallbacks

## 🚀 Deployment

### Build for Production
```bash
npm run build
```

### Deploy to Netlify/Vercel
1. Build the project
2. Upload the `build` folder
3. Configure routing for SPA

## 📊 Performance Metrics

- Fast initial load time
- Smooth animations (60fps)
- Efficient memory usage
- Minimal bundle size
- Optimized API calls

## 🔮 Future Enhancements

- [ ] Category selection
- [ ] Custom question sets
- [ ] Multiplayer mode
- [ ] Leaderboards
- [ ] Question difficulty adjustment
- [ ] Sound effects
- [ ] Dark mode theme
- [ ] Offline mode with cached questions

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly
5. Submit a pull request

## 📄 License

This project is open source and available under the MIT License.

## 🙏 Acknowledgments

- [Open Trivia DB](https://opentdb.com/) for providing the question API
- React team for the amazing framework
- The open-source community for inspiration and tools

---

**Happy Quizzing! 🎉**
=======
# Quiz-App
>>>>>>> 13c53a63e3e2bb47b3904dad187254f136498bc3
