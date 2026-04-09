import { useState, useEffect, useCallback } from 'react';
import { Person } from '../types';

// 図鑑データの型定義
export interface HikamarDiscovery {
  id: string;           // ヒカマーID
  name: string;         // ヒカマー名
  discoveredAt: string; // 発見日時（ISO string）
  confidence: number;   // 発見時の確信度
  questionsAsked: number; // 発見時の質問数
}

export interface HikamarEncyclopedia {
  discoveries: HikamarDiscovery[];
  totalDiscovered: number;
  lastUpdated: string;
}

// フィルター用の型
export interface EncyclopediaFilter {
  status: 'all' | 'discovered' | 'undiscovered';
  prefecture: string;
  features: string;
}

const STORAGE_KEY = 'hikamer-encyclopedia';

export const useEncyclopedia = (allPersons: Person[] = []) => {
  const [encyclopedia, setEncyclopedia] = useState<HikamarEncyclopedia>({
    discoveries: [],
    totalDiscovered: 0,
    lastUpdated: new Date().toISOString()
  });

  const [filter, setFilter] = useState<EncyclopediaFilter>({
    status: 'all',
    prefecture: '',
    features: ''
  });

  // localStorageからデータを読み込み
  const loadEncyclopedia = useCallback(() => {
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      if (stored) {
        const data = JSON.parse(stored) as HikamarEncyclopedia;
        setEncyclopedia(data);
      }
    } catch (error) {
      console.error('図鑑データの読み込みに失敗しました:', error);
    }
  }, []);

  // localStorageにデータを保存
  const saveEncyclopedia = useCallback((data: HikamarEncyclopedia) => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
      setEncyclopedia(data);
    } catch (error) {
      console.error('図鑑データの保存に失敗しました:', error);
    }
  }, []);

  // 初期化
  useEffect(() => {
    loadEncyclopedia();
  }, [loadEncyclopedia]);

  // ヒカマーを図鑑に追加
  const addDiscovery = useCallback((person: Person, confidence: number, questionsAsked: number) => {
    const existingDiscovery = encyclopedia.discoveries.find(d => d.id === person.id);
    
    // 既に発見済みの場合は何もしない
    if (existingDiscovery) {
      return false; // 新発見ではない
    }

    const newDiscovery: HikamarDiscovery = {
      id: person.id,
      name: person.name,
      discoveredAt: new Date().toISOString(),
      confidence,
      questionsAsked
    };

    const updatedEncyclopedia: HikamarEncyclopedia = {
      discoveries: [...encyclopedia.discoveries, newDiscovery],
      totalDiscovered: encyclopedia.totalDiscovered + 1,
      lastUpdated: new Date().toISOString()
    };

    saveEncyclopedia(updatedEncyclopedia);
    return true; // 新発見
  }, [encyclopedia, saveEncyclopedia]);

  // 特定のヒカマーが発見済みかチェック
  const isDiscovered = useCallback((personId: string) => {
    return encyclopedia.discoveries.some(d => d.id === personId);
  }, [encyclopedia.discoveries]);

  // 発見済みヒカマーの詳細を取得
  const getDiscovery = useCallback((personId: string) => {
    return encyclopedia.discoveries.find(d => d.id === personId);
  }, [encyclopedia.discoveries]);

  // フィルタリングされたヒカマーリストを取得
  const getFilteredPersons = useCallback(() => {
    let filtered = allPersons;

    // ステータスフィルター
    if (filter.status === 'discovered') {
      filtered = filtered.filter(person => isDiscovered(person.id));
    } else if (filter.status === 'undiscovered') {
      filtered = filtered.filter(person => !isDiscovered(person.id));
    }

    // 都道府県フィルター
    if (filter.prefecture) {
      filtered = filtered.filter(person => 
        person.attributes.prefecture === filter.prefecture
      );
    }

    // 特徴フィルター
    if (filter.features) {
      filtered = filtered.filter(person =>
        person.attributes.features.some(feature => 
          feature.includes(filter.features)
        )
      );
    }

    return filtered;
  }, [allPersons, filter, isDiscovered]);

  // 統計情報を計算
  const getStats = useCallback(() => {
    const totalPersons = allPersons.length;
    const discoveredCount = encyclopedia.totalDiscovered;
    const discoveryRate = totalPersons > 0 ? (discoveredCount / totalPersons) * 100 : 0;
    
    // 最近の発見（直近5件）
    const recentDiscoveries = encyclopedia.discoveries
      .sort((a, b) => new Date(b.discoveredAt).getTime() - new Date(a.discoveredAt).getTime())
      .slice(0, 5);

    // 都道府県別統計
    const prefectureStats = encyclopedia.discoveries.reduce((acc, discovery) => {
      const person = allPersons.find(p => p.id === discovery.id);
      if (person) {
        const prefecture = person.attributes.prefecture;
        acc[prefecture] = (acc[prefecture] || 0) + 1;
      }
      return acc;
    }, {} as Record<string, number>);

    return {
      totalPersons,
      discoveredCount,
      undiscoveredCount: totalPersons - discoveredCount,
      discoveryRate: Math.round(discoveryRate * 10) / 10,
      recentDiscoveries,
      prefectureStats
    };
  }, [allPersons, encyclopedia]);

  // 都道府県一覧を取得
  const getPrefectures = useCallback(() => {
    const prefectures = Array.from(new Set(
      allPersons.map(person => person.attributes.prefecture)
    )).sort();
    return prefectures;
  }, [allPersons]);

  // 特徴一覧を取得
  const getFeatures = useCallback(() => {
    const features = Array.from(new Set(
      allPersons.flatMap(person => person.attributes.features)
    )).sort();
    return features;
  }, [allPersons]);

  // 図鑑データをリセット（開発用）
  const resetEncyclopedia = useCallback(() => {
    const emptyEncyclopedia: HikamarEncyclopedia = {
      discoveries: [],
      totalDiscovered: 0,
      lastUpdated: new Date().toISOString()
    };
    saveEncyclopedia(emptyEncyclopedia);
  }, [saveEncyclopedia]);

  return {
    encyclopedia,
    filter,
    setFilter,
    addDiscovery,
    isDiscovered,
    getDiscovery,
    getFilteredPersons,
    getStats,
    getPrefectures,
    getFeatures,
    resetEncyclopedia,
    loadEncyclopedia
  };
};