"use client";

import { useState, useRef, useEffect } from "react";
import Image from "next/image";
import styles from "../game.module.css";

interface PlayingScreenProps {
  roundNum: number;
  maxRounds: number;
  scorePlayer: number;
  scoreAI: number;
  imageSrc: string;
  onSubmit: (answer: number) => void;
}

export function PlayingScreen({
  roundNum,
  maxRounds,
  scorePlayer,
  scoreAI,
  imageSrc,
  onSubmit,
}: PlayingScreenProps) {
  const [value, setValue] = useState("");
  const [isProcessing, setIsProcessing] = useState(false);
  const [hasError, setHasError] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    inputRef.current?.focus();
  }, []);

  const handleSubmit = () => {
    if (isProcessing) return;
    
    const trimmed = value.trim();
    if (trimmed === "" || isNaN(Number(trimmed))) {
      setHasError(true);
      setTimeout(() => setHasError(false), 500);
      inputRef.current?.focus();
      return;
    }
    
    setIsProcessing(true);
    onSubmit(parseInt(trimmed, 10));
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter") {
      handleSubmit();
    }
  };

  return (
    <section className={styles.screen} role="region" aria-label="Vong choi">
      <div className={styles.roundInfo} role="status">
        Vong {roundNum}/{maxRounds} | Diem: Ban {scorePlayer} - AI {scoreAI}
      </div>
      
      <figure className={styles.imageFrame}>
        <Image
          src={imageSrc}
          alt="Anh chua cho va meo can dem"
          width={480}
          height={320}
          style={{ objectFit: "contain", maxHeight: "320px", width: "auto" }}
          priority
        />
      </figure>
      
      <p className={styles.question}>Co bao nhieu con vat trong anh?</p>
      <p className={styles.hint}>(Nhan ENTER hoac bam nut de xac nhan)</p>
      
      <div className={styles.inputRow}>
        <div className={`${styles.avatar} ${styles.avatarSmall} ${styles.avatarBlue}`} aria-hidden="true">
          BAN
        </div>
        <label htmlFor="player-input" className="sr-only">Nhap so con vat</label>
        <input
          ref={inputRef}
          id="player-input"
          type="number"
          min="0"
          max="99"
          placeholder="?"
          inputMode="numeric"
          autoComplete="off"
          value={value}
          onChange={(e) => setValue(e.target.value)}
          onKeyDown={handleKeyDown}
          className={`${styles.playerInput} ${hasError ? styles.inputError : ""}`}
          disabled={isProcessing}
        />
        <div className={`${styles.avatar} ${styles.avatarSmall} ${styles.avatarGreen}`} aria-hidden="true">
          AI<br /><span>?</span>
        </div>
      </div>
      
      <button
        onClick={handleSubmit}
        className={`${styles.btn} ${styles.btnBlue}`}
        type="button"
        disabled={isProcessing}
      >
        {isProcessing ? "DANG XU LY..." : "XAC NHAN"}
      </button>
    </section>
  );
}
