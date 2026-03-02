'use client';
import { motion, AnimatePresence } from 'framer-motion';

interface FeedbackPanelProps {
    message: string;
    type: 'success' | 'error' | 'warning' | 'idle';
}

const STYLES = {
    success: 'bg-emerald-900/60 border-emerald-500 text-emerald-200',
    error: 'bg-red-900/60 border-red-500 text-red-200',
    warning: 'bg-amber-900/60 border-amber-500 text-amber-200',
    idle: '',
};

export default function FeedbackPanel( { message, type }: FeedbackPanelProps ) {
    return (
        <AnimatePresence>
            { type !== 'idle' && (
                <motion.div
                    key={ message }
                    initial={ { opacity: 0, y: 6 } }
                    animate={ { opacity: 1, y: 0 } }
                    exit={ { opacity: 0 } }
                    className={ `border rounded-lg px-4 py-3 text-sm font-medium ${STYLES[type]}` }
                >
                    { message }
                </motion.div>
            ) }
        </AnimatePresence>
    );
}