# 🧙‍♂️ Dobby the Guessing Master

An intelligent Akinator-style guessing game powered by AI that can guess what you're thinking of by asking strategic questions. Built with Next.js, TypeScript, and the Dobby AI model.

![Dobby Guessing Master](./public/Dobby.png)

## ✨ Features

- **Systematic Guessing Logic**: Uses decision trees and pattern recognition instead of random AI responses
- **Category-Aware Intelligence**: Specialized logic for different categories (characters, objects, animals, places, concepts)
- **International Artist Recognition**: Specifically designed to identify artists from various cultures including Indian musicians like Arijit Singh
- **Beautiful UI**: Modern glassmorphism design with smooth animations and interactive elements
- **Smart Question Strategy**: Asks strategic questions to narrow down possibilities efficiently
- **Pattern Detection**: Recognizes specific patterns like non-Western musicians, tech innovators, etc.

## 🚀 Getting Started

### Prerequisites

- Node.js 18.17+ (or 20+ recommended)
- npm, yarn, or pnpm package manager
- A Fireworks AI API key

### Installation

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd dobby-guessmaster
   ```

2. **Install dependencies**
   ```bash
   npm install
   # or
   yarn install
   # or
   pnpm install
   ```

3. **Set up environment variables**
   
   Create a `.env.local` file in the root directory:
   ```env
   DOBBY_AI_API_KEY=your_fireworks_ai_api_key_here
   ```

   To get a Fireworks AI API key:
   - Visit [Fireworks AI](https://fireworks.ai/)
   - Sign up for an account
   - Navigate to your API keys section
   - Generate a new API key

4. **Add the Dobby image**
   
   Make sure the `Dobby.png` file is placed in the `public` directory.

5. **Run the development server**
   ```bash
   npm run dev
   # or
   yarn dev
   # or
   pnpm dev
   ```

6. **Open your browser**
   
   Navigate to [http://localhost:3000](http://localhost:3000) to see the application.

## 🎮 How to Play

1. **Select a Category**: Choose from Characters, Objects, Animals, Places, or Concepts
2. **Think of Something**: Pick any person, object, animal, place, or concept within your chosen category
3. **Answer Questions**: Dobby will ask up to 20 strategic yes/no questions
4. **Get Amazed**: Watch as Dobby makes an intelligent guess based on your answers!

## 🏗️ Project Structure

```
dobby-guessmaster/
├── public/
│   └── Dobby.png              # Custom Dobby character image
├── src/
│   └── pages/
│       ├── index.tsx          # Main game interface
│       └── api/
│           └── dobby/
│               └── guess.ts   # Backend logic and AI integration
├── .env.local                 # Environment variables (create this)
├── package.json
├── next.config.js
└── README.md
```

## 🧠 Technical Architecture

### Backend Logic (`src/pages/api/dobby/guess.ts`)

- **Systematic Guessing**: `makeSystematicGuess()` function uses decision trees
- **Category-Specific Logic**: Dedicated functions for each category
- **Pattern Analysis**: `analyzeHistorySystematically()` detects specific patterns
- **AI Integration**: Fallback to Dobby AI model for complex cases
- **Validation**: Guess validation and reasoning generation

### Frontend (`src/pages/index.tsx`)

- **React Hooks**: State management for game flow
- **Modern UI**: Glassmorphism design with CSS animations
- **Responsive Design**: Works on desktop and mobile devices
- **Interactive Elements**: Hover effects and smooth transitions

## 🎯 Key Improvements Made

### Backend Enhancements
1. **Systematic Decision Trees**: Replaced random AI guessing with logical decision trees
2. **Pattern Recognition**: Detects patterns like "Indian Playback Singer" or "Tech Innovator"
3. **Enhanced Knowledge Base**: Expanded database with international artists
4. **Smart Validation**: Prevents abstract guesses when specific people are indicated

### UI Improvements
1. **Custom Character**: Integrated custom Dobby image with animations
2. **Enhanced Styling**: Modern gradients, shadows, and glassmorphism effects
3. **Interactive Buttons**: Hover effects and scaling animations
4. **Improved Typography**: Better font hierarchy and visual appeal

## 🌟 Special Features

### International Artist Recognition
The system is specifically designed to identify artists from various cultures:
- **Indian Musicians**: Arijit Singh, Shreya Ghoshal, A.R. Rahman, Lata Mangeshkar
- **K-pop Artists**: BTS, BLACKPINK, PSY, IU
- **Western Artists**: Taylor Swift, Ed Sheeran, Adele, Bruno Mars

### Pattern Detection Examples
- **Non-Western Musician**: Real person + Musician + Non-English market + Philanthropic
- **Tech Innovator**: Real person + Technology/Innovation focus
- **Bollywood Actor**: Indian + Actor + Bollywood films

## 🔧 Configuration

### Environment Variables
- `DOBBY_AI_API_KEY`: Your Fireworks AI API key for the Dobby model

### Customization
- Modify knowledge bases in `guess.ts` to add more entities
- Adjust UI styling in `index.tsx` for different themes
- Update decision tree logic for better accuracy

## 📦 Dependencies

### Main Dependencies
- `next`: React framework for production
- `react`: UI library
- `typescript`: Type safety

### AI Integration
- Fireworks AI API (sentientfoundation/dobby-unhinged-llama-3-3-70b-new model)

## 🚀 Deployment

### Vercel (Recommended)
1. Push your code to GitHub
2. Connect your repository to Vercel
3. Add your `DOBBY_AI_API_KEY` environment variable
4. Deploy!

### Other Platforms
The app can be deployed on any platform that supports Next.js:
- Netlify
- Railway
- Heroku
- DigitalOcean App Platform

## 🐛 Troubleshooting

### Common Issues

1. **Image not loading**
   - Ensure `Dobby.png` is in the `public` directory
   - Check the file path is correct

2. **API errors**
   - Verify your Fireworks AI API key is correct
   - Check your internet connection
   - Ensure you have API credits

3. **Build errors**
   - Run `npm install` to ensure all dependencies are installed
   - Check Node.js version compatibility

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add some amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## 📝 License

This project is licensed under the MIT License.

## 🙏 Acknowledgments

- Fireworks AI for providing the Dobby AI model
- Next.js team for the amazing framework
- The original Akinator game for inspiration

## 📞 Support

If you encounter any issues or have questions:
1. Check the troubleshooting section above
2. Open an issue on GitHub
3. Review the code comments for implementation details

---

**Made with ❤️ and a touch of magic** ✨
