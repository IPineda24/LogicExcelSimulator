'use client';
import { useState, useMemo, useCallback, useEffect } from 'react';
import { shuffle } from 'lodash';
import { challenges } from '@/app/lib/challenges';
import { Category, BlockType } from '@/app//lib/types';
import Block from './Block';
import DropZone from './DropZone';
import FeedbackPanel from './FeedbackPanel';
import CategoryTabs from './CategoryTabs';
import ScorePanel from './ScorePanel';

interface DropItem { text: string; type: BlockType; }
type FBType = 'success' | 'error' | 'warning' | 'idle';

const DIFF_STARS = ['', '★', '★★', '★★★'];
const DIFF_COLOR = ['', 'text-emerald-400', 'text-amber-400', 'text-rose-400'];

const CAT_BADGE: Record<string, string> = {
    SUMIFS: 'bg-purple-700 text-purple-100',
    AVERAGEIFS: 'bg-blue-700 text-blue-100',
    COUNTIFS: 'bg-emerald-700 text-emerald-100',
    IF: 'bg-amber-700 text-amber-100',
    MIXED: 'bg-rose-700 text-rose-100',
};

export default function ExcelLogicBuilder() {
    const [selectedCategory, setSelectedCategory] = useState<Category | 'ALL'>( 'ALL' );
    const [currentIndex, setCurrentIndex] = useState( 0 );
    const [dropItems, setDropItems] = useState<DropItem[]>( [] );
    const [feedback, setFeedback] = useState<{ message: string; type: FBType }>( { message: '', type: 'idle' } );
    const [completed, setCompleted] = useState<Set<string>>( new Set() );
    const [score, setScore] = useState( 0 );
    const [attempts, setAttempts] = useState( 0 );
    const [showHint, setShowHint] = useState( false );
    const [randomSeed, setRandomSeed] = useState( 0 ); // Para forzar re-mezclado

    // Mezclar los challenges de manera aleatoria
    const filteredChallenges = useMemo( () => {
        const filtered = selectedCategory === 'ALL'
            ? challenges
            : challenges.filter( c => c.category === selectedCategory );
        return shuffle( filtered ); // ← Aquí se mezclan aleatoriamente
    }, [selectedCategory, randomSeed] ); // ← Añadido randomSeed para poder re-mezclar

    const categoryCounts = useMemo( () => {
        const counts: Record<string, number> = { ALL: challenges.length };
        challenges.forEach( c => { counts[c.category] = ( counts[c.category] ?? 0 ) + 1; } );
        return counts;
    }, [] );

    const challenge = filteredChallenges[currentIndex % filteredChallenges.length];

    // eslint-disable-next-line react-hooks/preserve-manual-memoization
    const shuffledBlocks = useMemo( () => shuffle( [...challenge.blocks] ), [challenge.id] );

    const handleAddBlock = useCallback( ( text: string, type: BlockType ) => {
        setDropItems( prev => [...prev, { text, type }] );
        setFeedback( { message: '', type: 'idle' } );
    }, [] );

    const handleRemoveBlock = useCallback( ( idx: number ) => {
        setDropItems( prev => prev.filter( ( _, i ) => i !== idx ) );
        setFeedback( { message: '', type: 'idle' } );
    }, [] );

    const handleCheck = () => {
        const userSolution = dropItems.map( b => b.text );
        const correct = JSON.stringify( userSolution ) === JSON.stringify( challenge.solution );
        setAttempts( a => a + 1 );

        if ( correct ) {
            const pts = attempts === 0 ? 3 : attempts === 1 ? 2 : 1;
            setScore( s => s + pts );
            setCompleted( prev => new Set( [...prev, challenge.id] ) );
            setFeedback( { message: challenge.successMessage, type: 'success' } );
            return;
        }

        // Smart rule-based feedback
        const matchedRule = challenge.feedbackRules.find( r => r.condition( userSolution ) );
        if ( matchedRule ) {
            setFeedback( { message: matchedRule.message, type: matchedRule.severity as FBType } );
        } else {
            setFeedback( {
                message: `❌ Estructura incorrecta. Verifica el orden de los argumentos. La solución tiene ${challenge.solution.length} elementos, tienes ${userSolution.length}.`,
                type: 'error',
            } );
        }
    };

    const handleReset = () => {
        setDropItems( [] );
        setFeedback( { message: '', type: 'idle' } );
        setShowHint( false );
    };

    const handleNavigate = ( direction: 1 | -1 ) => {
        const next = ( currentIndex + direction + filteredChallenges.length ) % filteredChallenges.length;
        setCurrentIndex( next );
        setDropItems( [] );
        setFeedback( { message: '', type: 'idle' } );
        setAttempts( 0 );
        setShowHint( false );
    };

    // Función para mezclar nuevamente las preguntas
    const handleShuffleQuestions = () => {
        setRandomSeed( s => s + 1 ); // Cambia el seed para forzar nuevo useMemo
        setCurrentIndex( 0 );
        handleReset();
    };

    const isComplete = completed.has( challenge.id );

    return (
        <div className="min-h-screen bg-slate-950 text-slate-100 p-4 md:p-8">
            <div className="max-w-4xl mx-auto space-y-6">

                {/* Header */ }
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div>
                        <h1 className="text-2xl md:text-3xl font-bold text-white flex items-center gap-2">
                            <span></span> Excel Logic Builder
                        </h1>
                        <p className="text-slate-400 text-sm mt-0.5">
                            Construye fórmulas bloque a bloque y domina la lógica de Excel
                        </p>
                    </div>
                    <ScorePanel score={ score } total={ challenges.length } completed={ completed.size } />
                </div>

                {/* Category tabs */ }
                <CategoryTabs
                    selected={ selectedCategory }
                    onChange={ cat => {
                        setSelectedCategory( cat );
                        setCurrentIndex( 0 );
                        setRandomSeed( s => s + 1 ); // Re-mezclar al cambiar categoría
                        handleReset();
                    } }
                    counts={ categoryCounts }
                />

                {/* Botón para mezclar preguntas */ }
                <div className="flex justify-end">
                    <button
                        onClick={ handleShuffleQuestions }
                        className="px-3 py-1.5 bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold rounded-lg transition-colors flex items-center gap-1"
                    >
                        🔀 Mezclar preguntas
                    </button>
                </div>

                {/* Question card */ }
                <div className={ `rounded-2xl border-2 p-5 space-y-4 transition-colors ${isComplete ? 'border-emerald-600/50 bg-emerald-950/30' : 'border-slate-700 bg-slate-900/50'
                    }` }>

                    {/* Question header */ }
                    <div className="flex items-start justify-between gap-3">
                        <div className="flex items-center gap-2 flex-wrap">
                            <span className={ `text-xs font-bold px-2 py-1 rounded-md ${CAT_BADGE[challenge.category]}` }>
                                { challenge.category }
                            </span>
                            <span className={ `text-sm font-bold ${DIFF_COLOR[challenge.difficulty]}` }>
                                { DIFF_STARS[challenge.difficulty] }
                            </span>
                            <span className="text-xs text-slate-500 font-mono bg-slate-800 px-2 py-0.5 rounded">
                                { challenge.sheet } → { challenge.cell }
                            </span>
                            { isComplete && (
                                <span className="text-xs bg-emerald-700 text-emerald-100 px-2 py-0.5 rounded-full font-semibold">
                                    ✅ Completada
                                </span>
                            ) }
                        </div>
                        <span className="text-xs text-slate-500 shrink-0">
                            { ( currentIndex % filteredChallenges.length ) + 1 } / { filteredChallenges.length }
                        </span>
                    </div>

                    {/* Scenario */ }
                    <div className="bg-slate-800/60 border-l-4 border-blue-500 rounded-r-lg px-4 py-3">
                        <p className="text-slate-200 text-sm leading-relaxed">{ challenge.scenario }</p>
                    </div>

                    {/* Legend */ }
                    <div className="flex flex-wrap gap-2 text-xs">
                        { [
                            { type: 'fx' as BlockType, label: 'Función', color: 'bg-purple-700' },
                            { type: 'range' as BlockType, label: 'Rango', color: 'bg-blue-700' },
                            { type: 'criteria' as BlockType, label: 'Criterio', color: 'bg-emerald-700' },
                            { type: 'operator' as BlockType, label: 'Operador', color: 'bg-slate-600' },
                            { type: 'logical' as BlockType, label: 'Lógica', color: 'bg-amber-700' },
                            { type: 'value' as BlockType, label: 'Valor', color: 'bg-rose-700' },
                        ].map( item => (
                            <span key={ item.type } className={ `${item.color} px-2 py-0.5 rounded text-white` }>
                                { item.label }
                            </span>
                        ) ) }
                    </div>

                    {/* Drop zone */ }
                    <div>
                        <p className="text-xs text-slate-500 mb-1 font-medium uppercase tracking-wider">
                            Tu fórmula →
                        </p>
                        <DropZone items={ dropItems } onRemove={ handleRemoveBlock } />
                    </div>

                    {/* Block palette */ }
                    <div>
                        <p className="text-xs text-slate-500 mb-2 font-medium uppercase tracking-wider">
                            Bloques disponibles (haz clic para añadir, pasa el cursor para ver pistas)
                        </p>
                        <div className="flex flex-wrap gap-2 bg-slate-800/40 rounded-xl p-3 border border-slate-700">
                            { shuffledBlocks.map( ( block, i ) => (
                                <Block
                                    key={ `${block.text}-${i}` }
                                    text={ block.text }
                                    btype={ block.type }
                                    onClick={ () => handleAddBlock( block.text, block.type ) }
                                    hint={ block.hint }
                                />
                            ) ) }
                        </div>
                    </div>

                    {/* Hint */ }
                    { showHint && (
                        <div className="bg-slate-800 border border-slate-600 rounded-lg px-4 py-3 text-sm text-slate-300">
                            <span className="font-semibold text-yellow-400">💡 Pista: </span>
                            La solución tiene <strong>{ challenge.solution.length }</strong> bloques.
                            La función correcta es <strong className="text-purple-300">{ challenge.solution[0] }</strong>.
                            { challenge.category === 'COUNTIFS' && ' Recuerda: COUNTIFS no tiene rango de suma/promedio al principio.' }
                            { challenge.category === 'SUMIFS' && ` El primer argumento es el rango a sumar.` }
                            { challenge.category === 'AVERAGEIFS' && ` El primer argumento es el rango a promediar.` }
                        </div>
                    ) }

                    {/* Feedback */ }
                    <FeedbackPanel message={ feedback.message } type={ feedback.type } />

                    {/* Controls */ }
                    <div className="flex flex-wrap gap-2 pt-1">
                        <button
                            onClick={ handleCheck }
                            disabled={ dropItems.length === 0 }
                            className="px-5 py-2.5 bg-emerald-600 hover:bg-emerald-500 disabled:bg-slate-700 disabled:text-slate-500 text-white font-semibold rounded-lg transition-colors text-sm"
                        >
                            ✔ Verificar
                        </button>
                        <button
                            onClick={ handleReset }
                            className="px-4 py-2.5 bg-red-800 hover:bg-red-700 text-white font-semibold rounded-lg transition-colors text-sm"
                        >
                            🗑 Limpiar
                        </button>
                        <button
                            onClick={ () => setShowHint( h => !h ) }
                            className="px-4 py-2.5 bg-yellow-700 hover:bg-yellow-600 text-white font-semibold rounded-lg transition-colors text-sm"
                        >
                            💡 Pista
                        </button>
                        <div className="ml-auto flex gap-2">
                            <button
                                onClick={ () => handleNavigate( -1 ) }
                                className="px-4 py-2.5 bg-slate-700 hover:bg-slate-600 text-white rounded-lg transition-colors text-sm"
                            >
                                ← Anterior
                            </button>
                            <button
                                onClick={ () => handleNavigate( 1 ) }
                                className="px-4 py-2.5 bg-slate-700 hover:bg-slate-600 text-white rounded-lg transition-colors text-sm"
                            >
                                Siguiente →
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}