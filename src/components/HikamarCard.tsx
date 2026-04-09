import { Person } from '../types';
import { HikamarDiscovery } from '../hooks/useEncyclopedia';
import { Calendar, MapPin, Users } from 'lucide-react';

interface HikamarCardProps {
  person: Person;
  discovery?: HikamarDiscovery;
  isDiscovered: boolean;
  onClick: () => void;
}

export const HikamarCard = ({ person, discovery, isDiscovered, onClick }: HikamarCardProps) => {
  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('ja-JP', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };



  return (
    <div
      onClick={onClick}
      className={`
        relative overflow-hidden rounded-xl cursor-pointer transition-all duration-300 transform hover:scale-105
        ${isDiscovered 
          ? 'bg-gradient-to-br from-green-50 to-emerald-100 border-2 border-green-200 hover:border-green-300 shadow-lg hover:shadow-xl' 
          : 'bg-gradient-to-br from-gray-100 to-gray-200 border-2 border-gray-300 hover:border-gray-400 shadow-md hover:shadow-lg'
        }
      `}
    >
      {/* 背景装飾 */}
      <div className="absolute inset-0 opacity-10">
        <div className="absolute top-2 right-2 w-8 h-8 rounded-full bg-current"></div>
        <div className="absolute bottom-2 left-2 w-6 h-6 rounded-full bg-current"></div>
      </div>

      {/* カード内容 */}
      <div className="relative p-4 h-full flex flex-col">
        {/* 新発見バッジ */}
        {isDiscovered && discovery && (
          <div className="absolute top-2 right-2 w-6 h-6 bg-yellow-400 rounded-full flex items-center justify-center border-2 border-white shadow-md">
            <span className="text-xs">⭐</span>
          </div>
        )}

        {/* 名前 */}
        <div className="text-center mb-4 mt-2">
          <h3 className={`font-bold text-lg leading-tight ${
            isDiscovered ? 'text-gray-800' : 'text-gray-500'
          }`}>
            {isDiscovered ? person.name : '？？？'}
          </h3>
          {!isDiscovered && (
            <p className="text-xs text-gray-400 mt-1">未発見のヒカマー</p>
          )}
        </div>

        {/* 詳細情報 */}
        <div className="flex-1 space-y-3">
          {isDiscovered ? (
            <>
              {/* 都道府県 */}
              <div className="flex items-center text-sm text-gray-600 bg-white bg-opacity-50 rounded-lg p-2">
                <MapPin className="w-4 h-4 mr-2 flex-shrink-0 text-blue-500" />
                <span className="truncate font-medium">{person.attributes.prefecture}</span>
              </div>

              {/* フォロワー数 */}
              <div className="flex items-center text-sm text-gray-600 bg-white bg-opacity-50 rounded-lg p-2">
                <Users className="w-4 h-4 mr-2 flex-shrink-0 text-purple-500" />
                <span className="truncate font-medium">{person.attributes.followers}</span>
              </div>

              {/* 発見日 */}
              {discovery && (
                <div className="flex items-center text-sm text-green-600 bg-green-50 rounded-lg p-2">
                  <Calendar className="w-4 h-4 mr-2 flex-shrink-0" />
                  <span className="truncate font-medium">{formatDate(discovery.discoveredAt)}</span>
                </div>
              )}

              {/* 特徴（最初の1つのみ） */}
              {person.attributes.features.length > 0 && (
                <div className="text-sm text-gray-600 bg-gray-50 rounded-lg p-2 text-center">
                  <span className="font-medium">{person.attributes.features[0]}</span>
                </div>
              )}
            </>
          ) : (
            <>
              {/* 未発見時のプレースホルダー */}
              <div className="flex items-center text-sm text-gray-400 bg-gray-100 rounded-lg p-2">
                <MapPin className="w-4 h-4 mr-2 flex-shrink-0" />
                <span>？？？</span>
              </div>
              <div className="flex items-center text-sm text-gray-400 bg-gray-100 rounded-lg p-2">
                <Users className="w-4 h-4 mr-2 flex-shrink-0" />
                <span>？？？</span>
              </div>
              <div className="text-sm text-gray-400 bg-gray-100 rounded-lg p-2 text-center">
                <span className="font-medium">クリックして発見しよう！</span>
              </div>
            </>
          )}
        </div>
      </div>

      {/* ホバーエフェクト */}
      <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white to-transparent opacity-0 hover:opacity-20 transition-opacity duration-300 transform -skew-x-12"></div>
    </div>
  );
};