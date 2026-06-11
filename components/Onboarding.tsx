import React, { useState, useEffect, useRef } from "react";
import { Book, Brain, LineChart, ArrowRight } from "lucide-react";

interface OnboardingProps {
  onFinish: () => void;
}

const slides = [
  {
    title: "ArchiTutor",
    desc: "건축사 시험 합격을 위한 AI 기반 학습 도우미",
    icon: <Book size={60} color="#ffffff" />
  },
  {
    title: "맞춤 학습 계획 생성",
    desc: "Gemini AI가 당신의 학습 상태에 맞춰 계획을 자동 생성해요.",
    icon: <Brain size={60} color="#ffffff" />
  },
  {
    title: "실시간 취약점 분석",
    desc: "오답 패턴을 분석하여 취약 과목을 추천해줘요.",
    icon: <LineChart size={60} color="#ffffff" />
  }
];

const Onboarding: React.FC<OnboardingProps> = ({ onFinish }) => {
  const [index, setIndex] = useState(0);

  // 자동 넘김 컨트롤
  const autoplayRef = useRef<NodeJS.Timeout | null>(null);

  useEffect(() => {
    // 마지막 슬라이드에서는 자동 넘김 금지
    if (index === slides.length - 1) return;

    autoplayRef.current = setTimeout(() => {
      setIndex((prev) => prev + 1);
    }, 3500); // ✨ 3.5초로 느리게 변경

    return () => {
      if (autoplayRef.current) clearTimeout(autoplayRef.current);
    };
  }, [index]);

  // 사용자 클릭 시 자동 전환 중단
  const handleDotClick = (i: number) => {
    if (autoplayRef.current) clearTimeout(autoplayRef.current);
    setIndex(i);
  };

  return (
    <div
      style={{
        minHeight: "100vh",
        background: "linear-gradient(to bottom right, #2563eb, #7c3aed)",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        color: "white",
        padding: "20px",
        textAlign: "center",
        position: "relative"
      }}
    >
      {/* 건너뛰기 버튼 */}
      <button
        onClick={onFinish}
        style={{
          position: "absolute",
          top: "20px",
          right: "20px",
          fontSize: "14px",
          background: "transparent",
          border: "1px solid rgba(255,255,255,0.5)",
          padding: "6px 12px",
          borderRadius: "8px",
          color: "white",
          cursor: "pointer"
        }}
      >
        건너뛰기
      </button>

      {/* 로고 텍스트 */}
      <h2 style={{ fontSize: "32px", fontWeight: "bold", marginBottom: "20px" }}>
        ArchiTutor
      </h2>

      {/* 콘텐츠 */}
      <div key={index} style={{ maxWidth: "320px", transition: "0.4s" }}>
        <div style={{ marginBottom: "20px" }}>{slides[index].icon}</div>
        <h1 style={{ fontSize: "26px", marginBottom: "12px" }}>{slides[index].title}</h1>
        <p style={{ fontSize: "14px", opacity: 0.9, lineHeight: "1.6" }}>
          {slides[index].desc}
        </p>
      </div>

      {/* 네비게이션 점 */}
      <div style={{ display: "flex", gap: "8px", marginTop: "20px" }}>
        {slides.map((_, i) => (
          <div
            key={i}
            onClick={() => handleDotClick(i)}
            style={{
              width: "12px",
              height: "12px",
              borderRadius: "50%",
              cursor: "pointer",
              backgroundColor: i === index ? "white" : "rgba(255,255,255,0.4)",
              transition: "0.3s"
            }}
          />
        ))}
      </div>

      {/* 마지막 슬라이드에만 '시작하기' 버튼 표시 */}
      {index === slides.length - 1 && (
        <button
          onClick={onFinish}
          style={{
            marginTop: "32px",
            background: "white",
            color: "#2563eb",
            fontWeight: "bold",
            padding: "12px 20px",
            borderRadius: "12px",
            border: "none",
            cursor: "pointer",
            display: "flex",
            alignItems: "center",
            gap: "8px",
            fontSize: "15px"
          }}
        >
          시작하기
          <ArrowRight size={18} color="#2563eb" />
        </button>
      )}
    </div>
  );
};

export default Onboarding;
