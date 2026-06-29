import { useState } from 'react';
import { Phone, Video, FileText, Download, X } from 'lucide-react';
import { cn } from '../lib/utils';

const ALL_VIDEOS = [
  { title: '티차장(TMR배합기) 칼날 교체 방법', length: '05:12', thumb: 'https://images.unsplash.com/photo-1581092580497-e0d23cbdf1dc?q=80&w=600&auto=format&fit=crop' },
  { title: '차과장(차량탑재형 급이기) 오일 교체 주기', length: '08:20', thumb: 'https://images.unsplash.com/photo-1616423640778-28d1b53229bd?q=80&w=600&auto=format&fit=crop' },
  { title: '겨울철 동파 방지 가이드', length: '03:45', thumb: 'https://images.unsplash.com/photo-1530263673755-e41bfbe80fe3?q=80&w=600&auto=format&fit=crop' },
  { title: '발효기 내부 청소 요령', length: '06:30', thumb: 'https://images.unsplash.com/photo-1590219660855-3200da44eb1a?q=80&w=600&auto=format&fit=crop' },
];

export function CustomerCenter() {
  const [showCallConfirm, setShowCallConfirm] = useState(false);
  const [showAllVideos, setShowAllVideos] = useState(false);
  const [viewingPdf, setViewingPdf] = useState(false);

  return (
    <div className="flex flex-col flex-1 bg-white dark:bg-slate-900 pb-24 p-5 md:p-8 md:pb-8 max-w-6xl mx-auto w-full">
      {/* 1. Direct Call Banner */}
      <button 
        onClick={() => setShowCallConfirm(true)}
        className="w-full mb-8 group flex items-center justify-center gap-4 md:gap-8 rounded-[1.5rem] md:rounded-[2rem] bg-gradient-to-r from-[#FF6B35] to-[#E94E1B] px-6 py-6 text-white shadow-[0_8px_40px_rgb(233,78,27,0.3)] active:scale-95 transition-all outline-none focus-visible:ring-4 focus-visible:ring-[#FF6B35]/50 flex-wrap sm:flex-nowrap"
      >
        <div className="bg-white/20 p-4 rounded-full group-hover:scale-110 transition-transform shrink-0">
          <Phone className="h-10 w-10 md:h-12 md:w-12 shrink-0 fill-white" />
        </div>
        <div className="flex flex-col items-center sm:items-start">
          <span className="text-[17px] md:text-[20px] font-bold opacity-90 tracking-widest mb-1 break-keep text-center sm:text-left text-white">대동테크 다이렉트 콜 (고객센터)</span>
          <span 
            className="text-[40px] md:text-[50px] font-black font-sans tracking-tight leading-none text-center sm:text-left text-[#FFD700]"
            style={{ whiteSpace: 'nowrap' }}
          >
            053-852-2603
          </span>
        </div>
      </button>

      {/* 2. Educational Videos */}
      <div className="mb-10 w-full flex-col flex">
        <div className="flex items-end justify-between mb-6 px-1 flex-wrap gap-2">
          <h2 className="text-[22px] md:text-[26px] font-extrabold text-gray-900 dark:text-white tracking-tight break-keep flex items-center gap-2">
            <Video className="w-6 h-6 md:w-8 md:h-8 text-point-accent shrink-0" />
            자가 정비 교육 영상
          </h2>
          <button 
            onClick={() => setShowAllVideos(!showAllVideos)}
            className="text-[16px] md:text-[18px] font-bold text-main-deep dark:text-[#4ADE80] hover:text-main-deep dark:text-[#4ADE80]/80 active:scale-95 transition-all outline-none min-h-[44px] px-2 break-keep shrink-0"
          >
            {showAllVideos ? '접기' : '더보기'}
          </button>
        </div>
        
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 md:gap-6 w-full">
          {(showAllVideos ? ALL_VIDEOS : ALL_VIDEOS.slice(0, 2)).map((vid, idx) => (
            <div key={idx} className="group bg-white dark:bg-slate-800 rounded-[2rem] overflow-hidden shadow-sm border border-gray-100 dark:border-slate-700 flex flex-col cursor-pointer transition-transform active:scale-95 hover:shadow-md">
              <div className="w-full aspect-video flex-shrink-0 relative">
                <img src={vid.thumb} alt={vid.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                <span className="absolute bottom-3 right-3 bg-black/70 backdrop-blur-sm text-white text-[13px] md:text-[14px] font-extrabold px-3 py-1.5 rounded-xl z-10 shrink-0 shadow-sm border border-white/10">
                  {vid.length}
                </span>
                <div className="absolute inset-0 bg-black/20 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                  <div className="w-16 h-16 bg-white/30 backdrop-blur-md rounded-full flex items-center justify-center">
                    <Video className="w-8 h-8 text-white fill-white" />
                  </div>
                </div>
              </div>
              <div className="p-5 md:p-6 flex-1 flex flex-col justify-center">
                <p className="text-[17px] md:text-[19px] font-bold text-gray-900 dark:text-white line-clamp-2 leading-relaxed break-keep">
                  {vid.title}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* 3. PDF Manual Download */}
      <div className="mt-4 flex items-center justify-center w-full">
         <button 
           onClick={() => setViewingPdf(true)}
           className="w-full flex items-center justify-center gap-3 px-6 py-6 md:py-8 rounded-[2rem] bg-gray-50 dark:bg-slate-800 border bg-white border-gray-200 dark:border-slate-700 text-[18px] md:text-[20px] font-black text-gray-800 dark:text-gray-100 shadow-sm active:bg-gray-100 hover:bg-gray-100 dark:hover:bg-slate-700/80 transition-all hover:shadow-md active:scale-95 group break-keep flex-wrap"
         >
           <FileText className="h-7 w-7 text-gray-400 group-hover:text-main-deep dark:text-[#4ADE80] transition-colors shrink-0" /> 
           통합 매뉴얼 PDF 다운로드
         </button>
      </div>

      {/* View PDF Mock Modal */}
      {viewingPdf && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 animate-in fade-in">
          <div className="w-full max-w-4xl h-full max-h-[90vh] bg-gray-100 dark:bg-slate-800 rounded-[2rem] shadow-2xl flex flex-col overflow-hidden animate-in zoom-in-95 duration-200">
             <div className="flex justify-between items-center bg-white dark:bg-slate-900 px-6 py-4 border-b border-gray-100 dark:border-slate-700 shrink-0 flex-wrap gap-4">
                <div className="flex items-center gap-3 flex-1 min-w-[200px]">
                  <div className="p-2.5 bg-red-50 dark:bg-red-900/30 text-red-600 dark:text-red-400 rounded-xl shrink-0">
                    <FileText className="h-6 w-6" />
                  </div>
                  <div className="flex flex-col">
                    <h3 className="font-bold text-gray-900 dark:text-white text-[16px] md:text-[18px] break-keep">대동테크_통합_매뉴얼_Ver_2026.pdf</h3>
                    <p className="text-[14px] text-gray-500 font-bold">1.2 MB</p>
                  </div>
                </div>
                <div className="flex gap-2 shrink-0">
                  <button 
                    onClick={() => {
                      alert("다운로드가 시작되었습니다.");
                    }}
                    className="flex shrink-0 items-center gap-2 px-5 py-3 bg-gray-100 hover:bg-gray-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-gray-800 dark:text-gray-200 rounded-xl font-bold transition-colors active:scale-95"
                  >
                    <Download className="w-5 h-5" />
                    <span className="hidden sm:block whitespace-nowrap">다운로드</span>
                  </button>
                  <button 
                    onClick={() => setViewingPdf(false)}
                    className="p-3 bg-gray-100 hover:bg-gray-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-gray-800 dark:text-gray-200 rounded-xl transition-colors active:scale-95 shrink-0 min-w-[48px] min-h-[48px] flex items-center justify-center"
                  >
                    <X className="w-6 h-6 shrink-0" />
                  </button>
                </div>
             </div>
             <div className="flex-1 overflow-y-auto w-full p-4 md:p-8 flex items-center justify-center">
                <div className="w-full max-w-[600px] aspect-[1/1.4] bg-white dark:bg-slate-900 shadow-md flex flex-col items-center justify-center text-center p-8 border border-gray-200 dark:border-slate-700">
                   <h1 className="text-3xl md:text-5xl font-black mb-4 text-main-deep dark:text-[#4ADE80]">DAEDONG TECH</h1>
                   <h2 className="text-xl md:text-2xl font-bold text-gray-600 dark:text-gray-400">통합 매뉴얼 PDF</h2>
                   <p className="mt-8 text-gray-400 font-bold max-w-sm break-keep">[데모 버전] 실제 PDF 파일은 준비 중입니다.</p>
                </div>
             </div>
          </div>
        </div>
      )}

      {/* Call Confirm Modal */}
      {showCallConfirm && (
        <div className="fixed inset-0 z-[120] bg-black/40 flex items-center justify-center p-4 animate-in fade-in duration-200">
          <div className="bg-white dark:bg-slate-800 w-full max-w-sm rounded-[2rem] shadow-xl p-6 flex flex-col items-center text-center border border-gray-100 dark:border-slate-700 relative">
            <div className="w-16 h-16 bg-blue-50 dark:bg-slate-700/50 rounded-full flex items-center justify-center mb-4 shrink-0">
              <Phone className="w-8 h-8 text-blue-500 fill-blue-500 shrink-0" />
            </div>
            <h3 className="text-[20px] font-extrabold text-gray-900 dark:text-white mb-2 break-keep">고객센터 통화 연결</h3>
            <p className="text-gray-600 dark:text-gray-400 font-bold mb-8 leading-relaxed text-[16px] break-keep w-full">
              고객센터(053-852-2603)로<br/>전화를 연결하시겠습니까?
            </p>
            <div className="flex gap-3 w-full mt-auto flex-wrap sm:flex-nowrap">
              <button 
                onClick={() => setShowCallConfirm(false)}
                className="flex-1 py-4 bg-gray-100 dark:bg-slate-700 text-gray-700 dark:text-gray-300 rounded-2xl font-extrabold text-[17px] active:scale-95 transition-transform min-h-[56px] break-keep"
              >
                취소
              </button>
              <a 
                href="tel:053-852-2603"
                onClick={() => setShowCallConfirm(false)}
                className="flex-1 py-4 bg-blue-500 text-white rounded-2xl font-extrabold text-[17px] shadow-md hover:bg-blue-600 active:scale-95 transition-transform flex items-center justify-center min-h-[56px] break-keep"
              >
                전화걸기
              </a>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

