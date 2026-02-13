import React from 'react';
import { ReportItem } from '../types';
import { FileText, Newspaper, AlertCircle, ExternalLink, CheckCircle } from 'lucide-react';

interface ReportCardProps {
  report: ReportItem;
}

const ReportCard: React.FC<ReportCardProps> = ({ report }) => {
  const isNoNews = report.type === 'NO_NEWS';

  return (
    <div className={`rounded-xl border ${
      isNoNews 
        ? 'border-gray-800 bg-gray-900/40 opacity-75' 
        : 'border-gray-700 bg-gray-900 shadow-lg shadow-black/20'
    } p-6 mb-4 transition-all hover:border-gray-600`}>
      <div className="flex justify-between items-start mb-4">
        <div className="flex items-center gap-3">
           <div className={`p-2 rounded-lg ${
             report.type === 'SEC' ? 'bg-indigo-500/10 text-indigo-400' :
             report.type === 'NEWS' ? 'bg-emerald-500/10 text-emerald-400' :
             'bg-gray-700/30 text-gray-500'
           }`}>
             {report.type === 'SEC' && <FileText className="w-5 h-5" />}
             {report.type === 'NEWS' && <Newspaper className="w-5 h-5" />}
             {report.type === 'NO_NEWS' && <CheckCircle className="w-5 h-5" />}
           </div>
           <div>
             <h3 className="text-lg font-semibold text-gray-100">{report.companyName}</h3>
             <span className="text-xs font-mono text-gray-500 bg-gray-800 px-2 py-0.5 rounded">{report.ticker}</span>
           </div>
        </div>
        <span className="text-xs text-gray-500 font-mono">
          {new Date(report.date).toLocaleDateString()}
        </span>
      </div>

      <div className="mb-4">
        {report.sourceUrl ? (
          <a href={report.sourceUrl} target="_blank" rel="noopener noreferrer" className="text-blue-400 hover:text-blue-300 text-sm font-medium flex items-center gap-1">
            {report.headline}
            <ExternalLink className="w-3 h-3" />
          </a>
        ) : (
          <h4 className="text-gray-400 font-medium text-sm">{report.headline}</h4>
        )}
      </div>

      <div className="space-y-2">
        {report.summaryPoints.map((point, idx) => (
          <div key={idx} className="flex gap-3 text-sm text-gray-300 leading-relaxed">
            <span className="text-blue-500 mt-1.5">•</span>
            <p>{point}</p>
          </div>
        ))}
      </div>
      
      {report.type !== 'NO_NEWS' && (
        <div className="mt-4 pt-4 border-t border-gray-800 flex justify-end">
           <span className="text-xs uppercase tracking-wider font-bold text-amber-500 flex items-center gap-1">
             <AlertCircle className="w-3 h-3" />
             Potential Risk
           </span>
        </div>
      )}
    </div>
  );
};

export default ReportCard;