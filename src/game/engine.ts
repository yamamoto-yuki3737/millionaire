import { Card, GameState, Player } from './types';
import { createDeck, dealCards, shuffleDeck, sortHand } from './deck';
import { isValidMove } from './rules';

export const INITIAL_GAME_STATE: GameState = {
    players: [],
    currentTurnIndex: 0,
    fieldCards: [],
    lastPlayedCards: [],
    lastPlayerId: null,
    isRevolution: false,
    isSuitLocked: false,
    suitLockSuit: null,
    winners: [],
    roundCount: 0,
    status: 'waiting',
};

export function initializeGame(playerNames: string[]): GameState {
    const deck = shuffleDeck(createDeck());
    const hands = dealCards(deck, playerNames.length);

    const players: Player[] = playerNames.map((name, index) => ({
        id: `player-${index}`,
        name,
        hand: sortHand(hands[index], false),
        role: 'heimin', // Initial role
        isHuman: index === 0, // First player is human
        rank: -1,
        hasPassed: false,
    }));

    // Determine starting player (usually who has 3 of Diamonds, or random)
    // For simplicity, random start or player 0
    const startIndex = Math.floor(Math.random() * players.length);

    return {
        ...INITIAL_GAME_STATE,
        players,
        currentTurnIndex: startIndex,
        status: 'playing',
    };
}

export function playTurn(gameState: GameState, cards: Card[] | null): GameState {
    let newState = { ...gameState };
    const currentPlayerIndex = newState.currentTurnIndex;
    const currentPlayer = newState.players[currentPlayerIndex];

    if (cards === null) {
        // Pass
        newState.players[currentPlayerIndex].hasPassed = true;
    } else {
        // Play cards
        // Remove cards from hand
        const hand = currentPlayer.hand.filter(c => !cards.some(played => played.id === c.id));
        newState.players[currentPlayerIndex].hand = hand;

        // Update field
        newState.fieldCards = [...cards, ...newState.fieldCards]; // Visual stack
        newState.lastPlayedCards = cards;
        newState.lastPlayerId = currentPlayer.id;

        // Check for Revolution/8-giri/etc (handled in isValidMove mostly, but state updates needed)
        const moveResult = isValidMove(cards, gameState);

        if (moveResult.isRevolution) {
            newState.isRevolution = !newState.isRevolution;
        }

        if (moveResult.isSuitLocked) {
            newState.isSuitLocked = true;
            newState.suitLockSuit = moveResult.lockedSuit;
        }

        // 8-giri: If 8 is played, turn ends (field cleared), same player goes again?
        // Standard 8-giri: Field is swept, current player plays again.
        if (moveResult.is8Giri) {
            newState.lastPlayedCards = [];
            newState.lastPlayerId = null;
            newState.isSuitLocked = false;
            newState.suitLockSuit = null;
            newState.players.forEach(p => p.hasPassed = false);

            // Check win condition before returning
            if (hand.length === 0) {
                newState.winners.push(currentPlayer);
                newState.players[currentPlayerIndex].rank = newState.winners.length;
                if (newState.winners.length >= newState.players.length - 1) {
                    newState.status = 'round_end';
                    return newState;
                }
                // If 8-giri and win, next player starts? Or 8-giri effect persists?
                // Usually if you go out with 8-giri, the turn passes to next person (field cleared).
                // Let's assume next person starts.
                let nextIndex = (currentPlayerIndex + 1) % newState.players.length;
                while (newState.players[nextIndex].hand.length === 0 && newState.winners.length < newState.players.length) {
                    nextIndex = (nextIndex + 1) % newState.players.length;
                }
                newState.currentTurnIndex = nextIndex;
                return newState;
            }
            return newState; // Same player goes again
        }

        if (hand.length === 0) {
            newState.winners.push(currentPlayer);
            newState.players[currentPlayerIndex].rank = newState.winners.length;
            // If only 1 player left, round ends
            if (newState.winners.length === newState.players.length - 1) {
                newState.status = 'round_end';
                return newState;
            }
        }
    }

    // Next player
    let nextIndex = (currentPlayerIndex + 1) % newState.players.length;

    // Find next active player (not won, not passed)
    let foundNext = false;
    for (let i = 1; i <= newState.players.length; i++) {
        const idx = (currentPlayerIndex + i) % newState.players.length;
        const p = newState.players[idx];

        // If we reached the last player who played cards, they win the trick
        if (p.id === newState.lastPlayerId) {
            // Trick ends. This player starts new trick.
            newState.lastPlayedCards = [];
            newState.lastPlayerId = null;
            newState.isSuitLocked = false;
            newState.suitLockSuit = null;
            newState.players.forEach(pl => pl.hasPassed = false);

            if (p.hand.length === 0) {
                // Pass start to next active player
                let nextStart = (idx + 1) % newState.players.length;
                while (newState.players[nextStart].hand.length === 0) {
                    nextStart = (nextStart + 1) % newState.players.length;
                }
                newState.currentTurnIndex = nextStart;
            } else {
                newState.currentTurnIndex = idx;
            }
            return newState;
        }

        if (p.hand.length > 0 && !p.hasPassed) {
            nextIndex = idx;
            foundNext = true;
            break;
        }
    }

    if (!foundNext) {
        // Everyone else passed or won.
        // The last person who played wins the trick.
        // Field clears.
        // Reset passes.
        newState.lastPlayedCards = [];
        newState.lastPlayerId = null;
        newState.isSuitLocked = false;
        newState.suitLockSuit = null;
        newState.players.forEach(p => p.hasPassed = false);

        // If current player played, they start next.
        if (cards !== null) {
            nextIndex = currentPlayerIndex;
        } else {
            // Current player passed. Who played last?
            // This case is tricky if logic above failed.
            // Fallback: Next active player.
            let nextStart = (currentPlayerIndex + 1) % newState.players.length;
            while (newState.players[nextStart].hand.length === 0) {
                nextStart = (nextStart + 1) % newState.players.length;
            }
            nextIndex = nextStart;
        }
    }

    newState.currentTurnIndex = nextIndex;
    return newState;
}
