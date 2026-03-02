'use client';

interface ScorePanelProps {
    score: number;
    total: number;
    completed: number;
}

export default function ScorePanel( { score, total, completed }: ScorePanelProps ) {
    const pct = total > 0 ? Math.round( ( completed / total ) * 100 ) : 0;
    return (
        <div className="flex items-center gap-4 text-sm">
            <div className="flex items-center gap-2 bg-slate-800 rounded-lg px-3 py-1.5">
                <span className="text-slate-400">Puntos:</span>
                <span className="text-yellow-400 font-bold text-base">{ score }</span>
            </div>
            <div className="flex items-center gap-2 bg-slate-800 rounded-lg px-3 py-1.5">
                <span className="text-slate-400">Progreso:</span>
                <span className="text-emerald-400 font-bold">{ completed }/{ total }</span>
            </div>
            <div className="hidden sm:flex items-center gap-2 bg-slate-800 rounded-lg px-3 py-1.5">
                <div className="w-24 bg-slate-700 rounded-full h-2">
                    <div
                        className="bg-emerald-500 h-2 rounded-full transition-all duration-500"
                        style={ { width: `${pct}%` } }
                    />
                </div>
                <span className="text-slate-400">{ pct }%</span>
            </div>
        </div>
    );
}