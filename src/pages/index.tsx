import { useState, useEffect } from 'react';

type QA = { question: string; answer: 'Yes' | 'No' | 'Unknown' | 'Probably' | 'Probably not' };

export default function Home() {
  const [history, setHistory] = useState<QA[]>([]);
  const [currentQuestion, setCurrentQuestion] = useState<string>('');
  const [questionNumber, setQuestionNumber] = useState(0);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [gameState, setGameState] = useState<'start' | 'category' | 'playing' | 'offer' | 'guessing' | 'finished'>('start');
  const [finalGuess, setFinalGuess] = useState<{guess: string, confidence: number, reasoning: string} | null>(null);
  const [debugMode, setDebugMode] = useState(false);
  const [guessOffer, setGuessOffer] = useState<{guess: string, confidence: number, reasoning: string} | null>(null);
  const [lastDebug, setLastDebug] = useState<any>(null);
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);

  useEffect(() => {
    if (gameState === 'start') {
      startNewGame();
    }
  }, [gameState]);

  async function startNewGame() {
    setError(null);
    setHistory([]);
    setQuestionNumber(0);
    setFinalGuess(null);
    setGuessOffer(null);
    setLastDebug(null);
    setSelectedCategory(null);
    setGameState('category');
  }

  async function startGame(category: string) {
    try {
      setLoading(true);
      setError(null);
      setSelectedCategory(category);
      
      const res = await fetch('/api/dobby/guess', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          history: [], 
          questionCount: 0, 
          action: 'question',
          selectedCategory: category
        }),
      });
      
      if (!res.ok) {
        throw new Error(`HTTP error! status: ${res.status}`);
      }
      
      const data = await res.json();
      
      if (data.type === 'question') {
        setCurrentQuestion(data.question);
        setQuestionNumber(data.questionNumber);
        setGameState('playing');
      } else {
        throw new Error('Expected question but got: ' + data.type);
      }
    } catch (err: any) {
      console.error('Error starting game:', err);
      setError('Failed to start the game. Please try again.');
    } finally {
      setLoading(false);
    }
  }

  async function selectCategory(category: string) {
    try {
      setLoading(true);
      setError(null);
      setSelectedCategory(category);
      
      const res = await fetch('/api/dobby/guess', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          history: [], 
          questionCount: 0, 
          action: 'question',
          selectedCategory: category
        }),
      });
      
      const data = await res.json();
      if (data?.question) {
        setCurrentQuestion(data.question);
        setQuestionNumber(data.questionNumber);
        if (data?.debug) setLastDebug(data.debug);
        setGameState('playing');
      }
    } catch (e: any) {
      setError(e?.message || 'Failed to start game');
    } finally {
      setLoading(false);
    }
  }

  const getCategoryButtonStyle = (gradient: string, shadowColor: string) => ({
    padding: '24px',
    fontSize: '16px',
    background: gradient,
    color: 'white',
    border: 'none',
    borderRadius: '16px',
    cursor: loading ? 'not-allowed' : 'pointer',
    opacity: loading ? 0.6 : 1,
    transition: 'all 0.3s ease',
    boxShadow: `0 8px 25px ${shadowColor}`,
    fontWeight: '600'
  });

  const handleButtonHover = (e: React.MouseEvent<HTMLButtonElement>, shadowColor: string, isEnter: boolean) => {
    if (!loading) {
      if (isEnter) {
        e.currentTarget.style.transform = 'translateY(-2px)';
        e.currentTarget.style.boxShadow = `0 12px 35px ${shadowColor}`;
      } else {
        e.currentTarget.style.transform = 'translateY(0)';
        e.currentTarget.style.boxShadow = `0 8px 25px ${shadowColor}`;
      }
    }
  };

  async function acceptGuess() {
    if (!guessOffer) return;
    setFinalGuess(guessOffer);
    setGameState('finished');
    setGuessOffer(null);
  }

  async function declineGuess() {
  
    try {
      setLoading(true);
      const res = await fetch('/api/dobby/guess', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          history, 
          questionCount: questionNumber, 
          action: 'question',
          forceQuestion: true,
          selectedCategory: selectedCategory
        }),
      });
      const data = await res.json();
      if (data?.type === 'guess_offer') {
        setGuessOffer({ guess: data.guess, confidence: data.confidence, reasoning: data.reasoning });
        setGameState('offer');
        return;
      }
      if (data?.question) {
        setCurrentQuestion(data.question);
        setQuestionNumber(data.questionNumber);
        if (data?.debug) setLastDebug(data.debug);
        setGameState('playing');
      }
    } catch (e: any) {
      setError(e?.message || 'Failed to continue questions');
    } finally {
      setGuessOffer(null);
      setLoading(false);
    }
  }

  async function answerQuestion(answer: 'Yes' | 'No' | 'Unknown' | 'Probably' | 'Probably not') {
    const newHistory = [...history, { question: currentQuestion, answer }];
    setHistory(newHistory);
    
    if (questionNumber >= 20) {
     
      await makeFinalGuess(newHistory);
      return;
    }

   
    try {
      setLoading(true);
      const res = await fetch('/api/dobby/guess', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          history: newHistory, 
          questionCount: questionNumber, 
          action: 'question',
          selectedCategory: selectedCategory
        }),
      });
      
      const data = await res.json();
      if (data?.type === 'guess_offer') {
        setGuessOffer({ guess: data.guess, confidence: data.confidence, reasoning: data.reasoning });
        setGameState('offer');
        return;
      }
      if (data?.question) {
        setCurrentQuestion(data.question);
        setQuestionNumber(data.questionNumber);
        if (data?.debug) setLastDebug(data.debug);
      }
    } catch (e: any) {
      setError(e?.message || 'Failed to get next question');
    } finally {
      setLoading(false);
    }
  }

  async function makeFinalGuess(history: QA[]) {
    try {
      setLoading(true);
      setGameState('guessing');
      
      const res = await fetch('/api/dobby/guess', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          history, 
          action: 'guess',
          selectedCategory: selectedCategory
        }),
      });
      
      const data = await res.json();
      if (data?.guess) {
        setFinalGuess({
          guess: data.guess,
          confidence: data.confidence,
          reasoning: data.reasoning
        });
        setGameState('finished');
      }
    } catch (e: any) {
      setError(e?.message || 'Failed to make final guess');
    } finally {
      setLoading(false);
    }
  }

  return (
    <>
      <style jsx>{`
        @keyframes loading {
          0% { transform: translateX(-100%); }
          50% { transform: translateX(0%); }
          100% { transform: translateX(100%); }
        }
        @keyframes pulse {
          0%, 100% { opacity: 1; }
          50% { opacity: 0.7; }
        }
        @keyframes slideIn {
          from { opacity: 0; transform: translateY(20px); }
          to { opacity: 1; transform: translateY(0); }
        }
        @keyframes float {
          0%, 100% { transform: translateY(0px); }
          50% { transform: translateY(-20px); }
        }
        @keyframes glow {
          0%, 100% { box-shadow: 0 0 20px rgba(102, 126, 234, 0.3); }
          50% { box-shadow: 0 0 40px rgba(102, 126, 234, 0.6); }
        }
      `}</style>
      <main style={{ 
        minHeight: '100vh',
        background: 'linear-gradient(135deg, #667eea 0%, #764ba2 50%, #f093fb 100%)',
        padding: '24px',
        fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif',
        position: 'relative',
        overflow: 'hidden'
      }}>
        
        <div style={{
          position: 'absolute',
          top: '10%',
          left: '10%',
          width: '100px',
          height: '100px',
          background: 'rgba(255, 255, 255, 0.1)',
          borderRadius: '50%',
          animation: 'float 6s ease-in-out infinite'
        }} />
        <div style={{
          position: 'absolute',
          top: '60%',
          right: '15%',
          width: '150px',
          height: '150px',
          background: 'rgba(255, 255, 255, 0.05)',
          borderRadius: '50%',
          animation: 'float 8s ease-in-out infinite reverse'
        }} />
        <div style={{
          position: 'absolute',
          bottom: '20%',
          left: '20%',
          width: '80px',
          height: '80px',
          background: 'rgba(255, 255, 255, 0.08)',
          borderRadius: '50%',
          animation: 'float 7s ease-in-out infinite'
        }} />
        <div style={{
          maxWidth: '700px',
          margin: '0 auto',
          textAlign: 'center'
        }}>
          <div style={{
            background: 'rgba(255, 255, 255, 0.95)',
            backdropFilter: 'blur(10px)',
            borderRadius: '20px',
            padding: '40px',
            boxShadow: '0 20px 40px rgba(0, 0, 0, 0.1)',
            border: '1px solid rgba(255, 255, 255, 0.2)',
            animation: 'slideIn 0.6s ease-out'
          }}>
          <h1 style={{
            fontSize: '3rem',
            fontWeight: '800',
            background: 'linear-gradient(135deg, #667eea 0%, #764ba2 50%, #f093fb 100%)',
            WebkitBackgroundClip: 'text',
            WebkitTextFillColor: 'transparent',
            marginBottom: '16px',
            textShadow: '0 4px 8px rgba(0,0,0,0.1)',
            animation: 'glow 3s ease-in-out infinite',
            position: 'relative',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: '5px'
          }}>

            <img 
              src="/Dobby.png" 
              alt="Dobby" 
              style={{
                height: '10rem',
                width: 'auto',
                filter: 'drop-shadow(0 6px 12px rgba(0,0,0,0.3))',
                animation: 'float 4s ease-in-out infinite'
              }}
            />
            Dobby the Guessing Master
            <span style={{ fontSize: '2rem' }}>✨</span>
          </h1>
          <p style={{
            fontSize: '1.1rem',
            color: '#64748b',
            marginBottom: '32px',
            lineHeight: '1.6'
          }}>
            Think of something and I'll guess it by asking strategic questions!
          </p>

      {gameState === 'start' && (
        <button 
          onClick={() => setGameState('start')}
          style={{
            padding: '12px 24px',
            fontSize: '18px',
            backgroundColor: '#4CAF50',
            color: 'white',
            border: 'none',
            borderRadius: '8px',
            cursor: 'pointer'
          }}
        >
          Start New Game
        </button>
      )}

      {gameState === 'category' && (
        <div style={{
          background: 'rgba(255, 255, 255, 0.8)',
          padding: '30px',
          borderRadius: '16px',
          margin: '20px 0',
          textAlign: 'center',
          backdropFilter: 'blur(10px)',
          border: '1px solid rgba(255, 255, 255, 0.3)'
        }}>
          <h2 style={{ 
            marginBottom: '24px', 
            color: '#1e293b',
            fontSize: '1.5rem',
            fontWeight: '600'
          }}>🎯 Select the category you're thinking of</h2>
          <div style={{ 
            display: 'grid', 
            gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', 
            gap: '15px',
            maxWidth: '600px',
            margin: '0 auto'
          }}>
            <button 
              onClick={() => selectCategory('characters')}
              disabled={loading}
              style={getCategoryButtonStyle('linear-gradient(135deg, #667eea 0%, #764ba2 100%)', 'rgba(102, 126, 234, 0.3)')}
              onMouseOver={(e) => handleButtonHover(e, 'rgba(102, 126, 234, 0.4)', true)}
              onMouseOut={(e) => handleButtonHover(e, 'rgba(102, 126, 234, 0.3)', false)}
            >
              👤 Characters
              <div style={{ fontSize: '13px', marginTop: '8px', opacity: 0.9, fontWeight: '400' }}>
                Real people, fictional characters, celebrities
              </div>
            </button>
            
            <button 
              onClick={() => selectCategory('objects')}
              disabled={loading}
              style={getCategoryButtonStyle('linear-gradient(135deg, #ff6b6b 0%, #ee5a24 100%)', 'rgba(255, 107, 107, 0.3)')}
              onMouseOver={(e) => handleButtonHover(e, 'rgba(255, 107, 107, 0.4)', true)}
              onMouseOut={(e) => handleButtonHover(e, 'rgba(255, 107, 107, 0.3)', false)}
            >
              🔧 Objects
              <div style={{ fontSize: '13px', marginTop: '8px', opacity: 0.9, fontWeight: '400' }}>
                Tools, devices, everyday items
              </div>
            </button>
            
            <button 
              onClick={() => selectCategory('animals')}
              disabled={loading}
              style={getCategoryButtonStyle('linear-gradient(135deg, #26d0ce 0%, #1a9e9c 100%)', 'rgba(38, 208, 206, 0.3)')}
              onMouseOver={(e) => handleButtonHover(e, 'rgba(38, 208, 206, 0.4)', true)}
              onMouseOut={(e) => handleButtonHover(e, 'rgba(38, 208, 206, 0.3)', false)}
            >
              🐾 Animals
              <div style={{ fontSize: '13px', marginTop: '8px', opacity: 0.9, fontWeight: '400' }}>
                Wild animals, pets, creatures
              </div>
            </button>
            
            <button 
              onClick={() => selectCategory('places')}
              disabled={loading}
              style={getCategoryButtonStyle('linear-gradient(135deg, #ffa726 0%, #fb8c00 100%)', 'rgba(255, 167, 38, 0.3)')}
              onMouseOver={(e) => handleButtonHover(e, 'rgba(255, 167, 38, 0.4)', true)}
              onMouseOut={(e) => handleButtonHover(e, 'rgba(255, 167, 38, 0.3)', false)}
            >
              🌍 Places
              <div style={{ fontSize: '13px', marginTop: '8px', opacity: 0.9, fontWeight: '400' }}>
                Countries, cities, landmarks
              </div>
            </button>
            
            <button 
              onClick={() => selectCategory('concepts')}
              disabled={loading}
              style={getCategoryButtonStyle('linear-gradient(135deg, #ab47bc 0%, #8e24aa 100%)', 'rgba(171, 71, 188, 0.3)')}
              onMouseOver={(e) => handleButtonHover(e, 'rgba(171, 71, 188, 0.4)', true)}
              onMouseOut={(e) => handleButtonHover(e, 'rgba(171, 71, 188, 0.3)', false)}
            >
              💭 Concepts
              <div style={{ fontSize: '13px', marginTop: '8px', opacity: 0.9, fontWeight: '400' }}>
                Ideas, emotions, abstract things
              </div>
            </button>
            
            <button 
              onClick={() => selectCategory('other')}
              disabled={loading}
              style={getCategoryButtonStyle('linear-gradient(135deg, #78909c 0%, #546e7a 100%)', 'rgba(120, 144, 156, 0.3)')}
              onMouseOver={(e) => handleButtonHover(e, 'rgba(120, 144, 156, 0.4)', true)}
              onMouseOut={(e) => handleButtonHover(e, 'rgba(120, 144, 156, 0.3)', false)}
            >
              ❓ Other
              <div style={{ fontSize: '13px', marginTop: '8px', opacity: 0.9, fontWeight: '400' }}>
                Something else or mixed category
              </div>
            </button>
          </div>
          {loading && <p style={{ marginTop: '20px', color: '#666' }}>Preparing questions...</p>}
        </div>
      )}

      {gameState === 'playing' && (
        <div>
          <div style={{
            background: 'linear-gradient(135deg, rgba(255, 255, 255, 0.95) 0%, rgba(255, 255, 255, 0.85) 100%)',
            padding: '35px',
            borderRadius: '25px',
            margin: '25px 0',
            fontSize: '22px',
            minHeight: '140px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            boxShadow: '0 15px 35px rgba(0, 0, 0, 0.15), inset 0 1px 0 rgba(255, 255, 255, 0.6)',
            border: '2px solid rgba(102, 126, 234, 0.3)',
            position: 'relative',
            overflow: 'hidden',
            backdropFilter: 'blur(15px)'
          }}>
            {loading && (
              <div style={{
                position: 'absolute',
                top: 0,
                left: 0,
                right: 0,
                height: '4px',
                background: 'linear-gradient(90deg, #667eea, #764ba2)',
                animation: 'loading 2s ease-in-out infinite'
              }} />
            )}
            <div style={{
              textAlign: 'center',
              lineHeight: '1.4',
              color: '#2d3748',
              fontWeight: '500'
            }}>
              {loading ? (
                <div>
                  <div style={{ fontSize: '24px', marginBottom: '10px' }}>🤔</div>
                  <div>Dobby is thinking...</div>
                </div>
              ) : (
                <div>
                  <div style={{ fontSize: '16px', color: '#667eea', marginBottom: '10px', fontWeight: '600' }}>
                    Question {questionNumber} • {selectedCategory || 'Unknown Category'}
                  </div>
                  {currentQuestion}
                </div>
              )}
            </div>
          </div>
          
          <div style={{ margin: '30px 0' }}>
            <div style={{ display: 'flex', gap: '12px', justifyContent: 'center', flexWrap: 'wrap' }}>
              <button 
                onClick={() => answerQuestion('Yes')}
                disabled={loading}
                style={{
                  padding: '18px 36px',
                  fontSize: '20px',
                  background: 'linear-gradient(135deg, #48bb78 0%, #38a169 100%)',
                  color: 'white',
                  border: 'none',
                  borderRadius: '15px',
                  cursor: loading ? 'not-allowed' : 'pointer',
                  opacity: loading ? 0.6 : 1,
                  fontWeight: '700',
                  boxShadow: '0 6px 20px rgba(72, 187, 120, 0.4)',
                  transition: 'all 0.3s ease',
                  minWidth: '120px',
                  transform: 'scale(1)',
                  backdropFilter: 'blur(10px)'
                }}
                onMouseOver={(e) => {
                  if (!loading) {
                    e.currentTarget.style.transform = 'translateY(-3px) scale(1.05)';
                    e.currentTarget.style.boxShadow = '0 8px 25px rgba(72, 187, 120, 0.5)';
                  }
                }}
                onMouseOut={(e) => {
                  e.currentTarget.style.transform = 'translateY(0) scale(1)';
                  e.currentTarget.style.boxShadow = '0 6px 20px rgba(72, 187, 120, 0.4)';
                }}
              >
                Yes ✓
              </button>
              <button 
                onClick={() => answerQuestion('No')}
                disabled={loading}
                style={{
                  padding: '16px 30px',
                  fontSize: '18px',
                  background: 'linear-gradient(135deg, #f44336 0%, #d32f2f 100%)',
                  color: 'white',
                  border: 'none',
                  borderRadius: '15px',
                  cursor: loading ? 'not-allowed' : 'pointer',
                  opacity: loading ? 0.6 : 1,
                  fontWeight: '600',
                  boxShadow: '0 6px 20px rgba(244, 67, 54, 0.3)',
                  transition: 'all 0.3s ease',
                  minWidth: '100px'
                }}
                onMouseOver={(e) => {
                  if (!loading) {
                    e.currentTarget.style.transform = 'translateY(-2px) scale(1.02)';
                    e.currentTarget.style.boxShadow = '0 8px 25px rgba(244, 67, 54, 0.4)';
                  }
                }}
                onMouseOut={(e) => {
                  e.currentTarget.style.transform = 'translateY(0) scale(1)';
                  e.currentTarget.style.boxShadow = '0 6px 20px rgba(244, 67, 54, 0.3)';
                }}
              >
                No ✗
              </button>
              <button 
                onClick={() => answerQuestion('Probably')}
                disabled={loading}
                style={{
                  padding: '14px 26px',
                  fontSize: '16px',
                  background: 'linear-gradient(135deg, #17a2b8 0%, #138496 100%)',
                  color: 'white',
                  border: 'none',
                  borderRadius: '12px',
                  cursor: loading ? 'not-allowed' : 'pointer',
                  opacity: loading ? 0.6 : 1,
                  fontWeight: '600',
                  boxShadow: '0 4px 15px rgba(23, 162, 184, 0.3)',
                  transition: 'all 0.3s ease',
                  minWidth: '90px'
                }}
                onMouseOver={(e) => {
                  if (!loading) {
                    e.currentTarget.style.transform = 'translateY(-2px)';
                    e.currentTarget.style.boxShadow = '0 6px 20px rgba(23, 162, 184, 0.4)';
                  }
                }}
                onMouseOut={(e) => {
                  e.currentTarget.style.transform = 'translateY(0)';
                  e.currentTarget.style.boxShadow = '0 4px 15px rgba(23, 162, 184, 0.3)';
                }}
              >
                Probably
              </button>
              <button 
                onClick={() => answerQuestion('Probably not')}
                disabled={loading}
                style={{
                  padding: '14px 26px',
                  fontSize: '16px',
                  background: 'linear-gradient(135deg, #6f42c1 0%, #5a32a3 100%)',
                  color: 'white',
                  border: 'none',
                  borderRadius: '12px',
                  cursor: loading ? 'not-allowed' : 'pointer',
                  opacity: loading ? 0.6 : 1,
                  fontWeight: '600',
                  boxShadow: '0 4px 15px rgba(111, 66, 193, 0.3)',
                  transition: 'all 0.3s ease',
                  minWidth: '90px'
                }}
                onMouseOver={(e) => {
                  if (!loading) {
                    e.currentTarget.style.transform = 'translateY(-2px)';
                    e.currentTarget.style.boxShadow = '0 6px 20px rgba(111, 66, 193, 0.4)';
                  }
                }}
                onMouseOut={(e) => {
                  e.currentTarget.style.transform = 'translateY(0)';
                  e.currentTarget.style.boxShadow = '0 4px 15px rgba(111, 66, 193, 0.3)';
                }}
              >
                Probably not
              </button>
              <button 
                onClick={() => answerQuestion('Unknown')}
                disabled={loading}
                style={{
                  padding: '14px 26px',
                  fontSize: '16px',
                  background: 'linear-gradient(135deg, #6c757d 0%, #545b62 100%)',
                  color: 'white',
                  border: 'none',
                  borderRadius: '12px',
                  cursor: loading ? 'not-allowed' : 'pointer',
                  opacity: loading ? 0.6 : 1,
                  fontWeight: '600',
                  boxShadow: '0 4px 15px rgba(108, 117, 125, 0.3)',
                  transition: 'all 0.3s ease',
                  minWidth: '90px'
                }}
                onMouseOver={(e) => {
                  if (!loading) {
                    e.currentTarget.style.transform = 'translateY(-2px)';
                    e.currentTarget.style.boxShadow = '0 6px 20px rgba(108, 117, 125, 0.4)';
                  }
                }}
                onMouseOut={(e) => {
                  e.currentTarget.style.transform = 'translateY(0)';
                  e.currentTarget.style.boxShadow = '0 4px 15px rgba(108, 117, 125, 0.3)';
                }}
              >
                I don't know ~
              </button>
            </div>
          </div>
        </div>
      )}

      {gameState === 'offer' && guessOffer && (
        <div style={{
          backgroundColor: '#e2e3ff',
          padding: '20px',
          borderRadius: '12px',
          margin: '20px 0'
        }}>
          <h3>🎯 I think it's: {guessOffer.guess}</h3>
          <p>Confidence: {Math.round(guessOffer.confidence * 100)}%</p>
          <p style={{ fontSize: '14px', color: '#666' }}>{guessOffer.reasoning}</p>
          <div style={{ display: 'flex', gap: 12, justifyContent: 'center', marginTop: 12 }}>
            <button onClick={acceptGuess} style={{ padding: '10px 16px', background: '#28a745', color: '#fff', border: 'none', borderRadius: 8, cursor: 'pointer' }}>Yes, that's it</button>
            <button onClick={declineGuess} style={{ padding: '10px 16px', background: '#dc3545', color: '#fff', border: 'none', borderRadius: 8, cursor: 'pointer' }}>No, keep asking</button>
          </div>
        </div>
      )}

      {gameState === 'guessing' && (
        <div style={{
          backgroundColor: '#fff3cd',
          padding: '20px',
          borderRadius: '12px',
          margin: '20px 0'
        }}>
          <h3>🤔 Dobby is making his final guess...</h3>
          <p>Please wait while I analyze your answers!</p>
        </div>
      )}

      {gameState === 'finished' && finalGuess && (
        <div>
          <div style={{
            background: 'linear-gradient(135deg, rgba(212, 237, 218, 0.95) 0%, rgba(195, 230, 203, 0.9) 100%)',
            padding: '35px',
            borderRadius: '20px',
            margin: '25px 0',
            boxShadow: '0 15px 35px rgba(0, 0, 0, 0.1), inset 0 1px 0 rgba(255, 255, 255, 0.6)',
            border: '2px solid rgba(72, 187, 120, 0.3)',
            backdropFilter: 'blur(15px)',
            textAlign: 'center',
            animation: 'slideIn 0.8s ease-out'
          }}>
            <h3 style={{ 
              fontSize: '2rem', 
              marginBottom: '20px',
              background: 'linear-gradient(135deg, #48bb78 0%, #38a169 100%)',
              WebkitBackgroundClip: 'text',
              WebkitTextFillColor: 'transparent',
              fontWeight: '800'
            }}>🎯 Dobby's Final Guess:</h3>
            <p style={{ 
              fontSize: '2.5rem', 
              fontWeight: '900',
              color: '#2d3748',
              marginBottom: '15px',
              textShadow: '0 2px 4px rgba(0,0,0,0.1)'
            }}>
              {finalGuess.guess}
            </p>
            <p style={{ 
              fontSize: '1.3rem', 
              color: '#48bb78', 
              fontWeight: '700',
              marginBottom: '15px'
            }}>
              Confidence: {Math.round(finalGuess.confidence * 100)}%
            </p>
            <p style={{ 
              fontSize: '1rem', 
              color: '#4a5568',
              lineHeight: '1.6',
              fontStyle: 'italic'
            }}>
              {finalGuess.reasoning}
            </p>
          </div>
          
          <button 
            onClick={() => setGameState('start')}
            style={{
              padding: '12px 24px',
              fontSize: '16px',
              backgroundColor: '#007bff',
              color: 'white',
              border: 'none',
              borderRadius: '8px',
              cursor: 'pointer'
            }}
          >
            Play Again
          </button>
        </div>
      )}

      {error && (
        <div style={{ 
          color: 'red', 
          backgroundColor: '#f8d7da',
          padding: '12px',
          borderRadius: '8px',
          margin: '16px 0'
        }}>
          <strong>Error:</strong> {error}
        </div>
      )}

      {debugMode && (
        <div style={{ 
          marginTop: 32, 
          textAlign: 'left',
          backgroundColor: '#f8f9fa',
          padding: '16px',
          borderRadius: '8px',
          fontSize: '12px'
        }}>
          <h4>🔍 Debug Info:</h4>
          <p><strong>Selected Category:</strong> {selectedCategory || 'None'}</p>
          <p><strong>Questions asked:</strong> {history.length}</p>
          <p><strong>Yes:</strong> {history.filter(h => h.answer === 'Yes').length}</p>
          <p><strong>No:</strong> {history.filter(h => h.answer === 'No').length}</p>
          <p><strong>Probably:</strong> {history.filter(h => h.answer === 'Probably').length}</p>
          <p><strong>Probably not:</strong> {history.filter(h => h.answer === 'Probably not').length}</p>
          <p><strong>Unknown:</strong> {history.filter(h => h.answer === 'Unknown').length}</p>
          {lastDebug && (
            <div style={{ marginTop: 8 }}>
              <p><strong>Mode:</strong> {lastDebug.mode}</p>
              <p><strong>Strategy:</strong> {lastDebug.strategy}</p>
              <p><strong>Summary:</strong> {lastDebug.summary}</p>
              {lastDebug.guessCheck && (
                <div style={{ marginTop: 4, fontSize: '11px', color: '#666' }}>
                  <p><strong>Early Guess Check:</strong></p>
                  <p>Questions: {history.length}/10 min | Specific traits: {lastDebug.guessCheck.specificTraits}/6 min | Yes answers: {lastDebug.guessCheck.yesAnswers}/5 min</p>
                  <p>Highly specific: {lastDebug.guessCheck.isVerySpecific ? 'Yes' : 'No'}</p>
                  <p>Ready to guess: {lastDebug.guessCheck.readyToGuess ? 'Yes' : 'No'}</p>
                </div>
              )}
            </div>
          )}
        </div>
      )}

      {history.length > 0 && (
        <div style={{ marginTop: 32, textAlign: 'left' }}>
          <h4>Question History:</h4>
          <ul style={{ fontSize: '14px', color: '#666' }}>
            {history.map((h, i) => (
              <li key={i} style={{ margin: '4px 0' }}>
                <strong>{h.answer === 'Yes' ? '✓' : h.answer === 'No' ? '✗' : '~'}</strong> {h.question}
              </li>
            ))}
          </ul>
        </div>
      )}
        </div>
      </div>
    </main>
    </>
  );
}
