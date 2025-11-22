import React from 'react';
import { Card as CardType } from '../game/types';
import { Card } from './Card';

interface HandProps {
    cards: CardType[];
    selectedCardIds: string[];
    onCardClick: (card: CardType) => void;
    isCurrentPlayer: boolean;
}

export const Hand: React.FC<HandProps> = ({ cards, selectedCardIds, onCardClick, isCurrentPlayer }) => {
    return (
        <div className="flex justify-center -space-x-8 overflow-x-auto p-4 min-h-[140px]">
            {cards.map((card) => (
                <Card
                    key={card.id}
                    card={card}
                    isSelected={selectedCardIds.includes(card.id)}
                    onClick={() => isCurrentPlayer && onCardClick(card)}
                    className="hover:z-10 relative"
                />
            ))}
        </div>
    );
};
