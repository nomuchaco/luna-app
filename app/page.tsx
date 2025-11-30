'use client';

import { useState, useEffect, useRef } from 'react';
import { useChat } from '@ai-sdk/react';
import { motion, AnimatePresence } from 'framer-motion';
import ReactMarkdown from 'react-markdown';
import clsx from 'clsx';
import { twMerge } from 'tailwind-merge';

// 1. データ構造の定義
type UserProfile = {
  name: string;
  birthDate: string;
  gender: string;
  mbti: string;
  topic: string;
};

const MBTI_TYPES = [
  'ISTJ (管理者)', 'ISFJ (擁護者)', 'INFJ (提唱者)', 'INTJ (建築家)',
  'ISTP (巨匠)', 'ISFP (冒険家)', 'INFP (仲介者)', 'INTP (論理学者)',
  'ESTP (起業家)', 'ESFP (エンターテイナー)', 'ENFP (広報運動家)', 'ENTP (討論者)',
  'ESTJ (幹部)', 'ESFJ (領事)', 'ENFJ (主人公)', 'ENTJ (指揮官)',
  'わからない'
];

const TOPICS = ['恋愛', '仕事', '対人関係', '全体運'];

export default function Page() {
  const [step, setStep] = useState<'intro' | 'loading' | 'chat'>('intro');
  const [profile, setProfile] = useState<UserProfile>({
    name: '',
    birthDate: '',
    gender: '女性',
    mbti: 'わからない',
    topic: '全体運',
  });
  const [isThinking, setIsThinking] = useState(false);

  const { messages, input, handleInputChange, handleSubmit, append, isLoading } = useChat({
    onFinish: () => {
      setIsThinking(false);
    },
  });

  const messagesEndRef = useRef<HTMLDivElement>(null);

  // 自動スクロール
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isThinking]);

  // フォーム入力ハンドラ
  const handleProfileChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setProfile(prev => ({ ...prev, [name]: value }));
  };

  // 聖域の扉を開く（フォーム送信）
  const handleStart = async (e: React.FormEvent) => {
    e.preventDefault();
    setStep('loading');

    // 3秒間の儀式演出
    setTimeout(() => {
      setStep('chat');
      // 初回メッセージを自動送信（プロフィール情報を裏で送る）
      const initialMessage = `
【ユーザープロフィール】
名前: ${profile.name}
生年月日: ${profile.birthDate}
性別: ${profile.gender}
MBTI: ${profile.mbti}
相談ジャンル: ${profile.topic}

この情報に基づき、星読みのルナとして、私の星（MBTI）や魂の形を読み解くようなコールドリーディングから会話を始めてください。
      `.trim();

      setIsThinking(true);
      // 少し遅らせて送信開始（演出）
      setTimeout(() => {
        append({ role: 'user', content: initialMessage });
      }, 1000);
    }, 3000);
  };

  // チャット送信ハンドラ（ラグ演出付き）
  const onChatSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim()) return;

    const currentInput = input;
    handleInputChange({ target: { value: '' } } as any); // Hack to clear input

    setIsThinking(true);

    setTimeout(() => {
      append({ role: 'user', content: currentInput });
    }, 1500);
  };

  return (
    <div className="min-h-screen bg-slate-950 text-white font-sans overflow-hidden relative" style={{ fontFamily: '"Hiragino Kaku Gothic ProN", "Hiragino Sans", sans-serif' }}>

      <AnimatePresence mode="wait">

        {/* A. Intro画面 */}
        {step === 'intro' && (
          <motion.div
            key="intro"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0, y: -20 }}
            className="flex flex-col items-center justify-center min-h-screen p-6"
          >
            <h1 className="text-3xl font-bold tracking-[0.2em] mb-8 text-gray-100">星読みのルナ</h1>
            <form onSubmit={handleStart} className="w-full max-w-md space-y-6 bg-gray-900/50 p-8 rounded-2xl border border-gray-800 backdrop-blur-sm">

              <div className="space-y-2">
                <label className="text-xs text-gray-400 tracking-wider">あなたを呼ぶための名</label>
                <input
                  required
                  name="name"
                  value={profile.name}
                  onChange={handleProfileChange}
                  className="w-full bg-gray-800 border border-gray-700 rounded-lg p-3 text-white focus:border-purple-500 focus:outline-none transition-colors"
                  placeholder="名無し"
                />
              </div>

              <div className="space-y-2">
                <label className="text-xs text-gray-400 tracking-wider">この世に降り立った日</label>
                <input
                  required
                  type="date"
                  name="birthDate"
                  value={profile.birthDate}
                  onChange={handleProfileChange}
                  className="w-full bg-gray-800 border border-gray-700 rounded-lg p-3 text-white focus:border-purple-500 focus:outline-none transition-colors"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <label className="text-xs text-gray-400 tracking-wider">性別</label>
                  <select
                    name="gender"
                    value={profile.gender}
                    onChange={handleProfileChange}
                    className="w-full bg-gray-800 border border-gray-700 rounded-lg p-3 text-white focus:border-purple-500 focus:outline-none transition-colors appearance-none"
                  >
                    <option>女性</option>
                    <option>男性</option>
                    <option>その他</option>
                    <option>答えない</option>
                  </select>
                </div>
                <div className="space-y-2">
                  <label className="text-xs text-gray-400 tracking-wider">MBTI</label>
                  <select
                    name="mbti"
                    value={profile.mbti}
                    onChange={handleProfileChange}
                    className="w-full bg-gray-800 border border-gray-700 rounded-lg p-3 text-white focus:border-purple-500 focus:outline-none transition-colors appearance-none"
                  >
                    {MBTI_TYPES.map(t => <option key={t} value={t}>{t}</option>)}
                  </select>
                </div>
              </div>

              <div className="space-y-2">
                <label className="text-xs text-gray-400 tracking-wider">相談ジャンル</label>
                <select
                  name="topic"
                  value={profile.topic}
                  onChange={handleProfileChange}
                  className="w-full bg-gray-800 border border-gray-700 rounded-lg p-3 text-white focus:border-purple-500 focus:outline-none transition-colors appearance-none"
                >
                  {TOPICS.map(t => <option key={t} value={t}>{t}</option>)}
                </select>
              </div>

              <button
                type="submit"
                className="w-full bg-gradient-to-r from-purple-900 to-blue-900 hover:from-purple-800 hover:to-blue-800 text-white font-bold py-4 rounded-lg tracking-widest transition-all transform hover:scale-[1.02] shadow-lg mt-8"
              >
                聖域の扉を開く
              </button>
            </form>
          </motion.div>
        )}

        {/* B. Loading画面 */}
        {step === 'loading' && (
          <motion.div
            key="loading"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="flex flex-col items-center justify-center min-h-screen text-center"
          >
            <motion.div
              animate={{ scale: [1, 1.2, 1], opacity: [0.5, 1, 0.5] }}
              transition={{ duration: 2, repeat: Infinity }}
              className="w-4 h-4 bg-white rounded-full mb-8 shadow-[0_0_20px_rgba(255,255,255,0.8)]"
            />
            <p className="text-sm tracking-widest text-gray-300">星の配置を計算しています...</p>
            <p className="text-xs tracking-widest text-gray-500 mt-2">魂の形を読み解いています...</p>
          </motion.div>
        )}

        {/* C. Chat画面 */}
        {step === 'chat' && (
          <motion.div
            key="chat"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="flex flex-col h-screen max-w-md mx-auto"
          >
            <header className="p-4 text-center border-b border-gray-800 bg-black/80 backdrop-blur-md fixed top-0 w-full max-w-md z-10">
              <h1 className="text-sm font-bold tracking-widest text-gray-200">星読みのルナ</h1>
            </header>

            <div className="flex-1 overflow-y-auto p-4 pt-20 pb-24 space-y-6">
              {messages.filter(m => m.role !== 'system' && !m.content.includes('【ユーザープロフィール】')).map((m, i) => (
                <motion.div
                  key={m.id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.1 }}
                  className={clsx(
                    "flex w-full",
                    m.role === 'user' ? "justify-end" : "justify-start"
                  )}
                >
                  <div
                    className={clsx(
                      "max-w-[85%] rounded-2xl px-5 py-3 text-sm leading-relaxed shadow-md",
                      m.role === 'user'
                        ? "bg-gray-800 text-white rounded-tr-none"
                        : "bg-gradient-to-b from-gray-900 to-black border border-gray-800 text-gray-200 rounded-tl-none"
                    )}
                  >
                    {m.role === 'user' ? (
                      m.content
                    ) : (
                      <div className="prose prose-invert prose-sm max-w-none">
                        <ReactMarkdown>
                          {m.content}
                        </ReactMarkdown>
                      </div>
                    )}
                  </div>
                </motion.div>
              ))}

              {/* 思考中インジケーター */}
              {isThinking && (
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="flex justify-start w-full"
                >
                  <div className="bg-gray-900/50 border border-gray-800 rounded-2xl rounded-tl-none px-4 py-3 flex items-center space-x-2">
                    <div className="w-1.5 h-1.5 bg-gray-500 rounded-full animate-bounce" style={{ animationDelay: '0s' }} />
                    <div className="w-1.5 h-1.5 bg-gray-500 rounded-full animate-bounce" style={{ animationDelay: '0.2s' }} />
                    <div className="w-1.5 h-1.5 bg-gray-500 rounded-full animate-bounce" style={{ animationDelay: '0.4s' }} />
                    <span className="text-xs text-gray-500 ml-2">ルナが星を読んでいます...</span>
                  </div>
                </motion.div>
              )}
              <div ref={messagesEndRef} />
            </div>

            <div className="fixed bottom-0 w-full max-w-md bg-black/90 border-t border-gray-800 p-4 backdrop-blur-sm">
              <form onSubmit={onChatSubmit} className="relative">
                <input
                  className="w-full bg-gray-900 border border-gray-700 text-white rounded-full py-3 px-5 pr-12 focus:outline-none focus:border-purple-900 transition-colors placeholder-gray-600"
                  value={input}
                  placeholder="星に問いかける..."
                  onChange={handleInputChange}
                  disabled={isThinking}
                />
                <button
                  type="submit"
                  className="absolute right-2 top-1/2 transform -translate-y-1/2 p-2 text-gray-400 hover:text-white transition-colors disabled:opacity-50"
                  disabled={!input.trim() || isThinking}
                >
                  <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-5 h-5">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M6 12L3.269 3.126A59.768 59.768 0 0121.485 12 59.77 59.77 0 013.27 20.876L5.999 12zm0 0h7.5" />
                  </svg>
                </button>
              </form>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
