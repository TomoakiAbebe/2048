const size = 4;
let board = [];
let score = 0;
let tileElements = {}; // タイル要素のキャッシュ
let tileIdCounter = 0; // タイルのユニークID
let previousBoard = []; // 前回の盤面状態

const gridElement = document.getElementById('grid');
const scoreElement = document.getElementById('score');
const restartButton = document.getElementById('restart');

// タイルの位置を計算（ピクセル値）
function getTilePosition(row, col) {
  // グリッド内の正確な位置を計算（パディング考慮）
  const cellSize = 60;
  const gap = 10;
  return {
    x: col * (cellSize + gap),
    y: row * (cellSize + gap)
  };
}

// 背景の4×4マス目を作成
function createBackgroundGrid() {
  // 既存の背景セルを削除
  const existingBgCells = gridElement.querySelectorAll('.background-cell');
  existingBgCells.forEach(cell => cell.remove());
  
  // 新しい背景セルを作成
  for (let r = 0; r < size; r++) {
    for (let c = 0; c < size; c++) {
      const bgCell = document.createElement('div');
      bgCell.classList.add('background-cell');
      const position = getTilePosition(r, c);
      bgCell.style.left = position.x + 'px';
      bgCell.style.top = position.y + 'px';
      gridElement.appendChild(bgCell);
    }
  }
}

// 盤面初期化
function initBoard() {
  board = [];
  for (let r = 0; r < size; r++) {
    const row = [];
    for (let c = 0; c < size; c++) {
      row.push(0);
    }
    board.push(row);
  }
  score = 0;
  tileElements = {};
  tileIdCounter = 0;
  previousBoard = [];
  
  // hint-overlayを保持してグリッドをクリア
  const hintOverlay = document.getElementById('hint-overlay');
  gridElement.innerHTML = '';
  
  // hint-overlayを再追加
  if (hintOverlay) {
    gridElement.appendChild(hintOverlay);
    hintOverlay.innerHTML = ''; // ヒントをクリア
  } else {
    // hint-overlayがない場合は新しく作成
    const newHintOverlay = document.createElement('div');
    newHintOverlay.classList.add('hint-overlay');
    newHintOverlay.id = 'hint-overlay';
    gridElement.appendChild(newHintOverlay);
  }
  
  createBackgroundGrid();
  
  updateScore();
  addRandomTile();
  addRandomTile();
  drawBoard();
}

// ランダムな空きマスに 2 または 4 を追加
function addRandomTile() {
  const emptyCells = [];
  for (let r = 0; r < size; r++) {
    for (let c = 0; c < size; c++) {
      if (board[r][c] === 0) {
        emptyCells.push({ r, c });
      }
    }
  }
  if (emptyCells.length === 0) return;

  const idx = Math.floor(Math.random() * emptyCells.length);
  const cell = emptyCells[idx];
  // 90% で 2, 10% で 4
  const value = Math.random() < 0.9 ? 2 : 4;
  
  // 新しいタイルのIDを生成
  const tileId = `tile-${tileIdCounter++}`;
  board[cell.r][cell.c] = { value, id: tileId, isNew: true };
}

// 盤面描画
function drawBoard() {
  // 現在表示されているタイルのIDを収集
  const currentTileIds = new Set();
  
  for (let r = 0; r < size; r++) {
    for (let c = 0; c < size; c++) {
      const cell = board[r][c];
      if (cell !== 0) {
        const value = typeof cell === 'object' ? cell.value : cell;
        const tileId = typeof cell === 'object' ? cell.id : `tile-${r}-${c}`;
        const isNew = typeof cell === 'object' ? cell.isNew : false;
        const isMerged = typeof cell === 'object' ? cell.isMerged : false;
        
        currentTileIds.add(tileId);
        
        let tileElement = tileElements[tileId];
        if (!tileElement) {
          // 新しいタイル要素を作成
          tileElement = document.createElement('div');
          tileElement.classList.add('cell');
          tileElement.id = tileId;
          
          // 正しい位置を計算
          const position = getTilePosition(r, c);
          
          // 位置とスタイルを設定（DOM追加前）
          tileElement.style.position = 'absolute';
          tileElement.style.left = position.x + 'px';
          tileElement.style.top = position.y + 'px';
          tileElement.style.transform = 'none'; // transformは使わない
          
          gridElement.appendChild(tileElement);
          tileElements[tileId] = tileElement;
        } else {
          // 既存のタイルの位置を更新
          const position = getTilePosition(r, c);
          tileElement.style.left = position.x + 'px';
          tileElement.style.top = position.y + 'px';
        }
        
        // タイルの値とスタイルを設定
        tileElement.textContent = value;
        tileElement.className = `cell v-${value}`;
        
        // アニメーションクラスを追加
        if (isNew) {
          tileElement.classList.add('tile-new');
          // アニメーション終了後にクラスを削除
          setTimeout(() => {
            tileElement.classList.remove('tile-new');
          }, 200);
        }
        
        if (isMerged) {
          tileElement.classList.add('tile-merged');
          setTimeout(() => {
            tileElement.classList.remove('tile-merged');
          }, 150);
        }
        
        // タイルデータを正規化（次回のため）
        board[r][c] = value;
      }
    }
  }
  
  // 削除されたタイル要素を除去
  Object.keys(tileElements).forEach(tileId => {
    if (!currentTileIds.has(tileId)) {
      const element = tileElements[tileId];
      if (element && element.parentNode) {
        element.parentNode.removeChild(element);
      }
      delete tileElements[tileId];
    }
  });
}

// スコア更新
function updateScore() {
  scoreElement.textContent = score;
}

// 1 行を左に詰めてマージ
function processLine(line) {
  // 0 を除いた配列（値を正規化）
  let arr = line.filter(v => {
    if (typeof v === 'object') {
      return v.value !== 0;
    }
    return v !== 0;
  }).map(cell => {
    if (typeof cell === 'object') {
      return { value: cell.value, id: cell.id };
    }
    return { value: cell, id: `tile-${cell}-${Math.random()}` };
  });

  // マージ処理
  for (let i = 0; i < arr.length - 1; i++) {
    if (arr[i] && arr[i + 1] && arr[i].value === arr[i + 1].value) {
      arr[i].value = arr[i].value * 2;
      arr[i].isMerged = true;
      score += arr[i].value;     // スコア加算
      arr.splice(i + 1, 1); // マージされたタイルを削除
    }
  }

  // 残りを 0 で埋める
  while (arr.length < size) {
    arr.push(0);
  }

  return arr;
}

// ボードを左に移動
function moveLeft() {
  let moved = false;
  for (let r = 0; r < size; r++) {
    const current = board[r].slice();
    const processed = processLine(current);
    if (!arraysEqual(current, processed)) {
      board[r] = processed;
      moved = true;
    }
  }
  return moved;
}

// ボードを右に移動
function moveRight() {
  let moved = false;
  for (let r = 0; r < size; r++) {
    const current = board[r].slice().reverse();
    const processed = processLine(current).reverse();
    if (!arraysEqual(board[r], processed)) {
      board[r] = processed;
      moved = true;
    }
  }
  return moved;
}

// ボードを上に移動
function moveUp() {
  let moved = false;
  for (let c = 0; c < size; c++) {
    const col = [];
    for (let r = 0; r < size; r++) col.push(board[r][c]);

    const processed = processLine(col);

    for (let r = 0; r < size; r++) {
      if (!arraysEqual([board[r][c]], [processed[r]])) {
        board[r][c] = processed[r];
        moved = true;
      }
    }
  }
  return moved;
}

// ボードを下に移動
function moveDown() {
  let moved = false;
  for (let c = 0; c < size; c++) {
    const col = [];
    for (let r = 0; r < size; r++) col.push(board[r][c]);

    const processed = processLine(col.slice().reverse()).reverse();

    for (let r = 0; r < size; r++) {
      if (!arraysEqual([board[r][c]], [processed[r]])) {
        board[r][c] = processed[r];
        moved = true;
      }
    }
  }
  return moved;
}

// 配列比較（値のみを比較）
function arraysEqual(a, b) {
  if (a.length !== b.length) return false;
  for (let i = 0; i < a.length; i++) {
    const aValue = typeof a[i] === 'object' ? a[i].value : a[i];
    const bValue = typeof b[i] === 'object' ? b[i].value : b[i];
    if (aValue !== bValue) return false;
  }
  return true;
}

// 値を取得するヘルパー関数
function getValue(cell) {
  return typeof cell === 'object' ? cell.value : cell;
}

// ゲームオーバー判定
function isGameOver() {
  // 空きマスがあれば継続
  for (let r = 0; r < size; r++) {
    for (let c = 0; c < size; c++) {
      if (getValue(board[r][c]) === 0) return false;
    }
  }
  // 隣接して同じ数があれば継続
  for (let r = 0; r < size; r++) {
    for (let c = 0; c < size; c++) {
      const v = getValue(board[r][c]);
      const rightValue = c + 1 < size ? getValue(board[r][c + 1]) : null;
      const downValue = r + 1 < size ? getValue(board[r + 1][c]) : null;
        
      if (rightValue === v || downValue === v) return false;
    }
  }
  return true;
}

// キー入力処理
document.addEventListener('keydown', (e) => {
  let moved = false;

  switch (e.key) {
    case 'ArrowLeft':
      e.preventDefault(); // デフォルトの動作を防ぐ
      moved = moveLeft();
      break;
    case 'ArrowRight':
      e.preventDefault(); // デフォルトの動作を防ぐ
      moved = moveRight();
      break;
    case 'ArrowUp':
      e.preventDefault(); // デフォルトの動作を防ぐ
      moved = moveUp();
      break;
    case 'ArrowDown':
      e.preventDefault(); // デフォルトの動作を防ぐ
      moved = moveDown();
      break;
    default:
      return; // 矢印キー以外は無視
  }

  if (moved) {
    addRandomTile();
    updateScore();
    drawBoard();
    
    // AI攻略表示を更新
    if (typeof updateHintsIfVisible === 'function') {
      updateHintsIfVisible();
    }
    
    if (isGameOver()) {
      setTimeout(() => {
        alert('Game Over!');
      }, 50);
    }
  }
});

// リスタート
restartButton.addEventListener('click', () => {
  initBoard();
});

// 初期化
initBoard();

// DOM読み込み状態を確認してAI初期化を実行
function initAIWhenReady() {
  console.log('AI初期化準備中...');
  console.log('document.readyState:', document.readyState);
  
  if (document.readyState === 'loading') {
    console.log('DOM読み込み中 - DOMContentLoadedを待機');
    document.addEventListener('DOMContentLoaded', function() {
      console.log('DOMContentLoaded イベント発火');
      setTimeout(initializeAI, 100);
    });
  } else {
    console.log('DOM既に読み込み完了 - 即座にAI初期化');
    setTimeout(initializeAI, 100);
  }
}

// AI初期化を開始
initAIWhenReady();