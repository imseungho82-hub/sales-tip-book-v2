import React, { useState, useEffect, useRef } from "react";
import {
  X,
  RotateCcw,
  Send,
  MessageSquare,
  Sparkles,
  BookOpen,
  CheckCircle,
  TrendingUp,
  AlertTriangle,
  Lightbulb,
  CornerDownRight,
  ShieldAlert,
} from "lucide-react";
import { Episode, Mentor, ChatMessage, MentorFeedback } from "../types";

interface RoleplayDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  episode: Episode;
  mentor: Mentor;
}

export default function RoleplayDrawer({ isOpen, onClose, episode, mentor }: RoleplayDrawerProps) {
  // Chat logging
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [inputText, setInputText] = useState("");
  const [isSending, setIsSending] = useState(false);
  const [isGeneratingFeedback, setIsGeneratingFeedback] = useState(false);
  const [feedback, setFeedback] = useState<MentorFeedback | null>(null);
  const [feedbackError, setFeedbackError] = useState("");

  const chatContainerRef = useRef<HTMLDivElement>(null);

  // Trigger conversational baseline message when opening
  useEffect(() => {
    if (isOpen && messages.length === 0) {
      // Seed initial customer greeting in Korean
      setMessages([
        {
          id: "init-1",
          sender: "customer",
          text: `안녕하세요, 오늘 시간 내주셔서 감사합니다. 제안 유인물은 미리 꼼꼼히 확인해 보았습니다만, 현재 저희 내부 가용 팀 리소스 수준으로는 이 프로젝트의 일정과 복잡도를 소화하기가 다소 조심스럽고 우려스럽습니다. 이 부분을 어떻게 해결하실 계획인지 설명해 주실 수 있나요?`,
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        },
      ]);
      setFeedback(null);
      setFeedbackError("");
    }
  }, [isOpen, messages.length]);

  // Handle scrolling of chat container
  useEffect(() => {
    if (chatContainerRef.current) {
      chatContainerRef.current.scrollTop = chatContainerRef.current.scrollHeight;
    }
  }, [messages, isSending]);

  if (!isOpen) return null;

  // Send human response message and fetch AI client reply context
  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputText.trim() || isSending) return;

    const userMsg: ChatMessage = {
      id: `msg-${Date.now()}`,
      sender: "user",
      text: inputText.trim(),
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };

    setMessages((prev) => [...prev, userMsg]);
    setInputText("");
    setIsSending(true);

    try {
      const response = await fetch("/api/gemini/roleplay", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          episode,
          messages: [...messages, userMsg],
          mentorName: mentor.name,
        }),
      });

      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "AI와 통신하는 중 오류가 발생했습니다.");

      const customerMsg: ChatMessage = {
        id: `msg-${Date.now() + 1}`,
        sender: "customer",
        text: data.text,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      };

      setMessages((prev) => [...prev, customerMsg]);
    } catch (err: any) {
      console.error(err);
      // Fallback response if API key is not yet set
      const errorMsg: ChatMessage = {
        id: `msg-err-${Date.now()}`,
        sender: "customer",
        text: `[시스템 경고: Gemini API 키가 설정되지 않았습니다. 사이드 바 Settings 메뉴의 Secrets 패널에서 'GEMINI_API_KEY' 항목을 설정해 주시기 바랍니다.]`,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      };
      setMessages((prev) => [...prev, errorMsg]);
    } finally {
      setIsSending(false);
    }
  };

  // Trigger feedback compilation via server-side Gemini Evaluation
  const handleGetFeedback = async () => {
    if (messages.length < 2) {
      setFeedbackError("피드백 평가를 요청하기 전에 최소 1회 이상 직접 답변을 입력하여 대화를 진행해 주십시오.");
      return;
    }

    setIsGeneratingFeedback(true);
    setFeedbackError("");
    setFeedback(null);

    try {
      const response = await fetch("/api/gemini/feedback", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          episode,
          messages,
          mentor,
        }),
      });

      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "평가 동기화에 실패했습니다.");

      setFeedback(data);
    } catch (err: any) {
      console.error(err);
      setFeedbackError(err.message || "AI 피드백 연동 과정에서 지연이 발생했거나 실패했습니다.");
    } finally {
      setIsGeneratingFeedback(false);
    }
  };

  const handleResetChat = () => {
    setMessages([]);
    setFeedback(null);
    setFeedbackError("");
  };

  return (
    <div className="fixed inset-0 z-40 flex justify-end bg-slate-900/35 backdrop-blur-xs font-sans">
      {/* Click-out background overlay */}
      <div className="absolute inset-0 -z-10" onClick={onClose} />

      {/* Main Drawer Container - Toss styled rounded boarders and card background */}
      <div className="w-full md:max-w-2xl bg-[#f2f4f6] h-full flex flex-col elevation-lg md:rounded-l-[28px] border-l border-slate-100/50 transition-transform duration-300 transform translate-x-0 overflow-hidden font-sans">
        
        {/* Header Drawer */}
        <div className="flex items-center justify-between px-6 py-4.5 bg-white border-b border-slate-100/80 shrink-0">
          <div className="flex flex-col min-w-0 font-sans">
            <span className="text-[10px] uppercase tracking-wide font-extrabold text-brand-primary">
              AI 바이어 실전 롤플레잉
            </span>
            <h3 className="text-[15px] font-extrabold text-[#191f28] truncate max-w-md font-sans">
              {episode.title}
            </h3>
          </div>
          <div className="flex items-center gap-2.5 shrink-0">
            <button
              onClick={handleResetChat}
              className="p-1.5 text-slate-500 hover:text-slate-800 hover:bg-slate-50 rounded-full transition-all flex items-center gap-1.5 text-xs font-bold cursor-pointer font-sans"
              title="대화 초기화"
              id="reset-chat-btn"
            >
              <RotateCcw className="h-4 w-4" />
              <span className="hidden sm:inline">처음부터 대화하기</span>
            </button>
            <button
              onClick={onClose}
              className="p-1.5 text-slate-400 hover:text-[#191f28] hover:bg-slate-50 rounded-full transition-all cursor-pointer"
              id="close-chat-btn"
            >
              <X className="h-5 w-5" />
            </button>
          </div>
        </div>

        {/* advice pinned bar (Mentor advice) - Beautiful Toss soft blue branding */}
        <div className="p-4.5 bg-blue-50/75 border-b border-blue-100/50 shrink-0 flex items-start gap-3">
          <div className="p-1.5 bg-brand-primary/10 text-brand-primary rounded-full shrink-0">
            <Lightbulb className="h-4 w-4" />
          </div>
          <div className="font-sans">
            <h4 className="text-xs font-extrabold text-brand-primary uppercase tracking-wide font-sans">
              {mentor.name} 멘토가 제안하는 공략 포인트
            </h4>
            <p className="text-[12px] text-slate-600 font-medium leading-relaxed mt-1 font-sans">
              {episode.sales_tip}
            </p>
          </div>
        </div>

        {/* Scrollable Conversation Arena */}
        <div
          ref={chatContainerRef}
          className="flex-1 overflow-y-auto p-6 space-y-5"
        >
          {messages.map((m) => {
            const isUser = m.sender === "user";
            const isWarning = m.text.includes("[시스템 경고");
            return (
              <div
                key={m.id}
                className={`flex ${isUser ? "justify-end" : "justify-start"}`}
              >
                <div
                  className={`max-w-[85%] rounded-[20px] px-4.5 py-3.5 text-[13.5px] leading-relaxed font-sans ${
                    isUser
                      ? "bg-brand-primary text-white rounded-tr-none elevation-md"
                      : isWarning
                      ? "bg-red-50 text-red-800 border border-red-100 shadow-none flex items-start gap-2 rounded-tl-none font-mono text-[11px]"
                      : "bg-white text-slate-800 border border-slate-100/50 rounded-tl-none elevation-md"
                  }`}
                >
                  {isWarning && <ShieldAlert className="h-4 w-4 text-red-500 shrink-0 mt-0.5" />}
                  <div>
                    <p className="whitespace-pre-line font-sans">{m.text}</p>
                    <span
                      className={`block text-[9.5px] mt-1.5 text-right font-sans ${
                        isUser ? "text-blue-100" : "text-slate-400 font-semibold"
                      }`}
                    >
                      {isUser ? "나 (담당자)" : isWarning ? "시스템" : "고객사 바이어"} • {m.timestamp}
                    </span>
                  </div>
                </div>
              </div>
            );
          })}

          {isSending && (
            <div className="flex justify-start">
              <div className="bg-white text-slate-500 border border-slate-100/50 rounded-[20px] rounded-tl-none px-4.5 py-3 text-xs flex items-center gap-2 elevation-md">
                <span className="flex gap-1">
                  <span className="w-2 h-2 bg-slate-450 rounded-full animate-bounce" />
                  <span className="w-2 h-2 bg-slate-450 rounded-full animate-bounce [animation-delay:0.2s]" />
                  <span className="w-2 h-2 bg-slate-450 rounded-full animate-bounce [animation-delay:0.4s]" />
                </span>
                <span className="text-[11px] italic font-sans">바이어가 신중하게 생각 중입니다...</span>
              </div>
            </div>
          )}

          {/* AI Feedback Display Section inside the scroll list to feel completely integrated */}
          {feedback && (
            <div className="p-6 mt-6 bg-white border border-slate-100/85 rounded-[24px] elevation-md space-y-5">
              <div className="flex items-center justify-between border-b border-slate-50 pb-3">
                <div className="flex items-center gap-2">
                  <Sparkles className="h-5 w-5 text-brand-primary" />
                  <h4 className="font-extrabold text-[#191f28] font-sans">
                    바이어 전략 종합 피드백 리포트
                  </h4>
                </div>
                <div className="flex items-center gap-1.5 px-3 py-1 bg-brand-primary/10 rounded-full">
                  <TrendingUp className="h-3.5 w-3.5 text-brand-primary" />
                  <span className="text-xs font-extrabold text-brand-primary font-sans">
                    점수: {feedback.score} / 100점
                  </span>
                </div>
              </div>

              {/* Progress score bar */}
              <div className="space-y-1">
                <div className="flex justify-between text-xs text-slate-400 font-bold font-sans">
                  <span>실전 훈련 평점</span>
                  <span className={feedback.score >= 90 ? "text-emerald-500" : feedback.score >= 70 ? "text-amber-500" : "text-red-500"}>
                    {feedback.score >= 90 ? "마스터 인증" : feedback.score >= 70 ? "실전 투입 우수" : "추가 트레이닝 권유"}
                  </span>
                </div>
                <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden">
                  <div
                    className={`h-full rounded-full transition-all duration-1005 ${
                      feedback.score >= 90
                        ? "bg-emerald-500"
                        : feedback.score >= 70
                        ? "bg-amber-500"
                        : "bg-red-500"
                    }`}
                    style={{ width: `${feedback.score}%` }}
                  />
                </div>
              </div>

              {/* Strengths checked */}
              <div className="space-y-2 pt-2">
                <h5 className="text-[12px] font-extrabold text-[#191f28] uppercase tracking-wider flex items-center gap-1.5 font-sans">
                  <CheckCircle className="h-4 w-4 text-emerald-500" />
                  최고 답변 핵심 역량
                </h5>
                <ul className="space-y-1.5 pl-5 list-disc text-xs text-slate-500 leading-normal font-sans">
                  {feedback.strengths.map((str, i) => (
                    <li key={i}>{str}</li>
                  ))}
                </ul>
              </div>

              {/* Improvement Areas */}
              <div className="space-y-2">
                <h5 className="text-[12px] font-extrabold text-[#191f28] uppercase tracking-wider flex items-center gap-1.5 font-sans">
                  <AlertTriangle className="h-4 w-4 text-amber-500" />
                  보완이 요구되는 영업 스킬
                </h5>
                <ul className="space-y-1.5 pl-5 list-disc text-xs text-slate-500 leading-normal font-sans">
                  {feedback.improvementAreas.map((imp, i) => (
                    <li key={i}>{imp}</li>
                  ))}
                </ul>
              </div>

              {/* Recommended Response */}
              <div className="p-4 bg-brand-primary/5 rounded-2xl border border-brand-primary/10 space-y-1.5">
                <h5 className="text-[11px] font-extrabold text-brand-primary uppercase tracking-wider flex items-center gap-1.5 font-sans">
                  <BookOpen className="h-4 w-4" />
                  멘토가 추천하는 우수 대안 템플릿
                </h5>
                <p className="text-xs text-[#191f28] font-bold leading-relaxed italic font-sans whitespace-pre-line">
                  &ldquo;{feedback.recommendedResponse}&rdquo;
                </p>
              </div>

              {/* Long coaching comments */}
              <div className="p-4.5 bg-slate-50 rounded-2xl border border-slate-100/80 relative overflow-hidden">
                <div className="absolute right-3 top-3 opacity-[0.03]">
                  <MessageSquare className="h-20 w-20" />
                </div>
                <h5 className="text-[11px] font-extrabold text-slate-400 tracking-wide uppercase font-sans">
                  {mentor.name} 멘토가 보내는 1:1 코칭 레터
                </h5>
                <p className="text-xs text-slate-600 leading-relaxed mt-2 whitespace-pre-line font-sans italic">
                  &ldquo;{feedback.coachingComments}&rdquo;
                </p>
              </div>
            </div>
          )}

          {feedbackError && (
            <div className="p-4 bg-red-50 border border-red-200 text-red-800 text-xs rounded-2xl flex items-start gap-2">
              <AlertTriangle className="h-4 w-4 mt-0.5 shrink-0" />
              <span>{feedbackError}</span>
            </div>
          )}
        </div>

        {/* Footer actions with Send Input, Feedback Trigger button */}
        <div className="p-5 bg-white border-t border-slate-100/80 shrink-0 space-y-3">
          
          <div className="flex gap-2 justify-between items-center px-1 font-sans">
            <span className="text-[11px] text-slate-400 font-bold">
              진행 중 대화 강도: {messages.filter(m => m.sender !== "customer" || m.id !== 'init-1').length}회 대응 완료
            </span>
            <button
              onClick={handleGetFeedback}
              disabled={isGeneratingFeedback || messages.length < 2}
              className="flex items-center gap-1.5 text-[11px] font-extrabold text-brand-primary bg-blue-50/70 hover:bg-blue-100 disabled:opacity-40 disabled:cursor-not-allowed border border-blue-200/40 px-3.5 py-1.5 rounded-full transition-all cursor-pointer font-sans"
              id="get-feedback-btn"
            >
              {isGeneratingFeedback ? (
                <>
                  <Sparkles className="h-3 w-3 animate-spin text-brand-primary" />
                  바이어 행동 심리 정밀 분석 중...
                </>
              ) : (
                <>
                  <Sparkles className="h-3 w-3" />
                  실시간 멘토 평가 리포트 발급
                </>
              )}
            </button>
          </div>

          <form onSubmit={handleSendMessage} className="flex gap-2">
            <input
              type="text"
              value={inputText}
              onChange={(e) => setInputText(e.target.value)}
              placeholder={`멘토 공략을 참고해 고객사에 우호적으로 제안해 보세요...`}
              disabled={isSending || isGeneratingFeedback}
              className="flex-1 px-4.5 py-3 bg-[#f2f4f6]/80 text-[#191f28] placeholder:text-slate-400 text-xs sm:text-sm rounded-2xl focus:outline-none focus:ring-2 focus:ring-brand-primary/20 focus:bg-white focus:border-brand-primary transition-all disabled:opacity-60 cursor-text font-medium"
            />
            <button
              type="submit"
              disabled={!inputText.trim() || isSending}
              className="p-3 px-5 bg-brand-primary hover:bg-brand-primary/95 disabled:opacity-50 text-white rounded-2xl font-bold text-xs sm:text-sm transition-all flex items-center justify-center shrink-0 cursor-pointer"
              id="send-message-btn"
            >
              <Send className="h-4 w-4" />
            </button>
          </form>
        </div>

      </div>
    </div>
  );
}
