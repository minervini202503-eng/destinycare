
import React, { useState, useMemo } from 'react';
import { parseSajuText, parseFateFlowOnly } from './services/parserService';
import { CoverPage, IntroPage, SajuChartPage, EnergyBalancePage, TenGodsDistributionPage, TableOfContents, SectionTitlePage, ContentPage, FateFlowPage } from './components/BookPages';
import { Sparkles, Edit2, Loader2, Download, X, Plus } from 'lucide-react';
import html2canvas from 'html2canvas';
import jsPDF from 'jspdf';
import { SajuData, DEFAULT_CHAPTERS } from './types';

// 텍스트를 페이지별로 나누는 유틸리티 (줄 수 기반)
const splitContentIntoPages = (text: string): string[] => {
  if (!text || !text.trim()) return ["분석 내용을 생성하거나 입력해주세요."];
  
  const pages: string[] = [];
  const paragraphs = text.split('\n');
  
  const CHARS_PER_LINE = 45;
  const MAX_LINES_PER_PAGE = 32;

  let currentPageText: string[] = [];
  let currentLines = 0;

  paragraphs.forEach((para, idx) => {
    // 해당 문단이 차지할 줄 수 계산 (최소 1줄)
    const paraLines = para.trim().length === 0 ? 1 : Math.ceil(para.length / CHARS_PER_LINE);

    // 현재 문단을 넣었을 때 한도를 초과하면 페이지 분리
    if (currentLines + paraLines > MAX_LINES_PER_PAGE && currentPageText.length > 0) {
      pages.push(currentPageText.join('\n'));
      currentPageText = [para];
      currentLines = paraLines;
    } else {
      currentPageText.push(para);
      currentLines += paraLines;
    }

    // 마지막 요소 처리
    if (idx === paragraphs.length - 1) {
      pages.push(currentPageText.join('\n'));
    }
  });

  return pages.length > 0 ? pages : ["내용이 없습니다."];
};

const App: React.FC = () => {
  const [manualText, setManualText] = useState('');
  const [fateFlowText, setFateFlowText] = useState('');
  const [sajuData, setSajuData] = useState<SajuData>({ name: '홍길동', birthDate: '1990-01-01', gender: 'male', chapters: DEFAULT_CHAPTERS });
  const [activeTab, setActiveTab] = useState<'form' | 'preview'>('form');
  const [isDownloading, setIsDownloading] = useState(false);

  // 목차를 위한 페이지 맵 계산
  const chapterPageMap = useMemo(() => {
    let currentPage = 7; // 커버, 인트로, 원국, 균형, 십신, 목차 다음
    const map = new Map<number, number>();
    sajuData.chapters.filter(ch => ch.active !== false).forEach(ch => {
      map.set(ch.id, currentPage);
      const pages = splitContentIntoPages(ch.content);
      // 제목 페이지 + 본문 페이지들 + (7번 챕터인 경우) 운명의 흐름 페이지
      const extraPages = ch.id === 7 ? 2 : 1; 
      currentPage += (pages.length + extraPages);
    });
    return map;
  }, [sajuData.chapters]);

  const handleManualParse = () => {
    if (!manualText.trim()) return alert("데이터를 입력해주세요.");
    try {
      const parsed = parseSajuText(manualText);
      setSajuData({ 
        name: parsed.name, 
        birthDate: parsed.chartData.solarDate, 
        gender: parsed.gender, 
        chapters: DEFAULT_CHAPTERS.map(ch => ({...ch, content: ""})),
        chartData: parsed.chartData 
      });
      setFateFlowText(manualText); // 초기 흐름 텍스트 설정
      setActiveTab('preview');
    } catch (err) { 
      console.error(err);
      alert("데이터 파싱 실패. 형식에 맞게 입력되었는지 확인해주세요."); 
    }
  };

  const handleChapterEdit = (id: number, content: string) => {
    setSajuData(prev => ({ ...prev, chapters: prev.chapters.map(ch => ch.id === id ? { ...ch, content } : ch) }));
  };

  const handleFateFlowUpdate = (text: string) => {
    setFateFlowText(text);
    const parsedFlow = parseFateFlowOnly(text);
    setSajuData(prev => ({
      ...prev,
      chartData: prev.chartData ? { ...prev.chartData, fateFlow: parsedFlow } : undefined
    }));
  };

  const handleToggleChapter = (id: number) => {
    setSajuData(prev => ({ ...prev, chapters: prev.chapters.map(ch => ch.id === id ? { ...ch, active: ch.active === false ? true : false } : ch) }));
  };

  const downloadPDF = async () => {
    setIsDownloading(true);
    const container = document.getElementById('print-container');
    if (!container) return;
    try {
      const pdf = new jsPDF({
        orientation: 'p',
        unit: 'mm',
        format: 'a4',
        compress: true 
      });
      
      const pages = Array.from(container.children);
      for (let i = 0; i < pages.length; i++) {
        const canvas = await html2canvas(pages[i] as HTMLElement, { 
            scale: 2, 
            useCORS: true, 
            backgroundColor: '#FDFBF7',
            logging: false,
            imageTimeout: 0,
            removeContainer: true
        });
        
        if (i > 0) pdf.addPage();
        
        const imgData = canvas.toDataURL('image/jpeg', 0.8);
        pdf.addImage(imgData, 'JPEG', 0, 0, 210, 297, undefined, 'FAST');
      }
      pdf.save(`${sajuData.name}_심층사주분석.pdf`);
    } catch (e) { 
      console.error(e);
      alert("저장 중 오류가 발생했습니다."); 
    } finally { 
      setIsDownloading(false); 
    }
  };

  const activeChapters = sajuData.chapters.filter(ch => ch.active !== false);

  const renderBookPages = (data: SajuData, activeCh: typeof activeChapters) => (
    <>
      <CoverPage data={data} />
      <IntroPage data={data} />
      {data.chartData && <SajuChartPage data={data} />}
      <EnergyBalancePage data={data} />
      <TenGodsDistributionPage data={data} />
      <TableOfContents data={data} pageMap={chapterPageMap} />
      {activeCh.map((ch, idx) => {
         const pages = splitContentIntoPages(ch.content);
         return (
           <React.Fragment key={ch.id}>
             <SectionTitlePage chapter={ch} index={idx} />
             {/* 7번 챕터(귀인) 앞에 운명의 흐름 페이지 삽입 */}
             {ch.id === 7 && data.chartData?.fateFlow && <FateFlowPage data={data} />}
             {pages.map((pageText, pIdx) => (
               <ContentPage key={`${ch.id}-p${pIdx}`} chapter={ch} data={data} index={idx} pageIndex={pIdx} totalPages={pages.length} contentOverride={pageText} />
             ))}
           </React.Fragment>
         );
      })}
    </>
  );

  return (
    <div className="min-h-screen bg-[#EAE5D9] pb-20 font-serif">
      <nav className="bg-[#3E3E3E] text-[#E8DCC4] p-4 sticky top-0 z-50 flex justify-between items-center shadow-lg">
        <span className="text-2xl font-bold tracking-tighter">운명케어연구소</span>
        <div className="flex gap-2 text-sm">
          <button onClick={() => setActiveTab('form')} className={`px-4 py-2 rounded transition ${activeTab === 'form' ? 'bg-[#D4AF37] text-black font-bold' : 'hover:bg-gray-700'}`}>1. 정보입력</button>
          <button onClick={() => setActiveTab('preview')} className={`px-4 py-2 rounded transition ${activeTab === 'preview' ? 'bg-[#D4AF37] text-black font-bold' : 'hover:bg-gray-700'}`}>2. 분석지 확인</button>
        </div>
      </nav>

      <main className="max-w-7xl mx-auto mt-8 px-4">
        {activeTab === 'form' ? (
          <div className="max-w-4xl mx-auto space-y-8">
             <div className="bg-white p-8 rounded-xl shadow-xl border-2 border-[#D4AF37]">
               <div className="mb-6">
                 <h2 className="text-2xl font-bold text-[#3E3E3E] mb-2">사주 분석 데이터 입력</h2>
                 <p className="text-gray-500">분석된 사주 텍스트 데이터를 아래에 붙여넣어 주세요.</p>
               </div>
               <textarea 
                  className="w-full h-96 border-2 border-[#F0E6D2] p-6 rounded-lg bg-gray-50 mb-6 focus:border-[#D4AF37] outline-none transition text-lg" 
                  value={manualText} 
                  onChange={(e) => setManualText(e.target.value)} 
                  placeholder="이름 (성별)&#10;양력 0000년 0월 0일&#10;음력 0000년 0월 0일&#10;...분석 데이터를 입력하세요" 
               />
               <button onClick={handleManualParse} className="w-full bg-[#3E3E3E] text-[#D4AF37] py-6 rounded-lg font-bold text-2xl hover:bg-black transition flex items-center justify-center gap-3 shadow-lg active:scale-[0.98]">
                  <Sparkles /> 리포트 생성하기
               </button>
             </div>
          </div>
        ) : (
          <div className="flex flex-col lg:flex-row gap-8">
            <div className="w-full lg:w-[380px] bg-white rounded-lg shadow-xl h-[80vh] overflow-y-auto p-5 sticky top-24 no-scrollbar border border-gray-100 flex flex-col">
              <h3 className="font-bold text-lg mb-6 text-[#8B7E66] border-b pb-3 flex items-center gap-2">
                <Edit2 size={20} /> 분석 챕터 구성 및 편집
              </h3>
              <div className="space-y-5 flex-1 overflow-y-auto no-scrollbar pr-1">
                {sajuData.chapters.map(ch => (
                  <React.Fragment key={ch.id}>
                    {/* 7장(귀인) 직전에 운명 흐름 데이터 입력칸 삽입 */}
                    {ch.id === 7 && (
                      <div className="p-4 rounded-lg border-2 border-red-200 bg-red-50/30 mb-5 relative animate-pulse-once">
                        <div className="text-xs font-bold text-red-600 mb-2 flex items-center gap-1">
                          <Sparkles size={14} /> 운명 흐름표 데이터 (시각화 전용)
                        </div>
                        <textarea 
                          className="w-full h-32 text-xs p-3 border border-red-200 rounded-md bg-white focus:ring-1 focus:ring-red-400 outline-none transition no-scrollbar font-sans" 
                          value={fateFlowText} 
                          onChange={(e) => handleFateFlowUpdate(e.target.value)} 
                          placeholder="년주(年)&#10;대표 신살: 화개살, 화개살&#10;상세 신살: 태극귀인... 형식으로 입력"
                        />
                        <div className="text-[10px] text-red-400 mt-1">※ 이 칸의 텍스트가 시각화 차트에 반영됩니다.</div>
                      </div>
                    )}
                    <div className={`p-4 rounded-lg border transition-all relative mb-5 ${ch.active === false ? 'bg-gray-100 opacity-60' : 'bg-[#FAF8F3] border-[#E8DCC4]'}`}>
                      <button 
                          onClick={() => handleToggleChapter(ch.id)} 
                          className={`absolute top-2 right-2 p-1 rounded-full transition ${ch.active === false ? 'text-green-600 hover:bg-green-50' : 'text-gray-400 hover:text-red-500 hover:bg-red-50'}`}
                          title={ch.active === false ? "챕터 추가" : "챕터 제외"}
                      >
                          {ch.active === false ? <Plus size={18} /> : <X size={18} />}
                      </button>
                      <div className="text-xs font-bold text-[#D4AF37] mb-2 pr-6">{ch.title.replace('\n', ' ')}</div>
                      <textarea 
                          disabled={ch.active === false}
                          className="w-full h-28 text-sm p-3 border rounded-md bg-white focus:ring-1 focus:ring-[#D4AF37] outline-none transition no-scrollbar" 
                          value={ch.content} 
                          onChange={(e) => handleChapterEdit(ch.id, e.target.value)} 
                          placeholder="이 챕터의 분석 내용을 입력하세요..."
                      />
                    </div>
                  </React.Fragment>
                ))}
              </div>
            </div>

            <div className="flex-1 flex flex-col items-center gap-8">
              <div className="w-full flex justify-between items-center bg-white p-4 rounded-xl shadow-md border border-gray-100 sticky top-24 z-30">
                <span className="text-sm font-medium text-gray-500">
                    분석지가 준비되었습니다.
                </span>
                <button onClick={downloadPDF} disabled={isDownloading} className="bg-[#D4AF37] text-white px-10 py-3 rounded-full font-bold shadow-lg flex items-center gap-2 hover:bg-[#B5952F] transition active:scale-95">
                    {isDownloading ? <Loader2 className="animate-spin" /> : <Download />} 최적화 PDF 저장
                </button>
              </div>
              
              <div className="scale-[0.45] sm:scale-[0.55] lg:scale-100 origin-top flex flex-col gap-10 items-center pb-20">
                 {renderBookPages(sajuData, activeChapters)}
              </div>
            </div>
          </div>
        )}

        <div id="print-container" className="fixed top-0 left-[-9999px]">
             {renderBookPages(sajuData, activeChapters)}
        </div>
      </main>
    </div>
  );
};

export default App;
