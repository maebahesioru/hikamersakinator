import { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { Book, Filter, BarChart3, Home, Search, RefreshCw } from 'lucide-react';
import { Person } from '../types';
import { useEncyclopedia } from '../hooks/useEncyclopedia';
import { HikamarCard } from '../components/HikamarCard';
import { DiscoveryModal } from '../components/DiscoveryModal';
import personsData from '../data/persons.json';
import '../styles/stars.css';

export const Encyclopedia = () => {
  const navigate = useNavigate();
  const [allPersons] = useState<Person[]>(personsData as Person[]);
  const [selectedPerson, setSelectedPerson] = useState<Person | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  const {
    encyclopedia,
    filter,
    setFilter,
    isDiscovered,
    getDiscovery,
    getFilteredPersons,
    getStats,
    getPrefectures,
    getFeatures
  } = useEncyclopedia(allPersons);

  const stats = getStats();
  const filteredPersons = getFilteredPersons();
  const prefectures = getPrefectures();
  const features = getFeatures();

  const progressRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = progressRef.current;
    if (el) {
      el.style.setProperty('--progress-width', `${stats.discoveryRate}%`);
    }
  }, [stats.discoveryRate]);
  // 検索フィルターを適用
  const searchFilteredPersons = filteredPersons.filter(person => {
    if (!searchQuery) return true;
    const query = searchQuery.toLowerCase();
    return (
      person.name.toLowerCase().includes(query) ||
      (person.attributes.prefecture && person.attributes.prefecture.toLowerCase().includes(query)) ||
      person.attributes.features.some(feature => feature && feature.toLowerCase().includes(query))
    );
  });

  const handleCardClick = (person: Person) => {
    if (isDiscovered(person.id)) {
      setSelectedPerson(person);
      setIsModalOpen(true);
    }
  };

  const handleCloseModal = () => {
    setIsModalOpen(false);
    setSelectedPerson(null);
  };

  const handleGoHome = () => {
    navigate('/');
  };

  const handlePlayGame = () => {
    navigate('/game');
  };

  // 星の背景エフェクト
  const renderStars = () => {
    return Array.from({ length: 20 }, (_, i) => (
      <div
        key={i}
        className={`absolute w-1 h-1 bg-white rounded-full opacity-60 twinkle left-${Math.floor(Math.random() * 20) * 5} top-${Math.floor(Math.random() * 20) * 5} ad-${Math.floor(Math.random() * 5) + 1} du-${Math.floor(Math.random() * 3) + 2}`}
      />
    ));
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-900 via-blue-900 to-indigo-900 relative overflow-hidden">
      {/* 背景の星 */}
      <div className="absolute inset-0 overflow-hidden">
        {renderStars()}
      </div>

      {/* メインコンテンツ */}
      <div className="relative z-10 container mx-auto px-4 py-8">
        {/* ヘッダー */}
        <div className="text-center mb-8">
          <div className="flex items-center justify-center mb-4">
            <Book className="w-12 h-12 text-yellow-400 mr-3" />
            <h1 className="text-4xl font-bold text-white">ヒカマー図鑑</h1>
          </div>
          
          {/* 統計サマリー */}
          <div className="bg-white bg-opacity-10 backdrop-blur-sm rounded-2xl p-6 mb-6 max-w-4xl mx-auto">
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4 text-center">
              <div className="bg-white bg-opacity-20 rounded-lg p-4">
                <div className="text-2xl font-bold text-white">{stats.discoveredCount}</div>
                <div className="text-sm text-gray-200">発見済み</div>
              </div>
              <div className="bg-white bg-opacity-20 rounded-lg p-4">
                <div className="text-2xl font-bold text-white">{stats.undiscoveredCount}</div>
                <div className="text-sm text-gray-200">未発見</div>
              </div>
              <div className="bg-white bg-opacity-20 rounded-lg p-4">
                <div className="text-2xl font-bold text-white">{stats.discoveryRate}%</div>
                <div className="text-sm text-gray-200">発見率</div>
              </div>
              <div className="bg-white bg-opacity-20 rounded-lg p-4">
                <div className="text-2xl font-bold text-white">{stats.totalPersons}</div>
                <div className="text-sm text-gray-200">総数</div>
              </div>
            </div>
            
            {/* 発見率プログレスバー */}
            <div className="mt-4">
              <div className="flex justify-between text-sm text-gray-200 mb-2">
                <span>コンプリート進度</span>
                <span>{stats.discoveryRate}%</span>
              </div>
              <div className="w-full bg-white bg-opacity-20 rounded-full h-3">
                <div 
                  ref={progressRef}
                  className="progress-bar bg-gradient-to-r from-green-400 to-emerald-500 h-3 rounded-full transition-all duration-500"
                />
              </div>
            </div>
          </div>
        </div>

        {/* フィルターとコントロール */}
        <div className="bg-white bg-opacity-10 backdrop-blur-sm rounded-2xl p-6 mb-6 w-full mx-auto">
          <div className="flex flex-col gap-6 items-center">
            {/* 検索バー */}
            <div className="relative w-full">
              <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 w-6 h-6 text-gray-400" />
              <input
                type="text"
                placeholder="ヒカマー名、都道府県、特徴で検索..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-14 pr-6 py-4 text-xl bg-white bg-opacity-20 border border-white border-opacity-30 rounded-xl text-white placeholder-gray-300 focus:outline-none focus:ring-4 focus:ring-blue-400"
              />
            </div>

            {/* フィルター */}
            <div className="flex flex-wrap gap-3 justify-center w-full">
              <select
                value={filter.status}
                onChange={(e) => setFilter({ ...filter, status: e.target.value as any })}
                aria-label="発見ステータスでフィルター"
                className="px-4 py-2 bg-white bg-opacity-20 border border-white border-opacity-30 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-blue-400"
              >
                <option value="all" className="text-gray-800">全て</option>
                <option value="discovered" className="text-gray-800">発見済み</option>
                <option value="undiscovered" className="text-gray-800">未発見</option>
              </select>

              <select
                value={filter.prefecture}
                onChange={(e) => setFilter({ ...filter, prefecture: e.target.value })}
                aria-label="都道府県でフィルター"
                className="px-4 py-2 bg-white bg-opacity-20 border border-white border-opacity-30 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-blue-400"
              >
                <option value="" className="text-gray-800">全都道府県</option>
                {prefectures.map(prefecture => (
                  <option key={prefecture} value={prefecture} className="text-gray-800">
                    {prefecture}
                  </option>
                ))}
              </select>

              <select
                value={filter.features}
                onChange={(e) => setFilter({ ...filter, features: e.target.value })}
                aria-label="特徴でフィルター"
                className="px-4 py-2 bg-white bg-opacity-20 border border-white border-opacity-30 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-blue-400"
              >
                <option value="" className="text-gray-800">全特徴</option>
                {features.slice(0, 20).map(feature => (
                  <option key={feature} value={feature} className="text-gray-800">
                    {feature}
                  </option>
                ))}
              </select>
            </div>

            {/* アクションボタン */}
            <div className="flex gap-2">
              <button
                onClick={handlePlayGame}
                className="px-4 py-2 bg-gradient-to-r from-green-500 to-emerald-600 text-white rounded-lg hover:from-green-600 hover:to-emerald-700 transition-all duration-200 flex items-center"
              >
                <RefreshCw className="w-4 h-4 mr-2" />
                ゲーム
              </button>
              <button
                onClick={handleGoHome}
                className="px-4 py-2 bg-gradient-to-r from-gray-500 to-gray-600 text-white rounded-lg hover:from-gray-600 hover:to-gray-700 transition-all duration-200 flex items-center"
              >
                <Home className="w-4 h-4 mr-2" />
                ホーム
              </button>
            </div>
          </div>
        </div>

        {/* ヒカマーグリッド */}
        <div className="max-w-7xl mx-auto">
          {searchFilteredPersons.length === 0 ? (
            <div className="text-center py-12">
              <div className="text-white text-lg mb-4">該当するヒカマーが見つかりませんでした</div>
              <button
                onClick={() => {
                  setSearchQuery('');
                  setFilter({ status: 'all', prefecture: '', features: '' });
                }}
                className="px-6 py-3 bg-gradient-to-r from-purple-600 to-blue-600 text-white rounded-lg hover:from-purple-700 hover:to-blue-700 transition-all duration-200"
              >
                フィルターをリセット
              </button>
            </div>
          ) : (
            <>
              <div className="text-center mb-6">
                <span className="text-white text-lg">
                  {searchFilteredPersons.length}人のヒカマーを表示中
                </span>
              </div>
              
              <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4">
                {searchFilteredPersons.map((person) => (
                  <HikamarCard
                    key={person.id}
                    person={person}
                    discovery={getDiscovery(person.id)}
                    isDiscovered={isDiscovered(person.id)}
                    onClick={() => handleCardClick(person)}
                  />
                ))}
              </div>
            </>
          )}
        </div>

        {/* 最近の発見 */}
        {stats.recentDiscoveries.length > 0 && (
          <div className="mt-12 max-w-4xl mx-auto">
            <div className="bg-white bg-opacity-10 backdrop-blur-sm rounded-2xl p-6">
              <h3 className="text-xl font-bold text-white mb-4 flex items-center">
                <BarChart3 className="w-5 h-5 mr-2" />
                最近の発見
              </h3>
              <div className="space-y-3">
                {stats.recentDiscoveries.map((discovery) => {
                  const person = allPersons.find(p => p.id === discovery.id);
                  if (!person) return null;
                  
                  return (
                    <div
                      key={discovery.id}
                      className="flex items-center justify-between bg-white bg-opacity-20 rounded-lg p-3 cursor-pointer hover:bg-opacity-30 transition-colors"
                      onClick={() => handleCardClick(person)}
                    >
                      <div className="flex items-center">
                        <div className="w-8 h-8 bg-green-500 rounded-full flex items-center justify-center text-white text-sm font-bold mr-3">
                          {person.name.charAt(0)}
                        </div>
                        <div>
                          <div className="text-white font-medium">{person.name}</div>
                          <div className="text-gray-300 text-sm">{person.attributes.prefecture}</div>
                        </div>
                      </div>
                      <div className="text-gray-300 text-sm">
                        {new Date(discovery.discoveredAt).toLocaleDateString('ja-JP')}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        )}
      </div>

      {/* 詳細モーダル */}
      {selectedPerson && (
        <DiscoveryModal
          person={selectedPerson}
          discovery={getDiscovery(selectedPerson.id)!}
          isOpen={isModalOpen}
          onClose={handleCloseModal}
        />
      )}
    </div>
  );
};