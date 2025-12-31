// Next, React
import { FC, useState } from 'react';
import pkg from '../../../package.json';

// ❌ DO NOT EDIT ANYTHING ABOVE THIS LINE

export const HomeView: FC = () => {
  return (
    <div className="flex min-h-screen flex-col bg-black text-white">
      {/* HEADER – fake Scrolly feed tabs */}
      <header className="flex items-center justify-center border-b border-white/10 py-3">
        <div className="flex items-center gap-2 rounded-full bg-white/5 px-2 py-1 text-[11px]">
          <button className="rounded-full bg-slate-900 px-3 py-1 font-semibold text-white">
            Feed
          </button>
          <button className="rounded-full px-3 py-1 text-slate-400">
            Casino
          </button>
          <button className="rounded-full px-3 py-1 text-slate-400">
            Kids
          </button>
        </div>
      </header>

      {/* MAIN – central game area (phone frame) */}
      <main className="flex flex-1 items-center justify-center px-4 py-3">
        <div className="relative aspect-[9/16] w-full max-w-sm overflow-hidden rounded-3xl border border-white/10 bg-gradient-to-b from-slate-900 via-slate-950 to-slate-900 shadow-[0_0_40px_rgba(56,189,248,0.35)]">
          {/* Fake “feed card” top bar inside the phone */}
          <div className="flex items-center justify-between px-3 py-2 text-[10px] text-slate-400">
            <span className="rounded-full bg-white/5 px-2 py-1 text-[9px] uppercase tracking-wide">
              Scrolly Game
            </span>
            <span className="text-[9px] opacity-70">#NoCodeJam</span>
          </div>

          {/* The game lives INSIDE this phone frame */}
          <div className="flex h-[calc(100%-26px)] flex-col items-center justify-start px-3 pb-3 pt-1">
            <GameSandbox />
          </div>
        </div>
      </main>

      {/* FOOTER – tiny version text */}
      <footer className="flex h-5 items-center justify-center border-t border-white/10 px-2 text-[9px] text-slate-500">
        <span>Scrolly · v{pkg.version}</span>
      </footer>
    </div>
  );
};

// ✅ THIS IS THE ONLY PART YOU EDIT FOR THE JAM
// Replace this entire GameSandbox component with the one AI generates.
// Keep the name `GameSandbox` and the `FC` type.

const GameSandbox: FC = () => {
  const step = 20;
  const size = 20;
  const bwidth = 2;
  const mazeHeight = 200;
  const mazeWidth = 300;
  const my = mazeHeight / step;
  const mx = mazeWidth / step;
  const initialTime = 120;

  type Cell = { u: number; d: number; l: number; r: number; v: number };
  type Barrier = { x: number; x2: number; y: number; y2: number };

  // Initialize style once
  if (typeof window !== 'undefined' && !document.getElementById('pacman-game-styles')) {
    const style = document.createElement('style');
    style.id = 'pacman-game-styles';
    style.textContent = `
      @font-face {
        font-family: 'Pac-font';
        src: url('/PAC-FONT.TTF') format('truetype');
      }
      @keyframes appear {
        0%, 100% { opacity: 0; }
        50% { opacity: 1; }
      }
    `;
    document.head.appendChild(style);
  }

  // Calculate start/end positions once to ensure they match barriers
  const calculatePositions = () => {
    const max = my;
    const l1 = Math.floor(Math.random() * max) * step;
    const l2 = mazeHeight - step - l1;
    return {
      playerPos: { x: 0, y: l1 + step },
      homePos: { x: mazeWidth + step, y: l2 + step },
      l1,
      l2
    };
  };

  const initialPositions = calculatePositions();

  const [barriers, setBarriers] = useState<Barrier[]>(() => {
    const newGrid: Cell[][] = [];
    for (let i = 0; i < my; i++) {
      const sg: Cell[] = [];
      for (let a = 0; a < mx; a++) {
        sg.push({ u: 0, d: 0, l: 0, r: 0, v: 0 });
      }
      newGrid.push(sg);
    }

    const dirs = ['u', 'd', 'l', 'r'] as const;
    const modDir = {
      u: { y: -1, x: 0, o: 'd' as const },
      d: { y: 1, x: 0, o: 'u' as const },
      l: { y: 0, x: -1, o: 'r' as const },
      r: { y: 0, x: 1, o: 'l' as const },
    };

    const limShuffle = (array: typeof dirs, s: number) => {
      const con = array.slice(0, s);
      const ran = array.slice(s, array.length);
      for (let i = ran.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [ran[i], ran[j]] = [ran[j], ran[i]];
      }
      return con.concat(ran);
    };

    const genMaze = (cx: number, cy: number, s: number, currentGrid: Cell[][]): Cell[][] => {
      const d = limShuffle([...dirs], s);
      const newGrid = currentGrid.map(row => [...row]);
      newGrid[cy][cx].v = 1;

      for (let i = 0; i < d.length; i++) {
        const nx = cx + modDir[d[i]].x;
        const ny = cy + modDir[d[i]].y;

        if (nx >= 0 && nx < mx && ny >= 0 && ny < my && newGrid[ny][nx].v === 0) {
          newGrid[cy][cx][d[i]] = 1;
          newGrid[ny][nx][modDir[d[i]].o] = 1;
          genMaze(nx, ny, i, newGrid);
        }
      }
      return newGrid;
    };

    const generatedGrid = genMaze(0, 0, 0, newGrid);
    const newBarriers: Barrier[] = [];

    for (let x = 0; x < mx; x++) {
      for (let y = 0; y < my; y++) {
        const l = generatedGrid[y][x].l;
        const d = generatedGrid[y][x].d;
        const top = (y + 1) * step;
        const left = (x + 1) * step;

        if (l === 0 && x > 0) {
          newBarriers.push({
            x: left,
            x2: left + bwidth,
            y: top,
            y2: top + step,
          });
        }

        if (d === 0 && y < my - 1) {
          newBarriers.push({
            x: left,
            x2: left + step + bwidth,
            y: top + step,
            y2: top + step + bwidth,
          });
        }
      }
    }

    const l1 = initialPositions.l1;
    const l2 = initialPositions.l2;

    newBarriers.push(
      { x: 0, x2: bwidth, y: step, y2: l1 + step },
      { x: 0, x2: bwidth, y: l1 + step * 2, y2: l1 + step * 2 + l2 },
      { x: mazeWidth + step, x2: mazeWidth + step + bwidth, y: step, y2: l2 + step },
      { x: mazeWidth + step, x2: mazeWidth + step + bwidth, y: l2 + step * 2, y2: l2 + step * 2 + l1 },
      { x: 0, x2: step, y: l1 + step, y2: l1 + step + bwidth },
      { x: 0, x2: step, y: l1 + step * 2, y2: l1 + step * 2 + bwidth },
      { x: mazeWidth + step, x2: mazeWidth + step * 2, y: l2 + step, y2: l2 + step + bwidth },
      { x: mazeWidth + step, x2: mazeWidth + step * 2, y: l2 + step * 2, y2: l2 + step * 2 + bwidth }
    );

    return newBarriers;
  });

  const [playerPos, setPlayerPos] = useState(initialPositions.playerPos);
  const [homePos, setHomePos] = useState(initialPositions.homePos);

  const [time, setTime] = useState(initialTime);
  const [gameStatus, setGameStatus] = useState<'playing' | 'won' | 'lost'>('playing');
  const [emo, setEmo] = useState('🥺');
  const [maxX, setMaxX] = useState(0);
  const [timerId, setTimerId] = useState<number | null>(() => {
    if (typeof window !== 'undefined') {
      return window.setInterval(() => {
        setTime((t) => {
          if (t <= 1) {
            setGameStatus('lost');
            return 0;
          }
          return t - 1;
        });
      }, 1000);
    }
    return null;
  });

  const initializeMaze = () => {
    const newGrid: Cell[][] = [];
    for (let i = 0; i < my; i++) {
      const sg: Cell[] = [];
      for (let a = 0; a < mx; a++) {
        sg.push({ u: 0, d: 0, l: 0, r: 0, v: 0 });
      }
      newGrid.push(sg);
    }

    const dirs = ['u', 'd', 'l', 'r'] as const;
    const modDir = {
      u: { y: -1, x: 0, o: 'd' as const },
      d: { y: 1, x: 0, o: 'u' as const },
      l: { y: 0, x: -1, o: 'r' as const },
      r: { y: 0, x: 1, o: 'l' as const },
    };

    const limShuffle = (array: typeof dirs, s: number) => {
      const con = array.slice(0, s);
      const ran = array.slice(s, array.length);
      for (let i = ran.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [ran[i], ran[j]] = [ran[j], ran[i]];
      }
      return con.concat(ran);
    };

    const genMaze = (cx: number, cy: number, s: number, currentGrid: Cell[][]): Cell[][] => {
      const d = limShuffle([...dirs], s);
      const newGrid = currentGrid.map(row => [...row]);
      newGrid[cy][cx].v = 1;

      for (let i = 0; i < d.length; i++) {
        const nx = cx + modDir[d[i]].x;
        const ny = cy + modDir[d[i]].y;

        if (nx >= 0 && nx < mx && ny >= 0 && ny < my && newGrid[ny][nx].v === 0) {
          newGrid[cy][cx][d[i]] = 1;
          newGrid[ny][nx][modDir[d[i]].o] = 1;
          genMaze(nx, ny, i, newGrid);
        }
      }
      return newGrid;
    };

    const generatedGrid = genMaze(0, 0, 0, newGrid);
    const newBarriers: Barrier[] = [];

    for (let x = 0; x < mx; x++) {
      for (let y = 0; y < my; y++) {
        const l = generatedGrid[y][x].l;
        const d = generatedGrid[y][x].d;
        const top = (y + 1) * step;
        const left = (x + 1) * step;

        if (l === 0 && x > 0) {
          newBarriers.push({
            x: left,
            x2: left + bwidth,
            y: top,
            y2: top + step,
          });
        }

        if (d === 0 && y < my - 1) {
          newBarriers.push({
            x: left,
            x2: left + step + bwidth,
            y: top + step,
            y2: top + step + bwidth,
          });
        }
      }
    }

    const max = my;
    const l1 = Math.floor(Math.random() * max) * step;
    const l2 = mazeHeight - step - l1;

    newBarriers.push(
      { x: 0, x2: bwidth, y: step, y2: l1 + step },
      { x: 0, x2: bwidth, y: l1 + step * 2, y2: l1 + step * 2 + l2 },
      { x: mazeWidth + step, x2: mazeWidth + step + bwidth, y: step, y2: l2 + step },
      { x: mazeWidth + step, x2: mazeWidth + step + bwidth, y: l2 + step * 2, y2: l2 + step * 2 + l1 },
      { x: 0, x2: step, y: l1 + step, y2: l1 + step + bwidth },
      { x: 0, x2: step, y: l1 + step * 2, y2: l1 + step * 2 + bwidth },
      { x: mazeWidth + step, x2: mazeWidth + step * 2, y: l2 + step, y2: l2 + step + bwidth },
      { x: mazeWidth + step, x2: mazeWidth + step * 2, y: l2 + step * 2, y2: l2 + step * 2 + bwidth }
    );

    setBarriers(newBarriers);
    const newPlayerPos = { x: 0, y: l1 + step };
    const newHomePos = { x: mazeWidth + step, y: l2 + step };
    setPlayerPos(newPlayerPos);
    setHomePos(newHomePos);
    setMaxX(0);
    setEmo('🥺');
  }

  const checkXboundry = (dir: 'l' | 'r', x: number, y: number): boolean => {
    const newX = dir === 'r' ? x + step : x - step;
    
    // Check boundaries
    if (newX < 0 || newX > mazeWidth + step) return false;
    
    // Check each barrier for collision
    for (const barrier of barriers) {
      // Check if player's Y position overlaps with barrier's Y range
      const playerTop = y;
      const playerBottom = y + size;
      const barrierTop = barrier.y;
      const barrierBottom = barrier.y2;
      
      // If Y ranges don't overlap, skip this barrier
      if (playerBottom <= barrierTop || playerTop >= barrierBottom) continue;
      
      // Y ranges overlap, now check if player is trying to CROSS the barrier
      const currentLeft = x;
      const currentRight = x + size;
      const newLeft = newX;
      const newRight = newX + size;
      const barrierLeft = barrier.x;
      const barrierRight = barrier.x2;
      
      // Check if barrier is in the PATH of movement (crossing detection)
      if (dir === 'r') {
        // Moving right: barrier must be between current right edge and new right edge
        if (barrierRight > currentRight && barrierLeft < newRight) {
          // -----
          return true;
        }
      } else {
        // Moving left: barrier must be between new left edge and current left edge
        if (barrierLeft < currentLeft && barrierRight > newLeft) {
          // -----
          return true;
        }
      }
    }
    return true;
  };

  const checkYboundry = (dir: 'u' | 'd', x: number, y: number): boolean => {
    const newY = dir === 'd' ? y + step : y - step;
    
    // Check boundaries - allow movement within maze area (step to mazeHeight + step)
    if (newY < step || newY + size > mazeHeight + step) return false;
    
    // Check each barrier for collision
    for (const barrier of barriers) {
      // Check if player's X position overlaps with barrier's X range
      const playerLeft = x;
      const playerRight = x + size;
      const barrierLeft = barrier.x;
      const barrierRight = barrier.x2;
      
      // If X ranges don't overlap, skip this barrier
      if (playerRight <= barrierLeft || playerLeft >= barrierRight) continue;
      
      // X ranges overlap, now check if player is trying to CROSS the barrier
      const currentTop = y;
      const currentBottom = y + size;
      const newTop = newY;
      const newBottom = newY + size;
      const barrierTop = barrier.y;
      const barrierBottom = barrier.y2;
      
      // Check if barrier is in the PATH of movement (crossing detection)
      if (dir === 'd') {
        // Moving down: barrier must be between current bottom edge and new bottom edge
        if (barrierBottom > currentBottom && barrierTop < newBottom) {
          // -----
          return true;
        }
      } else {
        // Moving up: barrier must be between new top edge and current top edge
        if (barrierTop < currentTop && barrierBottom > newTop) {
          // -----
          return true;
        }
      }
    }
    return true;
  };

  const updateEmo = (newX: number, newY: number, lr: boolean) => {
    if (lr) {
      if (newX < maxX) {
        setEmo('🙄');
      }
      if (newX < maxX - 2 * step) {
        setEmo('😒');
      }
      if (newX < maxX - 4 * step) {
        setEmo('😣');
      }
      if (newX < maxX - 6 * step) {
        setEmo('🤬');
      }
      if (newX >= maxX) {
        if (newX > mazeWidth * 0.6) {
          setEmo('😀');
        } else {
          setEmo('🙂');
        }
        setMaxX(newX);
      }
      if (newX === 0) {
        setEmo('😢');
      }
      if (newX > mazeWidth - step && newY === homePos.y) {
        setEmo('🤗');
      }
      if (newX > mazeWidth) {
        setEmo('');
      }
    } else {
      if (newX > mazeWidth - step && newY === homePos.y) {
        setEmo('🤗');
      } else if (newX > mazeWidth - step && newY !== homePos.y) {
        setEmo('🙄');
      }
    }
  };

  const move = (dir: 'u' | 'd' | 'l' | 'r') => {
    if (gameStatus !== 'playing') return;

    setPlayerPos((prev) => {
      let newX = prev.x;
      let newY = prev.y;

      if (dir === 'u' && checkYboundry('u', prev.x, prev.y)) {
        newY = prev.y - step;
        updateEmo(newX, newY, false);
      } else if (dir === 'd' && checkYboundry('d', prev.x, prev.y)) {
        newY = prev.y + step;
        updateEmo(newX, newY, false);
      } else if (dir === 'l' && checkXboundry('l', prev.x, prev.y)) {
        newX = prev.x - step;
        updateEmo(newX, newY, true);
      } else if (dir === 'r' && checkXboundry('r', prev.x, prev.y)) {
        newX = prev.x + step;
        updateEmo(newX, newY, true);
      }

      if (newX > mazeWidth && Math.abs(newY - homePos.y) < step) {
        setGameStatus('won');
        if (timerId !== null) {
          clearInterval(timerId);
          setTimerId(null);
        }
      }

      return { x: newX, y: newY };
    });
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (gameStatus !== 'playing') return;
    e.preventDefault();
    e.stopPropagation();
    switch (e.code) {
      case 'ArrowUp':
      case 'KeyW':
        move('u');
        break;
      case 'ArrowDown':
      case 'KeyS':
        move('d');
        break;
      case 'ArrowLeft':
      case 'KeyA':
        move('l');
        break;
      case 'ArrowRight':
      case 'KeyD':
        move('r');
        break;
    }
  };

  const restart = () => {
    if (timerId !== null) {
      clearInterval(timerId);
    }
    setTime(initialTime);
    setGameStatus('playing');
    setEmo('🥺');
    setMaxX(0);
    initializeMaze();
    const id = window.setInterval(() => {
      setTime((t) => {
        if (t <= 1) {
          setGameStatus('lost');
          return 0;
        }
        return t - 1;
      });
    }, 1000);
    setTimerId(id);
  };

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60).toString().padStart(2, '0');
    const secs = (seconds % 60).toString().padStart(2, '0');
    return `${mins}:${secs}`;
  };

  return (
    <div 
      id="game-container"
      className="flex flex-col items-center justify-center w-full h-full relative outline-none"
      onKeyDown={handleKeyDown}
      tabIndex={0}
      style={{ outline: 'none' }}
      onMouseDown={(e) => {
        (e.currentTarget as HTMLElement).focus();
      }}
    >
      <div className="flex flex-col items-center gap-2 mb-2">
        <div className="flex items-center gap-2">
          <span className="text-slate-400 font-mono text-xs">⏰</span>
          <span className={`font-mono text-base ${time <= 10 ? 'text-red-500 animate-pulse' : 'text-white'}`}>
            {formatTime(time)}
          </span>
        </div>
        
      </div>

      <div className="relative" style={{ width: mazeWidth + step * 2, height: mazeHeight + step * 2 }}>
        <div
          className="absolute rounded-full flex items-center justify-center text-lg"
          style={{
            left: `${playerPos.x}px`,
            top: `${playerPos.y}px`,
            width: `${size}px`,
            height: `${size}px`,
          }}
        >
          {emo}
        </div>
        <div
          className="absolute rounded-full flex items-center justify-center text-lg"
          style={{
            left: `${homePos.x}px`,
            top: `${homePos.y}px`,
            width: `${size}px`,
            height: `${size}px`,
          }}
        >
          {gameStatus === 'won' ? '🥳' : '🏠'}
        </div>
        {barriers.map((barrier, i) => (
          <div
            key={i}
            className="absolute bg-white"
            style={{
              left: `${barrier.x}px`,
              top: `${barrier.y}px`,
              width: `${barrier.x2 - barrier.x}px`,
              height: `${barrier.y2 - barrier.y}px`,
            }}
          />
        ))}
        <div
          className="absolute bg-white"
          style={{ top: `${step}px`, left: `${step}px`, width: `${mazeWidth}px`, height: `${bwidth}px` }}
        />
        <div
          className="absolute bg-white"
          style={{ top: `${mazeHeight + step}px`, left: `${step}px`, width: `${mazeWidth + bwidth}px`, height: `${bwidth}px` }}
        />
      </div>

      <div className="mt-4 grid grid-cols-3 grid-rows-2 gap-1 w-48 h-32">
        <div />
        <button
          onClick={() => move('u')}
          className="border-2 border-white rounded-lg flex items-center justify-center text-white text-xl active:scale-95"
        >
          ↑
        </button>
        <div />
        <button
          onClick={() => move('l')}
          className="border-2 border-white rounded-lg flex items-center justify-center text-white text-xl active:scale-95"
        >
          ←
        </button>
        <button
          onClick={() => move('d')}
          className="border-2 border-white rounded-lg flex items-center justify-center text-white text-xl active:scale-95"
        >
          ↓
        </button>
        <button
          onClick={() => move('r')}
          className="border-2 border-white rounded-lg flex items-center justify-center text-white text-xl active:scale-95"
        >
          →
        </button>
      </div>

      {(gameStatus === 'won' || gameStatus === 'lost') && (
        <div className="fixed inset-0 bg-black/90 flex items-center justify-center z-50">
          <div className="bg-yellow-400 rounded-lg p-6 text-center">
            <h2 className="text-3xl font-bold text-gray-900 mb-4" style={{ fontFamily: 'Pac-font, sans-serif' }}>
              {gameStatus === 'won' ? 'You Win!' : 'You Lose'}
            </h2>
            
            <button
              onClick={restart}
              className="bg-gray-900 text-white rounded-lg px-6 py-3 text-lg font-semibold active:scale-95"
              style={{ fontFamily: 'Pac-font, sans-serif' }}
            >
              {gameStatus === 'won' ? 'Play Again!' : 'Try Again!'}
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

 