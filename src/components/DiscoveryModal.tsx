import { Person } from '../types';
import { HikamarDiscovery } from '../hooks/useEncyclopedia';
import { X } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

interface DiscoveryModalProps {
  person: Person;
  discovery: HikamarDiscovery;
  isOpen: boolean;
  onClose: () => void;
}

export const DiscoveryModal = ({ person, discovery, isOpen, onClose }: DiscoveryModalProps) => {
  const navigate = useNavigate();

  if (!isOpen) return null;

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('ja-JP', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };



  const getConfidenceColor = (confidence: number) => {
    if (confidence >= 0.8) return 'text-green-600 bg-green-100';
    if (confidence >= 0.6) return 'text-yellow-600 bg-yellow-100';
    return 'text-red-600 bg-red-100';
  };

  const getConfidenceText = (confidence: number) => {
    if (confidence >= 0.8) return '高確信度';
    if (confidence >= 0.6) return '中確信度';
    return '低確信度';
  };

  const handlePlayAgain = () => {
    onClose();
    navigate('/game');
  };



  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black bg-opacity-50">
      <div className="relative w-full max-w-md bg-white rounded-2xl shadow-2xl max-h-[90vh] overflow-y-auto">
        {/* ヘッダー */}
        <div className="relative bg-gradient-to-r from-purple-600 to-blue-600 p-6 rounded-t-2xl">
          <button
            onClick={onClose}
            className="absolute top-4 right-4 p-2 text-white hover:bg-white hover:bg-opacity-20 rounded-full transition-colors"
            aria-label="モーダルを閉じる"
          >
            <X className="w-5 h-5" />
          </button>
          
          <div className="text-center">
            <div className="mb-6">
              <div className="w-20 h-20 mx-auto bg-yellow-400 rounded-full flex items-center justify-center border-4 border-white shadow-lg mb-2">
                <span className="text-2xl">⭐</span>
              </div>
              <p className="text-white text-sm opacity-90">新発見！</p>
            </div>
            
            <h2 className="text-2xl font-bold text-white mb-3">{person.name}</h2>
            <div className={`inline-flex items-center px-4 py-2 rounded-full text-sm font-medium ${getConfidenceColor(discovery.confidence)}`}>
              {getConfidenceText(discovery.confidence)} ({isNaN(discovery.confidence) ? 0 : Math.round(discovery.confidence * 100)}%)
            </div>
          </div>
        </div>

        {/* 発見情報 */}
        <div className="p-6 space-y-4">
          <div className="bg-green-50 border border-green-200 rounded-lg p-4">
            <h3 className="font-semibold text-green-800 mb-3 text-center">
              発見情報
            </h3>
            <div className="space-y-3 text-sm text-green-700">
              <div className="bg-white rounded-lg p-3 text-center">
                <span className="font-medium">発見日時:</span><br />
                <span>{formatDate(discovery.discoveredAt)}</span>
              </div>
              <div className="bg-white rounded-lg p-3 text-center">
                <span className="font-medium">質問数:</span><br />
                <span className="text-lg font-bold">{discovery.questionsAsked}問</span>
              </div>
              <div className="bg-white rounded-lg p-3 text-center">
                <span className="font-medium">確信度:</span><br />
                <span className="text-lg font-bold">{isNaN(discovery.confidence) ? 0 : Math.round(discovery.confidence * 100)}%</span>
              </div>
            </div>
          </div>

          {/* 基本情報 */}
          <div className="space-y-3">
            <h3 className="font-semibold text-gray-800 border-b border-gray-200 pb-2 text-center">基本情報</h3>
            
            <div className="space-y-3">
              <div className="bg-blue-50 rounded-lg p-3 text-center">
                <span className="text-gray-600 text-sm">都道府県</span><br />
                <span className="font-bold text-lg text-blue-700">{person.attributes.prefecture}</span>
              </div>
              
              <div className="bg-purple-50 rounded-lg p-3 text-center">
                <span className="text-gray-600 text-sm">フォロワー</span><br />
                <span className="font-bold text-lg text-purple-700">{person.attributes.followers}</span>
              </div>
              
              <div className="bg-yellow-50 rounded-lg p-3 text-center">
                <span className="text-gray-600 text-sm">ヒカマー歴</span><br />
                <span className="font-bold text-lg text-yellow-700">{person.attributes.hikamerSince}</span>
              </div>
            </div>
          </div>

          {/* SNS情報 */}
          <div className="space-y-3">
            <h3 className="font-semibold text-gray-800 border-b border-gray-200 pb-2 text-center">SNS</h3>
            <div className="flex flex-wrap gap-2 justify-center">
              {person.attributes.hasYoutube && (
                <span className="px-3 py-2 bg-red-100 text-red-700 text-sm rounded-full font-medium">
                  YouTube
                </span>
              )}
              {person.attributes.hasInstagram && (
                <span className="px-3 py-2 bg-pink-100 text-pink-700 text-sm rounded-full font-medium">
                  Instagram
                </span>
              )}
              {person.attributes.hasTiktok && (
                <span className="px-3 py-2 bg-gray-100 text-gray-700 text-sm rounded-full font-medium">
                  TikTok
                </span>
              )}
            </div>
          </div>

          {/* 特徴 */}
          {person.attributes.features.length > 0 && (
            <div className="space-y-3">
              <h3 className="font-semibold text-gray-800 border-b border-gray-200 pb-2 text-center">特徴</h3>
              <div className="flex flex-wrap gap-2 justify-center">
                {person.attributes.features.map((feature, index) => (
                  <span
                    key={index}
                    className="px-3 py-2 bg-blue-100 text-blue-800 text-sm rounded-full font-medium"
                  >
                    {feature}
                  </span>
                ))}
              </div>
            </div>
          )}

          {/* アクションボタン */}
          <div className="flex justify-center pt-4">
            <button
              onClick={handlePlayAgain}
              className="w-full max-w-xs bg-gradient-to-r from-purple-600 to-blue-600 text-white py-3 px-6 rounded-lg font-medium hover:from-purple-700 hover:to-blue-700 transition-all duration-200 text-center"
            >
              🔄 再挑戦
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};