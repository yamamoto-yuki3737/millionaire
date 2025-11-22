import { Card, GameState, Player } from './types';
import { isValidMove } from './rules';
import { sortHand } from './deck';

export function getAiMove(player: Player, gameState: GameState): Card[] | null {
    // Simple AI:
    // 1. Sort hand by strength.
    // 2. Try to play the weakest valid card(s).
    // 3. If no valid move, pass (return null).

    const sortedHand = sortHand(player.hand, gameState.isRevolution);

    // Group cards by rank to find pairs/triples
    const groups: Record<number, Card[]> = {};
    sortedHand.forEach(card => {
        const rank = card.rank;
        if (!groups[rank]) groups[rank] = [];
        groups[rank].push(card);
    });

    // If field is empty (or we are leading), we MUST play something if possible.
    // Strategy: Play weakest single, or pair if we have many pairs?
    // For now: Play weakest single that isn't part of a pair/triple if possible, else weakest single.
    if (gameState.fieldCards.length === 0 || gameState.lastPlayedCards.length === 0) {
        // Try to find a single card that is not part of a set
        for (const card of sortedHand) {
            if (groups[card.rank].length === 1 && !card.isJoker) {
                return [card];
            }
        }
        // If all are sets, play the weakest set (pair/triple) or just weakest card as single?
        // Let's play weakest card as single for simplicity, or weakest pair if we have one.
        // Actually, standard strategy is to get rid of low pairs or singles.

        // Play weakest available card(s).
        // If we have a pair of 3s, play them?
        // Let's prioritize playing pairs if we have them, to clear hand faster?
        // No, usually singles are harder to clear.

        // Simple fallback: Play weakest single card.
        return [sortedHand[0]];
    }

    const lastCards = gameState.lastPlayedCards;
    const count = lastCards.length;

    // Try to find a valid move with same number of cards
    // Iterate through groups
    // We want to play the weakest valid option.
    // sortedHand is already sorted by strength (weak to strong).

    // We need to check groups in order of strength.
    // Let's iterate sorted unique ranks.
    // Use a Set to avoid checking same rank twice.
    const checkedRanks = new Set<number>();

    for (const card of sortedHand) {
        if (checkedRanks.has(card.rank)) continue;
        checkedRanks.add(card.rank);

        const cards = groups[card.rank];
        if (cards.length >= count) {
            // Try to play 'count' cards
            const candidate = cards.slice(0, count);
            const result = isValidMove(candidate, gameState);
            if (result.isValid) {
                return candidate;
            }
        }
    }

    // Try using Joker if we have one
    const jokers = player.hand.filter(c => c.isJoker);
    if (jokers.length > 0) {
        // AI Joker logic
        // If we need 1 card, and we have Joker, play it if it's a strong move or we are desperate?
        // If we have 1 card left and it's Joker, play it.
        // If the field is very strong (e.g. 2), maybe use Joker?

        // For MVP: Use Joker if it allows us to win (last card) or if we have no other move and it's a single card play.
        if (count === 1) {
            const result = isValidMove([jokers[0]], gameState);
            if (result.isValid) return [jokers[0]];
        }
        // Multi-card joker support (e.g. 3 + Joker = Pair of 3s) is complex for this simple AI.
    }

    return null; // Pass
}
