import { Card, GameState, Suit, Rank } from './types';
import { getCardStrength } from './deck';

export interface MoveResult {
    isValid: boolean;
    isRevolution: boolean;
    is8Giri: boolean;
    is11Back: boolean;
    isSuitLocked: boolean;
    lockedSuit: Suit | null;
    message?: string;
}

export function isValidMove(
    selectedCards: Card[],
    gameState: GameState
): MoveResult {
    const { lastPlayedCards, isRevolution, isSuitLocked, suitLockSuit } = gameState;

    // 0. Basic validation: Must select cards
    if (selectedCards.length === 0) {
        return { isValid: false, isRevolution: false, is8Giri: false, is11Back: false, isSuitLocked: false, lockedSuit: null, message: 'カードを選択してください' };
    }

    // 1. Check if all selected cards have the same rank (or are Jokers)
    const nonJokerCards = selectedCards.filter(c => !c.isJoker);
    let moveRank: Rank = 0; // 0 means Joker-only or undefined yet

    if (nonJokerCards.length > 0) {
        const firstRank = nonJokerCards[0].rank;
        const allSameRank = nonJokerCards.every(c => c.rank === firstRank);
        if (!allSameRank) {
            return { isValid: false, isRevolution: false, is8Giri: false, is11Back: false, isSuitLocked: false, lockedSuit: null, message: '同じ数字のカードを出してください' };
        }
        moveRank = firstRank;
    } else {
        // Joker only. Treat as strongest.
        moveRank = 0;
    }

    // 2. Check against last played cards
    if (lastPlayedCards.length > 0) {
        // Must match number of cards
        if (selectedCards.length !== lastPlayedCards.length) {
            return { isValid: false, isRevolution: false, is8Giri: false, is11Back: false, isSuitLocked: false, lockedSuit: null, message: '場と同じ枚数のカードを出してください' };
        }

        // Calculate strength
        // If Joker is involved in a pair, it matches the rank.
        // If Joker is single, it's strongest.
        const lastRank = lastPlayedCards[0].isJoker && lastPlayedCards.length > 1
            ? lastPlayedCards.find(c => !c.isJoker)!.rank
            : lastPlayedCards[0].rank;

        const currentRank = moveRank === 0 && selectedCards.length > 1
            ? selectedCards.find(c => !c.isJoker)!.rank
            : moveRank;

        const lastStrength = getCardStrength(lastRank, isRevolution);
        const currentStrength = getCardStrength(currentRank, isRevolution);

        if (currentStrength <= lastStrength) {
            return { isValid: false, isRevolution: false, is8Giri: false, is11Back: false, isSuitLocked: false, lockedSuit: null, message: '場より強いカードを出してください' };
        }

        // Suit Lock (Shibari) Check
        if (isSuitLocked && suitLockSuit) {
            // If single card, must match suit
            if (selectedCards.length === 1) {
                if (selectedCards[0].suit !== suitLockSuit && !selectedCards[0].isJoker) {
                    return { isValid: false, isRevolution: false, is8Giri: false, is11Back: false, isSuitLocked: false, lockedSuit: null, message: '縛りが発生しています（マーク不一致）' };
                }
            }

            if (isSuitLocked) {
                const lastSuits = lastPlayedCards.map(c => c.suit).sort();
                const currentSuits = selectedCards.map(c => c.suit).sort();
                // Jokers are wild, so they pass suit check.
                const isMatch = currentSuits.every((s, i) => s === lastSuits[i] || s === null || lastSuits[i] === null); // null is Joker
                if (!isMatch) {
                    return { isValid: false, isRevolution: false, is8Giri: false, is11Back: false, isSuitLocked: false, lockedSuit: null, message: '縛りが発生しています' };
                }
            }
        }
    }

    // 3. Check for Special Effects
    const isRevolutionMove = selectedCards.length >= 4;
    const is8Giri = selectedCards.some(c => c.rank === 8);
    const is11Back = selectedCards.some(c => c.rank === 11);

    // 4. Check for New Suit Lock
    let newIsSuitLocked = false;
    let newLockedSuit: Suit | null = null;

    if (lastPlayedCards.length > 0 && selectedCards.length === lastPlayedCards.length) {
        // Simple Shibari: Single card same suit
        if (selectedCards.length === 1) {
            if (selectedCards[0].suit === lastPlayedCards[0].suit && selectedCards[0].suit !== null) {
                newIsSuitLocked = true;
                newLockedSuit = selectedCards[0].suit;
            }
        }
    }

    return {
        isValid: true,
        isRevolution: isRevolutionMove,
        is8Giri,
        is11Back,
        isSuitLocked: newIsSuitLocked,
        lockedSuit: newLockedSuit
    };
}
