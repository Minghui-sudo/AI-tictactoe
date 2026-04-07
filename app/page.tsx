"use client";
import { useState } from "react";

export default function Home() {
  const [board, setBoard] = useState(Array(9).fill(null));
  const [gameOver, setGameOver] = useState(false);

  const [score, setScore] = useState({
    player: 0,
    ai: 0,
    draw: 0,
  });

  // 🔊 音效（100%稳定）
  const playSound = (type: string) => {
    if (typeof window === "undefined") return;

    const ctx = new AudioContext();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.connect(gain);
    gain.connect(ctx.destination);

    if (type === "click") osc.frequency.value = 600;
    if (type === "ai") osc.frequency.value = 300;
    if (type === "reset") osc.frequency.value = 800;

    osc.start();
    gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 0.1);
  };

  const checkWinner = (b: any[]) => {
    const lines = [
      [0,1,2],[3,4,5],[6,7,8],
      [0,3,6],[1,4,7],[2,5,8],
      [0,4,8],[2,4,6]
    ];
    for (let [a,b1,c] of lines) {
      if (b[a] && b[a] === b[b1] && b[a] === b[c]) {
        return b[a];
      }
    }
    return null;
  };

  const handleClick = (index: number) => {
    if (board[index] || gameOver) return;

    playSound("click"); // 🔊 玩家

    const newBoard = [...board];
    newBoard[index] = "X";
    setBoard(newBoard);

    const winner = checkWinner(newBoard);

    if (winner === "X") {
      setScore((s) => ({ ...s, player: s.player + 1 }));
      setGameOver(true);
      return;
    }

    if (!newBoard.includes(null)) {
      setScore((s) => ({ ...s, draw: s.draw + 1 }));
      setGameOver(true);
      return;
    }

    setTimeout(() => {
      aiMove(newBoard);
    }, 400);
  };

  const aiMove = (b: any[]) => {
    const bestMove = minimax(b, "O").index;

    if (bestMove !== undefined) {
      const newBoard = [...b];
      newBoard[bestMove] = "O";

      playSound("ai"); // 🔊 AI

      setBoard(newBoard);

      const winner = checkWinner(newBoard);

      if (winner === "O") {
        setScore((s) => ({ ...s, ai: s.ai + 1 }));
        setGameOver(true);
        return;
      }

      if (!newBoard.includes(null)) {
        setScore((s) => ({ ...s, draw: s.draw + 1 }));
        setGameOver(true);
      }
    }
  };

  const minimax = (newBoard: any[], player: string) => {
    const availSpots = newBoard
      .map((v, i) => (v === null ? i : null))
      .filter((v) => v !== null);

    const winner = checkWinner(newBoard);

    if (winner === "X") return { score: -10 };
    if (winner === "O") return { score: 10 };
    if (availSpots.length === 0) return { score: 0 };

    let moves: any[] = [];

    for (let i of availSpots) {
      let move: any = {};
      move.index = i;

      newBoard[i] = player;

      move.score =
        player === "O"
          ? minimax(newBoard, "X").score
          : minimax(newBoard, "O").score;

      newBoard[i] = null;
      moves.push(move);
    }

    let bestMove = 0;

    if (player === "O") {
      let bestScore = -Infinity;
      for (let i = 0; i < moves.length; i++) {
        if (moves[i].score > bestScore) {
          bestScore = moves[i].score;
          bestMove = i;
        }
      }
    } else {
      let bestScore = Infinity;
      for (let i = 0; i < moves.length; i++) {
        if (moves[i].score < bestScore) {
          bestScore = moves[i].score;
          bestMove = i;
        }
      }
    }

    return moves[bestMove];
  };

  const winner = checkWinner(board);

  return (
    <div style={{
      minHeight: "100vh",
      background: "linear-gradient(to bottom right, #ffe4ec, #ffd6e0)",
      display: "flex",
      justifyContent: "center",
      alignItems: "center"
    }}>
      <div style={{
        background: "white",
        padding: "30px",
        borderRadius: "20px",
        boxShadow: "0 10px 30px rgba(0,0,0,0.1)",
        textAlign: "center"
      }}>
        <h1 style={{ color: "#ff4d88" }}>
          💗 Minghui's AI Tic-Tac-Toe
        </h1>

        <p style={{ color: "#888" }}>
          You (X) vs Smart AI (O)
        </p>

        {/* ✅ 计分 */}
        <div style={{ margin: "10px", color: "#555" }}>
          You: {score.player} | AI: {score.ai} | Draw: {score.draw}
        </div>

        <div style={{
          display: "grid",
          gridTemplateColumns: "repeat(3, 90px)",
          gap: "10px",
          margin: "20px auto"
        }}>
          {board.map((cell, i) => (
            <div
              key={i}
              onClick={() => handleClick(i)}
              style={{
                width: "90px",
                height: "90px",
                borderRadius: "15px",
                background: "#fff0f5",
                fontSize: "36px",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                cursor: "pointer"
              }}
            >
              {cell}
            </div>
          ))}
        </div>

        <h2 style={{ color: "#ff4d88" }}>
          {winner
            ? `${winner} Wins!`
            : gameOver
            ? "It's a Draw!"
            : "Your Turn"}
        </h2>

        <button
          onClick={() => {
            playSound("reset"); // 🔊
            setBoard(Array(9).fill(null));
            setGameOver(false);
          }}
          style={{
            marginTop: "15px",
            padding: "10px 20px",
            borderRadius: "25px",
            border: "none",
            background: "#ff4d88",
            color: "white",
            cursor: "pointer"
          }}
        >
          Restart
        </button>
      </div>
    </div>
  );
}