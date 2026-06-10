import React, { useState } from "react";
import { X, RefreshCw, AlertCircle, CheckCircle, Info } from "lucide-react";

interface SheetsSyncModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSync: (spreadsheetId: string) => Promise<void>;
  currentSpreadsheetId?: string;
  lastSyncedAt?: string;
  onReset: () => void;
}

export default function SheetsSyncModal({
  isOpen,
  onClose,
  onSync,
  currentSpreadsheetId = "",
  lastSyncedAt,
  onReset,
}: SheetsSyncModalProps) {
  const [spreadsheetId, setSpreadsheetId] = useState(currentSpreadsheetId);
  const [isLoading, setIsLoading] = useState(false);
  const [status, setStatus] = useState<{ type: "success" | "error" | null; message: string }>({
    type: null,
    message: "",
  });

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!spreadsheetId.trim()) return;

    setIsLoading(true);
    setStatus({ type: null, message: "" });

    try {
      await onSync(spreadsheetId.trim());
      setStatus({
        type: "success",
        message: "구글 스프레드시트와 성공적으로 동기화되었습니다! 데이터를 로드했습니다.",
      });
      setTimeout(() => {
        onClose();
        setStatus({ type: null, message: "" });
      }, 1500);
    } catch (err: any) {
      setStatus({
        type: "error",
        message: err.message || "동기화에 실패했습니다. 스프레드시트 액세스 권한 및 링크 설정을 확인해 주세요.",
      });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/35 backdrop-blur-xs font-sans">
      <div className="w-full max-w-lg bg-white rounded-[26px] elevation-lg overflow-hidden border border-slate-100/60 flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-5 border-b border-slate-100/80">
          <div className="flex items-center gap-2">
            <RefreshCw className="h-4.5 w-4.5 text-brand-primary" />
            <h3 className="text-base font-extrabold text-[#191f28] font-sans">
              구글 스프레드시트 데이터 연동
            </h3>
          </div>
          <button
            onClick={onClose}
            className="p-1 text-slate-400 hover:text-slate-600 hover:bg-slate-55 rounded-full transition-colors cursor-pointer"
            id="close-sync-modal"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Content */}
        <form onSubmit={handleSubmit} className="p-6 space-y-5">
          <div className="space-y-2">
            <p className="text-sm text-slate-600 leading-relaxed">
              온라인 구글 스프레드시트를 사용하여 커스텀 교육 세일즈 플레이북 데이터를 실시간으로 가져올 수 있습니다.
            </p>
            <div className="p-3 bg-slate-50 border border-slate-200/60 rounded-xl space-y-1.5 text-xs text-slate-500">
              <span className="font-semibold text-slate-700 flex items-center gap-1">
                <Info className="h-3.5 w-3.5 text-brand-primary inline" />
                시트 연동 최소 요구 사항:
              </span>
              <ul className="list-disc pl-5 space-y-1 leading-normal">
                <li>구글 시트 링크 공유 설정이 <b>&quot;링크가 있는 모든 사용자에게 공개 (뷰어 권한)&quot;</b> 상태여야 합니다.</li>
                <li>워크시트 하단 탭 이름이 정확히 각각 <b>Competencies</b>, <b>Mentors</b>, <b>Episodes</b>로 정의되어야 합니다.</li>
                <li>열 헤더가 미리 약속된 스키마 구조(id, title, situation, sales_tip 등) 형식을 충족해야 합니다.</li>
              </ul>
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-slate-700 uppercase tracking-wider">
              스프레드시트 고유 ID (Spreadsheet ID)
            </label>
            <input
              type="text"
              required
              placeholder="예: 1a2b3c4d5e6f7g..."
              value={spreadsheetId}
              onChange={(e) => setSpreadsheetId(e.target.value)}
              className="w-full px-4 py-2.5 bg-white border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-brand-primary/25 focus:border-brand-primary text-slate-800 transition-colors placeholder:text-slate-400"
            />
            <p className="text-[11px] text-slate-400">
              구글 시트 크롬 주소창의 URL 경로 중 &apos;/d/&apos;와 &apos;/edit&apos; 사이에 있는 긴 난수 문자열입니다.
            </p>
          </div>

          {status.type === "success" && (
            <div className="flex items-center gap-2 p-3 bg-green-50 border border-green-200 text-green-700 rounded-xl text-xs">
              <CheckCircle className="h-4 w-4 shrink-0" />
              <span>{status.message}</span>
            </div>
          )}

          {status.type === "error" && (
            <div className="flex items-start gap-2 p-3 bg-red-50 border border-red-200 text-red-700 rounded-xl text-xs">
              <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
              <span>{status.message}</span>
            </div>
          )}

          {lastSyncedAt && (
            <div className="flex justify-between items-center py-2 px-3 bg-amber-50/50 rounded-xl border border-amber-100 text-[11px] text-amber-800">
              <span>동기화 연동 시각: {new Date(lastSyncedAt).toLocaleString()}</span>
              <button
                type="button"
                onClick={() => {
                  onReset();
                  setSpreadsheetId("");
                  setStatus({ type: "success", message: "기본 플레이북 데이터로 원복되었습니다." });
                  setTimeout(() => {
                    onClose();
                    setStatus({ type: null, message: "" });
                  }, 1200);
                }}
                className="font-semibold underline hover:text-amber-900 cursor-pointer"
                id="reset-to-default-btn"
              >
                기본 플레이북으로 원복
              </button>
            </div>
          )}

          {/* Action buttons */}
          <div className="flex gap-3 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 px-4 py-3 bg-[#f2f4f6] hover:bg-[#e5e8eb] text-[#4e5968] text-xs sm:text-sm font-bold rounded-2xl transition-colors cursor-pointer"
              id="cancel-sync-btn"
            >
              취소
            </button>
            <button
              type="submit"
              disabled={isLoading || !spreadsheetId.trim()}
              className="flex-1 flex justify-center items-center gap-1.5 px-4 py-3 bg-brand-primary hover:bg-brand-primary/95 text-white text-xs sm:text-sm font-bold rounded-2xl transition-colors disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
              id="submit-sync-btn"
            >
              {isLoading ? (
                <>
                  <RefreshCw className="h-4 w-4 animate-spin" />
                  동기화 중...
                </>
              ) : (
                <>
                  <RefreshCw className="h-4 w-4" />
                  플레이북 동기화
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
