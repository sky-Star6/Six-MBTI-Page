/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  ChevronRight, 
  RotateCcw, 
  CheckCircle2, 
  Info, 
  Brain, 
  Heart, 
  Zap, 
  Users,
  Sparkles
} from 'lucide-react';

// --- Types & Data ---

type Dimension = 'EI' | 'SN' | 'TF' | 'JP';

interface Question {
  id: number;
  text: string;
  dimension: Dimension;
  options: {
    text: string;
    value: 1 | -1; // 1 for the first trait (E, S, T, J), -1 for the second (I, N, F, P)
  }[];
}

const QUESTIONS: Question[] = [
  {
    id: 1,
    text: "주말에 주로 무엇을 하며 시간을 보내는 것을 선호하시나요?",
    dimension: 'EI',
    options: [
      { text: "친구들을 만나거나 새로운 장소에 가는 것이 즐겁다.", value: 1 },
      { text: "집에서 혼자 책을 읽거나 영화를 보며 재충전하는 것이 좋다.", value: -1 }
    ]
  },
  {
    id: 2,
    text: "새로운 정보를 접할 때 어떤 방식이 더 편하신가요?",
    dimension: 'SN',
    options: [
      { text: "구체적인 사실과 실제 경험을 바탕으로 이해하는 것이 편하다.", value: 1 },
      { text: "전체적인 흐름과 가능성, 아이디어를 떠올리는 것이 즐겁다.", value: -1 }
    ]
  },
  {
    id: 3,
    text: "중요한 결정을 내려야 할 때, 당신의 기준은 무엇인가요?",
    dimension: 'TF',
    options: [
      { text: "논리적 분석과 객관적인 원칙에 따라 판단한다.", value: 1 },
      { text: "사람들의 감정과 상황, 조화를 고려하여 판단한다.", value: -1 }
    ]
  },
  {
    id: 4,
    text: "여행 계획을 세울 때 당신의 스타일은 어떤가요?",
    dimension: 'JP',
    options: [
      { text: "시간별로 꼼꼼하게 일정을 짜고 그대로 실행하는 편이다.", value: 1 },
      { text: "큰 틀만 정해두고 상황에 따라 유연하게 움직이는 편이다.", value: -1 }
    ]
  },
  {
    id: 5,
    text: "사람이 많은 파티에 갔을 때 당신의 모습은?",
    dimension: 'EI',
    options: [
      { text: "모르는 사람들과도 쉽게 대화를 나누며 에너지를 얻는다.", value: 1 },
      { text: "아는 사람들 위주로 대화하거나 빨리 집에 가고 싶어진다.", value: -1 }
    ]
  },
  {
    id: 6,
    text: "이야기를 할 때 당신은 어떤 스타일인가요?",
    dimension: 'SN',
    options: [
      { text: "일어난 일을 순서대로 정확하게 묘사하는 편이다.", value: 1 },
      { text: "비유나 상징을 섞어 창의적으로 표현하는 편이다.", value: -1 }
    ]
  },
  {
    id: 7,
    text: "친구가 고민을 털어놓을 때 당신의 반응은?",
    dimension: 'TF',
    options: [
      { text: "문제의 원인을 파악하고 실질적인 해결책을 제시해준다.", value: 1 },
      { text: "친구의 감정에 깊이 공감해주고 위로의 말을 건넨다.", value: -1 }
    ]
  },
  {
    id: 8,
    text: "업무나 과제를 수행할 때 당신의 방식은?",
    dimension: 'JP',
    options: [
      { text: "마감 기한보다 훨씬 일찍 시작해서 여유롭게 끝낸다.", value: 1 },
      { text: "마지막 순간의 압박감을 즐기며 집중적으로 처리한다.", value: -1 }
    ]
  },
  {
    id: 9,
    text: "낯선 환경에 처했을 때 당신은?",
    dimension: 'EI',
    options: [
      { text: "적극적으로 주변을 탐색하고 사람들에게 먼저 다가간다.", value: 1 },
      { text: "조용히 상황을 지켜보며 적응할 시간을 갖는다.", value: -1 }
    ]
  },
  {
    id: 10,
    text: "미래에 대해 생각할 때 당신은?",
    dimension: 'SN',
    options: [
      { text: "현실적인 목표와 구체적인 실행 방안을 고민한다.", value: 1 },
      { text: "앞으로 일어날 수 있는 다양한 시나리오와 꿈을 상상한다.", value: -1 }
    ]
  },
  {
    id: 11,
    text: "비판을 받았을 때 당신의 태도는?",
    dimension: 'TF',
    options: [
      { text: "내용이 타당하다면 감정 상하지 않고 수용한다.", value: 1 },
      { text: "상대방의 말투나 의도에 상처를 입기도 한다.", value: -1 }
    ]
  },
  {
    id: 12,
    text: "정리정돈에 대한 당신의 생각은?",
    dimension: 'JP',
    options: [
      { text: "물건들이 제자리에 있어야 마음이 편안하다.", value: 1 },
      { text: "조금 어질러져 있어도 생활하는 데 지장이 없다면 괜찮다.", value: -1 }
    ]
  }
];

const MBTI_DESCRIPTIONS: Record<string, { title: string; desc: string; icon: any }> = {
  'ISTJ': { title: '청렴결백한 논리주의자', desc: '사실에 근거하여 사고하며, 맡은 바 책임을 다하는 현실주의자입니다.', icon: Brain },
  'ISFJ': { title: '용감한 수호자', desc: '주변 사람들을 보호하고 헌신하며, 따뜻한 마음을 가진 실무가입니다.', icon: Heart },
  'INFJ': { title: '선의의 옹호자', desc: '조용하고 신비로우며, 영감을 주는 이상주의자입니다.', icon: Sparkles },
  'INTJ': { title: '용의주도한 전략가', desc: '상상력이 풍부하며 철저한 계획을 세우는 전략가입니다.', icon: Zap },
  'ISTP': { title: '만능 재주꾼', desc: '대담하고 현실적인 성향으로 모든 종류의 도구를 자유자재로 다루는 장인입니다.', icon: Zap },
  'ISFP': { title: '호기심 많은 예술가', desc: '항상 새로운 것을 찾아 시도하는 융통성 있는 예술가입니다.', icon: Heart },
  'INFP': { title: '열정적인 중재자', desc: '상냥하고 이타적이며, 더 나은 세상을 만들고자 하는 이상주의자입니다.', icon: Sparkles },
  'INTP': { title: '논리적인 사색가', desc: '끊임없이 새로운 지식을 갈구하는 혁신적인 발명가입니다.', icon: Brain },
  'ESTP': { title: '모험을 즐기는 사업가', desc: '직설적이고 명쾌한 유머 감각을 가진 활동적인 사람입니다.', icon: Zap },
  'ESFP': { title: '자유로운 영혼의 연예인', desc: '주변 사람들을 즐겁게 하며 에너지가 넘치는 즉흥적인 사람입니다.', icon: Users },
  'ENFP': { title: '재기발랄한 활동가', desc: '열정적이고 창의적이며, 웃음이 끊이지 않는 자유로운 영혼입니다.', icon: Sparkles },
  'ENTP': { title: '뜨거운 논쟁을 즐기는 변론가', desc: '지적인 도전을 두려워하지 않는 영리하고 호기심 많은 사색가입니다.', icon: Brain },
  'ESTJ': { title: '엄격한 관리자', desc: '사물과 사람을 관리하는 데 타의 추종을 불허하는 뛰어난 관리자입니다.', icon: Users },
  'ESFJ': { title: '사교적인 외교관', desc: '타인을 돕는 일에 열성적이며 사교적인 성향의 사람입니다.', icon: Heart },
  'ENFJ': { title: '정의로운 사회운동가', desc: '청중을 사로잡는 카리스마와 열정을 가진 리더입니다.', icon: Users },
  'ENTJ': { title: '대담한 통솔자', desc: '대담하고 상상력이 풍부하며 의지가 강한 리더입니다.', icon: Zap },
};

// --- Components ---

export default function App() {
  const [step, setStep] = useState<'landing' | 'quiz' | 'result'>('landing');
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<Dimension, number>>({
    EI: 0, SN: 0, TF: 0, JP: 0
  });

  const handleStart = () => {
    setStep('quiz');
    setCurrentQuestionIndex(0);
    setAnswers({ EI: 0, SN: 0, TF: 0, JP: 0 });
  };

  const handleAnswer = (value: number) => {
    const question = QUESTIONS[currentQuestionIndex];
    setAnswers(prev => ({
      ...prev,
      [question.dimension]: prev[question.dimension] + value
    }));

    if (currentQuestionIndex < QUESTIONS.length - 1) {
      setCurrentQuestionIndex(prev => prev + 1);
    } else {
      setStep('result');
    }
  };

  const mbtiResult = useMemo(() => {
    if (step !== 'result') return '';
    const e_i = answers.EI >= 0 ? 'E' : 'I';
    const s_n = answers.SN >= 0 ? 'S' : 'N';
    const t_f = answers.TF >= 0 ? 'T' : 'F';
    const j_p = answers.JP >= 0 ? 'J' : 'P';
    return `${e_i}${s_n}${t_f}${j_p}`;
  }, [answers, step]);

  const resultInfo = MBTI_DESCRIPTIONS[mbtiResult] || { title: '알 수 없음', desc: '', icon: Info };

  return (
    <div className="min-h-screen bg-[#FDFCF8] text-[#2D2D2D] font-sans selection:bg-[#E6E2D3]">
      <div className="max-w-2xl mx-auto px-6 py-12 md:py-24">
        
        <AnimatePresence mode="wait">
          {step === 'landing' && (
            <motion.div
              key="landing"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="text-center space-y-8"
            >
              <div className="inline-block p-4 bg-white rounded-3xl shadow-sm border border-[#E6E2D3] mb-4">
                <Sparkles className="w-12 h-12 text-[#5A5A40]" />
              </div>
              <h1 className="text-5xl md:text-6xl font-serif font-light tracking-tight leading-tight">
                당신의 <span className="italic">진짜 모습</span>을<br />찾아보세요
              </h1>
              <p className="text-lg text-[#6B6B5B] max-w-md mx-auto leading-relaxed">
                12개의 간단한 질문을 통해 당신의 성격 유형을 분석하고, 당신만의 고유한 강점을 발견해보세요.
              </p>
              <button
                onClick={handleStart}
                className="group relative inline-flex items-center gap-3 px-10 py-5 bg-[#5A5A40] text-white rounded-full text-lg font-medium transition-all hover:bg-[#4A4A30] hover:shadow-xl active:scale-95"
              >
                테스트 시작하기
                <ChevronRight className="w-5 h-5 transition-transform group-hover:translate-x-1" />
              </button>
              <div className="pt-12 grid grid-cols-3 gap-4 opacity-40">
                <div className="h-[1px] bg-[#2D2D2D]" />
                <div className="text-[10px] uppercase tracking-[0.2em] -mt-2">MBTI Explorer</div>
                <div className="h-[1px] bg-[#2D2D2D]" />
              </div>
            </motion.div>
          )}

          {step === 'quiz' && (
            <motion.div
              key="quiz"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className="space-y-12"
            >
              <div className="space-y-4">
                <div className="flex justify-between items-end">
                  <span className="text-xs font-mono uppercase tracking-widest text-[#6B6B5B]">
                    Question {currentQuestionIndex + 1} / {QUESTIONS.length}
                  </span>
                  <span className="text-2xl font-serif italic">
                    {Math.round(((currentQuestionIndex + 1) / QUESTIONS.length) * 100)}%
                  </span>
                </div>
                <div className="h-1 w-full bg-[#E6E2D3] rounded-full overflow-hidden">
                  <motion.div 
                    className="h-full bg-[#5A5A40]"
                    initial={{ width: 0 }}
                    animate={{ width: `${((currentQuestionIndex + 1) / QUESTIONS.length) * 100}%` }}
                  />
                </div>
              </div>

              <div className="min-h-[120px]">
                <h2 className="text-3xl md:text-4xl font-serif leading-snug">
                  {QUESTIONS[currentQuestionIndex].text}
                </h2>
              </div>

              <div className="grid gap-4">
                {QUESTIONS[currentQuestionIndex].options.map((option, idx) => (
                  <button
                    key={idx}
                    onClick={() => handleAnswer(option.value)}
                    className="w-full text-left p-8 bg-white border border-[#E6E2D3] rounded-3xl text-lg transition-all hover:border-[#5A5A40] hover:bg-[#F5F5F0] active:scale-[0.98] group"
                  >
                    <div className="flex items-center gap-4">
                      <div className="w-6 h-6 rounded-full border border-[#E6E2D3] group-hover:border-[#5A5A40] flex items-center justify-center transition-colors">
                        <div className="w-2 h-2 rounded-full bg-[#5A5A40] opacity-0 group-hover:opacity-100 transition-opacity" />
                      </div>
                      {option.text}
                    </div>
                  </button>
                ))}
              </div>
            </motion.div>
          )}

          {step === 'result' && (
            <motion.div
              key="result"
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              className="text-center space-y-10"
            >
              <div className="space-y-4">
                <div className="inline-flex items-center gap-2 px-4 py-1.5 bg-[#F5F5F0] rounded-full border border-[#E6E2D3]">
                  <CheckCircle2 className="w-4 h-4 text-[#5A5A40]" />
                  <span className="text-xs font-medium uppercase tracking-wider text-[#5A5A40]">분석 완료</span>
                </div>
                <h2 className="text-xl text-[#6B6B5B]">당신의 성격 유형은...</h2>
              </div>

              <div className="relative inline-block">
                <div className="absolute -inset-4 bg-[#5A5A40]/5 blur-2xl rounded-full" />
                <h3 className="relative text-8xl md:text-9xl font-serif font-black tracking-tighter text-[#5A5A40]">
                  {mbtiResult}
                </h3>
              </div>

              <div className="bg-white p-10 rounded-[40px] shadow-sm border border-[#E6E2D3] space-y-6">
                <div className="flex justify-center">
                  <div className="p-4 bg-[#F5F5F0] rounded-2xl">
                    <resultInfo.icon className="w-8 h-8 text-[#5A5A40]" />
                  </div>
                </div>
                <div className="space-y-2">
                  <h4 className="text-2xl font-serif font-bold">{resultInfo.title}</h4>
                  <p className="text-[#6B6B5B] leading-relaxed">
                    {resultInfo.desc}
                  </p>
                </div>
              </div>

              <div className="flex flex-col sm:flex-row gap-4 justify-center pt-4">
                <button
                  onClick={handleStart}
                  className="inline-flex items-center justify-center gap-2 px-8 py-4 bg-[#5A5A40] text-white rounded-full font-medium transition-all hover:bg-[#4A4A30] active:scale-95"
                >
                  <RotateCcw className="w-4 h-4" />
                  다시 테스트하기
                </button>
                <button
                  onClick={() => window.print()}
                  className="inline-flex items-center justify-center gap-2 px-8 py-4 bg-white border border-[#E6E2D3] text-[#2D2D2D] rounded-full font-medium transition-all hover:bg-[#F5F5F0] active:scale-95"
                >
                  결과 저장하기
                </button>
              </div>

              <p className="text-xs text-[#6B6B5B] opacity-50">
                * 이 테스트는 재미를 위한 것이며, 전문적인 심리 진단을 대체할 수 없습니다.
              </p>
            </motion.div>
          )}
        </AnimatePresence>

      </div>
    </div>
  );
}
