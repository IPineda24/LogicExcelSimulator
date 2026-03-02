'use client';
import clsx from 'clsx';
import { BlockType } from '@/app/lib/types';

const COLOR_MAP: Record<BlockType, string> = {
    fx: 'bg-purple-600 hover:bg-purple-500 border-purple-400 shadow-purple-900/40',
    range: 'bg-blue-600 hover:bg-blue-500 border-blue-400 shadow-blue-900/40',
    criteria: 'bg-emerald-600 hover:bg-emerald-500 border-emerald-400 shadow-emerald-900/40',
    operator: 'bg-slate-500 hover:bg-slate-400 border-slate-400 shadow-slate-900/40',
    logical: 'bg-amber-600 hover:bg-amber-500 border-amber-400 shadow-amber-900/40',
    value: 'bg-rose-600 hover:bg-rose-500 border-rose-400 shadow-rose-900/40',
};

const LABEL_MAP: Record<BlockType, string> = {
    fx: 'Función',
    range: 'Rango',
    criteria: 'Criterio',
    operator: 'Op.',
    logical: 'Lógica',
    value: 'Valor',
};

interface BlockProps {
    text: string;
    btype: BlockType;
    onClick: () => void;
    inDropZone?: boolean;
    hint?: string;
    index?: number;
}

export default function Block( { text, btype, onClick, inDropZone, hint }: BlockProps ) {
    return (
        <button
            onClick={ onClick }
            title={ hint }
            className={ clsx(
                'relative flex flex-col items-center gap-0.5 px-3 py-2 rounded-lg border',
                'text-white font-mono text-sm font-bold shadow-lg',
                'transition-all duration-150 active:scale-95 select-none',
                COLOR_MAP[btype],
                inDropZone
                    ? 'cursor-pointer ring-2 ring-white/20 hover:ring-red-400/60'
                    : 'cursor-pointer hover:scale-105 hover:-translate-y-0.5',
            ) }
        >
            <span className="text-[9px] font-sans font-medium opacity-70 uppercase tracking-wider leading-none">
                { LABEL_MAP[btype] }
            </span>
            <span className="leading-none whitespace-nowrap">{ text }</span>
            { inDropZone && (
                <span className="absolute -top-1.5 -right-1.5 bg-red-500 rounded-full w-4 h-4 text-[10px] flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">×</span>
            ) }
        </button>
    );
}