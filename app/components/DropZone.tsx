'use client';
import { AnimatePresence, motion } from 'framer-motion';
import Block from './Block';
import { BlockType } from '@/app/lib/types';

interface DropItem { text: string; type: BlockType; }

interface DropZoneProps {
    items: DropItem[];
    onRemove: ( index: number ) => void;
}

export default function DropZone( { items, onRemove }: DropZoneProps ) {
    return (
        <div className="min-h-[80px] bg-slate-800/60 border-2 border-dashed border-slate-600 rounded-xl p-3 flex flex-wrap items-center gap-2 transition-colors hover:border-slate-500">
            { items.length === 0 ? (
                <p className="text-slate-500 text-sm italic w-full text-center">
                    👆 Haz clic en los bloques para construir la fórmula en orden...
                </p>
            ) : (
                <AnimatePresence mode="popLayout">
                    { items.map( ( item, i ) => (
                        <motion.div
                            key={ `${item.text}-${i}` }
                            initial={ { scale: 0.7, opacity: 0, y: -8 } }
                            animate={ { scale: 1, opacity: 1, y: 0 } }
                            exit={ { scale: 0.7, opacity: 0 } }
                            transition={ { type: 'spring', stiffness: 400, damping: 25 } }
                        >
                            <Block
                                text={ item.text }
                                btype={ item.type }
                                onClick={ () => onRemove( i ) }
                                inDropZone
                            />
                        </motion.div>
                    ) ) }
                </AnimatePresence>
            ) }
        </div>
    );
}