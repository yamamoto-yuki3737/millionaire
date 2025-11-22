import React from 'react';
import { Card as CardType } from '../game/types';
import { clsx } from 'clsx';
import { motion } from 'framer-motion';

interface CardProps {
    card: CardType;
    isSelected?: boolean;
    onClick?: () => void;
    isHidden?: boolean;
    className?: string;
}

export const Card: React.FC<CardProps> = ({ card, isSelected, onClick, isHidden, className }) => {
    const getSuitSymbol = (suit: string | null) => {
        switch (suit) {
            case 'spades': return '♠';
            case 'hearts': return '♥';
            case 'diamonds': return '♦';
            case 'clubs': return '♣';
            default: return 'JOKER';
        }
    };

    const getRankSymbol = (rank: number) => {
        if (rank === 0) return '';
        switch (rank) {
            case 1: return 'A';
            case 11: return 'J';
            case 12: return 'Q';
            case 13: return 'K';
            default: return rank.toString();
        }
    };

    const isRed = card.suit === 'hearts' || card.suit === 'diamonds';

    if (isHidden) {
        return (
            <motion.div
                layoutId={`card-${card.id}`}
                className={clsx(
                    "w-16 h-24 bg-blue-800 rounded-lg border-2 border-white shadow-md flex items-center justify-center",
                    className
                )}
            >
                <div className="w-12 h-20 border-2 border-blue-400 rounded opacity-50" />
            </motion.div>
        );
    }

    return (
        <motion.div
            layoutId={`card-${card.id}`}
            onClick={onClick}
            whileHover={{ y: -5 }}
            animate={{
                y: isSelected ? -20 : 0,
                scale: isSelected ? 1.05 : 1
            }}
            className={clsx(
                "w-16 h-24 bg-white rounded-lg border border-gray-300 shadow-md flex flex-col items-center justify-between p-1 cursor-pointer select-none",
                isSelected && "ring-2 ring-blue-500",
                className
            )}
        >
            <div className={clsx("text-xs self-start font-bold", isRed ? "text-red-500" : "text-black")}>
                {getRankSymbol(card.rank)}
            </div>
            <div className={clsx("text-2xl", isRed ? "text-red-500" : "text-black")}>
                {getSuitSymbol(card.suit)}
            </div>
            <div className={clsx("text-xs self-end font-bold transform rotate-180", isRed ? "text-red-500" : "text-black")}>
                {getRankSymbol(card.rank)}
            </div>
        </motion.div>
    );
};
