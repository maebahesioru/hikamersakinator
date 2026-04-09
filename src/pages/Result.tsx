import { useLocation, useNavigate } from 'react-router-dom';
import { useState, useEffect } from 'react';
import { Sparkles, Star, Trophy, RotateCcw, Home, ExternalLink, Calendar, MapPin, Users, Youtube, Instagram, Share, BookOpen } from 'lucide-react';
import { Person } from '../types';
import { useEncyclopedia } from '../hooks/useEncyclopedia';
import '../styles/stars.css';

interface LocationState {
  guessedPerson: Person;
  confidence: number;
  questionsAsked: number;
}

export default function Result() {
  const location = useLocation();
  const navigate = useNavigate();
  const [showDetails, setShowDetails] = useState(false);
  const [isAnimating, setIsAnimating] = useState(true);
  const [showNewDiscoveryNotification, setShowNewDiscoveryNotification] = useState(false);
  
  const { addDiscovery, isDiscovered } = useEncyclopedia();

  const state = location.state as LocationState;
  
  useEffect(() => {
    if (!state?.guessedPerson) {
      navigate('/');
      return;
    }
    
    // 図鑑に登録
    const wasAlreadyDiscovered = isDiscovered(state.guessedPerson.id);
    if (!wasAlreadyDiscovered) {
      addDiscovery(state.guessedPerson, state.confidence, state.questionsAsked);
      setShowNewDiscoveryNotification(true);
      
      // 3秒後に通知を非表示
      setTimeout(() => {
        setShowNewDiscoveryNotification(false);
      }, 3000);
    }
    
    setTimeout(() => {
      setIsAnimating(false);
    }, 1000);
  }, [state, navigate, addDiscovery, isDiscovered]);

  if (!state?.guessedPerson) {
    return null;
  }

  const { guessedPerson, confidence, questionsAsked } = state;
  const isHighConfidence = confidence > 0.7;

  const getConfidenceMessage = () => {
    if (confidence > 0.9) return "完璧な推測です！";
    if (confidence > 0.7) return "かなり確信があります！";
    if (confidence > 0.5) return "これだと思います！";
    return "これかもしれません...";
  };

  const getHikawaExpression = () => {
    if (confidence > 0.9) return '😎'; // 完璧
    if (confidence > 0.7) return '😊'; // 満足
    if (confidence > 0.5) return '🤔'; // 少し不安
    return '😅'; // 自信なし
  };

  const formatDate = (dateString: string) => {
    if (!dateString) {
      return '不明';
    }
    
    // "2025年4月" のような形式の場合はそのまま返す
    if (dateString.includes('年') && dateString.includes('月')) {
      return dateString;
    }
    
    // ISO形式の日付の場合はパースして表示
    const date = new Date(dateString);
    if (isNaN(date.getTime())) {
      return '不明';
    }
    
    return `${date.getFullYear()}年${date.getMonth() + 1}月`;
  };

  const formatFollowers = (followers: string | number | undefined) => {
    if (!followers) {
      return '不明';
    }
    
    if (typeof followers === 'string') {
      return followers;
    }
    
    if (typeof followers === 'number') {
      if (followers >= 10000) {
        return `${(followers / 10000).toFixed(1)}万`;
      }
      return followers.toLocaleString();
    }
    
    return '不明';
  };

  const handleXShare = () => {
    const gameUrl = window.location.origin;
    const confidencePercent = isNaN(confidence) ? 0 : Math.round(confidence * 100);
    const shareText = `ヒカマーズアキネーターで魔人ヒカフワに「${guessedPerson.name}」と推測されました！信頼度: ${confidencePercent}% #ヒカマーズアキネーター #ヒカマー`;
    const twitterUrl = `https://twitter.com/intent/tweet?text=${encodeURIComponent(shareText)}&url=${encodeURIComponent(gameUrl)}`;
    window.open(twitterUrl, '_blank');
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-900 via-purple-900 to-blue-900 p-4">
      {/* 背景の星々 */}
      <div className="absolute inset-0 overflow-hidden">
        {[...Array(50)].map((_, i) => {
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

      <div className="relative z-10 max-w-4xl mx-auto">
        {/* ヘッダー */}
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-yellow-300 to-purple-300 mb-2">
            ヒカマーズアキネーター
          </h1>
          <p className="text-purple-200">推測結果</p>
        </div>

        {/* 結果カード */}
        <div className={`bg-white/95 backdrop-blur-sm rounded-3xl p-8 border border-white/30 shadow-2xl mb-8 transition-all duration-1000 ${isAnimating ? 'scale-95 opacity-0' : 'scale-100 opacity-100'}`}>
          {/* ヒカフワの反応 */}
          <div className="text-center mb-8">
            <div className="w-48 h-48 lg:w-56 lg:h-56 mx-auto mb-4 relative animate-float">
              {/* ヒカフワの画像 */}
              <img 
                src="/hikafuwa.png" 
                alt="ヒカフワ" 
                className="w-full h-full object-contain drop-shadow-2xl"
              />
              {/* 成功のオーラ */}
              <div className={`absolute -inset-4 bg-gradient-to-r ${isHighConfidence ? 'from-yellow-400/30 to-orange-400/30' : 'from-blue-400/20 to-purple-400/20'} rounded-full animate-pulse`}></div>
              
              {/* トロフィー（高確信度の場合） */}
              {isHighConfidence && (
                <div className="absolute -top-2 -right-2">
                  <Trophy className="w-6 h-6 text-yellow-400 animate-bounce" />
                </div>
              )}
            </div>

            <div className="text-6xl mb-4 animate-bounce">
              {getHikawaExpression()}
            </div>

            <h2 className="text-2xl font-bold text-gray-800 mb-2">
              {getConfidenceMessage()}
            </h2>
            <p className="text-gray-600">
              {questionsAsked}問で推測しました（確信度: {isNaN(confidence) ? 0 : Math.round(confidence * 100)}%）
            </p>
          </div>

          {/* 推測結果 */}
          <div className="bg-gradient-to-r from-purple-100 to-blue-100 rounded-2xl p-6 mb-6">
            <div className="text-center">
              <h3 className="text-3xl font-bold text-gray-800 mb-2">
                {guessedPerson.name}
              </h3>
              <p className="text-lg text-gray-600 mb-4">
                {guessedPerson.attributes.features?.[0] || ''}
              </p>
              
              {/* 基本情報 */}
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                <div className="bg-white/50 rounded-lg p-3">
                  <div className="flex items-center justify-center mb-1">
                    <Calendar className="w-4 h-4 text-purple-600 mr-1" />
                    <span className="font-semibold">活動状況</span>
                  </div>
                  <p className={`${guessedPerson.attributes.isActive ? 'text-green-600' : 'text-red-600'}`}>
                    {guessedPerson.attributes.isActive ? '活動中' : '引退'}
                  </p>
                </div>

                <div className="bg-white/50 rounded-lg p-3">
                  <div className="flex items-center justify-center mb-1">
                    <MapPin className="w-4 h-4 text-purple-600 mr-1" />
                    <span className="font-semibold">居住地</span>
                  </div>
                  <p className="text-gray-700">{guessedPerson.attributes.prefecture}</p>
                </div>

                <div className="bg-white/50 rounded-lg p-3">
                  <div className="flex items-center justify-center mb-1">
                    <Star className="w-4 h-4 text-purple-600 mr-1" />
                    <span className="font-semibold">ヒカマーか</span>
                  </div>
                  <p className={`${guessedPerson.attributes.isHikamer ? 'text-green-600' : 'text-gray-600'}`}>
                    {guessedPerson.attributes.isHikamer ? 'Yes' : 'No'}
                  </p>
                </div>

                <div className="bg-white/50 rounded-lg p-3">
                  <div className="flex items-center justify-center mb-1">
                    <Users className="w-4 h-4 text-purple-600 mr-1" />
                    <span className="font-semibold">フォロワー</span>
                  </div>
                  <p className="text-gray-700">{formatFollowers(guessedPerson.attributes.followers)}</p>
                </div>
              </div>
            </div>
          </div>

          {/* 詳細情報ボタン */}
          <div className="text-center mb-6">
            <button
              onClick={() => setShowDetails(!showDetails)}
              className="bg-gradient-to-r from-purple-500 to-blue-500 hover:from-purple-600 hover:to-blue-600 text-white px-6 py-3 rounded-xl font-semibold transition-all duration-200 transform hover:scale-105 shadow-lg"
            >
              {showDetails ? '詳細を隠す' : '詳細を見る'}
            </button>
          </div>

          {/* 詳細情報 */}
          {showDetails && (
            <div className="bg-gray-50 rounded-2xl p-6 space-y-4 animate-fadeIn">
              <h4 className="text-xl font-bold text-gray-800 mb-4 text-center">詳細情報</h4>
              
              <div className="grid md:grid-cols-2 gap-6">
                {/* 基本データ */}
                <div className="space-y-3">
                  <h5 className="font-semibold text-gray-700 border-b pb-1">基本データ</h5>
                  
                  {guessedPerson.attributes.isHikamer && (
                    <div className="flex justify-between">
                      <span className="text-gray-600">ヒカマー活動日:</span>
                      <span className="font-medium">{formatDate(guessedPerson.attributes.hikamerSince!)}</span>
                    </div>
                  )}
                  
                  <div className="flex justify-between">
                    <span className="text-gray-600">凍結経験:</span>
                    <span className={`font-medium ${guessedPerson.attributes.hasSuspension ? 'text-red-600' : 'text-green-600'}`}>
                      {guessedPerson.attributes.hasSuspension ? 'あり' : 'なし'}
                    </span>
                  </div>
                  
                  <div className="flex justify-between">
                    <span className="text-gray-600">Xフォロワー:</span>
                    <span className="font-medium">{formatFollowers(guessedPerson.attributes.followers)}</span>
                  </div>
                </div>

                {/* SNS情報 */}
                <div className="space-y-3">
                  <h5 className="font-semibold text-gray-700 border-b pb-1">SNS</h5>
                  
                  <div className="flex justify-between items-center">
                    <span className="text-gray-600 flex items-center">
                      <Youtube className="w-4 h-4 mr-1 text-red-500" />
                      YouTube:
                    </span>
                    <span className={`font-medium ${guessedPerson.attributes.hasYoutube ? 'text-green-600' : 'text-gray-500'}`}>
                      {guessedPerson.attributes.hasYoutube ? 'あり' : 'なし'}
                    </span>
                  </div>
                  
                  <div className="flex justify-between items-center">
                    <span className="text-gray-600">TikTok:</span>
                    <span className={`font-medium ${guessedPerson.attributes.hasTiktok ? 'text-green-600' : 'text-gray-500'}`}>
                      {guessedPerson.attributes.hasTiktok ? 'あり' : 'なし'}
                    </span>
                  </div>
                  
                  <div className="flex justify-between items-center">
                    <span className="text-gray-600 flex items-center">
                      <Instagram className="w-4 h-4 mr-1 text-pink-500" />
                      Instagram:
                    </span>
                    <span className={`font-medium ${guessedPerson.attributes.hasInstagram ? 'text-green-600' : 'text-gray-500'}`}>
                      {guessedPerson.attributes.hasInstagram ? 'あり' : 'なし'}
                    </span>
                  </div>
                </div>
              </div>

              {/* 特徴 */}
              {guessedPerson.attributes.features && guessedPerson.attributes.features.length > 0 && (
                <div className="mt-6">
                  <h5 className="font-semibold text-gray-700 border-b pb-1 mb-3">特徴</h5>
                  <div className="flex flex-wrap gap-2">
                    {guessedPerson.attributes.features.map((feature, index) => (
                      <span
                        key={index}
                        className="bg-purple-100 text-purple-800 px-3 py-1 rounded-full text-sm font-medium"
                      >
                        {feature}
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>

        {/* 新発見通知 */}
        {showNewDiscoveryNotification && (
          <div className="fixed top-4 right-4 z-50 bg-gradient-to-r from-green-500 to-emerald-500 text-white px-6 py-4 rounded-xl shadow-2xl animate-slideInRight">
            <div className="flex items-center space-x-3">
              <Sparkles className="w-6 h-6 animate-pulse" />
              <div>
                <p className="font-bold">新発見！</p>
                <p className="text-sm opacity-90">{guessedPerson.name}を図鑑に追加しました</p>
              </div>
            </div>
          </div>
        )}

        {/* アクションボタン */}
        <div className="flex flex-col sm:flex-row gap-4 justify-center">
          <button
            onClick={() => navigate('/game')}
            className="flex items-center justify-center space-x-2 bg-gradient-to-r from-green-500 to-green-600 hover:from-green-600 hover:to-green-700 text-white px-8 py-4 rounded-xl font-semibold transition-all duration-200 transform hover:scale-105 shadow-lg"
          >
            <RotateCcw className="w-5 h-5" />
            <span>もう一度プレイ</span>
          </button>
          
          <button
            onClick={() => navigate('/encyclopedia')}
            className="flex items-center justify-center space-x-2 bg-gradient-to-r from-emerald-500 to-teal-600 hover:from-emerald-600 hover:to-teal-700 text-white px-8 py-4 rounded-xl font-semibold transition-all duration-200 transform hover:scale-105 shadow-lg"
          >
            <BookOpen className="w-5 h-5" />
            <span>図鑑を見る</span>
          </button>
          
          <button
            onClick={handleXShare}
            className="flex items-center justify-center space-x-2 bg-gradient-to-r from-black to-gray-800 hover:from-gray-800 hover:to-gray-900 text-white px-8 py-4 rounded-xl font-semibold transition-all duration-200 transform hover:scale-105 shadow-lg"
          >
            <Share className="w-5 h-5" />
            <span>Xでシェア</span>
          </button>
          
          <button
            onClick={() => navigate('/')}
            className="flex items-center justify-center space-x-2 bg-gradient-to-r from-purple-500 to-blue-500 hover:from-purple-600 hover:to-blue-600 text-white px-8 py-4 rounded-xl font-semibold transition-all duration-200 transform hover:scale-105 shadow-lg"
          >
            <Home className="w-5 h-5" />
            <span>ホームに戻る</span>
          </button>
        </div>

        {/* フッター */}
        <div className="text-center mt-8 text-purple-200 text-sm">
          <p>✨ ヒカフワの魔法で推測しました ✨</p>
        </div>
      </div>

      <style>{`
        @keyframes float {
          0%, 100% { transform: translateY(0px); }
          50% { transform: translateY(-10px); }
        }
        @keyframes fadeIn {
          from { opacity: 0; transform: translateY(20px); }
          to { opacity: 1; transform: translateY(0); }
        }
        @keyframes spin-slow {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }
        @keyframes slideInRight {
          from { 
            opacity: 0; 
            transform: translateX(100%); 
          }
          to { 
            opacity: 1; 
            transform: translateX(0); 
          }
        }
        .animate-float {
          animation: float 2s ease-in-out infinite;
        }
        .animate-fadeIn {
          animation: fadeIn 0.5s ease-out;
        }
        .animate-spin-slow {
          animation: spin-slow 4s linear infinite;
        }
        .animate-slideInRight {
          animation: slideInRight 0.5s ease-out;
        }
      `}</style>
    </div>
  );
}