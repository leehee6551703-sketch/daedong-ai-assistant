import { useState } from 'react';
import { ScanFace, Star, Award, ChevronRight } from 'lucide-react';
import { cn } from '../lib/utils';
import { useNavigate } from 'react-router-dom';

export function MyCowCalculator() {
  const navigate = useNavigate();
  const [step, setStep] = useState<1 | 2 | 3 | 4>(1); // 1: input, 2: scanning, 3: result, 4: report
  const [gender, setGender] = useState<'거세우' | '암소' | '수소'>('거세우');

  const handleScan = () => {
    setStep(2);
    setTimeout(() => setStep(3), 3000);
  };

  return (
    <div className="flex flex-col flex-1 bg-gradient-to-b from-gray-50 to-gray-100 dark:from-slate-900 dark:to-slate-900 dark:text-white overflow-y-auto no-scrollbar !pb-[120px]">
      {/* Header Back Button */}
      <div className="p-4 flex items-center gap-2">
        <button onClick={() => navigate(-1)} className="p-1 rounded-full bg-white dark:bg-slate-800 shadow-sm">
          <ChevronRight className="h-5 w-5 rotate-180 text-gray-700" />
        </button>
        <span className="font-bold text-gray-800 dark:text-gray-100">재미로 보는 내 소 감정하기</span>
      </div>

      {step === 1 && (
        <div className="px-5">
          <div className="text-center my-8">
            <h1 className="text-3xl font-black text-gray-900 dark:text-white leading-tight tracking-tight"><span className="text-sm text-main-deep dark:text-[#4ADE80]/60 block mb-1">재미로 보는</span>우리 소의<br/>숨은 가치를 찾아보세요</h1>
            <p className="text-base text-gray-600 dark:text-gray-300 font-medium mt-3">티차저가 축평원 데이터를 기반으로<br/>정밀 감정합니다.</p>
          </div>
          
          <div className="bg-white dark:bg-slate-800 rounded-3xl p-7 shadow-sm border border-gray-200 dark:border-slate-600 space-y-6">
            <div>
              <label className="text-sm font-bold text-gray-600 dark:text-gray-300 mb-2 block">성별</label>
              <div className="flex gap-3">
                <button 
                  onClick={() => setGender('거세우')}
                  className={cn("flex-1 py-4 text-base font-bold rounded-2xl transition-colors", gender === '거세우' ? "border-2 border-main-deep text-main-deep dark:text-[#4ADE80] bg-green-50 shadow-sm" : "border border-gray-300 text-gray-500 dark:text-gray-400 bg-white dark:bg-slate-800 hover:bg-gray-50 dark:bg-slate-800")}>거세우</button>
                <button 
                  onClick={() => setGender('암소')}
                  className={cn("flex-1 py-4 text-base font-bold rounded-2xl transition-colors", gender === '암소' ? "border-2 border-main-deep text-main-deep dark:text-[#4ADE80] bg-green-50 shadow-sm" : "border border-gray-300 text-gray-500 dark:text-gray-400 bg-white dark:bg-slate-800 hover:bg-gray-50 dark:bg-slate-800")}>암소</button>
                <button 
                  onClick={() => setGender('수소')}
                  className={cn("flex-1 py-4 text-base font-bold rounded-2xl transition-colors", gender === '수소' ? "border-2 border-main-deep text-main-deep dark:text-[#4ADE80] bg-green-50 shadow-sm" : "border border-gray-300 text-gray-500 dark:text-gray-400 bg-white dark:bg-slate-800 hover:bg-gray-50 dark:bg-slate-800")}>수소</button>
              </div>
            </div>

            <div>
              <label className="text-sm font-bold text-gray-600 dark:text-gray-300 mb-2 block">월령 (개월)</label>
              <input type="number" defaultValue="28" className="w-full bg-gray-50 dark:bg-slate-800 border border-gray-300 rounded-2xl p-5 text-center text-xl font-black text-gray-900 dark:text-white focus:outline-main-deep focus:ring-2 focus:ring-main-deep/20 transition-all shadow-inner" />
            </div>

            <div>
              <label className="text-sm font-bold text-gray-600 dark:text-gray-300 mb-2 block">현재 체중 (kg)</label>
              <input type="text" inputMode="numeric" onChange={(e) => { e.target.value = Number(e.target.value.replace(/[^0-9]/g, '')).toLocaleString(); }} defaultValue="750" className="w-full bg-gray-50 dark:bg-slate-800 border border-gray-300 rounded-2xl p-5 text-center text-xl font-black text-gray-900 dark:text-white focus:outline-main-deep focus:ring-2 focus:ring-main-deep/20 transition-all shadow-inner" />
            </div>

            <button 
              onClick={handleScan}
              className="w-full mt-4 bg-point-accent text-white font-bold text-xl p-5 rounded-2xl shadow-xl active:scale-95 transition-transform flex items-center justify-center gap-3"
            >
              <ScanFace className="h-6 w-6" />
              무료 감정 시작하기
            </button>
          </div>
        </div>
      )}

      {step === 2 && (
        <div className="flex-1 flex flex-col items-center justify-center -mt-20">
          <div className="relative w-56 h-56 mb-8">
            <div className="absolute inset-0 border-[6px] border-point-accent rounded-full animate-ping opacity-20"></div>
            <div className="absolute inset-2 border-[3px] border-main-deep rounded-full animate-spin border-t-transparent"></div>
            <div className="absolute inset-6 bg-white dark:bg-slate-800 rounded-full shadow-inner flex flex-col items-center justify-center">
               <ScanFace className="h-16 w-16 text-point-accent animate-pulse" />
               <span className="text-sm font-bold mt-3 text-main-deep dark:text-[#4ADE80]">정밀 스캔 중...</span>
            </div>
          </div>
          <h2 className="text-2xl font-black text-gray-900 dark:text-white animate-pulse tracking-tight">티차장 모듈 가동</h2>
          <p className="text-gray-600 dark:text-gray-300 text-base font-medium mt-3">전국 빅데이터와 연산 중입니다</p>
        </div>
      )}

      {step === 3 && (
        <div className="px-5 py-4 animate-in fade-in slide-in-from-bottom-4 duration-500">
          {/* Certificate */}
          <div className="relative bg-white dark:bg-slate-800 rounded-[32px] p-8 shadow-2xl border-4 border-yellow-500/20 overflow-hidden">
            <div className="absolute -top-12 -right-12 text-yellow-100/30">
              <Award className="w-56 h-56" />
            </div>
            
            <div className="text-center mb-8 relative z-10">
              <span className="inline-block bg-yellow-100 text-yellow-800 text-sm font-black px-4 py-1.5 rounded-full mb-4 shadow-sm">
                특A급 슈퍼 대장소 관상
              </span>
              <h2 className="text-5xl font-black text-gray-900 dark:text-white tracking-tighter">12,500,000<span className="text-2xl font-bold text-gray-500 dark:text-gray-400 font-sans ml-1 tracking-normal">원</span></h2>
              <p className="text-base font-bold text-gray-500 dark:text-gray-400 mt-2">예상 출하 최고가</p>
            </div>

            <div className="space-y-5 relative z-10 border-t-2 border-gray-100 dark:border-slate-700 pt-6">
              <div className="flex justify-between items-center text-base">
                <span className="text-gray-600 dark:text-gray-300 font-bold">예상 등급</span>
                <span className="font-black text-gray-900 dark:text-white flex items-center text-2xl tracking-tight">1++ <Star className="h-6 w-6 ml-2 text-yellow-500 fill-yellow-500" /></span>
              </div>
              <div className="flex justify-between items-center text-base">
                <span className="text-gray-600 dark:text-gray-300 font-bold">근내지방도(BMS) 감정</span>
                <span className="font-black text-gray-900 dark:text-white text-2xl tracking-tight">No.8 - 9</span>
              </div>
            </div>

            {/* Simulation ad */}
            <div className="mt-10 bg-sub-deep rounded-3xl p-5 text-white shadow-xl shadow-sub-deep/20">
              <div className="flex justify-between items-start mb-3">
                <h3 className="font-bold text-base leading-snug">대동 TMR 비육 부스터<br/>1개월 추가 급여 시</h3>
                <span className="bg-point-accent px-3 py-1.5 rounded-lg text-sm font-black font-mono shadow-sm">+120만원 상승</span>
              </div>
              <button 
                onClick={() => setStep(4)}
                className="w-full mt-4 bg-white dark:bg-slate-800/10 hover:bg-white dark:bg-slate-800/20 transition-colors rounded-xl py-3 text-sm font-bold flex items-center justify-center gap-2"
              >
                시뮬레이터 리포트 전체보기 <ChevronRight className="h-4 w-4" />
              </button>
            </div>
          </div>
          
          <button 
            onClick={() => setStep(1)}
            className="w-full mt-8 py-4 text-gray-500 dark:text-gray-400 font-bold text-base active:bg-gray-200 rounded-full transition-colors"
          >
            다시 계산하기
          </button>
        </div>
      )}

      {step === 4 && (
        <div className="px-5 py-4 animate-in fade-in slide-in-from-right-4 duration-500">
          <div className="bg-red-50 text-red-600 p-4 rounded-2xl mb-6 font-bold text-center border border-red-100 shadow-sm text-[15px]">
            재미로 보는 내 소 계산기는 정확한 계산이 아닙니다.
          </div>
          
          <div className="bg-white dark:bg-slate-800 rounded-3xl p-7 shadow-[0_8px_30px_rgb(0,0,0,0.04)] border border-gray-100 dark:border-slate-700 space-y-6">
            <h3 className="text-xl font-black text-gray-900 dark:text-white tracking-tight flex items-center gap-2">
              <ScanFace className="h-6 w-6 text-main-deep dark:text-[#4ADE80]" /> 상세 시뮬레이터 리포트
            </h3>
            
            <div className="space-y-2">
              <div className="flex justify-between items-center py-3 border-b border-gray-100 dark:border-slate-700">
                <span className="text-gray-500 dark:text-gray-400 font-bold">감정 대상</span>
                <span className="text-gray-900 dark:text-white font-black">{gender} / 28개월령</span>
              </div>
              <div className="flex justify-between items-center py-3 border-b border-gray-100 dark:border-slate-700">
                <span className="text-gray-500 dark:text-gray-400 font-bold">감정 도체중</span>
                <span className="text-gray-900 dark:text-white font-black">465kg <span className="text-gray-400 font-bold text-sm ml-1">(지육율 62%)</span></span>
              </div>
              <div className="flex justify-between items-center py-3 border-b border-gray-100 dark:border-slate-700">
                <span className="text-gray-500 dark:text-gray-400 font-bold">근내지방도 등급 상향 확률</span>
                <span className="text-green-600 dark:text-[#4ADE80] font-black text-lg">78%</span>
              </div>
              <div className="flex justify-between items-center py-3 border-b border-gray-100 dark:border-slate-700">
                <span className="text-gray-500 dark:text-gray-400 font-bold">권장 추가 비육 기간</span>
                <span className="text-gray-900 dark:text-white font-black text-lg">30일 ~ 45일</span>
              </div>
            </div>

            <div className="bg-slate-50 dark:bg-slate-900 p-5 rounded-2xl border border-slate-100 mt-6 relative overflow-hidden">
              <div className="absolute top-0 right-0 p-3 opacity-5 pointer-events-none">
                 <ScanFace className="w-16 h-16" />
              </div>
              <h4 className="font-bold text-gray-900 dark:text-white mb-2 relative z-10 flex items-center gap-2">💡 티차장의 인사이트</h4>
              <p className="text-gray-600 dark:text-gray-300 text-[15px] leading-relaxed font-medium relative z-10">
                현재 성장 궤적을 고려할 때, 비육 후기용 특별 배합사료(TMR 비육 부스터)를 1개월 추가 급여하면 도체중 증가 및 마블링 스코어 상승으로 최대 120만원의 추가 수익이 창출될 것으로 기대되소!
              </p>
            </div>
          </div>

          <button 
            onClick={() => setStep(3)}
            className="w-full mt-8 py-4 text-gray-500 dark:text-gray-400 font-bold text-base active:bg-gray-200 rounded-full transition-colors flex items-center justify-center gap-2"
          >
            <ChevronRight className="h-4 w-4 rotate-180" /> 감정 결과로 돌아가기
          </button>
        </div>
      )}
    </div>
  );
}
