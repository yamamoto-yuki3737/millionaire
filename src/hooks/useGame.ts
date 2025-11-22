import { useState, useEffect, useCallback } from 'react';
import { GameState, Card } from '../game/types';
import { initializeGame, playTurn } from '../game/engine';
import { getAiMove } from '../game/ai';

export function useGame() {
    const [gameState, setGameState] = useState<GameState | null>(null);

    const startGame = useCallback(() => {
        const players = ['あなた', 'CPU 1', 'CPU 2', 'CPU 3'];
        setGameState(initializeGame(players));
    }, []);

    const handlePlayerMove = useCallback((cards: Card[] | null) => {
        if (!gameState) return;
        const newState = playTurn(gameState, cards);
        setGameState(newState);
    }, [gameState]);

    // AI Turn handling
    useEffect(() => {
        if (!gameState || gameState.status !== 'playing') return;

        const currentPlayer = gameState.players[gameState.currentTurnIndex];
        if (!currentPlayer.isHuman) {
            // AI Turn
            const timer = setTimeout(() => {
                const move = getAiMove(currentPlayer, gameState);
                const newState = playTurn(gameState, move);
                setGameState(newState);
            }, 1000); // Delay for visual effect

            return () => clearTimeout(timer);
        }
    }, [gameState]);

    return {
        gameState,
        startGame,
        handlePlayerMove,
    };
}
