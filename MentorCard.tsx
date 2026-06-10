import React from "react";
import { Mentor } from "../types";
import { UserCheck, Landmark } from "lucide-react";

interface MentorCardProps {
  key?: React.Key;
  mentor: Mentor;
  onClick: () => void;
}

export default function MentorCard({ mentor, onClick }: MentorCardProps) {
  return (
    <div
      onClick={onClick}
      className="group bg-white rounded-[24px] p-6.5 border border-slate-100/90 hover:border-brand-primary/40 cursor-pointer transition-all duration-300 hover:shadow-[0_8px_30px_rgb(0,0,0,0.02)] flex flex-col items-center text-center h-full"
    >
      {/* Mentor Profile Image */}
      <div className="relative mt-2">
        <div className="absolute inset-0 bg-brand-primary/5 rounded-full scale-105 blur-xs group-hover:scale-110 transition-transform duration-300" />
        <img
          src={mentor.profile_image}
          alt={mentor.name}
          className="relative h-20 w-20 rounded-full object-cover bg-slate-50 border-2 border-white shadow-xs shrink-0"
          referrerPolicy="no-referrer"
        />
        <div className="absolute -bottom-1 -right-1 bg-brand-primary text-white p-1 rounded-full border-2 border-white shadow-xs">
          <UserCheck className="h-3 w-3" />
        </div>
      </div>

      {/* Profile Descriptions */}
      <div className="mt-5 space-y-3 flex-1 flex flex-col justify-between w-full">
        <div className="space-y-1 font-sans">
          <h4 className="text-[16px] font-extrabold text-[#191f28] group-hover:text-brand-primary transition-colors">
            {mentor.name}
          </h4>
          <p className="text-xs font-semibold text-slate-400 leading-tight">
            {mentor.title}
          </p>
          <p className="text-[10px] uppercase font-bold tracking-wider text-brand-primary bg-blue-50/70 px-2 py-0.5 rounded-full inline-block mt-1">
            {mentor.department}
          </p>
        </div>

        {/* Motto (좌우명) */}
        {mentor.motto && (
          <p className="text-xs text-slate-500 bg-slate-50 p-2.5 rounded-2xl border border-slate-100/50 italic line-clamp-2 leading-relaxed font-sans">
            &ldquo;{mentor.motto}&rdquo;
          </p>
        )}

        {/* Customer Type chips */}
        <div className="pt-4 border-t border-slate-50 flex items-center justify-center gap-1.5 text-[11px] text-slate-400 font-bold w-full font-sans">
          <Landmark className="h-3.5 w-3.5 text-slate-300 shrink-0" />
          <span className="truncate max-w-[150px] font-sans" title={mentor.customer_type}>
            {mentor.customer_type}
          </span>
        </div>
      </div>
    </div>
  );
}
