"use client";

import styles from "../game.module.css";

interface MenuScreenProps {
  onStart: () => void;
  lastScore: { player: number; ai: number } | null;
}

export function MenuScreen({ onStart, lastScore }: MenuScreenProps) {
  return (
    <section className={styles.screen} role="region" aria-label="Menu chinh">
      <h1 className={styles.title}>GAME DEM THU CUNG</h1>
      <p className={styles.subtitle}>Nguoi vs Nguoi May</p>
      
      <div className={styles.vsRow} aria-hidden="true">
        <div className={`${styles.avatar} ${styles.avatarBlue}`}>NGUOI</div>
        <span className={styles.vsText}>VS</span>
        <div className={`${styles.avatar} ${styles.avatarGreen}`}>AI</div>
      </div>
      
      {lastScore && (
        <div className={styles.scoreDisplay} role="status" aria-live="polite">
          Ket qua: Ban {lastScore.player} - AI {lastScore.ai}
        </div>
      )}
      
      <button 
        onClick={onStart} 
        className={`${styles.btn} ${styles.btnBlue}`}
        type="button"
      >
        BAT DAU CHOI
      </button>
      
      <p className={styles.hint}>Dem so cho va meo trong anh!</p>
    </section>
  );
}
