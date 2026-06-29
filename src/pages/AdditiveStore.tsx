import { ShoppingCart, Check, Info, Phone, X, ChevronRight } from 'lucide-react';
import { useState } from 'react';
import { cn } from '../lib/utils';

interface Product {
  id: string;
  name: string;
  desc: string;
  price: number;
  label: string;
  features: string[];
}

const PRODUCTS: Product[] = [
  {
    id: 'bio-call',
    name: '바이오콜',
    desc: '반추위 맞춤형 고농축 생균제',
    price: 45000,
    label: 'BEST SELLER',
    features: ['사료 효율성 15% 개선 입증', '유해균 억제 및 장내 환경 개선']
  },
  {
    id: 'bbco-yeast',
    name: '비비코 효모왕',
    desc: '소화촉진 및 식욕증진 특화 효모',
    price: 52000,
    label: 'NEW',
    features: ['반추위 발효 안정화', '조사료 섭취량 증가']
  },
  {
    id: 'bbco-pro',
    name: '비비코 프로',
    desc: '면역력 강화 프리미엄 첨가제',
    price: 68000,
    label: 'PREMIUM',
    features: ['세포 면역 활성화', '질병 저항력 극대화']
  },
  {
    id: 'bbco-vita',
    name: '비비코 비타왕',
    desc: '성장 촉진 종합 비타민 미네랄',
    price: 35000,
    label: 'HOT',
    features: ['필수 영양소 완벽 공급', '번식 및 성장 성적 향상']
  },
  {
    id: 'compost-call',
    name: '부숙콜',
    desc: '축사 환경/악취 개선용 부숙제',
    price: 28000,
    label: 'ECO',
    features: ['퇴비 부숙도 증명 완벽 대비', '축사 내 암모니아 가스 저감']
  }
];

export function AdditiveStore() {
  const [showCallModal, setShowCallModal] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);

  return (
    <div className="flex flex-col flex-1 bg-white dark:bg-[#111827] overflow-y-auto no-scrollbar pb-[100px]">
      
      {/* Scrollable Banner / Carousel area */}
      <div className="flex overflow-x-auto snap-x snap-mandatory no-scrollbar bg-gradient-to-br from-green-600 to-main-deep">
        {PRODUCTS.map((prod, idx) => (
          <div key={idx} className="min-w-[100vw] sm:min-w-full snap-start shrink-0 p-8 text-white text-center pb-24 relative overflow-hidden flex flex-col items-center justify-center">
            <div className="absolute top-0 right-0 w-80 h-80 bg-white dark:bg-slate-800 opacity-5 rounded-full blur-3xl -mr-20 -mt-10 pointer-events-none"></div>
            <div className="absolute font-black text-8xl text-white/5 -rotate-12 right-0 bottom-10 select-none tracking-tighter mix-blend-overlay pointer-events-none">{prod.name.split(' ')[0]}</div>
            <h1 className="text-4xl font-black relative z-10 tracking-tight leading-tight">{prod.name}</h1>
            <p className="text-base font-bold mt-3 opacity-90 relative z-10 bg-black/20 px-4 py-1.5 rounded-full backdrop-blur-sm">{prod.desc}</p>
          </div>
        ))}
      </div>

      <div className="px-5 -mt-12 relative z-20 space-y-6">
        
        {/* Products List */}
        <div className="space-y-4">
          <div className="flex items-center justify-between mb-2 px-1">
             <h3 className="font-extrabold text-lg text-gray-900 dark:text-white">전체 상품 라인업</h3>
          </div>
          {PRODUCTS.map((prod) => (
            <div key={prod.id} className="bg-white dark:bg-slate-800 rounded-3xl shadow-sm border border-gray-100 dark:border-slate-700/60 p-6 sm:p-8 pt-6 sm:pt-8 min-h-[150px] h-auto flex flex-col sm:flex-row gap-5 relative overflow-hidden group cursor-pointer active:scale-[0.98] transition-transform">
              <div className="w-full sm:w-32 h-36 sm:h-40 bg-gray-50 dark:bg-slate-900/50 rounded-2xl flex items-center justify-center shrink-0 border border-gray-200 dark:border-slate-700 overflow-hidden">
                 <div className="w-16 h-20 sm:w-20 sm:h-28 bg-gradient-to-b from-green-400 to-main-deep rounded-xl shadow-inner flex items-center justify-center text-xs sm:text-sm font-black text-white px-2 text-center leading-tight tracking-tight transform group-hover:scale-105 transition-transform duration-300">
                   {prod.name.replace(' ', '<br/>')}
                 </div>
              </div>
              <div className="flex flex-col flex-1 min-w-0">
                <div className="w-full">
                   <div className="flex items-center justify-between gap-2 mb-2">
                     <span className="text-[11px] sm:text-xs font-black text-main-deep dark:text-[#4ADE80] bg-green-100 dark:bg-green-900/40 px-2.5 py-0.5 rounded shrink-0">{prod.label}</span>
                   </div>
                  <h2 className="text-[18px] sm:text-[20px] font-extrabold text-gray-900 dark:text-white leading-tight break-keep">{prod.name}</h2>
                  <p className="text-[13px] sm:text-[14px] text-gray-500 dark:text-gray-400 mt-1 line-clamp-2">{prod.desc}</p>
                </div>
                <div className="text-[20px] sm:text-[22px] font-black text-gray-900 dark:text-white mt-1 tracking-tight flex items-end">
                  {prod.price.toLocaleString()}<span className="text-sm font-bold text-gray-500 dark:text-gray-400 ml-1 mb-0.5">원</span>
                </div>
                {/* 하단 일렬 정렬을 위한 mt-auto 적용 버튼 컨테이너 */}
                <div className="mt-auto pt-4 flex gap-2 w-full">
                  <button onClick={(e) => { e.stopPropagation(); setShowCallModal(true); }} className="flex-1 py-3.5 bg-gray-100/80 dark:bg-slate-700/80 hover:bg-gray-200 dark:hover:bg-slate-600 text-gray-600 dark:text-gray-200 rounded-xl font-bold text-[14px] sm:text-[15px] transition-colors flex items-center justify-center gap-1.5 focus:outline-none">
                     <Phone className="w-4 h-4" /> 제품 상담
                  </button>
                  <button onClick={(e) => { e.stopPropagation(); setSelectedProduct(prod); }} className="flex-1 py-3.5 bg-main-deep hover:bg-main-deep/90 text-white rounded-xl font-bold text-[14px] sm:text-[15px] shadow-sm transition-colors focus:outline-none">
                     상세 보기
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>

      </div>

      {/* Floating Action Bar */}
      <div className="fixed bottom-[80px] md:bottom-auto md:top-24 right-0 md:right-8 md:max-w-[320px] md:w-full w-full bg-white/90 dark:bg-[#111827]/90 backdrop-blur-xl border-t md:border border-gray-200/50 dark:border-slate-700/50 p-4 md:rounded-3xl flex gap-3 shadow-[0_-10px_20px_-10px_rgba(0,0,0,0.05)] md:shadow-2xl z-40">
        <button 
          onClick={() => setShowCallModal(true)}
          className="flex-1 bg-white dark:bg-slate-800 border-2 border-main-deep text-main-deep dark:text-[#4ADE80] py-3.5 sm:py-4 rounded-2xl font-extrabold text-[15px] sm:text-base shadow-sm active:bg-gray-50 dark:active:bg-slate-700 transition-colors flex items-center justify-center gap-2"
        >
          <Phone className="w-4 h-4 sm:w-5 sm:h-5" /> 제품 상담
        </button>
      </div>

      {/* Product Details Modal */}
      {selectedProduct && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={() => setSelectedProduct(null)} />
          <div className="bg-white dark:bg-slate-800 rounded-[2rem] shadow-2xl p-6 sm:p-8 w-full max-w-md max-h-[85vh] overflow-y-auto no-scrollbar relative z-10 animate-in zoom-in-95 duration-200">
            <button onClick={() => setSelectedProduct(null)} className="absolute top-4 right-4 text-gray-400 hover:text-gray-600 dark:hover:text-gray-200 w-12 h-12 flex items-center justify-center rounded-xl bg-gray-50 dark:bg-slate-700/50 active:scale-95 transition-transform">
              <X className="w-6 h-6" />
            </button>
            <div className="flex flex-col mb-4 pt-2">
              <span className="text-xs font-black text-main-deep dark:text-[#4ADE80] bg-green-100 dark:bg-green-900/40 dark:text-[#4ADE80] px-3 py-1 rounded inline-block w-fit mb-3">{selectedProduct.label}</span>
              <h3 className="text-2xl font-black text-gray-900 dark:text-white leading-tight mb-2">{selectedProduct.name}</h3>
              <p className="text-base text-gray-500 dark:text-gray-400 font-bold">{selectedProduct.desc}</p>
            </div>
            
            <div className="bg-gray-50 dark:bg-slate-900/50 rounded-2xl p-5 mb-6 border border-gray-100 dark:border-slate-700">
               <h4 className="font-extrabold text-gray-900 dark:text-white mb-3 flex items-center gap-2"><Check className="w-5 h-5 text-main-deep dark:text-[#4ADE80] stroke-[3px]" /> 특장점</h4>
               <ul className="space-y-3">
                 {selectedProduct.features.map((feat, i) => (
                   <li key={i} className="flex gap-2 text-gray-700 dark:text-gray-300 font-bold text-sm sm:text-base leading-relaxed break-keep">
                     <span className="text-main-deep dark:text-[#4ADE80] mt-1 shrink-0">•</span> {feat}
                   </li>
                 ))}
               </ul>
            </div>
            
            <div className="text-right border-t border-gray-100 dark:border-slate-700 pt-5">
              <div className="text-sm font-bold text-gray-400 mb-1">판매가 (VAT 포함)</div>
              <div className="text-3xl font-black text-gray-900 dark:text-white tracking-tight">
                {selectedProduct.price.toLocaleString()}<span className="text-lg font-bold text-gray-500 ml-1">원</span>
              </div>
            </div>
            
            <button 
              onClick={() => { setSelectedProduct(null); setShowCallModal(true); }}
              className="w-full mt-6 bg-main-deep text-white rounded-2xl py-4 font-bold text-lg active:scale-[0.98] transition-transform shadow-lg flex items-center justify-center gap-2"
            >
              <Phone className="w-5 h-5" /> 이 제품 상담하기
            </button>
          </div>
        </div>
      )}

      {/* Call Confirmation Modal */}
      {showCallModal && (
        <div className="fixed inset-0 z-[110] flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={() => setShowCallModal(false)} />
          <div className="bg-white dark:bg-slate-800 rounded-[2rem] shadow-2xl p-6 sm:p-8 w-[90%] max-w-[340px] relative z-10 animate-in zoom-in-95 duration-200">
            <div className="flex flex-col items-center text-center">
               <div className="w-16 h-16 bg-green-100 dark:bg-green-900/30 rounded-full flex items-center justify-center mb-5">
                 <Phone className="w-8 h-8 text-main-deep dark:text-[#4ADE80]" />
               </div>
               <h3 className="text-xl font-black text-gray-900 dark:text-white mb-2 tracking-tight">전화 상담 연결</h3>
               <p className="text-[15px] font-bold text-gray-600 dark:text-gray-300 mb-6 break-keep leading-relaxed text-center px-2">대동테크 고객센터(053-852-2603)로<br/>제품 상담 전화를 연결하시겠습니까?</p>
               <div className="flex gap-3 w-full">
                 <button onClick={() => setShowCallModal(false)} className="flex-1 min-h-[52px] bg-gray-100 dark:bg-slate-700 text-gray-700 dark:text-gray-300 rounded-xl font-bold text-base active:scale-95 transition-transform">
                   취소
                 </button>
                 <a href="tel:053-852-2603" onClick={() => setShowCallModal(false)} className="flex-1 min-h-[52px] bg-main-deep text-white rounded-xl font-bold text-base active:scale-95 transition-transform flex items-center justify-center">
                   전화걸기
                 </a>
               </div>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}
