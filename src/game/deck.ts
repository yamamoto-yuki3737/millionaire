import { Card, Rank, Suit } from './types';

export const SUITS: Suit[] = ['spades', 'hearts', 'diamonds', 'clubs'];
export const RANKS: Rank[] = [3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 1, 2];

export function createDeck(): Card[] {
    const deck: Card[] = [];
    let idCounter = 0;

    for (const suit of SUITS) {
        for (const rank of RANKS) {
            deck.push({
                suit,
                rank,
                id: `card-${idCounter++}`,
                isJoker: false,
            });
        }
    }

    // Add 2 Jokers
    deck.push({ suit: null, rank: 0, id: `joker-1`, isJoker: true });
    deck.push({ suit: null, rank: 0, id: `joker-2`, isJoker: true });

    return deck;
}

export function shuffleDeck(deck: Card[]): Card[] {
    const newDeck = [...deck];
    for (let i = newDeck.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [newDeck[i], newDeck[j]] = [newDeck[j], newDeck[i]];
    }
    return newDeck;
}

export function dealCards(deck: Card[], playerCount: number): Card[][] {
    const hands: Card[][] = Array.from({ length: playerCount }, () => []);
    deck.forEach((card, index) => {
        hands[index % playerCount].push(card);
    });
    return hands;
}

// Get strength of a card (considering Revolution)
// 3=0, 4=1, ... 13=10, 1=11, 2=12, Joker=13 (Normal)
// 3=12, 4=11, ... 13=2, 1=1, 2=0, Joker=13 (Revolution)
export function getCardStrength(rank: Rank, isRevolution: boolean): number {
    if (rank === 0) return 13; // Joker is always strongest (usually)

    // Map ranks to 0-12 scale
    // 3->0, 4->1, ..., 2->12
    let strength: number;
    if (rank >= 3 && rank <= 13) {
        strength = rank - 3;
    } else {
        strength = rank + 10; // 1->11, 2->12
    }

    if (isRevolution) {
        return 12 - strength;
    }
    return strength;
}

export function sortHand(hand: Card[], isRevolution: boolean): Card[] {
    return [...hand].sort((a, b) => {
        const strengthA = getCardStrength(a.rank, isRevolution);
        const strengthB = getCardStrength(b.rank, isRevolution);
        if (strengthA !== strengthB) {
            return strengthA - strengthB;
        }
        // Sort by suit if ranks are equal (Spades < Hearts < Diamonds < Clubs is arbitrary, just need consistency)
        const suitOrder: Record<string, number> = { spades: 0, hearts: 1, diamonds: 2, clubs: 3 };
        const suitA = a.suit ? suitOrder[a.suit] : 4;
        const suitB = b.suit ? suitOrder[b.suit] : 4;
        return suitA - suitB;
    });
}
