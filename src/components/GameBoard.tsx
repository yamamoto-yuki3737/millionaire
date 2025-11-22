import React from 'react';
import { GameState, Card as CardType } from '../game/types';
import { Card } from './Card';
import { Hand } from './Hand';
import { AnimatePresence, motion } from 'framer-motion';

interface GameBoardProps {
    gameState: GameState;
    selectedCardIds: string[];
    onCardClick: (card: CardType) => void;
    onPlay: () => void;
    onPass: () => void;
    message?: string;
}

export const GameBoard: React.FC<GameBoardProps> = ({
    gameState,
    selectedCardIds,
    onCardClick,
    onPlay,
    onPass,
    message
}) => {
    const humanPlayer = gameState.players.find(p => p.isHuman);
    const opponents = gameState.players.filter(p => !p.isHuman);

    return (
        <div className="flex flex-col h-screen bg-green-800 text-white overflow-hidden relative">
            {/* Top Area: Opponents */}
            <div className="flex justify-around p-4">
                {opponents.map(player => (
                    <div key={player.id} className="flex flex-col items-center">
                        <div className="text-sm font-bold mb-1">{player.name} ({player.role})</div>
                        <div className="relative">
                            {/* Show back of cards for opponents */}
                            <div className="flex -space-x-12">
                                <AnimatePresence>
                                    {player.hand.map((card, i) => (
                                        <Card key={card.id} card={card} isHidden className="scale-75" />
                                    ))}
                                </AnimatePresence>
                            </div>
                            <div className="absolute -bottom-2 right-0 bg-black bg-opacity-50 px-2 rounded text-xs">
                                {player.hand.length}枚
                            </div>
                        </div>
                        {player.hasPassed && <div className="text-yellow-400 font-bold mt-1">PASS</div>}
                        {gameState.winners.some(w => w.id === player.id) && <div className="text-yellow-400 font-bold mt-1">WIN!</div>}
                    </div>
                ))}
            </div>

            {/* Center Area: Field & Status */}
            <div className="flex-1 flex flex-col items-center justify-center relative">
                {/* Game Status Info */}
                <div className="absolute top-4 left-4 bg-black bg-opacity-30 p-2 rounded text-sm">
                    <div>革命: {gameState.isRevolution ? 'あり' : 'なし'}</div>
                    <div>縛り: {gameState.isSuitLocked ? 'あり' : 'なし'}</div>
                    <div>ラウンド: {gameState.roundCount + 1}</div>
                </div>

                {/* Field Cards */}
                <div className="relative w-64 h-48 flex items-center justify-center">
                    {gameState.fieldCards.length > 0 ? (
                        <div className="flex -space-x-8">
                            <AnimatePresence>
                                {gameState.lastPlayedCards.map((card) => (
                                    <motion.div
                                        key={card.id}
                                        initial={{ opacity: 0, y: 50, scale: 0.5 }}
                                        animate={{ opacity: 1, y: 0, scale: 1 }}
                                        exit={{ opacity: 0, scale: 0.5 }}
                                        transition={{ type: "spring", stiffness: 300, damping: 20 }}
                                    >
                                        <Card card={card} />
                                    </motion.div>
                                ))}
                            </AnimatePresence>
                        </div>
                    ) : (
                        <div className="text-white opacity-50 border-2 border-dashed border-white rounded-lg w-32 h-48 flex items-center justify-center">
                            場
                        </div>
                    )}
                </div>

                {/* Message/Turn Indicator */}
                <div className="mt-8 text-xl font-bold h-8">
                    {gameState.status === 'round_end' ? (
                        <span className="text-yellow-300">ラウンド終了！</span>
                    ) : (
                        gameState.players[gameState.currentTurnIndex].isHuman ? (
                            <motion.span
                                animate={{ scale: [1, 1.1, 1] }}
                                transition={{ repeat: Infinity, duration: 1 }}
                                className="text-blue-300"
                            >
                                あなたの番です
                            </motion.span>
                        ) : (
                            <span>{gameState.players[gameState.currentTurnIndex].name} の番です...</span>
                        )
                    )}
                </div>
                {message && <div className="text-red-400 font-bold mt-2">{message}</div>}
            </div>

            {/* Bottom Area: Human Player */}
            <div className="bg-green-900 p-4 pb-8 flex flex-col items-center shadow-inner">
                <div className="flex justify-between w-full max-w-4xl mb-2 px-4 items-end">
                    <div className="text-lg font-bold">{humanPlayer?.name} ({humanPlayer?.role})</div>
                    <div className="flex space-x-4">
                        <button
                            onClick={onPass}
                            disabled={!gameState.players[gameState.currentTurnIndex].isHuman || gameState.status !== 'playing'}
                            className="px-6 py-2 bg-gray-600 hover:bg-gray-500 rounded text-white font-bold disabled:opacity-50 transition-colors"
                        >
                            パス
                        </button>
                        <button
                            onClick={onPlay}
                            disabled={!gameState.players[gameState.currentTurnIndex].isHuman || gameState.status !== 'playing'}
                            className="px-6 py-2 bg-blue-600 hover:bg-blue-500 rounded text-white font-bold disabled:opacity-50 transition-colors"
                        >
                            出す
                        </button>
                    </div>
                </div>

                {humanPlayer && (
                    <Hand
                        cards={humanPlayer.hand}
                        selectedCardIds={selectedCardIds}
                        onCardClick={onCardClick}
                        isCurrentPlayer={gameState.players[gameState.currentTurnIndex].isHuman && gameState.status === 'playing'}
                    />
                )}
                {humanPlayer?.hasPassed && <div className="text-yellow-400 font-bold absolute bottom-32">PASS</div>}
                {gameState.winners.some(w => w.id === humanPlayer?.id) && <div className="text-yellow-400 font-bold text-2xl absolute bottom-40">WINNER!</div>}
            </div>
        </div>
    );
};
