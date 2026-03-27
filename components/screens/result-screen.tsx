"use client";

import Image from "next/image";
import styles from "../game.module.css";
import type { RoundResult } from "../game-client";

interface ResultScreenProps {
  roundNum: number;
  maxRounds: number;
  result: RoundResult;
  scorePlayer: number;
  scoreAI: number;
  isLastRound: boolean;
  onNext: () => void;
}

function getScoreInfo(diff: number): { points: number; emoji: string } {
  if (diff === 0) return { points: 10, emoji: "Chinh xac!" };
  if (diff <= 1) return { points: 5, emoji: "Gan dung!" };
  return { points: 0, emoji: "Sai roi!" };
}

function getCardClass(diff: number): string {
  if (diff === 0) return styles.resultCardCorrect;
  if (diff <= 1) return styles.resultCardClose;
  return styles.resultCardWrong;
}

export function ResultScreen({
  roundNum,
  maxRounds,
  result,
  scorePlayer,
  scoreAI,
  isLastRound,
  onNext,
}: ResultScreenProps) {
  const playerDiff = Math.abs(result.playerAnswer - result.correct);
  const aiDiff = Math.abs(result.aiGuess - result.correct);
  
  const playerInfo = getScoreInfo(playerDiff);
  const aiInfo = getScoreInfo(aiDiff);

  return (
    <section className={styles.screen} role="region" aria-label="Ket qua">
      <div className={styles.roundInfo} role="status">
        Vong {roundNum}/{maxRounds}
      </div>
      
      <figure className={styles.imageFrame}>
        <Image
          src={result.annotatedImage}
          alt="Anh ket qua voi cac con vat duoc danh dau"
          width={480}
          height={320}
          style={{ objectFit: "contain", maxHeight: "320px", width: "auto" }}
        />
      </figure>
      
      <p className={styles.correctAnswer} role="status">
        Dap an dung: {result.correct} con vat
      </p>
      <p className={styles.animalDetail}>
        Chi tiet: Cho {result.dog} | Meo {result.cat}
      </p>
      
      <div className={styles.resultCards} role="group" aria-label="Ket qua nguoi choi va AI">
        <article className={`${styles.resultCard} ${getCardClass(playerDiff)}`}>
          <span className={styles.cardLabel}>BAN</span>
          <span className={styles.cardAnswer}>
            Tra loi: {result.playerAnswer} (+{playerInfo.points})
          </span>
        </article>
        <article className={`${styles.resultCard} ${getCardClass(aiDiff)}`}>
          <span className={styles.cardLabel}>AI</span>
          <span className={styles.cardAnswer}>
            Tra loi: {result.aiGuess} (+{aiInfo.points})
          </span>
        </article>
      </div>
      
      <p className={styles.resultMessage} role="status" aria-live="polite">
        {playerInfo.emoji}
      </p>
      <p className={styles.totalScore}>
        Tong diem: Ban {scorePlayer} - AI {scoreAI}
      </p>
      
      <button
        onClick={onNext}
        className={`${styles.btn} ${styles.btnBlue}`}
        type="button"
      >
        {isLastRound ? "VE MENU" : "VONG TIEP THEO"}
      </button>
    </section>
  );
}
