import { useState } from 'react';
import { useGame } from './hooks/useGame';
import { GameBoard } from './components/GameBoard';
import { Card } from './game/types';
import { isValidMove } from './game/rules';

function App() {
    const { gameState, startGame, handlePlayerMove } = useGame();
    const [selectedCardIds, setSelectedCardIds] = useState<string[]>([]);
    const [message, setMessage] = useState<string>('');

    const handleCardClick = (card: Card) => {
        if (selectedCardIds.includes(card.id)) {
            setSelectedCardIds(selectedCardIds.filter(id => id !== card.id));
        } else {
            setSelectedCardIds([...selectedCardIds, card.id]);
        }
        setMessage('');
    };

    const handlePlay = () => {
        if (!gameState) return;
        const humanPlayer = gameState.players.find(p => p.isHuman);
        if (!humanPlayer) return;

        const selectedCards = humanPlayer.hand.filter(c => selectedCardIds.includes(c.id));

        const validation = isValidMove(selectedCards, gameState);
        if (validation.isValid) {
            handlePlayerMove(selectedCards);
            setSelectedCardIds([]);
            setMessage('');
        } else {
            setMessage(validation.message || '出せません');
        }
    };

    const handlePass = () => {
        handlePlayerMove(null);
        setSelectedCardIds([]);
        setMessage('');
    };

    if (!gameState) {
        return (
            <div className="h-screen flex items-center justify-center bg-green-800">
                <div className="text-center">
                    <h1 className="text-6xl font-bold text-white mb-8 drop-shadow-lg">大富豪</h1>
                    <button
                        onClick={startGame}
                        className="px-8 py-4 bg-yellow-500 hover:bg-yellow-400 text-black font-bold rounded-full text-2xl shadow-lg transition-transform hover:scale-105"
                    >
                        ゲームスタート
                    </button>
                </div>
            </div>
        );
    }

    return (
        <GameBoard
            gameState={gameState}
            selectedCardIds={selectedCardIds}
            onCardClick={handleCardClick}
            onPlay={handlePlay}
            onPass={handlePass}
            message={message}
        />
    );
}

export default App;
