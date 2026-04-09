import { Link } from 'react-router-dom';
import { Sparkles, Star, Zap } from 'lucide-react';
import personsData from '../data/persons.json';
import '../styles/stars.css';

export default function Home() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-900 via-purple-900 to-blue-900 flex items-center justify-center p-4">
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

      <div className="relative z-10 text-center max-w-4xl mx-auto">
        {/* ヒカフワキャラクター */}
        <div className="mb-8 relative">
          <div className="w-80 h-80 lg:w-96 lg:h-96 mx-auto mb-6 relative animate-float">
            {/* ヒカフワの画像 */}
            <img 
              src="/hikafuwa.png" 
              alt="ヒカフワ" 
              className="w-full h-full object-contain drop-shadow-2xl"
            />
            {/* 魔法のオーラ */}
            <div className="absolute -inset-4 bg-gradient-to-r from-blue-400/20 to-purple-400/20 rounded-full animate-pulse"></div>
          </div>

          {/* 浮遊エフェクト */}
          <div className="absolute top-0 left-1/2 transform -translate-x-1/2 -translate-y-4">
            <div className="flex space-x-2">
              <Sparkles className="w-4 h-4 text-yellow-300 animate-bounce ad-0" />
              <Sparkles className="w-3 h-3 text-blue-300 animate-bounce ad-02" />
              <Sparkles className="w-4 h-4 text-purple-300 animate-bounce ad-04" />
            </div>
          </div>
        </div>

        {/* タイトル */}
        <div className="mb-8">
          <h1 className="text-6xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-yellow-300 via-purple-300 to-blue-300 mb-4 animate-pulse">
            ヒカマーズアキネーター
          </h1>
          <div className="flex items-center justify-center space-x-2 mb-6">
            <Zap className="w-6 h-6 text-yellow-300" />
            <p className="text-2xl text-purple-200 font-semibold">
              魔人ヒカフワがあなたの心を読み取ります
            </p>
            <Zap className="w-6 h-6 text-yellow-300" />
          </div>
        </div>

        {/* 説明 */}
        <div className="mb-12 bg-white/10 backdrop-blur-sm rounded-2xl p-8 border border-white/20">
          <h2 className="text-2xl font-bold text-white mb-4 flex items-center justify-center">
            <Star className="w-6 h-6 mr-2 text-yellow-300" />
            遊び方
            <Star className="w-6 h-6 ml-2 text-yellow-300" />
          </h2>
          <div className="text-lg text-purple-100 space-y-3">
            <p>✨ ヒカマーの誰か一人を思い浮かべてください</p>
            <p>🔮 ヒカフワが質問をするので、正直に答えてください</p>
            <p>⭐ 魔人の力であなたが思い浮かべた人物を当てます！</p>
          </div>
        </div>

        {/* メインボタン */}
        <div className="flex flex-col sm:flex-row gap-4 justify-center items-center mb-8">
          <Link
            to="/game"
            className="inline-block group relative"
          >
            <div className="absolute -inset-1 bg-gradient-to-r from-yellow-400 to-purple-400 rounded-2xl blur opacity-75 group-hover:opacity-100 transition duration-300 group-hover:duration-200 animate-pulse"></div>
            <div className="relative px-12 py-6 bg-gradient-to-r from-yellow-500 to-purple-500 rounded-2xl leading-none flex items-center">
              <span className="text-2xl font-bold text-white group-hover:text-yellow-100 transition duration-200">
                🔮 ゲームを始める 🔮
              </span>
            </div>
          </Link>

          <Link
            to="/encyclopedia"
            className="inline-block group relative"
          >
            <div className="absolute -inset-1 bg-gradient-to-r from-green-400 to-emerald-400 rounded-2xl blur opacity-75 group-hover:opacity-100 transition duration-300 group-hover:duration-200 animate-pulse"></div>
            <div className="relative px-8 py-4 bg-gradient-to-r from-green-500 to-emerald-500 rounded-2xl leading-none flex items-center">
              <span className="text-xl font-bold text-white group-hover:text-green-100 transition duration-200">
                📖 ヒカマー図鑑 📖
              </span>
            </div>
          </Link>
        </div>

        {/* 参加者募集セクション */}
        <div className="mt-12 mb-8 bg-white/10 backdrop-blur-sm rounded-2xl p-8 border border-white/20">
          <h2 className="text-2xl font-bold text-white mb-4 flex items-center justify-center">
            <Sparkles className="w-6 h-6 mr-2 text-yellow-300" />
            ヒカマーズアキネーターに乗りたいヒカマーはこちら
            <Sparkles className="w-6 h-6 ml-2 text-yellow-300" />
          </h2>
          <p className="text-lg text-purple-100 mb-6">
            ヒカマーズアキネーター参加者募集中です！<br />
            本人以外の他己紹介(引退・失踪ヒカマー含む)もOKです！
          </p>
          <a
            href="https://x.com/maebahesioru2/status/1978794530611826730"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-block group relative"
          >
            <div className="absolute -inset-1 bg-gradient-to-r from-blue-400 to-cyan-400 rounded-xl blur opacity-75 group-hover:opacity-100 transition duration-300 group-hover:duration-200 animate-pulse"></div>
            <div className="relative px-8 py-4 bg-gradient-to-r from-blue-500 to-cyan-500 rounded-xl leading-none flex items-center">
              <span className="text-lg font-bold text-white group-hover:text-blue-100 transition duration-200">
                🐦 参加申請はこちら 🐦
              </span>
            </div>
          </a>
        </div>

        {/* 登場人物数 */}
        <div className="mt-8 text-purple-200">
          <p className="text-sm">現在の登場人物: {personsData.length}名</p>
        </div>
      </div>

      <style>{`
        @keyframes float {
          0%, 100% { transform: translateY(0px); }
          50% { transform: translateY(-20px); }
        }
        @keyframes sparkle {
          0%, 100% { opacity: 0; transform: scale(0); }
          50% { opacity: 1; transform: scale(1); }
        }
        @keyframes glow {
          0%, 100% { box-shadow: 0 0 20px rgba(147, 51, 234, 0.5); }
          50% { box-shadow: 0 0 40px rgba(147, 51, 234, 0.8); }
        }
        .animate-float {
          animation: float 3s ease-in-out infinite;
        }
        .animate-sparkle {
          animation: sparkle 2s ease-in-out infinite;
        }
        .animate-glow {
          animation: glow 2s ease-in-out infinite;
        }
      `}</style>
    </div>
  );
}