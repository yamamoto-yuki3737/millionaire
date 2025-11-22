export type Suit = 'spades' | 'hearts' | 'diamonds' | 'clubs';
export type Rank = 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 | 11 | 12 | 13 | 1 | 2 | 0; // 0 is Joker

export interface Card {
    suit: Suit | null; // null for Joker
    rank: Rank;
    id: string; // Unique ID for React keys
    isJoker: boolean;
}

export type Role = 'daifugo' | 'fugou' | 'heimin' | 'hinmin' | 'daihinmin';

export interface Player {
    id: string;
    name: string;
    hand: Card[];
    role: Role;
    isHuman: boolean;
    rank: number; // For sorting players at the end of a round
    hasPassed: boolean;
}

export interface GameState {
    players: Player[];
    currentTurnIndex: number;
    fieldCards: Card[]; // Cards currently on the field (top of the pile)
    lastPlayedCards: Card[]; // The very last set of cards played (for rule checks)
    lastPlayerId: string | null; // ID of the player who played the last cards
    isRevolution: boolean;
    isSuitLocked: boolean; // Shibari
    suitLockSuit: Suit | null;
    winners: Player[]; // Players who have finished
    roundCount: number;
    status: 'waiting' | 'playing' | 'round_end' | 'game_end';
}
