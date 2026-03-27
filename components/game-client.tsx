"use client";

import { useState, useCallback, useRef, useEffect } from "react";
import { MenuScreen } from "./screens/menu-screen";
import { LoadingScreen } from "./screens/loading-screen";
import { PlayingScreen } from "./screens/playing-screen";
import { ResultScreen } from "./screens/result-screen";
import { LABELS } from "@/lib/game-data";
import styles from "./game.module.css";

export type Screen = "menu" | "loading" | "playing" | "result";
export type RoundResult = {
  correct: number;
  playerAnswer: number;
  aiGuess: number;
  dog: number;
  cat: number;
  annotatedImage: string;
};

const MAX_ROUNDS = 3;
const IMAGE_FILES = Object.keys(LABELS);

export function GameClient() {
  const [screen, setScreen] = useState<Screen>("menu");
  const [scorePlayer, setScorePlayer] = useState(0);
  const [scoreAI, setScoreAI] = useState(0);
  const [roundNum, setRoundNum] = useState(0);
  const [currentImage, setCurrentImage] = useState<string | null>(null);
  const [loadingText, setLoadingText] = useState("Đang tải ảnh...");
  const [roundResult, setRoundResult] = useState<RoundResult | null>(null);
  const [lastGameScore, setLastGameScore] = useState<{ player: number; ai: number } | null>(null);
  
  const usedImagesRef = useRef<string[]>([]);

  const getRandomImage = useCallback(() => {
    const availableImages = IMAGE_FILES.filter(
      (img) => !usedImagesRef.current.includes(img)
    );
    if (availableImages.length === 0) {
      usedImagesRef.current = [];
      return IMAGE_FILES[Math.floor(Math.random() * IMAGE_FILES.length)];
    }
    return availableImages[Math.floor(Math.random() * availableImages.length)];
  }, []);

  const simulateAI = useCallback((correctAnswer: number) => {
    // AI has 70% chance to be correct, 20% to be off by 1, 10% to be off by more
    const rand = Math.random();
    if (rand < 0.7) return correctAnswer;
    if (rand < 0.9) return correctAnswer + (Math.random() < 0.5 ? 1 : -1);
    return Math.max(0, correctAnswer + (Math.floor(Math.random() * 3) - 1) * 2);
  }, []);

  const startGame = useCallback(() => {
    setRoundNum(0);
    setScorePlayer(0);
    setScoreAI(0);
    usedImagesRef.current = [];
    setLastGameScore(null);
    startRound();
  }, []);

  const startRound = useCallback(() => {
    setScreen("loading");
    setLoadingText("Đang tải ảnh...");
    
    const imageName = getRandomImage();
    usedImagesRef.current.push(imageName);
    setCurrentImage(imageName);
    
    // Simulate loading
    setTimeout(() => {
      setLoadingText("AI đang phân tích...");
      setTimeout(() => {
        setScreen("playing");
      }, 800);
    }, 500);
  }, [getRandomImage]);

  const submitAnswer = useCallback((playerAnswer: number) => {
    if (!currentImage) return;
    
    const correct = LABELS[currentImage as keyof typeof LABELS];
    const aiGuess = simulateAI(correct);
    
    // Calculate scores
    const playerDiff = Math.abs(playerAnswer - correct);
    const aiDiff = Math.abs(aiGuess - correct);
    
    let playerPoints = 0;
    let aiPoints = 0;
    
    if (playerDiff === 0) playerPoints = 10;
    else if (playerDiff <= 1) playerPoints = 5;
    
    if (aiDiff === 0) aiPoints = 10;
    else if (aiDiff <= 1) aiPoints = 5;
    
    setScorePlayer(prev => prev + playerPoints);
    setScoreAI(prev => prev + aiPoints);
    
    // Simulate dog/cat breakdown (rough estimate)
    const dog = Math.floor(correct * 0.5);
    const cat = correct - dog;
    
    setRoundResult({
      correct,
      playerAnswer,
      aiGuess,
      dog,
      cat,
      annotatedImage: `/anh_test/${currentImage}`,
    });
    
    setScreen("result");
  }, [currentImage, simulateAI]);

  const nextRound = useCallback(() => {
    const nextRoundNum = roundNum + 1;
    if (nextRoundNum >= MAX_ROUNDS) {
      setLastGameScore({ player: scorePlayer, ai: scoreAI });
      setScreen("menu");
    } else {
      setRoundNum(nextRoundNum);
      startRound();
    }
  }, [roundNum, scorePlayer, scoreAI, startRound]);

  return (
    <div className={styles.gameContainer}>
      {screen === "menu" && (
        <MenuScreen 
          onStart={startGame} 
          lastScore={lastGameScore}
        />
      )}
      {screen === "loading" && (
        <LoadingScreen loadingText={loadingText} />
      )}
      {screen === "playing" && currentImage && (
        <PlayingScreen
          roundNum={roundNum + 1}
          maxRounds={MAX_ROUNDS}
          scorePlayer={scorePlayer}
          scoreAI={scoreAI}
          imageSrc={`/anh_test/${currentImage}`}
          onSubmit={submitAnswer}
        />
      )}
      {screen === "result" && roundResult && (
        <ResultScreen
          roundNum={roundNum + 1}
          maxRounds={MAX_ROUNDS}
          result={roundResult}
          scorePlayer={scorePlayer}
          scoreAI={scoreAI}
          isLastRound={roundNum + 1 >= MAX_ROUNDS}
          onNext={nextRound}
        />
      )}
    </div>
  );
}
