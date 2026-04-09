import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Sparkles, Star, Brain, ArrowLeft, Undo2 } from 'lucide-react';
import { useGameLogic } from '../hooks/useGameLogic';
import { ANSWER_OPTIONS } from '../types';
import '../styles/stars.css';

export default function Game() {
  const navigate = useNavigate();
  const { gameState, processAnswer, getCurrentQuestion, initializeGame, goBackToPreviousQuestion, canGoBack } = useGameLogic();
  const [currentQuestion, setCurrentQuestion] = useState(getCurrentQuestion());
  const [isAnimating, setIsAnimating] = useState(false);

  useEffect(() => {
    initializeGame();
  }, [initializeGame]);

  useEffect(() => {
    setCurrentQuestion(getCurrentQuestion());
  }, [gameState, getCurrentQuestion]);

  useEffect(() => {
    if (gameState.isGameComplete) {
      setTimeout(() => {
        navigate('/result', { 
          state: { 
            guessedPerson: gameState.guessedPerson,
            confidence: gameState.confidence,
            questionsAsked: gameState.currentQuestion
          }
        });
      }, 1000);
    }
  }, [gameState.isGameComplete, gameState.guessedPerson, gameState.confidence, gameState.currentQuestion, navigate]);

  const handleAnswer = (answerValue: number, answerText: string) => {
    if (isAnimating) return;
    
    setIsAnimating(true);
    processAnswer({ value: answerValue, text: answerText });
    
    setTimeout(() => {
      setIsAnimating(false);
    }, 800);
  };

  const handleGoBack = () => {
    if (isAnimating || !canGoBack) return;
    
    setIsAnimating(true);
    goBackToPreviousQuestion();
    
    setTimeout(() => {
      setIsAnimating(false);
    }, 500);
  };

  const getHikawaExpression = () => {
    if (gameState.confidence > 0.8) return '😏'; // 確信
    if (gameState.confidence > 0.5) return '🤔'; // 考え中
    if (gameState.currentQuestion > 10) return '😤'; // 集中
    return '😊'; // 通常
  };

  const getAnswerButtonColor = (value: number) => {
    switch (value) {
      case 2: return 'from-green-500 to-green-600 hover:from-green-600 hover:to-green-700';
      case 1: return 'from-lime-500 to-lime-600 hover:from-lime-600 hover:to-lime-700';
      case 0: return 'from-gray-500 to-gray-600 hover:from-gray-600 hover:to-gray-700';
      case -1: return 'from-orange-500 to-orange-600 hover:from-orange-600 hover:to-orange-700';
      case -2: return 'from-red-500 to-red-600 hover:from-red-600 hover:to-red-700';
      default: return 'from-gray-500 to-gray-600';
    }
  };

  if (!currentQuestion && !gameState.isGameComplete) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-indigo-900 via-purple-900 to-blue-900 flex items-center justify-center">
        <div className="text-center text-white">
          <div className="animate-spin w-16 h-16 border-4 border-yellow-300 border-t-transparent rounded-full mx-auto mb-4"></div>
          <p className="text-xl">ヒカフワが準備中...</p>
        </div>
      </div>
    );
  }

  const progressPct = Math.min((gameState.currentQuestion / 15) * 100, 100);
  const progressWClass = `w-pct-${Math.round(progressPct / 5) * 5}`;

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-900 via-purple-900 to-blue-900 p-4">
      {/* 背景の星々 */}
      <div className="absolute inset-0 overflow-hidden">
        {[...Array(30)].map((_, i) => {
          const left = Math.floor(Math.random() * 20) * 5; // 0..95, 5% steps
          const top = Math.floor(Math.random() * 20) * 5;  // 0..95, 5% steps
          const delays = [0, 0.5, 1, 1.5, 2, 2.5, 3];
          const durations = [2, 2.5, 3, 3.5, 4];
          const delay = delays[Math.floor(Math.random() * delays.length)];
          const duration = durations[Math.floor(Math.random() * durations.length)];
          const delayCls = `ad-${String(Math.round(delay * 10)).padStart(2, '0')}`; // 0,05,10,15,20,25,30
          const durationCls = `du-${String(Math.round(duration * 10))}`;           // 20,25,30,35,40
          
          return (
            <div
              key={i}
              className={`absolute twinkle left-${left} top-${top} ${delayCls} ${durationCls}`}
            >
              <Star className="w-1 h-1 text-yellow-300 fill-current" />
            </div>
          );
        })}
      </div>

      <div className="relative z-10 max-w-6xl mx-auto">
        {/* ヘッダー */}
        <div className="flex items-center justify-between mb-8">
          <button
            onClick={() => navigate('/')}
            className="flex items-center space-x-2 text-purple-200 hover:text-white transition-colors"
          >
            <ArrowLeft className="w-5 h-5" />
            <span>ホームに戻る</span>
          </button>
          
          <div className="text-center">
            <h1 className="text-3xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-yellow-300 to-purple-300">
              ヒカマーズアキネーター
            </h1>
          </div>
          
          <div className="text-right text-purple-200">
            <p className="text-sm">質問 {gameState.currentQuestion + 1}/15</p>
            <p className="text-xs">確信度: {isNaN(gameState.confidence) ? 0 : Math.round(gameState.confidence * 100)}%</p>
          </div>
        </div>

        <div className="grid lg:grid-cols-2 gap-8 items-center">
          {/* ヒカフワキャラクター */}
          <div className="text-center">
            <div className="w-64 h-64 lg:w-72 lg:h-72 mx-auto mb-6 relative animate-float">
              {/* ヒカフワの画像 */}
              <img 
                src="/hikafuwa.png" 
                alt="ヒカフワ" 
                className="w-full h-full object-contain drop-shadow-2xl"
              />
              {/* 魔法のオーラ */}
              <div className={`absolute -inset-4 bg-gradient-to-r from-blue-400/20 to-purple-400/20 rounded-full ${isAnimating ? 'animate-ping' : 'animate-pulse'}`}></div>
            </div>

            {/* ヒカフワの表情 */}
            <div className="text-6xl mb-4 animate-bounce">
              {getHikawaExpression()}
            </div>

            {/* 進行状況バー */}
            <div className="bg-white/10 rounded-full h-3 mb-4 overflow-hidden">
              <div 
                className={`h-full bg-gradient-to-r from-yellow-400 to-purple-400 transition-all duration-500 ease-out ${progressWClass}`}
              ></div>
            </div>

            {/* 残り候補者数 */}
            <div className="bg-white/10 backdrop-blur-sm rounded-lg p-4 border border-white/20">
              <div className="flex items-center justify-center space-x-2 mb-2">
                <Brain className="w-5 h-5 text-purple-300" />
                <span className="text-purple-200 font-semibold">思考中...</span>
              </div>
              <p className="text-white text-sm">
                候補者: {gameState.possiblePersons.length}名
              </p>
            </div>
          </div>

          {/* 質問と回答エリア */}
          <div className="space-y-6">
            {/* 質問カード */}
            <div className={`bg-white/95 backdrop-blur-sm rounded-2xl p-8 border border-white/30 shadow-2xl transition-all duration-500 ${isAnimating ? 'scale-105' : 'scale-100'}`}>
              <div className="text-center mb-6">
                <div className="flex items-center justify-center space-x-2 mb-4">
                  <Sparkles className="w-6 h-6 text-purple-600" />
                  <h2 className="text-2xl font-bold text-gray-800">ヒカフワの質問</h2>
                  <Sparkles className="w-6 h-6 text-purple-600" />
                </div>
                <div className="w-16 h-1 bg-gradient-to-r from-purple-400 to-blue-400 mx-auto rounded-full"></div>
              </div>
              
              <p className="text-xl text-gray-700 text-center font-medium leading-relaxed">
                {currentQuestion?.text}
              </p>
            </div>

            {/* 戻るボタン */}
            {canGoBack && (
              <div className="mb-4">
                <button
                  onClick={handleGoBack}
                  disabled={isAnimating}
                  className={`flex items-center justify-center space-x-2 w-full py-3 px-4 rounded-xl font-semibold text-white transition-all duration-200 transform hover:scale-105 active:scale-95 shadow-lg bg-gradient-to-r from-gray-600 to-gray-700 hover:from-gray-700 hover:to-gray-800 ${isAnimating ? 'opacity-50 cursor-not-allowed' : 'hover:shadow-xl'}`}
                >
                  <Undo2 className="w-5 h-5" />
                  <span>前の質問に戻る</span>
                </button>
              </div>
            )}

            {/* 回答ボタン */}
            <div className="space-y-3">
              {ANSWER_OPTIONS.map((answer) => (
                <button
                  key={answer.value}
                  onClick={() => handleAnswer(answer.value, answer.text)}
                  disabled={isAnimating}
                  className={`w-full py-4 px-6 rounded-xl font-semibold text-white transition-all duration-200 transform hover:scale-105 active:scale-95 shadow-lg bg-gradient-to-r ${getAnswerButtonColor(answer.value)} ${isAnimating ? 'opacity-50 cursor-not-allowed' : 'hover:shadow-xl'}`}
                >
                  <span className="text-lg">{answer.text}</span>
                </button>
              ))}
            </div>

            {/* ヒント */}
            <div className="text-center text-purple-200 text-sm">
              <p>💡 正直に答えることで、より正確な推測ができます</p>
            </div>
          </div>
        </div>
      </div>

      <style>{`
        @keyframes float {
          0%, 100% { transform: translateY(0px); }
          50% { transform: translateY(-15px); }
        }
        @keyframes blink {
          0%, 90%, 100% { opacity: 1; }
          95% { opacity: 0; }
        }
        @keyframes spin-slow {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }
        .animate-float {
          animation: float 2.5s ease-in-out infinite;
        }
        .animate-blink {
          animation: blink 3s ease-in-out infinite;
        }
        .animate-spin-slow {
          animation: spin-slow 4s linear infinite;
        }
      `}</style>
    </div>
  );
}