import { useState, useCallback } from 'react';
import { Person, Question, Answer, GameState, GAME_CONFIG } from '../types';
import personsData from '../data/persons.json';
import questionsData from '../data/questions.json';

export const useGameLogic = () => {
  const [gameState, setGameState] = useState<GameState>({
    currentQuestion: 0,
    answers: [],
    possiblePersons: personsData as Person[],
    confidence: 0,
    isGameComplete: false,
    guessedPerson: null,
    questionHistory: [],
    possiblePersonsHistory: [personsData as Person[]]
  });

  // ゲームを初期化
  const initializeGame = useCallback(() => {
    setGameState({
      currentQuestion: 0,
      answers: [],
      possiblePersons: personsData as Person[],
      confidence: 0,
      isGameComplete: false,
      guessedPerson: null,
      questionHistory: [],
      possiblePersonsHistory: [personsData as Person[]]
    });
  }, []);

  // 次の質問を選択するロジック
  const selectNextQuestion = useCallback((possiblePersons: Person[], answeredQuestions: string[]): Question | null => {
    const availableQuestions = (questionsData as Question[]).filter(
      q => !answeredQuestions.includes(q.id)
    );

    if (availableQuestions.length === 0) return null;

    // 最も情報量の多い質問を選択（人物を最も効率的に絞り込める質問）
    let bestQuestion = availableQuestions[0];
    let bestScore = 0;

    for (const question of availableQuestions) {
      const score = calculateQuestionScore(question, possiblePersons);
      if (score > bestScore) {
        bestScore = score;
        bestQuestion = question;
      }
    }

    return bestQuestion;
  }, []);

  // 質問のスコアを計算（情報量を測定）
  const calculateQuestionScore = (question: Question, persons: Person[]): number => {
    if (persons.length <= 1) return 0;

    const attribute = question.attribute;
    const counts = { true: 0, false: 0, null: 0 };

    persons.forEach(person => {
      const value = person.attributes[attribute];
      if (value === true) counts.true++;
      else if (value === false) counts.false++;
      else counts.null++;
    });

    // エントロピーベースのスコア計算
    const total = persons.length;
    const entropy = Object.values(counts)
      .filter(count => count > 0)
      .reduce((sum, count) => {
        const p = count / total;
        return sum - p * Math.log2(p);
      }, 0);

    return entropy;
  };

  // 回答に基づいて人物を絞り込む
  const filterPersonsByAnswer = useCallback((
    persons: Person[],
    question: Question,
    answer: Answer
  ): Person[] => {
    return persons.filter(person => {
      const attribute = question.attribute;
      const personValue = person.attributes[attribute];

      // 特別な処理が必要な属性
      if (attribute === 'prefecture') {
        return filterByPrefecture(personValue as string, question, answer);
      }
      
      if (attribute === 'followers') {
        return filterByFollowers(personValue as string | number, question, answer);
      }

      if (attribute === 'hikamerSince') {
        return filterByHikamerSince(personValue as string, question, answer);
      }

      if (attribute === 'features') {
        return filterByFeatures(personValue as string[], question, answer);
      }

      // isHikamer属性の特別処理
      if (attribute === 'isHikamer') {
        const text = question.text;
        
        // 冷笑系ヒカマーの特別処理
        if (text.includes('冷笑系ヒカマー')) {
          const isCynicalHikamer = typeof personValue === 'string' && personValue.includes('冷笑系ヒカマー');
          if (answer.value >= 1) return isCynicalHikamer;
          if (answer.value <= -1) return !isCynicalHikamer;
          return true;
        }

        // 文化継承ヒカマーの特別処理
        if (text.includes('文化継承ヒカマー')) {
          const isCulturalHikamer = typeof personValue === 'string' && personValue.includes('文化継承');
          if (answer.value >= 1) return isCulturalHikamer;
          if (answer.value <= -1) return !isCulturalHikamer;
          return true;
        }

        // 最強系ヒカマーの特別処理
        if (text.includes('最強系ヒカマー')) {
          const isSaikyoHikamer = typeof personValue === 'string' && personValue.includes('最強系ヒカマー');
          if (answer.value >= 1) return isSaikyoHikamer;
          if (answer.value <= -1) return !isSaikyoHikamer;
          return true;
        }

        // 中立ヒカマーの特別処理
        if (text.includes('中立ヒカマー')) {
          const isNeutralHikamer = typeof personValue === 'string' && personValue.includes('中立ヒカマー');
          if (answer.value >= 1) return isNeutralHikamer;
          if (answer.value <= -1) return !isNeutralHikamer;
          return true;
        }

        // 自称善良系ヒカマーの特別処理
        if (text.includes('自称善良系ヒカマー')) {
          const isJishozeryoHikamer = typeof personValue === 'string' && personValue.includes('自称善良系ヒカマー');
          if (answer.value >= 1) return isJishozeryoHikamer;
          if (answer.value <= -1) return !isJishozeryoHikamer;
          return true;
        }

        // ごみひかまーの特別処理
        if (text.includes('ごみひかまー')) {
          const isGomiHikamer = typeof personValue === 'string' && personValue.includes('ごみひかまー');
          if (answer.value >= 1) return isGomiHikamer;
          if (answer.value <= -1) return !isGomiHikamer;
          return true;
        }

        // ブルアカ民ヒカマーの特別処理
        if (text.includes('ブルアカ民ヒカマー')) {
          const isBlueArchiveHikamer = typeof personValue === 'string' && (personValue.includes('ブルアカ民ヒカマー') || personValue.includes('ブルアカ民'));
          if (answer.value >= 1) return isBlueArchiveHikamer;
          if (answer.value <= -1) return !isBlueArchiveHikamer;
          return true;
        }

        // 創作ヒカマーの特別処理
        if (text.includes('創作ヒカマー')) {
          const isCreativeHikamer = typeof personValue === 'string' && personValue.includes('創作');
          if (answer.value >= 1) return isCreativeHikamer;
          if (answer.value <= -1) return !isCreativeHikamer;
          return true;
        }
        
        // 一般的なisHikamer処理（否定表現の質問に対応）
        // true、または空でない文字列の場合はヒカマー
        const isHikamer = personValue === true || (typeof personValue === 'string' && personValue !== '');
        const isNegativeQuestion = /ではありませんか/.test(text);
        
        if (answer.value >= 1) return isNegativeQuestion ? !isHikamer : isHikamer;
        if (answer.value <= -1) return isNegativeQuestion ? isHikamer : !isHikamer;
        return true; // 分からない場合は除外しない
      }

      // boolean値の処理
      if (typeof personValue === 'boolean') {
        if (answer.value >= 1) return personValue === true;
        if (answer.value <= -1) return personValue === false;
        return true; // 分からない場合は除外しない
      }

      // null値の処理
      if (personValue === null) {
        return answer.value === 0; // 分からない場合のみマッチ
      }

      return true;
    });
  }, []);

  // 都道府県による絞り込み
  const filterByPrefecture = (prefecture: string, question: Question, answer: Answer): boolean => {
    const raw = (prefecture ?? '').toString().trim();
    const normalized = raw.replace(/[（）()]/g, '');

    const kantoPrefectures = ['東京都','神奈川県','千葉県','埼玉県','茨城県','栃木県','群馬県','山梨県'];
    const kansaiPrefectures = ['大阪府','京都府','兵庫県','奈良県','滋賀県','和歌山県'];

    const isKanto = normalized.includes('関東') || kantoPrefectures.includes(normalized);
    const isHokkaido = normalized.includes('北海道');
    const isKansai = normalized.includes('関西') || kansaiPrefectures.includes(normalized);

    if (question.text.includes('関東')) {
      if (answer.value >= 1) return isKanto;
      if (answer.value <= -1) return !isKanto;
    }
    
    if (question.text.includes('北海道')) {
      if (answer.value >= 1) return isHokkaido;
      if (answer.value <= -1) return !isHokkaido;
    }
    
    if (question.text.includes('関西')) {
      if (answer.value >= 1) return isKansai;
      if (answer.value <= -1) return !isKansai;
    }

    return true;
  };

  // フォロワー数による絞り込み
  const filterByFollowers = (followers: string | number, question: Question, answer: Answer): boolean => {
    // followersが数値の場合はそのまま使用、文字列の場合は数値を抽出
    let followerCount: number;
    if (typeof followers === 'number') {
      followerCount = followers;
    } else if (typeof followers === 'string') {
      followerCount = parseInt(followers.replace(/[^\d]/g, ''));
    } else {
      // followersがnullやundefinedの場合は0として扱う
      followerCount = 0;
    }
    
    if (question.text.includes('1000人')) {
      if (answer.value >= 1) return followerCount >= 1000;
      if (answer.value <= -1) return followerCount < 1000;
    }
    
    if (question.text.includes('5000人')) {
      if (answer.value >= 1) return followerCount >= 5000;
      if (answer.value <= -1) return followerCount < 5000;
    }

    return true;
  };

  // ヒカマー歴による絞り込み
  const filterByHikamerSince = (hikamerSince: string, question: Question, answer: Answer): boolean => {
    const text = (hikamerSince ?? '').toString();
    let year = parseInt(text.match(/\d{4}/)?.[0] || '0');

    // 相対表現「〜年前」を年に換算
    if (!year) {
      const rel = text.match(/(\d+)\s*年前/);
      if (rel) {
        const n = parseInt(rel[1]);
        const currentYear = new Date().getFullYear();
        year = currentYear - n;
      }
    }
    
    if (question.text.includes('2020年代前半')) {
      const isEarly2020s = year >= 2020 && year <= 2023;
      if (answer.value >= 1) return isEarly2020s;
      if (answer.value <= -1) return !isEarly2020s;
    }
    
    if (question.text.includes('2024年以降')) {
      const is2024OrLater = year >= 2024;
      if (answer.value >= 1) return is2024OrLater;
      if (answer.value <= -1) return !is2024OrLater;
    }

    return true;
  };

  // 特徴による絞り込み
  const filterByFeatures = (features: string[], question: Question, answer: Answer): boolean => {
    const hasSpecialFeatures = features.length > 0;
    const isEventOrganizer = features.some(f => 
      f.includes('開催者') || f.includes('共同開催者')
    );
    
    // 冷笑系ヒカマーの特別処理
    const isCynicalHikamer = features.some(f => f.includes('冷笑系ヒカマー'));

    if (question.text.includes('特別な特徴')) {
      if (answer.value >= 1) return hasSpecialFeatures;
      if (answer.value <= -1) return !hasSpecialFeatures;
    }
    
    if (question.text.includes('イベントの開催者')) {
      if (answer.value >= 1) return isEventOrganizer;
      if (answer.value <= -1) return !isEventOrganizer;
    }
    
    if (question.text.includes('冷笑系ヒカマー')) {
      if (answer.value >= 1) return isCynicalHikamer;
      if (answer.value <= -1) return !isCynicalHikamer;
    }

    return true;
  };

  // 信頼度を計算
  const calculateConfidence = (possiblePersons: Person[], totalPersons: number): number => {
    if (possiblePersons.length === 0) return 0;
    if (possiblePersons.length === 1) return 1;
    if (totalPersons <= 1) return 1; // 分母が0または1の場合のガード
    return Math.max(0, 1 - (possiblePersons.length - 1) / (totalPersons - 1));
  };

  // 現在の質問を取得
  const getCurrentQuestion = useCallback((): Question | null => {
    const answeredQuestionIds = gameState.answers
      .map(a => a.questionId)
      .filter((id): id is string => !!id);
    return selectNextQuestion(gameState.possiblePersons, answeredQuestionIds);
  }, [gameState.answers, gameState.possiblePersons, selectNextQuestion]);

  // 回答を処理
  const processAnswer = useCallback((answer: Answer) => {
    setGameState(prevState => {
      // 現在の質問を取得
      const currentQuestion = getCurrentQuestion();

      if (!currentQuestion) {
        return {
          ...prevState,
          isGameComplete: true,
          guessedPerson: prevState.possiblePersons[0] || null
        };
      }

      // 回答に質問IDを含めて保存
      const answerWithQuestionId = { ...answer, questionId: currentQuestion.id };
      const newAnswers = [...prevState.answers, answerWithQuestionId];
      
      const filteredPersons = filterPersonsByAnswer(
        prevState.possiblePersons,
        currentQuestion,
        answer
      );

      // 候補者が0人になった場合の処理: 前回の候補を維持して次の質問へ
      let finalPersons = filteredPersons;
      if (filteredPersons.length === 0) {
        finalPersons = prevState.possiblePersons;
      }

      const confidence = calculateConfidence(finalPersons, personsData.length);
      
      // 質問履歴と候補者履歴を更新
      const newQuestionHistory = [...prevState.questionHistory, currentQuestion];
      const newPossiblePersonsHistory = [...prevState.possiblePersonsHistory, finalPersons];
      
      // 使用済み質問IDのリストを作成
      const usedQuestionIds = newAnswers
        .map(a => a.questionId)
        .filter((id): id is string => !!id);
      
      // 次の質問が存在するかチェック
      const noMoreQuestions = selectNextQuestion(finalPersons, usedQuestionIds) === null;
      
      const shouldComplete = 
        finalPersons.length <= GAME_CONFIG.MIN_PERSONS_FOR_GUESS ||
        confidence >= GAME_CONFIG.CONFIDENCE_THRESHOLD ||
        noMoreQuestions;

      return {
        currentQuestion: prevState.currentQuestion + 1,
        answers: newAnswers,
        possiblePersons: finalPersons,
        confidence,
        isGameComplete: shouldComplete,
        guessedPerson: shouldComplete ? (finalPersons[0] || null) : null,
        questionHistory: newQuestionHistory,
        possiblePersonsHistory: newPossiblePersonsHistory
      };
    });
  }, [selectNextQuestion, filterPersonsByAnswer, getCurrentQuestion]);

  // 前の質問に戻る機能
  const goBackToPreviousQuestion = useCallback(() => {
    setGameState(prevState => {
      // 最初の質問の場合は何もしない
      if (prevState.currentQuestion === 0) return prevState;

      // 前の状態に戻す
      const newCurrentQuestion = prevState.currentQuestion - 1;
      const newAnswers = prevState.answers.slice(0, -1); // 最後の回答を削除
      const newQuestionHistory = prevState.questionHistory.slice(0, -1); // 最後の質問を削除
      const newPossiblePersonsHistory = prevState.possiblePersonsHistory.slice(0, -1); // 最後の候補者履歴を削除
      
      // 前の状態の候補者リストを復元
      const previousPossiblePersons = prevState.possiblePersonsHistory[prevState.possiblePersonsHistory.length - 2] || personsData as Person[];
      
      // 信頼度を再計算
      const confidence = calculateConfidence(previousPossiblePersons, personsData.length);

      return {
        currentQuestion: newCurrentQuestion,
        answers: newAnswers,
        possiblePersons: previousPossiblePersons,
        confidence,
        isGameComplete: false,
        guessedPerson: null,
        questionHistory: newQuestionHistory,
        possiblePersonsHistory: newPossiblePersonsHistory
      };
    });
  }, []);

  // 戻るボタンが有効かどうかを判定
  const canGoBack = gameState.currentQuestion > 0 && !gameState.isGameComplete;

  return {
    gameState,
    initializeGame,
    processAnswer,
    getCurrentQuestion,
    goBackToPreviousQuestion,
    canGoBack
  };
};