import React from "react";
import { Episode } from "../types";
import { Star, MessageSquareCode, CornerDownRight } from "lucide-react";

interface EpisodeCardProps {
  key?: React.Key;
  episode: Episode;
  mentorName: string;
  mentorTitle: string;
  isBookmarked: boolean;
  onToggleBookmark: (e: React.MouseEvent) => void;
  onClick: () => void;
}

export default function EpisodeCard({
  episode,
  mentorName,
  mentorTitle,
  isBookmarked,
  onToggleBookmark,
  onClick,
}: EpisodeCardProps) {
  // Parse tags string into list. Handle empty lists safely
  const tagsList = episode.tags
    ? episode.tags.split(",").map((t) => t.trim()).filter(Boolean)
    : [];

  return (
    <div
      onClick={onClick}
      className="group bg-white rounded-[24px] p-6.5 border border-slate-100/90 hover:border-brand-primary/40 cursor-pointer transition-all duration-300 hover:shadow-[0_8px_30px_rgb(0,0,0,0.02)] flex flex-col justify-between h-full relative"
    >
      <div className="space-y-4">
        {/* Header: Mentor name & title, plus bookmark Star selector icon */}
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="h-8.5 w-8.5 bg-slate-50 border border-slate-100 rounded-full flex items-center justify-center shrink-0">
              <MessageSquareCode className="h-4 w-4 text-slate-500" />
            </div>
            <div className="min-w-0">
              <p className="text-xs font-bold text-slate-800 truncate">{mentorName}</p>
              <p className="text-[10px] text-slate-400 truncate font-semibold">{mentorTitle}</p>
            </div>
          </div>

          <button
            onClick={(e) => {
              e.stopPropagation();
              onToggleBookmark(e);
            }}
            className="p-1.5 focus:outline-none hover:bg-amber-50 rounded-full border border-transparent hover:border-amber-100 transition-colors shrink-0 cursor-pointer"
            title={isBookmarked ? "Remove Bookmark" : "Save Lesson"}
            id={`bookmark-btn-${episode.episode_id}`}
          >
            <Star
              className={`h-4.5 w-4.5 transition-transform active:scale-125 ${
                isBookmarked
                  ? "fill-amber-400 text-amber-400 animate-pulse"
                  : "text-slate-300 hover:text-slate-400"
              }`}
            />
          </button>
        </div>

        {/* Content detail row */}
        <div className="space-y-1.5 pt-1">
          <h4 className="text-[15px] font-extrabold text-[#191f28] leading-snug tracking-tight font-sans group-hover:text-brand-primary transition-colors">
            {episode.title}
          </h4>
          <p className="text-xs text-slate-500 leading-relaxed line-clamp-3 font-sans">
            {episode.summary}
          </p>
        </div>
      </div>

      {/* Footer tags list */}
      <div className="mt-5 pt-4 border-t border-slate-50 space-y-3.5">
        {tagsList.length > 0 && (
          <div className="flex flex-wrap gap-1.5 overflow-hidden max-h-12 font-sans">
            {tagsList.map((tag) => (
              <span
                key={tag}
                className="inline-block px-2 py-0.5 bg-slate-50 border border-slate-150 rounded-full text-[9.5px] font-bold text-slate-400 tracking-wide font-sans"
              >
                {tag}
              </span>
            ))}
          </div>
        )}

        <div className="flex items-center justify-between text-xs font-bold text-brand-primary pt-0.5 font-sans">
          <span className="group-hover:translate-x-1 transition-transform duration-205 inline-flex items-center gap-1">
            실전 훈련 &rarr;
          </span>
          <div className="h-6 w-6 rounded-full bg-slate-50 group-hover:bg-brand-primary/10 flex items-center justify-center transition-colors border border-slate-100">
            <CornerDownRight className="h-3.5 w-3.5 text-slate-400 group-hover:text-brand-primary" />
          </div>
        </div>
      </div>
    </div>
  );
}
