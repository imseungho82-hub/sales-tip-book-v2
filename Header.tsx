import React, { useState, useEffect, useRef } from "react";
import { BookOpen, Users, RefreshCw, Layers, Search, BookMarked, Star } from "lucide-react";
import { Mentor, Episode } from "../types";

interface HeaderProps {
  currentView: string;
  onNavigate: (view: string, id?: string) => void;
  onOpenSync: () => void;
  isCustomSheet: boolean;
  episodes: Episode[];
  mentors: Mentor[];
}

export default function Header({
  currentView,
  onNavigate,
  onOpenSync,
  isCustomSheet,
  episodes,
  mentors,
}: HeaderProps) {
  const [searchQuery, setSearchQuery] = useState("");
  const [searchResults, setSearchResults] = useState<{
    episodes: Episode[];
    mentors: Mentor[];
  }>({ episodes: [], mentors: [] });
  const [isSearchFocused, setIsSearchFocused] = useState(false);

  const searchRef = useRef<HTMLDivElement>(null);

  // Close search auto-suggest dropdown when clicking outside
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (searchRef.current && !searchRef.current.contains(event.target as Node)) {
        setIsSearchFocused(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  // Update dynamic search results on query input
  useEffect(() => {
    const query = searchQuery.trim().toLowerCase();
    if (!query) {
      setSearchResults({ episodes: [], mentors: [] });
      return;
    }

    const filteredEpisodes = episodes.filter(
      (e) =>
        e.title.toLowerCase().includes(query) ||
        e.summary.toLowerCase().includes(query) ||
        e.situation.toLowerCase().includes(query) ||
        e.tags.toLowerCase().includes(query)
    );

    const filteredMentors = mentors.filter(
      (m) =>
        m.name.toLowerCase().includes(query) ||
        m.title.toLowerCase().includes(query) ||
        m.department.toLowerCase().includes(query) ||
        m.customer_type.toLowerCase().includes(query)
    );

    setSearchResults({
      episodes: filteredEpisodes.slice(0, 4),
      mentors: filteredMentors.slice(0, 3),
    });
  }, [searchQuery, episodes, mentors]);

  const handleResultClick = (view: string, id: string) => {
    onNavigate(view, id);
    setSearchQuery("");
    setIsSearchFocused(false);
  };

  return (
    <header className="sticky top-0 z-30 bg-white border-b border-slate-200 shadow-xs px-4 sm:px-6">
      <div className="max-w-7xl mx-auto flex items-center justify-between h-16 gap-4">
        
        {/* Brand Logo and Title */}
        <div
          onClick={() => onNavigate("home")}
          className="flex items-center gap-2.5 cursor-pointer select-none shrink-0"
        >
          <div className="h-9 w-9 bg-brand-primary rounded-xl flex items-center justify-center text-white elevation-md shrink-0">
            <div className="w-4.5 h-4.5 bg-white rounded-sm rotate-45 flex items-center justify-center shadow-xs">
              <div className="w-1.5 h-1.5 bg-brand-primary rounded-full"></div>
            </div>
          </div>
          <div className="flex flex-col">
            <span className="font-display font-bold text-base text-slate-900 tracking-tight leading-none">
              세일즈 플레이북
            </span>
            <span className="text-[10px] text-slate-500 font-medium">AI 역량 강화 플랫폼</span>
          </div>
        </div>

        {/* Global Multi-Index Search engine */}
        <div ref={searchRef} className="flex-1 max-w-sm sm:max-w-md relative hidden md:block">
          <div className="relative">
            <Search className="absolute left-3.5 top-2.5 h-4 w-4 text-slate-400" />
            <input
              type="text"
              placeholder="케이스, 멘토, 세일즈 전략 검색..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              onFocus={() => setIsSearchFocused(true)}
              className="w-full pl-10 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:outline-none focus:ring-2 focus:ring-brand-primary/20 focus:border-brand-primary text-slate-800 transition-all cursor-text"
            />
          </div>

          {/* Search Dropdown Panel */}
          {isSearchFocused && (searchQuery.trim().length > 0) && (
            <div className="absolute left-0 right-0 mt-2 bg-white rounded-2xl border border-slate-200/80 shadow-lg elevation-lg overflow-hidden py-2 max-h-96 overflow-y-auto">
              {searchResults.episodes.length === 0 && searchResults.mentors.length === 0 ? (
                <div className="px-4 py-3 text-xs text-slate-400 italic text-center">
                  &ldquo;{searchQuery}&rdquo; 에 매칭되는 결과가 없습니다.
                </div>
              ) : (
                <>
                  {searchResults.episodes.length > 0 && (
                    <div className="space-y-1">
                      <div className="px-3 py-1 bg-slate-50 text-[10px] uppercase font-bold text-slate-400 tracking-wider flex items-center gap-1">
                        <BookOpen className="h-3 w-3" /> 세일즈 케이스
                      </div>
                      {searchResults.episodes.map((ep) => (
                        <div
                          key={ep.episode_id}
                          onClick={() => handleResultClick("episode-detail", ep.episode_id)}
                          className="px-4 py-2 hover:bg-slate-50 cursor-pointer text-xs"
                        >
                          <p className="font-semibold text-slate-800 truncate">{ep.title}</p>
                          <p className="text-[10px] text-slate-400 truncate">{ep.summary}</p>
                        </div>
                      ))}
                    </div>
                  )}

                  {searchResults.mentors.length > 0 && (
                    <div className="space-y-1 mt-2">
                      <div className="px-3 py-1 bg-slate-50 text-[10px] uppercase font-bold text-slate-400 tracking-wider flex items-center gap-1">
                        <Users className="h-3 w-3" /> 전문가 멘토진
                      </div>
                      {searchResults.mentors.map((m) => (
                        <div
                          key={m.mentor_id}
                          onClick={() => handleResultClick("mentor-detail", m.mentor_id)}
                          className="px-4 py-2 hover:bg-slate-50 cursor-pointer flex items-center gap-3"
                        >
                          <img
                            src={m.profile_image}
                            alt={m.name}
                            className="h-6 w-6 rounded-full object-cover shrink-0"
                          />
                          <div className="min-w-0">
                            <p className="font-semibold text-xs text-slate-800 truncate">{m.name}</p>
                            <p className="text-[10px] text-slate-400 truncate">{m.title}</p>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </>
              )}
            </div>
          )}
        </div>

        {/* Navigation Middle list and Sheet Sync trigger */}
        <div className="flex items-center gap-1.5 sm:gap-3">
          <nav className="flex items-center gap-1">
            <button
              onClick={() => onNavigate("home")}
              className={`px-3 py-1.5 rounded-xl text-xs font-semibold tracking-wide transition-all flex items-center gap-1.5 cursor-pointer ${
                currentView === "home"
                  ? "bg-brand-primary/10 text-brand-primary"
                  : "text-slate-600 hover:text-slate-900 hover:bg-slate-50"
              }`}
              id="nav-home"
            >
              <BookOpen className="h-4 w-4" />
              <span className="hidden sm:inline">플레이북</span>
            </button>
            <button
              onClick={() => onNavigate("mentor-list")}
              className={`px-3 py-1.5 rounded-xl text-xs font-semibold tracking-wide transition-all flex items-center gap-1.5 cursor-pointer ${
                currentView === "mentor-list"
                  ? "bg-brand-primary/10 text-brand-primary"
                  : "text-slate-600 hover:text-slate-900 hover:bg-slate-50"
              }`}
              id="nav-mentors"
            >
              <Users className="h-4 w-4" />
              <span>멘토 소개</span>
            </button>
          </nav>

          <div className="h-4 w-px bg-slate-200 hidden sm:block" />

          {/* Sync Button */}
          <button
            onClick={onOpenSync}
            className={`px-3 py-1.5 border rounded-xl text-xs font-semibold transition-all flex items-center gap-1.5 cursor-pointer ${
              isCustomSheet
                ? "bg-emerald-50 border-emerald-200 text-emerald-700"
                : "bg-white border-slate-200 text-slate-700 hover:bg-slate-50"
            }`}
            id="sync-toolbar-btn"
          >
            <RefreshCw className={`h-3 w-3 ${isCustomSheet ? "text-emerald-600 animate-spin" : "text-slate-500"}`} />
            <span className="hidden lg:inline">{isCustomSheet ? "동기화 완료" : "구글 시트 연동"}</span>
          </button>
        </div>

      </div>
    </header>
  );
}
