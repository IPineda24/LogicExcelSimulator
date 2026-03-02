'use client';
import clsx from 'clsx';
import { Category } from '@/app/lib/types';

const TABS: { label: string; value: Category | 'ALL' }[] = [
    { label: 'Todas', value: 'ALL' },
    { label: 'SUMIFS', value: 'SUMIFS' },
    { label: 'AVERAGEIFS', value: 'AVERAGEIFS' },
    { label: 'COUNTIFS', value: 'COUNTIFS' },
    { label: 'IF', value: 'IF' },
    { label: 'Mixta', value: 'MIXED' },
];

const ACTIVE_COLORS: Record<string, string> = {
    ALL: 'bg-slate-600 text-white',
    SUMIFS: 'bg-purple-600 text-white',
    AVERAGEIFS: 'bg-blue-600 text-white',
    COUNTIFS: 'bg-emerald-600 text-white',
    IF: 'bg-amber-600 text-white',
    MIXED: 'bg-rose-600 text-white',
};

interface CategoryTabsProps {
    selected: Category | 'ALL';
    onChange: ( c: Category | 'ALL' ) => void;
    counts: Record<string, number>;
}

export default function CategoryTabs( { selected, onChange, counts }: CategoryTabsProps ) {
    return (
        <div className="flex flex-wrap gap-2">
            { TABS.map( tab => (
                <button
                    key={ tab.value }
                    onClick={ () => onChange( tab.value ) }
                    className={ clsx(
                        'px-3 py-1.5 rounded-lg text-sm font-semibold transition-all',
                        selected === tab.value
                            ? ACTIVE_COLORS[tab.value]
                            : 'bg-slate-700 text-slate-300 hover:bg-slate-600',
                    ) }
                >
                    { tab.label }
                    <span className="ml-1.5 text-xs opacity-70">({ counts[tab.value] ?? 0 })</span>
                </button>
            ) ) }
        </div>
    );
}