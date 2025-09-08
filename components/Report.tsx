import React, { useRef, useState } from 'react';
import type { StrategyReport } from '../types';
import { StarIcon, MagnifyingGlassIcon, LightBulbIcon, WrenchScrewdriverIcon, FlagIcon, ShieldExclamationIcon, CheckCircleIcon, BriefcaseIcon } from './icons';

interface ReportProps {
  report: StrategyReport;
  businessName: string;
  logoUrl?: string;
  onBack: () => void;
}

declare const jspdf: any;
declare const html2canvas: any;

// Helper to manage dynamic script loading
const scriptPromises: { [src:string]: Promise<void> } = {};
const loadScript = (src: string): Promise<void> => {
  if (!scriptPromises[src]) {
      scriptPromises[src] = new Promise((resolve, reject) => {
        const script = document.createElement('script');
        script.src = src;
        script.async = true;
        script.onload = () => resolve();
        script.onerror = () => {
          delete scriptPromises[src];
          reject(new Error(`Failed to load a required library: ${src}. Please check your connection.`));
        };
        document.body.appendChild(script);
      });
  }
  return scriptPromises[src];
};


export const Report: React.FC<ReportProps> = ({ report, businessName, logoUrl, onBack }) => {
  const reportContentRef = useRef<HTMLDivElement>(null);
  const [logoError, setLogoError] = useState(false);
  const [isDownloadingPdf, setIsDownloadingPdf] = useState(false);
  const [pdfProgress, setPdfProgress] = useState<{ stage: string; percentage: number } | null>(null);
  
  /**
   * Generates a professional, "ebook-quality" PDF using a hybrid rendering approach.
   * - VISUAL ELEMENTS (like headers with icons) are rendered to a canvas using html2canvas
   *   to preserve their exact styling.
   * - TEXT CONTENT (paragraphs, card content) is rendered directly to the PDF using jsPDF's
   *   native text engine, which provides flawless, automatic text wrapping.
   * - STRUCTURE: Each major section begins on a new page for a clean, chapter-like feel.
   * This combination ensures visual fidelity, 100% content integrity, and a professional layout.
   */
  const handleDownloadPdf = async () => {
    const reportElement = reportContentRef.current;
    if (!reportElement || isDownloadingPdf) return;

    setIsDownloadingPdf(true);
    setPdfProgress({ stage: 'Initializing PDF engine...', percentage: 0 });

    const clone = reportElement.cloneNode(true) as HTMLElement;
    clone.id = "report-clone-for-pdf";
    clone.style.position = 'absolute';
    clone.style.left = '-9999px';
    clone.style.top = '0';
    clone.style.width = `${reportElement.offsetWidth}px`; 
    document.body.appendChild(clone);
    document.body.classList.add('pdf-export-active');

    try {
        setPdfProgress({ stage: 'Loading required libraries...', percentage: 5 });
        await Promise.all([
            loadScript('https://cdnjs.cloudflare.com/ajax/libs/html2canvas/1.4.1/html2canvas.min.js'),
            loadScript('https://cdnjs.cloudflare.com/ajax/libs/jspdf/2.5.1/jspdf.umd.min.js')
        ]);
        
        if (typeof jspdf === 'undefined' || typeof jspdf.jsPDF === 'undefined' || typeof html2canvas === 'undefined') {
            throw new Error('A required PDF generation library did not initialize correctly.');
        }

        const { jsPDF } = jspdf;
        const doc = new jsPDF('p', 'pt', 'a4');
        const pdfWidth = doc.internal.pageSize.getWidth();
        const pdfHeight = doc.internal.pageSize.getHeight();
        const margin = 50;
        const contentWidth = pdfWidth - margin * 2;
        const tocEntries: { title: string; page: number }[] = [];

        // --- PDF Generation Helpers ---
        const cursor = { y: margin };

        const checkPageBreak = (neededHeight: number) => {
            if (cursor.y + neededHeight > pdfHeight - margin) {
                doc.addPage();
                cursor.y = margin;
            }
        };

        const addCanvasImage = async (element: HTMLElement) => {
            const canvas = await html2canvas(element, { scale: 2, useCORS: true, logging: false });
            if (canvas.width === 0 || canvas.height === 0) return;

            const elementHeight = (canvas.height * contentWidth) / canvas.width;
            checkPageBreak(elementHeight);
            doc.addImage(canvas.toDataURL('image/png'), 'PNG', margin, cursor.y, contentWidth, elementHeight);
            cursor.y += elementHeight;
        };
        
        const addFlowingText = (text: string, options: { size?: number; style?: string; color?: string | number[], isCentered?: boolean, family?: string }) => {
            const { size = 10, style = 'normal', color = '#475569', isCentered = false, family = 'Helvetica' } = options;
            doc.setFontSize(size);
            doc.setFont(family, style);
            doc.setTextColor(Array.isArray(color) ? color[0] : color);
            
            const lines = doc.splitTextToSize(text, contentWidth);
            const lineHeight = (doc.getLineHeight() / doc.internal.scaleFactor) * 1.1;

            lines.forEach((line: string) => {
                checkPageBreak(lineHeight);
                const xPos = isCentered ? pdfWidth / 2 : margin;
                doc.text(line, xPos, cursor.y, { align: isCentered ? 'center' : 'left' });
                cursor.y += lineHeight;
            });
        };

        // --- 1. Cover Page ---
        setPdfProgress({ stage: 'Designing the cover page...', percentage: 15 });
        const coverPage = clone.querySelector('.cover-page') as HTMLElement;
        if (!coverPage) throw new Error("Report content is missing the cover page.");
        const coverCanvas = await html2canvas(coverPage, { scale: 2, useCORS: true, logging: false });
        doc.addImage(coverCanvas.toDataURL('image/png'), 'PNG', 0, 0, pdfWidth, pdfHeight);

        // --- 2. Table of Contents (Placeholder) ---
        doc.addPage();
        const tocPageNumber = doc.internal.getNumberOfPages();
        
        // --- 3. Main Content - Hybrid Rendering ---
        let isFirstSection = true;
        const sections = Array.from(clone.querySelectorAll('.report-content-body > section'));
        const totalSections = sections.length;
        const progressPerSection = 70 / totalSections; // Allocate 70% of progress to sections
        const baseProgress = 20;

        for (const [index, section] of sections.entries()) {
            const sectionTitle = section.querySelector('h3')?.textContent || 'section';
            setPdfProgress({
                stage: `Adding section: ${sectionTitle}...`,
                percentage: Math.round(baseProgress + (index * progressPerSection)),
            });

            if (!isFirstSection) {
                doc.addPage();
            } else {
                doc.addPage();
                isFirstSection = false;
            }
            cursor.y = margin;

            const header = section.querySelector('h3');
            if (!header) continue;

            tocEntries.push({ title: header.textContent || '', page: doc.internal.getNumberOfPages() });
            
            await addCanvasImage(header);
            cursor.y += 20;
            
            // --- NEW: Targeted Content Processing Logic ---
            const contentContainer = section.querySelector('.px-8');
            if(!contentContainer) continue;

            // Handle simple paragraph sections
            const paragraph = contentContainer.querySelector('p.report-p');
            if (paragraph) {
                addFlowingText(paragraph.textContent || '', { size: 11, family: 'Times' });
            }

            // Handle SWOT grid
            const swotGrid = contentContainer.querySelector('.grid.md\\:grid-cols-3');
            if (swotGrid) {
                 for (const card of Array.from(swotGrid.children)) {
                    const h4 = card.querySelector('h4');
                    const p = card.querySelector('p');
                    if(h4 && p) {
                         addFlowingText(h4.textContent || '', { size: 12, style: 'bold', color: '#1e3a8a' });
                         cursor.y += 5;
                         addFlowingText(p.textContent || '', { size: 10 });
                         cursor.y += 25;
                    }
                 }
            }

            // Handle detailed cards (Opportunities, Tools)
            const detailedCardsContainer = contentContainer.querySelector('.space-y-6, .grid.md\\:grid-cols-2');
            if(detailedCardsContainer) {
                for (const card of Array.from(detailedCardsContainer.children)) {
                    checkPageBreak(60); 
                    const h4 = card.querySelector('h4');
                    const p = card.querySelector('p'); // For Recommended Tools
                    const detailGrid = card.querySelector('.grid.md\\:grid-cols-3'); // For AI Opps

                    if(h4) {
                        addFlowingText(h4.textContent || '', { size: 12, style: 'bold', color: '#1e3a8a' });
                        cursor.y += 5;
                    }
                    if(p) { // Tool justification
                       addFlowingText(p.textContent || '', { size: 10 });
                    }
                    if(detailGrid) { // AI Opps details
                        const details = Array.from(detailGrid.children);
                        for(const detail of details){
                             addFlowingText(detail.textContent || '', { size: 10 });
                             cursor.y += 5;
                        }
                    }
                    cursor.y += 25;
                }
            }
            
            // Handle timeline
            const timeline = contentContainer.querySelector('.timeline');
            if (timeline) {
                for (const item of Array.from(timeline.querySelectorAll('.timeline-item'))) {
                    checkPageBreak(100);
                    const h4 = item.querySelector('h4');
                    const lists = item.querySelectorAll('ul');
                    if (h4) {
                        addFlowingText(h4.textContent || '', { size: 14, style: 'bold', color: '#86198f' });
                        cursor.y += 10;
                    }
                    if(lists.length > 0) {
                        const actions = Array.from(lists[0].querySelectorAll('li'));
                        const goals = Array.from(lists[1].querySelectorAll('li'));
                        
                        addFlowingText('Actions:', { size: 11, style: 'bold' });
                        actions.forEach(li => {
                            addFlowingText(`• ${li.textContent || ''}`, { size: 10 });
                            cursor.y += 2;
                        });
                        cursor.y += 15;

                        addFlowingText('Goals:', { size: 11, style: 'bold' });
                        goals.forEach(li => {
                            addFlowingText(`• ${li.textContent || ''}`, { size: 10 });
                            cursor.y += 2;
                        });
                    }
                    cursor.y += 30;
                }
            }

            // Handle Risks
            const riskContainer = contentContainer.querySelector('.space-y-4');
            if (riskContainer) {
                for(const card of Array.from(riskContainer.children)) {
                    checkPageBreak(50);
                    const h4 = card.querySelector('h4');
                    const p = card.querySelector('p');
                    if(h4 && p) {
                        addFlowingText(h4.textContent || '', { size: 12, style: 'bold', color: '#b45309'});
                        cursor.y += 5;
                        addFlowingText(p.textContent || '', { size: 10 });
                        cursor.y += 20;
                    }
                }
            }
        }

        // --- 4. Add Footers and Render TOC ---
        setPdfProgress({ stage: 'Adding page numbers and footers...', percentage: 90 });
        const totalPages = doc.internal.getNumberOfPages();
        const footerText = clone.querySelector('footer p')?.textContent || '';
        for (let i = 2; i <= totalPages; i++) {
            doc.setPage(i);
            doc.setFont('Helvetica', 'normal').setFontSize(9).setTextColor(100);
            doc.text(footerText, pdfWidth / 2, pdfHeight - margin / 2, { align: 'center' });
            doc.text(`Page ${i}`, pdfWidth - margin, pdfHeight - margin / 2, { align: 'right' });
        }

        setPdfProgress({ stage: 'Building the table of contents...', percentage: 95 });
        doc.setPage(tocPageNumber);
        let tocY = margin + 20;
        doc.setFont('Helvetica', 'bold').setFontSize(22).setTextColor('#1e3a8a');
        doc.text("Table of Contents", margin, tocY);
        tocY += 40;

        doc.setFont('Helvetica', 'normal').setFontSize(12).setTextColor('#334155');
        const tocDotWidth = doc.getStringUnitWidth('.') * 12 / doc.internal.scaleFactor;
        
        for (const entry of tocEntries) {
            checkPageBreak(25);
            const title = entry.title;
            const pageNumStr = String(entry.page);
            const titleWidth = doc.getStringUnitWidth(title) * 12 / doc.internal.scaleFactor;
            const pageNumWidth = doc.getStringUnitWidth(pageNumStr) * 12 / doc.internal.scaleFactor;
            const availableWidth = contentWidth - titleWidth - pageNumWidth - 5;
            const numDots = Math.floor(availableWidth / tocDotWidth);
            const dots = ' .'.repeat(Math.max(0, numDots / 2));

            doc.text(title, margin, tocY);
            doc.text(dots, margin + titleWidth, tocY);
            doc.text(pageNumStr, pdfWidth - margin, tocY, { align: 'right' });
            tocY += 25;
        }

        setPdfProgress({ stage: 'Finalizing your document...', percentage: 100 });
        await new Promise(resolve => setTimeout(resolve, 500)); // Short delay for user to see 100%
        doc.save(`AI-Strategy-${businessName.replace(/\s+/g, '-')}.pdf`);

    } catch (error) {
        console.error("Error generating PDF:", error);
        alert(error instanceof Error ? error.message : String(error));
    } finally {
        setIsDownloadingPdf(false);
        setPdfProgress(null);
        document.body.removeChild(clone);
        document.body.classList.remove('pdf-export-active');
    }
};

  const showLogo = logoUrl && !logoError;

  return (
    <div className="max-w-5xl mx-auto p-4 sm:p-6 lg:p-8 font-sans">
      <div className="flex justify-between items-center mb-8">
        <h1 className="text-3xl font-bold text-slate-800 dark:text-white">AI Strategy Report</h1>
        <div className="flex flex-wrap gap-4">
            <button
                onClick={onBack}
                className="bg-slate-200 hover:bg-slate-300 text-slate-700 font-bold py-2 px-4 rounded-lg transition duration-300"
            >
                New Report
            </button>
            <button
                onClick={handleDownloadPdf}
                disabled={isDownloadingPdf}
                className="bg-blue-600 hover:bg-blue-700 text-white font-bold py-2 px-4 rounded-lg transition duration-300 disabled:bg-slate-400 disabled:cursor-not-allowed"
            >
                {isDownloadingPdf ? 'Saving...' : 'Download PDF'}
            </button>
        </div>
      </div>

      <div ref={reportContentRef} className="bg-white shadow-2xl rounded-lg report-container">
        {/* Cover Page */}
        <div className="cover-page">
            <div className="cover-content">
                <div className="logo-container">
                    {showLogo ? (
                        <img 
                            src={logoUrl} 
                            alt={`${businessName} Logo`} 
                            className="max-w-full max-h-full object-contain"
                            onError={() => setLogoError(true)} 
                        />
                    ) : (
                        <BriefcaseIcon />
                    )}
                </div>
                <h2 className="text-5xl font-extrabold text-slate-800 mt-8">AI Transformation Strategy</h2>
                <p className="text-4xl text-blue-600 mt-6 font-bold">{businessName}</p>
                <div className="cover-footer">
                    <p className="font-semibold text-slate-600">
                        {new Date().toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })}
                    </p>
                </div>
            </div>
        </div>

        {/* Main Report Content */}
        <div className="p-0 report-content-body">
            <section className="mb-12">
            <h3 className="report-h3 bg-sky-100 text-sky-800"><StarIcon /> Executive Summary</h3>
            <div className="px-8 md:px-12 py-6"><p className="report-p">{report.executiveSummary}</p></div>
            </section>
            
            <section className="mb-12">
                <h3 className="report-h3 bg-slate-100 text-slate-800"><MagnifyingGlassIcon /> Current Situation Analysis</h3>
                <div className="px-8 md:px-12 py-6">
                    <div className="grid md:grid-cols-3 gap-8 mt-6">
                        <div className="report-card border-t-4 border-green-500"><h4>Strengths</h4><p>{report.currentSituationAnalysis?.strengths || 'Analysis not provided.'}</p></div>
                        <div className="report-card border-t-4 border-red-500"><h4>Weaknesses</h4><p>{report.currentSituationAnalysis?.weaknesses || 'Analysis not provided.'}</p></div>
                        <div className="report-card border-t-4 border-blue-500"><h4>Opportunities</h4><p>{report.currentSituationAnalysis?.opportunities || 'Analysis not provided.'}</p></div>
                    </div>
                </div>
            </section>

            <section className="mb-12">
            <h3 className="report-h3 bg-indigo-100 text-indigo-800"><LightBulbIcon /> AI Opportunities</h3>
            <div className="px-8 md:px-12 py-6">
                <div className="space-y-6 mt-6">
                    {(report.aiOpportunities || []).map((opp, index) => (
                    <div key={index} className="report-card-detailed">
                        <h4 className="font-bold text-lg text-indigo-700">{opp.area}</h4>
                        <div className="grid md:grid-cols-3 gap-4 mt-2">
                        <div><strong className="block text-sm text-slate-500">Problem</strong> {opp.problem}</div>
                        <div><strong className="block text-sm text-slate-500">AI Solution</strong> {opp.solution}</div>
                        <div><strong className="block text-sm text-slate-500">Impact</strong> {opp.impact}</div>
                        </div>
                    </div>
                    ))}
                </div>
            </div>
            </section>
            
            <section className="mb-12">
                <h3 className="report-h3 bg-teal-100 text-teal-800"><WrenchScrewdriverIcon /> Recommended Tools</h3>
                <div className="px-8 md:px-12 py-6">
                    <div className="grid md:grid-cols-2 gap-6 mt-6">
                    {(report.recommendedTools || []).map((tool, index) => (
                        <div key={index} className="report-card-detailed">
                            <h4 className="font-bold text-lg text-teal-700">{tool.toolName} - <span className="text-slate-600 font-medium">{tool.category}</span></h4>
                            <p className="mt-1">{tool.justification}</p>
                        </div>
                    ))}
                    </div>
                </div>
            </section>
            
            <section className="mb-12">
              <h3 className="report-h3 bg-fuchsia-100 text-fuchsia-800"><FlagIcon /> Implementation Roadmap</h3>
              <div className="px-8 md:px-12 py-10">
                  <div className="timeline mt-6">
                      {(report.implementationRoadmap || []).map((phase, index) => (
                          <div key={index} className="timeline-item">
                              <div className="timeline-marker">
                                <span className="timeline-marker-number">{index + 1}</span>
                              </div>
                              <div className="timeline-content report-card">
                                  <h4 className="font-bold text-xl text-fuchsia-800">{phase.phase}</h4>
                                  <div className="mt-4 grid md:grid-cols-2 gap-6">
                                      <div>
                                          <h5 className="font-semibold text-slate-700">Actions:</h5>
                                          <ul className="list-disc list-inside ml-2 mt-2 space-y-1 text-slate-600">
                                              {(phase.actions || []).map((action, i) => <li key={i}>{action}</li>)}
                                          </ul>
                                      </div>
                                      <div>
                                          <h5 className="font-semibold text-slate-700">Goals:</h5>
                                          <ul className="list-disc list-inside ml-2 mt-2 space-y-1 text-slate-600">
                                              {(phase.goals || []).map((goal, i) => <li key={i}>{goal}</li>)}
                                          </ul>
                                      </div>
                                  </div>
                              </div>
                          </div>
                      ))}
                  </div>
              </div>
            </section>
            
            <section className="mb-12">
                <h3 className="report-h3 bg-amber-100 text-amber-800"><ShieldExclamationIcon /> Potential Risks & Mitigation</h3>
                <div className="px-8 md:px-12 py-6">
                    <div className="space-y-4 mt-6">
                        {(report.potentialRisks || []).map((risk, index) => (
                            <div key={index} className="risk-card">
                                <h4 className="font-bold text-amber-800">{risk.risk}</h4>
                                <p className="text-amber-700 mt-1">{risk.mitigation}</p>
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            <section>
            <h3 className="report-h3 bg-green-100 text-green-800"><CheckCircleIcon /> Conclusion</h3>
            <div className="px-8 md:px-12 py-6"><p className="report-p">{report.conclusion}</p></div>
            </section>

            <footer className="p-8 mt-4 border-t border-slate-200 text-center text-sm text-slate-500">
            <p>AI Strategy Report for {businessName} | Confidential</p>
            </footer>
        </div>
      </div>
       {isDownloadingPdf && pdfProgress && (
          <div className="fixed inset-0 bg-slate-900 bg-opacity-70 flex flex-col items-center justify-center z-50 backdrop-blur-sm transition-opacity duration-300">
            <div className="bg-white rounded-2xl shadow-2xl p-8 w-full max-w-md text-center">
              <h3 className="text-2xl font-bold text-slate-800">Generating Your PDF</h3>
              <p className="text-slate-500 mt-2 mb-6">This may take a moment. Please wait...</p>
              
              <div className="w-full bg-slate-200 rounded-full h-4 mb-2 overflow-hidden shadow-inner">
                <div 
                  className="bg-blue-600 h-4 rounded-full transition-all duration-500 ease-out" 
                  style={{ width: `${pdfProgress.percentage}%` }}
                ></div>
              </div>
              
              <div className="flex justify-between items-center text-sm min-h-[20px]">
                  <p key={pdfProgress.stage} className="text-slate-600 animate-fade-in text-left">{pdfProgress.stage}</p>
                  <p className="font-semibold text-slate-700">{pdfProgress.percentage}%</p>
              </div>

            </div>
          </div>
       )}
       <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&family=Lora:wght@400;500;600&display=swap');
        
        @keyframes fadeIn {
            from { opacity: 0; }
            to { opacity: 1; }
        }
        .animate-fade-in {
            animation: fadeIn 0.5s ease-in-out;
        }

        /* --- General Screen Styles --- */
        .report-container { 
          color: #334155; 
          font-family: 'Inter', sans-serif;
        }
        .cover-page {
          min-height: 842pt; /* A4 page height in points */
          display: flex;
          flex-direction: column;
          justify-content: center;
          align-items: center;
          text-align: center;
          background-color: #f8fafc;
          padding: 4rem;
          box-sizing: border-box;
          page-break-after: always;
        }
        .cover-content {
          width: 100%;
          border: 2px solid #e2e8f0;
          padding: 3rem;
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          flex-grow: 1;
        }
        .logo-container { width: 120px; height: 120px; display: flex; align-items: center; justify-content: center; color: #94a3b8; }
        .logo-container svg { width: 80px; height: 80px; }
        .cover-footer { margin-top: auto; padding-top: 2rem; border-top: 1px solid #e2e8f0; width: 80%; }
        
        .report-h3 { 
            font-size: 1.5rem; 
            font-weight: 700; 
            padding: 1rem 2rem; 
            display: flex; 
            align-items: center; 
            gap: 0.75rem; 
        }
        .report-h3 svg { width: 2rem; height: 2rem; }
        
        .report-p { 
            line-height: 1.8; 
            font-size: 1.05rem; 
            color: #475569; 
            font-family: 'Lora', serif; 
            max-width: 80ch;
        }
        .report-card { 
            background-color: #f8fafc; 
            border: 1px solid #e2e8f0; 
            border-radius: 0.75rem; 
            padding: 1.25rem; 
            box-shadow: 0 4px 6px -1px rgb(0 0 0 / 0.05), 0 2px 4px -2px rgb(0 0 0 / 0.05);
            transition: all 0.2s ease-in-out;
        }
        .report-card:hover { transform: translateY(-3px); box-shadow: 0 10px 15px -3px rgb(0 0 0 / 0.07), 0 4px 6px -4px rgb(0 0 0 / 0.07); }
        .report-card h4 { font-size: 1.125rem; font-weight: 600; color: #1e293b; margin-bottom: 0.5rem; }
        .report-card p, .report-card-detailed p, .report-card li { color: #475569; line-height: 1.6; }
        
        .report-card-detailed { 
            background-color: #ffffff; 
            border: 1px solid #e2e8f0; 
            border-radius: 0.75rem; 
            padding: 1.5rem; 
        }
        
        .risk-card {
            padding: 1rem; 
            background-color: #fffbeb; 
            border-left: 4px solid #f59e0b; 
            border-radius: 0 0.5rem 0.5rem 0;
        }

        /* Timeline Styles */
        .timeline {
          position: relative;
        }
        .timeline::before {
          content: '';
          position: absolute;
          left: 2.5rem; /* Center on the marker */
          top: 1.5rem;
          bottom: 1.5rem;
          width: 4px;
          background-color: #e2e8f0;
          border-radius: 2px;
        }
        .timeline-item {
          position: relative;
          padding-left: 5.5rem; /* Space for marker and line */
          margin-bottom: 2.5rem;
        }
        .timeline-item:last-child {
          margin-bottom: 0;
        }
        .timeline-marker {
          position: absolute;
          left: 0;
          top: 0;
          width: 5rem;
          height: 5rem;
          display: flex;
          align-items: center;
          justify-content: center;
        }
        .timeline-marker-number {
            width: 3.5rem;
            height: 3.5rem;
            background-color: #c026d3;
            color: white;
            border-radius: 50%;
            display: flex;
            align-items: center;
            justify-content: center;
            font-size: 1.75rem;
            font-weight: 700;
            border: 6px solid #fdf2f8;
        }
        .timeline-content {
           position: relative;
           top: 0.5rem;
        }
        
        /* Styles specifically for PDF generation to ensure clean output */
        body.pdf-export-active #report-clone-for-pdf .report-card, 
        body.pdf-export-active #report-clone-for-pdf .report-card-detailed,
        body.pdf-export-active #report-clone-for-pdf .risk-card {
            box-shadow: none !important;
            border: 1px solid #e2e8f0 !important;
        }
        body.pdf-export-active #report-clone-for-pdf .report-card:hover {
            transform: none !important;
        }
      `}</style>
    </div>
  );
};