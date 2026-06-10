import React from "react";
import { Competency } from "../types";
import { FolderGit2, Play, Award, Zap, ShieldCheck } from "lucide-react";

interface CompetencyCardProps {
  key?: React.Key;
  competency: Competency;
  onClick: () => void;
}

export default function CompetencyCard({ competency, onClick }: CompetencyCardProps) {
  // Select distinct icon & color depending on the category context
  const getCategoryTheme = (category: string) => {
    switch (category.toLowerCase()) {
      case "common":
        return {
          bg: "bg-blue-50 border-blue-100",
          text: "text-blue-700",
          accent: "orange",
          icon: <Award className="h-4 w-4 text-blue-600" />,
        };
      case "basic":
        return {
          bg: "bg-slate-100/80 border-slate-200/50",
          text: "text-slate-700",
          accent: "indigo",
          icon: <Zap className="h-4 w-4 text-slate-600" />,
        };
      case "curator":
      default:
        return {
          bg: "bg-purple-100/80 border-purple-200/50",
          text: "text-purple-700",
          accent: "purple",
          icon: <ShieldCheck className="h-4 w-4 text-purple-600" />,
        };
    }
  };

  const theme = getCategoryTheme(competency.category);

  return (
    <div
      onClick={onClick}
      className="group bg-white rounded-[24px] p-6.5 border border-slate-100/80 hover:border-brand-primary/40 cursor-pointer transition-all duration-300 hover:shadow-[0_8px_30px_rgb(0,0,0,0.02)] flex flex-col justify-between h-full"
    >
      <div className="space-y-4">
        {/* Category Badge & Count */}
        <div className="flex items-center justify-between">
          <div className={`flex items-center gap-1.5 px-3 py-1 rounded-full text-[10px] font-bold tracking-wider uppercase border border-transparent shadow-2xs ${theme.bg} ${theme.text}`}>
            {theme.icon}
            <span className="font-sans font-extrabold">{theme.icon ? competency.category : ""}</span>
          </div>
          <span className="text-[11px] text-slate-400 font-bold font-sans bg-slate-50 px-2 py-0.5 rounded-full">
            {competency.episode_count}개 케이스
          </span>
        </div>

        {/* Competency title & description body */}
        <div className="space-y-2 font-sans">
          <h4 className="text-[17px] font-extrabold text-[#191f28] tracking-tight font-sans group-hover:text-brand-primary transition-colors">
            {competency.competency_name}
          </h4>
          <p className="text-xs text-slate-500 leading-relaxed line-clamp-3 font-sans">
            {competency.description}
          </p>
        </div>
      </div>

      <div className="mt-5 pt-4 border-t border-slate-50/80 flex justify-between items-center text-xs font-bold text-brand-primary font-sans">
        <span className="group-hover:translate-x-1 transition-transform duration-205 inline-flex items-center gap-1">
          학습하기 &rarr;
        </span>
        <div className="h-7 w-7 rounded-full bg-slate-50 group-hover:bg-brand-primary/10 flex items-center justify-center transition-colors border border-slate-100">
          <Play className="h-2.5 w-2.5 text-brand-primary fill-brand-primary" />
        </div>
      </div>
    </div>
  );
}
