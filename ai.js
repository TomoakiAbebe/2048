// 2048攻略AI機能
class GameAI {
  constructor() {
    console.log('GameAIコンストラクタが呼び出されました');
    
    this.isHintVisible = false;
    this.hintToggleButton = null;
    this.hintOverlay = null;
    
    this.init();
  }

  init() {
    // DOM要素を取得
    this.hintToggleButton = document.getElementById('hint-toggle');
    this.hintOverlay = document.getElementById('hint-overlay');
    
    console.log('GameAI init - hintToggleButton:', this.hintToggleButton);
    console.log('GameAI init - hintOverlay:', this.hintOverlay);
    
    if (this.hintToggleButton && this.hintOverlay) {
      console.log('GameAI: すべてのDOM要素が正常に取得できました');
    } else {
      console.error('GameAI: DOM要素の取得に失敗しました');
      if (!this.hintToggleButton) console.error(' - hintToggleButtonがなnull');
      if (!this.hintOverlay) console.error(' - hintOverlayがなnull');
    }
  }

  // 攻略表示のオン/オフ切り替え
  toggleHints() {
    console.log('toggleHints関数が呼び出されました');
    console.log('現在の状態:', this.isHintVisible);
    
    this.isHintVisible = !this.isHintVisible;
    
    if (this.hintToggleButton) {
      this.hintToggleButton.textContent = this.isHintVisible ? '攻略非表示' : '攻略表示';
    }
    
    console.log('新しい状態:', this.isHintVisible);
    
    if (this.isHintVisible) {
      console.log('ヒントを表示します');
      this.showDirectionHints();
    } else {
      console.log('ヒントを非表示にします');
      this.hideDirectionHints();
    }
  }

  // 方向ヒントを表示
  showDirectionHints() {
    console.log('ヒント表示を開始します');
    
    const bestMoves = this.getBestMoves();
    console.log('取得した最適手:', bestMoves);
    
    this.clearHints();
    
    if (bestMoves.length === 0) {
      console.log('有効な手がありません');
      return;
    }

    // 最高スコアを取得
    const maxScore = Math.max(...bestMoves.map(move => move.score));
    console.log('最高スコア:', maxScore);
    
    bestMoves.forEach(move => {
      if (move.score === maxScore) {
        console.log('最適手を表示:', move.direction);
        this.createDirectionHint(move.direction, 'best');
      }
    });
  }

  // 方向ヒントを非表示
  hideDirectionHints() {
    console.log('ヒント非表示を実行中...');
    this.clearHints();
  }

  // ヒントをクリア
  clearHints() {
    console.log('ヒントをクリア中...');
    if (this.hintOverlay) {
      this.hintOverlay.innerHTML = '';
      console.log('ヒントオーバーレイをクリアしました');
    } else {
      console.error('hintOverlayが見つかりません');
    }
  }

  // 最適な移動方向を分析
  getBestMoves() {
    // boardが存在しない場合は空配列を返す
    if (typeof board === 'undefined' || !board) {
      console.log('boardが定義されていません');
      return [];
    }
    
    console.log('現在の盤面:', board);
    
    const moves = [];
    const directions = ['up', 'down', 'left', 'right'];
    
    directions.forEach(direction => {
      const score = this.evaluateMove(direction);
      console.log(`${direction}方向の評価スコア: ${score}`);
      if (score > 0) {
        moves.push({ direction, score });
      }
    });
    
    const sortedMoves = moves.sort((a, b) => b.score - a.score);
    console.log('ソート済みの手:', sortedMoves);
    return sortedMoves;
  }

  // 移動を評価
  evaluateMove(direction) {
    if (typeof board === 'undefined' || !board || typeof score === 'undefined') {
      return 0;
    }
    
    const boardCopy = this.copyBoard(board);
    const originalScore = score;
    
    let moved = false;
    switch (direction) {
      case 'left':
        moved = this.simulateMove(boardCopy, 'left');
        break;
      case 'right':
        moved = this.simulateMove(boardCopy, 'right');
        break;
      case 'up':
        moved = this.simulateMove(boardCopy, 'up');
        break;
      case 'down':
        moved = this.simulateMove(boardCopy, 'down');
        break;
    }
    
    if (!moved) return 0;
    
    // 評価基準：
    // 1. 空きマスの数
    // 2. マージ可能性
    // 3. 大きな数字の位置
    // 4. 単調性（数字の並び）
    
    let evaluationScore = 0;
    
    // 空きマス数の評価
    const emptyCells = this.countEmptyCells(boardCopy);
    evaluationScore += emptyCells * 10;
    
    // マージ可能性の評価
    const mergeOpportunities = this.countMergeOpportunities(boardCopy);
    evaluationScore += mergeOpportunities * 5;
    
    // 単調性の評価
    const monotonicity = this.evaluateMonotonicity(boardCopy);
    evaluationScore += monotonicity;
    
    // 大きな数字が角にあることの評価
    const cornerBonus = this.evaluateCornerPosition(boardCopy);
    evaluationScore += cornerBonus;
    
    return evaluationScore;
  }

  // ボードをコピー
  copyBoard(originalBoard) {
    return originalBoard.map(row => 
      row.map(cell => {
        if (typeof cell === 'object') {
          return cell.value;
        }
        return cell;
      })
    );
  }

  // 移動をシミュレート
  simulateMove(testBoard, direction) {
    const boardSize = 4; // size変数の代わりに定数を使用
    let moved = false;
    
    switch (direction) {
      case 'left':
        for (let r = 0; r < boardSize; r++) {
          const current = testBoard[r].slice();
          const processed = this.processLineSimulation(current);
          if (!this.arraysEqualSimulation(current, processed)) {
            testBoard[r] = processed;
            moved = true;
          }
        }
        break;
      case 'right':
        for (let r = 0; r < boardSize; r++) {
          const current = testBoard[r].slice().reverse();
          const processed = this.processLineSimulation(current).reverse();
          if (!this.arraysEqualSimulation(testBoard[r], processed)) {
            testBoard[r] = processed;
            moved = true;
          }
        }
        break;
      case 'up':
        for (let c = 0; c < boardSize; c++) {
          const col = [];
          for (let r = 0; r < boardSize; r++) col.push(testBoard[r][c]);
          const processed = this.processLineSimulation(col);
          for (let r = 0; r < boardSize; r++) {
            if (testBoard[r][c] !== processed[r]) {
              testBoard[r][c] = processed[r];
              moved = true;
            }
          }
        }
        break;
      case 'down':
        for (let c = 0; c < boardSize; c++) {
          const col = [];
          for (let r = 0; r < boardSize; r++) col.push(testBoard[r][c]);
          const processed = this.processLineSimulation(col.slice().reverse()).reverse();
          for (let r = 0; r < boardSize; r++) {
            if (testBoard[r][c] !== processed[r]) {
              testBoard[r][c] = processed[r];
              moved = true;
            }
          }
        }
        break;
    }
    
    return moved;
  }

  // シミュレーション用のライン処理
  processLineSimulation(line) {
    const boardSize = 4; // size変数の代わりに定数を使用
    let arr = line.filter(v => v !== 0);
    
    for (let i = 0; i < arr.length - 1; i++) {
      if (arr[i] === arr[i + 1]) {
        arr[i] = arr[i] * 2;
        arr.splice(i + 1, 1);
      }
    }
    
    while (arr.length < boardSize) {
      arr.push(0);
    }
    
    return arr;
  }

  // シミュレーション用の配列比較
  arraysEqualSimulation(a, b) {
    if (a.length !== b.length) return false;
    for (let i = 0; i < a.length; i++) {
      if (a[i] !== b[i]) return false;
    }
    return true;
  }

  // 空きマス数をカウント
  countEmptyCells(testBoard) {
    const boardSize = 4;
    let count = 0;
    for (let r = 0; r < boardSize; r++) {
      for (let c = 0; c < boardSize; c++) {
        if (testBoard[r][c] === 0) count++;
      }
    }
    return count;
  }

  // マージ可能な組み合わせをカウント
  countMergeOpportunities(testBoard) {
    const boardSize = 4;
    let count = 0;
    for (let r = 0; r < boardSize; r++) {
      for (let c = 0; c < boardSize; c++) {
        const value = testBoard[r][c];
        if (value !== 0) {
          if (r + 1 < boardSize && testBoard[r + 1][c] === value) count++;
          if (c + 1 < boardSize && testBoard[r][c + 1] === value) count++;
        }
      }
    }
    return count;
  }

  // 単調性を評価（数字が順序良く並んでいるか）
  evaluateMonotonicity(testBoard) {
    const boardSize = 4;
    let score = 0;
    
    // 行の単調性
    for (let r = 0; r < boardSize; r++) {
      let increasing = 0;
      let decreasing = 0;
      for (let c = 0; c < boardSize - 1; c++) {
        if (testBoard[r][c] > testBoard[r][c + 1]) decreasing++;
        else if (testBoard[r][c] < testBoard[r][c + 1]) increasing++;
      }
      score += Math.max(increasing, decreasing);
    }
    
    // 列の単調性
    for (let c = 0; c < boardSize; c++) {
      let increasing = 0;
      let decreasing = 0;
      for (let r = 0; r < boardSize - 1; r++) {
        if (testBoard[r][c] > testBoard[r + 1][c]) decreasing++;
        else if (testBoard[r][c] < testBoard[r + 1][c]) increasing++;
      }
      score += Math.max(increasing, decreasing);
    }
    
    return score;
  }

  // 角の位置の評価
  evaluateCornerPosition(testBoard) {
    const boardSize = 4;
    const corners = [
      testBoard[0][0], testBoard[0][boardSize - 1],
      testBoard[boardSize - 1][0], testBoard[boardSize - 1][boardSize - 1]
    ];
    
    const maxValue = Math.max(...testBoard.flat());
    const maxInCorner = Math.max(...corners);
    
    return maxInCorner === maxValue ? 20 : 0;
  }

  // 方向ヒントを作成
  createDirectionHint(direction, type) {
    console.log(`${direction}方向のヒントを作成中`);
    
    const hint = document.createElement('div');
    hint.classList.add('direction-hint', type);
    
    let symbol = '';
    let position = {};
    
    // グリッドの中央付近に矢印を配置
    const gridCenter = 125; // 250px / 2
    const offset = 50;
    
    switch (direction) {
      case 'up':
        symbol = '↑';
        position = { top: (gridCenter - offset) + 'px', left: gridCenter + 'px' };
        break;
      case 'down':
        symbol = '↓';
        position = { top: (gridCenter + offset) + 'px', left: gridCenter + 'px' };
        break;
      case 'left':
        symbol = '←';
        position = { top: gridCenter + 'px', left: (gridCenter - offset) + 'px' };
        break;
      case 'right':
        symbol = '→';
        position = { top: gridCenter + 'px', left: (gridCenter + offset) + 'px' };
        break;
    }
    
    hint.textContent = symbol;
    hint.style.top = position.top;
    hint.style.left = position.left;
    hint.style.transform = 'translate(-50%, -50%)'; // 中央揃え
    
    console.log(`ヒント位置: top=${position.top}, left=${position.left}`);
    
    this.hintOverlay.appendChild(hint);
    
    // アニメーション表示
    requestAnimationFrame(() => {
      hint.classList.add('show');
      console.log('ヒントアニメーション開始');
    });
  }
}

// AIインスタンスを作成
let gameAI = null;

// AI機能を初期化
function initializeAI() {
  console.log('初期化を試行中...');
  
  // DOM要素の存在を確認
  const hintButton = document.getElementById('hint-toggle');
  let hintOverlay = document.getElementById('hint-overlay');
  
  console.log('hint-toggleボタン:', hintButton);
  console.log('hint-overlay:', hintOverlay);
  
  if (!hintButton) {
    console.error('hint-toggleボタンが見つかりません');
    return false;
  }
  
  // hint-overlayがない場合は作成
  if (!hintOverlay) {
    console.log('hint-overlayが見つからないので作成します');
    const gridElement = document.getElementById('grid');
    if (gridElement) {
      hintOverlay = document.createElement('div');
      hintOverlay.classList.add('hint-overlay');
      hintOverlay.id = 'hint-overlay';
      gridElement.appendChild(hintOverlay);
      console.log('新しいhint-overlayを作成しました');
    } else {
      console.error('grid要素が見つかりません');
      return false;
    }
  }
  
  try {
    // AIインスタンスを作成
    gameAI = new GameAI();
    console.log('GameAIインスタンスが作成されました');
    
    // イベントリスナーを追加
    hintButton.addEventListener('click', function(e) {
      console.log('攻略ボタンがクリックされました');
      e.preventDefault();
      if (gameAI) {
        gameAI.toggleHints();
      } else {
        console.error('gameAIが定義されていません');
      }
    });
    
    console.log('AI機能が正常に初期化されました');
    return true;
    
  } catch (error) {
    console.error('AI初期化エラー:', error);
    return false;
  }
}

// ゲーム状態が変わったときにヒントを更新
function updateHintsIfVisible() {
  if (gameAI && gameAI.isHintVisible) {
    setTimeout(() => {
      gameAI.showDirectionHints();
    }, 200); // アニメーション完了後に更新
  }
}