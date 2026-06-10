import React, { useState, useEffect } from "react";
import {
  BookOpen,
  Users,
  Search,
  Star,
  Layers,
  ChevronRight,
  ArrowLeft,
  ChevronDown,
  Check,
  Award,
  Sparkles,
  Info,
  Calendar,
  Clock,
  Menu,
  GraduationCap,
  MessageSquare,
  Landmark,
  Share2,
  BookmarkCheck,
} from "lucide-react";

import { Competency, Mentor, Episode, AppData } from "./types";
import Header from "./components/Header";
import CompetencyCard from "./components/CompetencyCard";
import MentorCard from "./components/MentorCard";
import EpisodeCard from "./components/EpisodeCard";
import RoleplayDrawer from "./components/RoleplayDrawer";
import SheetsSyncModal from "./components/SheetsSyncModal";

export default function App() {
  // Global Data State initialized to empty to load dynamically
  const [data, setData] = useState<AppData>({
    competencies: [],
    mentors: [],
    episodes: [],
    isCustomSheet: false,
  });

  const [isLoading, setIsLoading] = useState(true);

  // Navigation State
  const [currentPage, setCurrentPage] = useState<{ name: string; id?: string }>({
    name: "home",
  });

  // State caches
  const [bookmarks, setBookmarks] = useState<string[]>([]);
  const [isSyncModalOpen, setIsSyncModalOpen] = useState(false);
  const [activeRoleplayEpisodeId, setActiveRoleplayEpisodeId] = useState<string | null>(null);

  // Search and tag filter states inside competency details list
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedTags, setSelectedTags] = useState<string[]>([]);

  // Accordion states inside Episode details
  const [openStarSections, setOpenStarSections] = useState<Record<string, boolean>>({
    situation: true,
    task: false,
    action: false,
    result: false,
  });

  // Mentor list search queries
  const [mentorSearchText, setMentorSearchText] = useState("");

  // Home Page custom toggle switch state (역량 보기 <-> 멘토 보기)
  const [homeActiveTab, setHomeActiveTab] = useState<"competency" | "mentor">("competency");

  // Load configuration and bookmarks on initial mount & fetch live APIs
  useEffect(() => {
    const savedBookmarks = localStorage.getItem("spf_bookmarks");
    if (savedBookmarks) {
      setBookmarks(JSON.parse(savedBookmarks));
    }

    const loadLivePlaybook = async () => {
      try {
        setIsLoading(true);
        const savedSheetData = localStorage.getItem("spf_sheets_cache");
        if (savedSheetData) {
          const parsed = JSON.parse(savedSheetData);
          setData(parsed);
          setIsLoading(false);
          return;
        }

        // Load dynamically via Express server proxy to avoid CORS redirections
        const response = await fetch("/api/playbook");
        if (!response.ok) {
          throw new Error(`Failed to load playbook. Code: ${response.status}`);
        }
        const payload = await response.json();
        setData(payload);
      } catch (err) {
        console.error("Error loading dynamic playbook:", err);
      } finally {
        setIsLoading(false);
      }
    };

    loadLivePlaybook();
  }, []);

  // Update localStorage when bookmarks change
  const handleToggleBookmark = (episodeId: string) => {
    let nextBookmarks: string[];
    if (bookmarks.includes(episodeId)) {
      nextBookmarks = bookmarks.filter((id) => id !== episodeId);
    } else {
      nextBookmarks = [...bookmarks, episodeId];
    }
    setBookmarks(nextBookmarks);
    localStorage.setItem("spf_bookmarks", JSON.stringify(nextBookmarks));
  };

  // Google Sheets integration connector using Express endpoint
  const handleSyncSheet = async (spreadsheetId: string) => {
    try {
      const response = await fetch("/api/sheets/load", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ spreadsheetId }),
      });

      const payload = await response.json();
      if (!response.ok) throw new Error(payload.error || "Failed to load Google Sheet.");

      // Save custom playbook in state and browser cache
      setData(payload);
      localStorage.setItem("spf_sheets_cache", JSON.stringify(payload));
    } catch (err: any) {
      throw err;
    }
  };

  // Reset playbook custom spreadsheets, reverting to predefined lessons
  const handleResetToDefault = async () => {
    try {
      setIsLoading(true);
      localStorage.removeItem("spf_sheets_cache");
      const response = await fetch("/api/playbook");
      if (!response.ok) throw new Error("Could not reload playbook data.");
      const payload = await response.json();
      setData(payload);
    } catch (err) {
      console.error("Failed resetting playbook: ", err);
    } finally {
      setIsLoading(false);
    }
  };

  // Helper page navigation handler
  const navigateTo = (viewName: string, id?: string) => {
    setCurrentPage({ name: viewName, id });
    // Reset page-level filter offsets
    setSearchQuery("");
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  // Toggle single tag filtering globally
  const handleToggleTag = (tag: string) => {
    if (selectedTags.includes(tag)) {
      setSelectedTags(selectedTags.filter((t) => t !== tag));
    } else {
      setSelectedTags([...selectedTags, tag]);
    }
  };

  // Helper query resolves
  const getMentorById = (mentorId: string): Mentor => {
    return data.mentors.find((m) => m.mentor_id === mentorId) || {
      mentor_id: mentorId,
      name: "Playbook Mentor",
      title: "Senior Sales Lead",
      department: "Corporate Enablement",
      career_years: "10+",
      customer_type: "Enterprise Accounts",
      profile_image: "data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100'><rect width='100%' height='100%' fill='%23f2f4f6'/><circle cx='50' cy='40' r='18' fill='%23cbd5e1'/><path d='M50,62 C32,62 18,72 18,85 L82,85 C82,72 68,62 50,62 Z' fill='%23cbd5e1'/></svg>",
      philosophy: "Practice makes perfect.",
      motto: "Drive real value."
    };
  };

  const getCompetencyById = (compId: string): Competency => {
    return data.competencies.find((c) => c.id === compId) || {
      id: compId,
      category: "Common",
      competency_name: "Strategic Competency",
      description: "Critical communication and negotiation framework.",
      episode_count: 0
    };
  };

  const getEpisodesByCompetency = (compId: string) => {
    return data.episodes.filter((e) => e.competency_id === compId);
  };

  const getEpisodesByMentor = (mentorId: string) => {
    return data.episodes.filter((e) => e.mentor_id === mentorId);
  };

  // Predefined active hashtag selectors for filters
  const standardHashtags = [
    "#RelationshipBuilding",
    "#Negotiation",
    "#Communication",
    "#MarketInsight",
    "#ProblemSolving",
  ];

  if (isLoading) {
    return (
      <div className="min-h-screen bg-brand-bg flex flex-col justify-center items-center p-6 select-none font-sans">
        <div className="text-center space-y-6 max-w-md w-full bg-white p-8 rounded-[32px] border border-slate-100/80 shadow-xl shadow-blue-100/5 animate-fade-in">
          {/* Centered Circular Progress Icon */}
          <div className="relative mx-auto h-20 w-20 flex items-center justify-center">
            <div className="absolute inset-0 rounded-full border-4 border-slate-100"></div>
            <div className="absolute inset-0 rounded-full border-4 border-t-brand-primary animate-spin"></div>
            <GraduationCap className="h-8 w-8 text-brand-primary animate-pulse" />
          </div>

          <div className="space-y-1.5">
            <h2 className="text-xl font-bold text-slate-800 font-display">
              스마트 세일즈 러닝 서비스 로드 중
            </h2>
            <p className="text-xs text-slate-400 font-medium leading-relaxed max-w-xs mx-auto">
              실시간 데이터베이스로부터 영업 역량 모델, 보직별 멘토진 명단, 실전 에피소드 사례들을 연동하고 있습니다...
            </p>
          </div>

          {/* Skeletons mimicking list elements */}
          <div className="space-y-2.5 pt-4">
            <div className="h-4.5 bg-slate-100/80 rounded-xl w-full animate-pulse"></div>
            <div className="h-4.5 bg-slate-100/80 rounded-xl w-5/6 mx-auto animate-pulse"></div>
            <div className="h-4.5 bg-slate-100/80 rounded-xl w-4/6 mx-auto animate-pulse"></div>
          </div>

          <div className="text-[10px] text-slate-400 font-mono pt-3 uppercase tracking-widest leading-none border-t border-slate-100 mt-2.5">
            API 실시간 동기화 &bull; 보안 연결 수립 완료
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-brand-bg flex flex-col font-sans select-text selection:bg-brand-primary/15">
      {/* Top Navigation Global Header */}
      <Header
        currentView={currentPage.name}
        onNavigate={navigateTo}
        onOpenSync={() => setIsSyncModalOpen(true)}
        isCustomSheet={data.isCustomSheet}
        episodes={data.episodes}
        mentors={data.mentors}
      />

      {/* Main Responsive Body Canvas */}
      <main className="flex-1 w-full max-w-7xl mx-auto px-4 sm:px-6 py-6 sm:py-8">
        
        {/* ======================================= */}
        {/* VIEW 1: HOME PAGE                       */}
        {/* ======================================= */}
        {currentPage.name === "home" && (
          <div className="space-y-10 sm:space-y-12">
            
            {/* Hero Section */}
            <div className="relative overflow-hidden bg-slate-900 text-white rounded-3xl p-6 sm:p-10 md:p-14 elevation-lg shadow-xl shrink-0">
              {/* Background gradient graphics */}
              <div className="absolute -right-20 -top-20 w-80 h-80 rounded-full bg-brand-primary/10 blur-3xl pointer-events-none" />
              <div className="absolute left-1/3 bottom-0 w-60 h-60 rounded-full bg-blue-500/5 blur-3xl pointer-events-none" />

              <div className="max-w-2xl space-y-4 relative z-10">
                <span className="inline-flex items-center gap-1.5 px-3 py-1 bg-brand-primary/20 text-blue-300 rounded-full text-xs font-semibold uppercase tracking-wider font-sans">
                  <Sparkles className="h-3.5 w-3.5" /> 임직원 세일즈 역량 강화 플랫폼
                </span>
                <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight font-display text-white">
                  세일즈 플레이북 (Sales Playbook)
                </h1>
                <p className="text-sm sm:text-base text-slate-300 font-medium leading-relaxed max-w-xl font-sans">
                  현업 1등 멘토 지점장들의 실제 성공 노하우를 케이스로 학습하고 맞춤형 AI 바이어 롤플레잉으로 즉석 영업 첨삭까지 받아보는 세일즈 러닝 공간입니다.
                </p>

                <div className="flex flex-wrap gap-3.5 pt-2">
                  <button
                    onClick={() => navigateTo("mentor-list")}
                    className="px-5 py-2.5 bg-brand-primary hover:bg-brand-primary/95 text-xs sm:text-sm font-semibold rounded-xl transition-all cursor-pointer inline-flex items-center gap-2 elevation-md text-white font-sans"
                  >
                    실전 멘토단 알아보기 &rarr;
                  </button>
                  {data.isCustomSheet && (
                    <div className="flex items-center gap-2 text-xs text-green-300 bg-green-500/10 border border-green-500/20 px-3.5 py-2 rounded-xl">
                      <span className="w-2 h-2 bg-green-400 rounded-full animate-ping" />
                      <span>구글 스프레드시트 플레이북 연동 중</span>
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Bookmarked Chapters quick-access segment */}
            {bookmarks.length > 0 && (
              <div className="space-y-4">
                <div className="flex items-center gap-2">
                  <Star className="h-5 w-5 text-amber-500 fill-amber-500" />
                  <h3 className="text-lg font-bold text-slate-800 font-display">
                    북마크 보관형 학습 에피소드
                  </h3>
                  <span className="px-2 py-0.5 bg-amber-50 text-[10px] font-bold text-amber-700 rounded-full border border-amber-100 font-sans">
                    {bookmarks.length}개 보관 중
                  </span>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                  {data.episodes
                    .filter((ep) => bookmarks.includes(ep.episode_id))
                    .map((ep) => {
                      const m = getMentorById(ep.mentor_id);
                      return (
                        <EpisodeCard
                          key={ep.episode_id}
                          episode={ep}
                          mentorName={m.name}
                          mentorTitle={m.title}
                          isBookmarked={true}
                          onToggleBookmark={() => handleToggleBookmark(ep.episode_id)}
                          onClick={() => navigateTo("episode-detail", ep.episode_id)}
                        />
                      );
                    })}
                </div>
              </div>
            )}

            {/* Dynamic Learning Track Toggle Switch */}
            <div className="flex justify-center pt-2">
              <div className="bg-[#e5e8eb]/70 p-1.5 rounded-[20px] flex gap-1.5 border border-slate-100/50 shadow-2xs max-w-sm w-full font-sans">
                <button
                  onClick={() => setHomeActiveTab("competency")}
                  className={`flex-1 py-3 text-center text-xs sm:text-sm font-extrabold rounded-[15px] transition-all duration-250 cursor-pointer ${
                    homeActiveTab === "competency"
                      ? "bg-white text-[#191f28] shadow-xs"
                      : "text-[#8b95a1] hover:text-[#4e5968]"
                  }`}
                >
                  역량별 케이스 보기
                </button>
                <button
                  onClick={() => setHomeActiveTab("mentor")}
                  className={`flex-1 py-3 text-center text-xs sm:text-sm font-extrabold rounded-[15px] transition-all duration-250 cursor-pointer ${
                    homeActiveTab === "mentor"
                      ? "bg-white text-[#191f28] shadow-xs"
                      : "text-[#8b95a1] hover:text-[#4e5968]"
                  }`}
                >
                  영업 멘토단 보기
                </button>
              </div>
            </div>

            {homeActiveTab === "competency" ? (
              /* Competency Segment - Group cards by Category */
              <div className="space-y-6 animate-fade-in">
                <div>
                  <h2 className="text-xl sm:text-2xl font-extrabold text-[#191f28] font-sans tracking-tight">
                    세일즈 핵심 마스터 역량 모델
                  </h2>
                  <p className="text-xs text-[#8b95a1] mt-1 font-sans font-medium">
                    체계화된 기업 커뮤니케이션, 영리한 패키지 단가 전략, 시장 심층 분석 및 신뢰 구축을 위한 핵심 역량 트랙입니다.
                  </p>
                </div>

                {/* Group Competencies */}
                {(["Common", "Basic", "Curator"] as const).map((categoryName) => {
                  const categoryCompetencies = data.competencies.filter(
                    (c) => c.category.toLowerCase() === categoryName.toLowerCase()
                  );

                  if (categoryCompetencies.length === 0) return null;

                  return (
                    <div key={categoryName} className="space-y-3.5 pt-2">
                      <h3 className="text-xs font-bold text-slate-400 tracking-wider uppercase border-b border-slate-100 pb-1 flex items-center gap-2">
                        <span className="w-1.5 h-1.5 rounded-full bg-brand-primary" />
                        {categoryName === "Common" ? "공통 (Common) 역량 트랙" : categoryName === "Basic" ? "기초 (Basic) 역량 트랙" : "심화 전문 (Curator) 역량 트랙"}
                      </h3>

                      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                        {categoryCompetencies.map((comp) => (
                          <CompetencyCard
                            key={comp.id}
                            competency={comp}
                            onClick={() => navigateTo("competency-detail", comp.id)}
                          />
                        ))}
                      </div>
                    </div>
                  );
                })}
              </div>
            ) : (
              /* Mentor Grid summary segment */
              <div className="space-y-6 animate-fade-in pb-4">
                <div className="flex items-center justify-between">
                  <div>
                    <h2 className="text-xl sm:text-2xl font-extrabold text-[#191f28] font-sans tracking-tight">
                      현업 베테랑 영업 멘토단
                    </h2>
                    <p className="text-xs text-[#8b95a1] mt-1 font-sans font-medium">
                      현업에서 매 분기 우수 실적을 증명해 보이는 전문 리더 및 지점장들의 밀착 노하우가 수록되어 있습니다.
                    </p>
                  </div>
                  <button
                    onClick={() => navigateTo("mentor-list")}
                    className="text-xs font-bold text-brand-primary hover:underline flex items-center gap-1 cursor-pointer font-sans"
                  >
                    전체 멘토 명단 확인하기 <ChevronRight className="h-4 w-4" />
                  </button>
                </div>

                <div className="grid grid-cols-2 lg:grid-cols-4 gap-5">
                  {data.mentors.map((m) => (
                    <MentorCard
                      key={m.mentor_id}
                      mentor={m}
                      onClick={() => navigateTo("mentor-detail", m.mentor_id)}
                    />
                  ))}
                </div>
              </div>
            )}

          </div>
        )}

        {/* ======================================= */}
        {/* VIEW 2: COMPETENCY DETAIL PAGE          */}
        {/* ======================================= */}
        {currentPage.name === "competency-detail" && currentPage.id && (() => {
          const competency = getCompetencyById(currentPage.id);
          const episodesList = getEpisodesByCompetency(currentPage.id);

          // Apply local searches and global tag selections
          const filteredEpisodes = episodesList.filter((ep) => {
            const matchesQuery =
              ep.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
              ep.summary.toLowerCase().includes(searchQuery.toLowerCase()) ||
              ep.situation.toLowerCase().includes(searchQuery.toLowerCase());

            const matchesTags =
              selectedTags.length === 0 ||
              selectedTags.every((t) => ep.tags.toLowerCase().includes(t.toLowerCase()));

            return matchesQuery && matchesTags;
          });

          return (
            <div className="space-y-8 animate-fade-in">
              {/* Header Box */}
              <div className="bg-white rounded-2xl p-6 border border-slate-200/60 elevation-md space-y-4">
                <button
                  onClick={() => navigateTo("home")}
                  className="inline-flex items-center gap-1 text-xs font-bold text-slate-500 hover:text-slate-800 transition-colors cursor-pointer font-sans"
                  id="competency-back-button"
                >
                  <ArrowLeft className="h-4 w-4" /> 메인 홈화면으로 돌아가기
                </button>

                <div className="space-y-2">
                  <div className="flex items-center gap-2 font-sans">
                    <span className="px-2.5 py-0.5 bg-brand-primary/10 text-brand-primary text-[10px] font-extrabold uppercase rounded-full">
                      {competency.category === "Common" ? "공통" : competency.category === "Basic" ? "기초" : "심화"} 세일즈 역량
                    </span>
                    <span className="text-xs text-slate-400 font-semibold">
                      총 {episodesList.length}개의 실전 에피소드
                    </span>
                  </div>
                  <h2 className="text-2xl font-bold text-slate-900 font-display tracking-tight">
                    {competency.competency_name}
                  </h2>
                  <p className="text-xs sm:text-sm text-slate-500 leading-relaxed max-w-4xl font-sans">
                    {competency.description}
                  </p>
                </div>
              </div>

              {/* Filters Search Column */}
              <div className="bg-white rounded-2xl p-5 border border-slate-200/60 elevation-md space-y-4 font-sans">
                <h3 className="text-xs font-bold text-slate-700 uppercase tracking-wider">
                  실전 케이스 검색 및 필터링
                </h3>

                <div className="flex flex-col sm:flex-row gap-3">
                  {/* Search box input */}
                  <div className="flex-1 relative">
                    <Search className="absolute left-3.5 top-3 h-4 w-4 text-slate-400" />
                    <input
                      type="text"
                      placeholder="에피소드 제목, 상세 요약, 실전 상황을 검색해 보세요..."
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      className="w-full pl-10 pr-4 py-2.5 bg-slate-50 border border-slate-200 focus:bg-white rounded-xl text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-brand-primary/20 focus:border-brand-primary text-slate-800 transition-all placeholder:text-slate-400"
                    />
                  </div>

                  {/* Clear filter shortcut buttons */}
                  {(searchQuery || selectedTags.length > 0) && (
                    <button
                      onClick={() => {
                        setSearchQuery("");
                        setSelectedTags([]);
                      }}
                      className="px-4 py-2 text-xs font-semibold text-brand-primary bg-blue-50 hover:bg-blue-100 rounded-xl transition-colors cursor-pointer"
                    >
                      필터 조건 초기화
                    </button>
                  )}
                </div>

                {/* Multiselect Tags segment */}
                <div className="space-y-1.5">
                  <span className="text-[10px] uppercase font-bold text-slate-400 tracking-wider">
                    역량 해시태그로 에피소드 모아보기:
                  </span>
                  <div className="flex flex-wrap gap-2">
                    {standardHashtags.map((tag) => {
                      const isSelected = selectedTags.includes(tag);
                      return (
                        <button
                          key={tag}
                          type="button"
                          onClick={() => handleToggleTag(tag)}
                          className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-all border flex items-center gap-1 cursor-pointer ${
                            isSelected
                              ? "bg-brand-primary border-brand-primary text-white"
                              : "bg-slate-50 border-slate-200/80 text-slate-600 hover:bg-slate-100"
                          }`}
                        >
                          {isSelected && <Check className="h-3.5 w-3.5" />}
                          <span>{tag}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>

              {/* Episode list selection */}
              <div className="space-y-4 font-sans">
                <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider">
                  학습 가능한 실전 에피소드 ({filteredEpisodes.length}개)
                </h3>

                {filteredEpisodes.length === 0 ? (
                  <div className="bg-white rounded-2xl border border-slate-200/60 p-10 text-center space-y-2">
                    <p className="text-slate-500 font-medium text-sm">검색 필터 조건에 일치하는 에피소드가 없습니다.</p>
                    <p className="text-xs text-slate-400">다른 키워드로 검색하거나 해시태그 버튼을 클릭해 조정해 보세요.</p>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                    {filteredEpisodes.map((ep) => {
                      const m = getMentorById(ep.mentor_id);
                      return (
                        <EpisodeCard
                          key={ep.episode_id}
                          episode={ep}
                          mentorName={m.name}
                          mentorTitle={m.title}
                          isBookmarked={bookmarks.includes(ep.episode_id)}
                          onToggleBookmark={() => handleToggleBookmark(ep.episode_id)}
                          onClick={() => navigateTo("episode-detail", ep.episode_id)}
                        />
                      );
                    })}
                  </div>
                )}
              </div>
            </div>
          );
        })()}

        {/* ======================================= */}
        {/* VIEW 3: EPISODE DETAIL PAGE             */}
        {/* ======================================= */}
        {currentPage.name === "episode-detail" && currentPage.id && (() => {
          const episode = data.episodes.find((e) => e.episode_id === currentPage.id);
          if (!episode) return <p className="text-center italic mt-10 font-sans">해당 세일즈 에피소드를 찾을 수 없습니다.</p>;

          const mentor = getMentorById(episode.mentor_id);
          const competency = getCompetencyById(episode.competency_id);

          const bulletPoints = episode.key_points
            ? episode.key_points.split(/[;,]/).map((pt) => pt.trim()).filter(Boolean)
            : ["고객의 실질적인 상황을 파악하고 비즈니스 솔루션을 제안합니다.", "예산 및 프로젝트 일정 단축 제약을 영리하게 해결합니다.", "규정 준수 가이드라인을 자원 우회 지렛대로 치환하여 설명합니다."];

          return (
            <div className="space-y-8 pb-24 font-sans">
              
              {/* Back navigation button row */}
              <div className="flex justify-between items-center shrink-0">
                <button
                  onClick={() => navigateTo("competency-detail", episode.competency_id)}
                  className="inline-flex items-center gap-1 text-xs font-bold text-slate-500 hover:text-slate-800 transition-colors cursor-pointer"
                  id="episode-back-button"
                >
                  <ArrowLeft className="h-4 w-4" /> 역량 상세 목차로 돌아가기
                </button>

                <button
                  onClick={() => handleToggleBookmark(episode.episode_id)}
                  className={`inline-flex items-center gap-1.5 px-4 py-1.5 border rounded-xl text-xs font-bold transition-all cursor-pointer ${
                    bookmarks.includes(episode.episode_id)
                      ? "bg-amber-50 border-amber-200 text-amber-700"
                      : "bg-white border-slate-200 text-slate-600 hover:bg-slate-50"
                  }`}
                  id={`bookmark-details-btn`}
                >
                  <Star className={`h-4 w-4 ${bookmarks.includes(episode.episode_id) ? "fill-amber-500 text-amber-500" : ""}`} />
                  <span>{bookmarks.includes(episode.episode_id) ? "북마크 해제" : "에피소드 보관"}</span>
                </button>
              </div>

              {/* Title Header with Mentor profile snapshot */}
              <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200 flex flex-col sm:flex-row gap-6 items-start sm:items-center justify-between elevation-md">
                <div className="space-y-2 min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="px-2.5 py-0.5 bg-blue-50 border border-blue-100 text-blue-700 text-[10px] font-extrabold uppercase rounded-full">
                      {competency.competency_name}
                    </span>
                  </div>
                  <h1 className="text-xl sm:text-2xl font-extrabold text-slate-800 tracking-tight font-display">
                    {episode.title}
                  </h1>
                  <p className="text-xs text-slate-400">
                    Chapter ID: {episode.episode_id}
                  </p>
                </div>

                {/* Mentor Block Profile */}
                <div
                  onClick={() => navigateTo("mentor-detail", mentor.mentor_id)}
                  className="flex items-center gap-3.5 p-3.5 bg-slate-50 hover:bg-slate-100 rounded-2xl border border-slate-200/50 cursor-pointer transition-colors max-w-sm shrink-0 w-full sm:w-auto"
                >
                  <img
                    src={mentor.profile_image}
                    alt={mentor.name}
                    className="h-11 w-11 rounded-full object-cover shrink-0 border border-white"
                  />
                  <div className="min-w-0">
                    <p className="text-xs font-bold text-slate-800">{mentor.name}</p>
                    <p className="text-[10px] text-slate-500 leading-tight truncate">{mentor.title}</p>
                    <p className="text-[9px] uppercase tracking-wider font-extrabold text-slate-400">{mentor.department}</p>
                  </div>
                </div>
              </div>

              {/* Core layouts grid */}
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                
                {/* Left Columns - Summary, Situation, Accordion STAR, Key points */}
                <div className="lg:col-span-2 space-y-6">
                  
                  {/* Summary row */}
                  <div className="bg-white rounded-2xl p-5 border border-slate-200/60 elevation-md space-y-2">
                    <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider">
                      에피소드 요점 정리 (Executive Summary)
                    </h3>
                    <p className="text-xs sm:text-sm text-slate-700 leading-relaxed">
                      {episode.summary}
                    </p>
                  </div>

                  {/* Situation row */}
                  <div className="bg-white rounded-2xl p-5 border border-slate-200/60 elevation-md space-y-2">
                    <h3 className="text-xs font-bold text-slate-700 uppercase tracking-wider">
                      실전 세일즈 현장 케이스 상황 (B2B Situation)
                    </h3>
                    <p className="text-xs sm:text-sm text-slate-600 leading-relaxed whitespace-pre-line font-sans">
                      {episode.situation}
                    </p>
                  </div>

                  {/* STAR Framework Accordion Accordions Section */}
                  <div className="bg-white rounded-[24px] border border-slate-200/80 shadow-xs overflow-hidden">
                    <div className="px-6 py-5 bg-slate-50/50 border-b border-slate-150">
                      <h3 className="text-xs font-bold text-slate-800 uppercase tracking-wider flex items-center gap-2">
                        <div className="w-1.5 h-1.5 rounded-full bg-brand-primary" />
                        STAR 프레임워크 실전 솔루션 패스
                      </h3>
                      <p className="text-[11px] text-slate-400 font-medium mt-0.5">
                        멘토가 계약을 극적으로 성사시킬 때 밟은 단계적 전략 자취입니다.
                      </p>
                    </div>

                    <div className="divide-y divide-slate-150">
                      {/* SITUATION */}
                      <div className="border-b border-slate-150">
                        <button
                          onClick={() => setOpenStarSections({ ...openStarSections, situation: !openStarSections.situation })}
                          className="w-full flex items-center justify-between px-6 py-4.5 text-left text-xs font-bold text-slate-700 hover:bg-slate-50 transition-colors cursor-pointer"
                        >
                          <span className="flex items-center gap-3">
                            <span className="flex items-center justify-center h-7.5 w-7.5 bg-blue-50 border border-blue-100/80 text-blue-700 rounded-lg font-mono text-[11px] font-bold shadow-2xs">S</span>
                            <span className="text-slate-850 font-display">상황 맥락 (Situation)</span>
                          </span>
                          <ChevronDown className={`h-4 w-4 text-slate-400 transition-transform ${openStarSections.situation ? "rotate-180" : ""}`} />
                        </button>
                        {openStarSections.situation && (
                          <div className="px-6 pb-5 text-xs text-slate-600 bg-slate-50/30 leading-relaxed max-w-3xl whitespace-pre-line border-t border-slate-100/50 pt-4">
                            {episode.star_situation || episode.situation}
                          </div>
                        )}
                      </div>

                      {/* TASK */}
                      <div className="border-b border-slate-150">
                        <button
                          onClick={() => setOpenStarSections({ ...openStarSections, task: !openStarSections.task })}
                          className="w-full flex items-center justify-between px-6 py-4.5 text-left text-xs font-bold text-slate-700 hover:bg-slate-50 transition-colors cursor-pointer"
                        >
                          <span className="flex items-center gap-3">
                            <span className="flex items-center justify-center h-7.5 w-7.5 bg-indigo-50 border border-indigo-100/80 text-indigo-700 rounded-lg font-mono text-[11px] font-bold shadow-2xs">T</span>
                            <span className="text-slate-850 font-display">영업 과제 (Task)</span>
                          </span>
                          <ChevronDown className={`h-4 w-4 text-slate-400 transition-transform ${openStarSections.task ? "rotate-180" : ""}`} />
                        </button>
                        {openStarSections.task && (
                          <div className="px-6 pb-5 text-xs text-slate-600 bg-slate-50/30 leading-relaxed max-w-3xl whitespace-pre-line border-t border-slate-100/50 pt-4">
                            {episode.star_task}
                          </div>
                        )}
                      </div>

                      {/* ACTION */}
                      <div className="border-b border-slate-150">
                        <button
                          onClick={() => setOpenStarSections({ ...openStarSections, action: !openStarSections.action })}
                          className="w-full flex items-center justify-between px-6 py-4.5 text-left text-xs font-bold text-slate-700 hover:bg-slate-50 transition-colors cursor-pointer"
                        >
                          <span className="flex items-center gap-3">
                            <span className="flex items-center justify-center h-7.5 w-7.5 bg-purple-50 border border-purple-100/80 text-purple-700 rounded-lg font-mono text-[11px] font-bold shadow-2xs">A</span>
                            <span className="text-slate-850 font-display">핵심 세일즈 행동 (Action)</span>
                          </span>
                          <ChevronDown className={`h-4 w-4 text-slate-400 transition-transform ${openStarSections.action ? "rotate-180" : ""}`} />
                        </button>
                        {openStarSections.action && (
                          <div className="px-6 pb-5 text-xs text-slate-600 bg-slate-50/30 leading-relaxed max-w-3xl whitespace-pre-line border-t border-slate-100/50 pt-4 font-sans">
                            {episode.star_action}
                          </div>
                        )}
                      </div>

                      {/* RESULT */}
                      <div>
                        <button
                          onClick={() => setOpenStarSections({ ...openStarSections, result: !openStarSections.result })}
                          className="w-full flex items-center justify-between px-6 py-4.5 text-left text-xs font-bold text-slate-700 hover:bg-slate-50 transition-colors cursor-pointer"
                        >
                          <span className="flex items-center gap-3">
                            <span className="flex items-center justify-center h-7.5 w-7.5 bg-emerald-50 border border-emerald-100/80 text-emerald-700 rounded-lg font-mono text-[11px] font-bold shadow-2xs">R</span>
                            <span className="text-slate-850 font-display">최종 결과 (Result)</span>
                          </span>
                          <ChevronDown className={`h-4 w-4 text-slate-400 transition-transform ${openStarSections.result ? "rotate-180" : ""}`} />
                        </button>
                        {openStarSections.result && (
                          <div className="px-6 pb-5 text-xs text-slate-600 bg-slate-50/30 leading-relaxed max-w-3xl whitespace-pre-line border-t border-slate-100/50 pt-4 font-sans">
                            {episode.star_result}
                          </div>
                        )}
                      </div>
                    </div>
                  </div>

                </div>

                {/* Right Columns - Highlight Sales Tip + Learning Checklist */}
                <div className="space-y-6">
                  
                  {/* Sales Tip highlight card (Critical Sales Tip) */}
                  <div className="bg-brand-primary text-white p-6 rounded-[24px] shadow-xl shadow-blue-100/30 relative overflow-hidden ring-1 ring-white/10 font-sans">
                    <div className="absolute -right-12 -bottom-12 w-32 h-32 bg-white/5 rounded-full blur-xl pointer-events-none" />
                    <div className="flex items-center gap-2 mb-3">
                      <Sparkles className="h-4.5 w-4.5 text-blue-200 animate-pulse" />
                      <span className="text-[11px] font-bold uppercase tracking-widest text-blue-100">멘토의 크리티컬 세일즈 팁</span>
                    </div>

                    <p className="text-sm sm:text-[15px] font-semibold leading-relaxed italic border-l-2 border-white/30 pl-3">
                      &ldquo;{episode.sales_tip}&rdquo;
                    </p>

                    <div className="pt-3 text-[10.5px] text-blue-100/90 leading-normal border-t border-white/10 mt-3.5">
                      💡 이 세일즈 팁을 머릿속에 담고 AI 롤플레잉에 도전해 보세요! 배운 노하우를 녹여내어 답변하면 점수가 비약적으로 상승하고 멘토의 강력 추천 피드백을 받을 수 있습니다.
                    </div>
                  </div>

                  {/* Key points checks list */}
                  <div className="bg-white rounded-[24px] p-6 border border-slate-200/80 shadow-xs space-y-4 font-sans">
                    <h3 className="text-xs font-bold text-slate-700 uppercase tracking-wider flex items-center gap-2">
                      <div className="w-1.5 h-1.5 rounded-full bg-brand-primary" />
                      핵심 세일즈 학습 포인트
                    </h3>

                    <div className="grid grid-cols-1 gap-3">
                      {bulletPoints.map((point, index) => (
                        <div
                          key={index}
                          className="flex items-center gap-3 bg-slate-50/50 p-3 rounded-xl border border-slate-100 text-xs sm:text-sm text-slate-700 hover:bg-slate-50 transition-colors"
                        >
                          <div className="w-5 h-5 rounded bg-emerald-50 text-emerald-600 border border-emerald-100 flex items-center justify-center text-[10px] font-bold shrink-0">
                            ✓
                          </div>
                          <span className="font-medium leading-normal">{point}</span>
                        </div>
                      ))}
                    </div>
                  </div>

                </div>

              </div>

              {/* Sticky bottom CTA panel */}
              <div className="fixed bottom-0 left-0 right-0 z-10 bg-white border-t border-slate-200 p-4 shadow-lg flex justify-center font-sans">
                <div className="w-full max-w-7xl flex items-center justify-between gap-4">
                  <div className="hidden md:block">
                    <p className="text-xs font-bold text-slate-800">이론 학습을 마쳤다면 실전 대화로 훈련하세요</p>
                    <p className="text-[10px] text-slate-400">나만의 AI 바이어와 가상 롤플레잉을 열고 멘토의 1:1 맞춤 영양 피드백을 수령하세요.</p>
                  </div>
                  <button
                    onClick={() => setActiveRoleplayEpisodeId(episode.episode_id)}
                    className="flex-1 md:flex-none px-6 py-3 bg-brand-primary hover:bg-brand-primary/95 text-xs sm:text-sm font-bold text-white rounded-xl shadow-md cursor-pointer inline-flex justify-center items-center gap-2 select-none active:scale-98 transition-all"
                    id="trigger-roleplay-btn"
                  >
                    <Sparkles className="h-4 w-4" /> 실전 AI 롤플레잉 시작
                  </button>
                </div>
              </div>

            </div>
          );
        })()}

        {/* ======================================= */}
        {/* VIEW 4: MENTOR LIST PAGE                */}
        {/* ======================================= */}
        {currentPage.name === "mentor-list" && (() => {
          // Filter mentors dynamically based on local check
          const filteredMentors = data.mentors.filter((m) => {
            const query = mentorSearchText.toLowerCase();
            return (
              m.name.toLowerCase().includes(query) ||
              m.title.toLowerCase().includes(query) ||
              m.department.toLowerCase().includes(query) ||
              m.customer_type.toLowerCase().includes(query)
            );
          });

          return (
            <div className="space-y-8 animate-fade-in font-sans">
              {/* Back navigation and descriptor */}
              <div className="space-y-2 shrink-0">
                <button
                  onClick={() => navigateTo("home")}
                  className="inline-flex items-center gap-1 text-xs font-bold text-slate-500 hover:text-slate-800 transition-colors cursor-pointer"
                  id="mentor-list-back"
                >
                  <ArrowLeft className="h-4 w-4" /> 대시보드 메인으로 가기
                </button>
                <h2 className="text-2xl font-bold text-slate-900 font-display tracking-tight">
                  비즈니스 영업 전문 멘토단
                </h2>
                <p className="text-xs text-slate-500 max-w-2xl leading-relaxed">
                  다년간의 도메인 경험과 계약 실적을 입증한 멘토들의 생생한 프로필과 이들의 노하우가 집약된 핵심 세일즈 기법를 확인해 보세요.
                </p>
              </div>

              {/* Local mentor search input */}
              <div className="bg-white rounded-2xl p-5 border border-slate-200/60 elevation-md flex flex-col md:flex-row gap-4 items-center">
                <div className="relative flex-1 w-full">
                  <Search className="absolute left-3.5 top-2.5 h-4 w-4 text-slate-400" />
                  <input
                    type="text"
                    placeholder="이름, 타이틀, 담당 부서, 전문 고객사 성격 등으로 검색해 보세요..."
                    value={mentorSearchText}
                    onChange={(e) => setMentorSearchText(e.target.value)}
                    className="w-full pl-10 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-brand-primary/25 focus:border-brand-primary text-slate-800 transition-all placeholder:text-slate-400"
                  />
                </div>
                {mentorSearchText && (
                  <button
                    onClick={() => setMentorSearchText("")}
                    className="text-xs font-semibold text-brand-primary underline self-end md:self-auto cursor-pointer"
                  >
                    필터 조건 초기화
                  </button>
                )}
              </div>

              {/* Mentors grid */}
              {filteredMentors.length === 0 ? (
                <div className="bg-white rounded-2xl border border-slate-200/60 p-10 text-center">
                  <p className="text-slate-500 font-medium text-sm">해당 검색어에 일치하는 멘토가 없습니다.</p>
                </div>
              ) : (
                <div className="grid grid-cols-2 lg:grid-cols-4 gap-5">
                  {filteredMentors.map((m) => (
                    <MentorCard
                      key={m.mentor_id}
                      mentor={m}
                      onClick={() => navigateTo("mentor-detail", m.mentor_id)}
                    />
                  ))}
                </div>
              )}
            </div>
          );
        })()}

        {/* ======================================= */}
        {/* VIEW 5: MENTOR DETAIL PAGE              */}
        {/* ======================================= */}
        {currentPage.name === "mentor-detail" && currentPage.id && (() => {
          const mentor = getMentorById(currentPage.id);
          const mentorEpisodes = getEpisodesByMentor(currentPage.id);

          return (
            <div className="space-y-8 animate-fade-in font-sans">
              {/* Back button */}
              <div className="shrink-0">
                <button
                  onClick={() => navigateTo("home")}
                  className="inline-flex items-center gap-1 text-xs font-bold text-slate-500 hover:text-slate-800 transition-colors cursor-pointer"
                  id="mentor-detail-back"
                >
                  <ArrowLeft className="h-4 w-4" /> 대시보드 메인으로 가기
                </button>
              </div>

              {/* Profile Hero Block */}
              <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200 elevation-md flex flex-col sm:flex-row gap-6 items-center">
                <img
                  src={mentor.profile_image}
                  alt={mentor.name}
                  className="h-24 w-24 rounded-full object-cover border-4 border-slate-100 elevation-md shrink-0"
                  referrerPolicy="no-referrer"
                />
                
                <div className="space-y-2 text-center sm:text-left flex-1">
                  <div className="flex flex-wrap justify-center sm:justify-start items-center gap-2">
                    <span className="px-2.5 py-0.5 bg-slate-100 text-slate-600 text-[10px] font-extrabold uppercase rounded-full tracking-wide">
                      경력 {mentor.career_years}년
                    </span>
                    <span className="px-2.5 py-0.5 bg-blue-50 text-blue-700 text-[10px] font-extrabold uppercase rounded-full tracking-wide">
                      세일즈 마스터 리더
                    </span>
                  </div>

                  <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 font-display tracking-tight leading-none ms-1">
                    {mentor.name}
                  </h1>
                  <p className="text-xs sm:text-sm font-semibold text-slate-500 max-w-xl">
                    {mentor.title} • {mentor.department}
                  </p>
                </div>
              </div>

              {/* Bio details cards columns */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                
                {/* Left Columns - Philosophy and motto highlighted Quote */}
                <div className="md:col-span-2 space-y-6">
                  {/* Sales Philosophy */}
                  <div className="bg-white rounded-2xl p-6 border border-slate-200/60 shadow-xs elevation-md space-y-3">
                    <h3 className="text-xs font-bold text-slate-400 tracking-wider uppercase">
                      영업 철학 및 전수 방식 (Sales Philosophy)
                    </h3>
                    <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                      {mentor.philosophy || "고객과의 가이드라인 일관성을 지렛대 삼아, 체계화되고 합리적인 구조적 솔루션을 제안하여 성공적인 비즈니스를 도출합니다."}
                    </p>
                  </div>

                  {/* Highlight Motto Quote */}
                  <div className="bg-linear-to-r from-blue-50 to-indigo-50 border border-blue-200 text-slate-800 rounded-2xl p-6 elevation-md space-y-2 relative overflow-hidden">
                    <div className="absolute right-4 bottom-0 text-[100px] leading-none text-blue-200/20 font-serif select-none pointer-events-none">
                      &rdquo;
                    </div>
                    <span className="text-[10px] uppercase font-bold text-brand-primary tracking-wide block">
                      멘토 대표 좌우명 (Motto)
                    </span>
                    <blockquote className="text-sm sm:text-base font-bold italic font-serif leading-relaxed text-slate-800">
                      &ldquo;{mentor.motto}&rdquo;
                    </blockquote>
                  </div>
                </div>

                {/* Right Columns - Customer Types tag arrays */}
                <div className="bg-white rounded-2xl p-6 border border-slate-200/60 shadow-xs elevation-md space-y-4">
                  <h3 className="text-xs font-bold text-slate-700 uppercase tracking-wider flex items-center gap-1.5">
                    <Landmark className="h-4.5 w-4.5 text-slate-400" />
                    핵심 공략 오디언스 / 바이어 군
                  </h3>
                  <div className="flex flex-wrap gap-2">
                    {mentor.customer_type
                      ? mentor.customer_type.split(",").map((t) => (
                          <span
                            key={t}
                            className="inline-block px-3 py-1 bg-slate-50 border border-slate-200 text-xs font-semibold text-slate-600 rounded-xl"
                          >
                            {t.trim()}
                          </span>
                        ))
                      : <span className="text-xs text-slate-400">대기업 및 공공 기관 (B2B Enterprise)</span>}
                  </div>
                </div>

              </div>

              {/* Mentor episodes catalog list */}
              <div className="space-y-4 pt-4 border-t border-slate-200/60">
                <h3 className="text-lg font-bold text-slate-800 font-display">
                  {mentor.name} 멘토의 실전 에피소드 패키지 ({mentorEpisodes.length}개)
                </h3>

                {mentorEpisodes.length === 0 ? (
                  <p className="text-xs italic text-slate-400">이 멘토가 수록한 실전 에피소드가 아직 없습니다.</p>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                    {mentorEpisodes.map((ep) => (
                      <EpisodeCard
                        key={ep.episode_id}
                        episode={ep}
                        mentorName={mentor.name}
                        mentorTitle={mentor.title}
                        isBookmarked={bookmarks.includes(ep.episode_id)}
                        onToggleBookmark={() => handleToggleBookmark(ep.episode_id)}
                        onClick={() => navigateTo("episode-detail", ep.episode_id)}
                      />
                    ))}
                  </div>
                )}
              </div>
            </div>
          );
        })()}

      </main>

      {/* Synchronizations sheets settings modal dialog component overlay */}
      <SheetsSyncModal
        isOpen={isSyncModalOpen}
        onClose={() => setIsSyncModalOpen(false)}
        onSync={handleSyncSheet}
        currentSpreadsheetId={data.spreadsheetId}
        lastSyncedAt={data.lastSyncedAt}
        onReset={handleResetToDefault}
      />

      {/* AI Roleplaying Workspace Dialog Drawer overlay */}
      {activeRoleplayEpisodeId && (() => {
        const episode = data.episodes.find((e) => e.episode_id === activeRoleplayEpisodeId);
        if (!episode) return null;
        const mentor = getMentorById(episode.mentor_id);

        return (
          <RoleplayDrawer
            isOpen={true}
            onClose={() => setActiveRoleplayEpisodeId(null)}
            episode={episode}
            mentor={mentor}
          />
        );
      })()}

      {/* Simple footer margin credit space */}
      <footer className="bg-slate-900 border-t border-slate-800 py-6 text-center text-slate-500 text-xs mt-12 shrink-0 font-sans">
        <p className="font-medium text-slate-400">세일즈 플레이북 (Sales Playbook) AI 러닝 플랫폼 © 2026</p>
        <p className="text-[10px] text-slate-600 mt-1">임직원 세일즈 역량 강화 및 실시간 바이어 롤플레잉 피드백 시스템. Material Design 3 가이드라인 준수.</p>
      </footer>

    </div>
  );
}
