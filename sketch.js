let quizTable; // 儲存 CSV 載入的表格資料
let allQuestions = []; // 儲存所有題目物件的陣列
let quizQuestions = []; // 本次測驗要用的隨機四題
let currentQuestionIndex = 0; // 當前題目索引 (0-3)
let score = 0; // 分數
let quizState = 'start'; // 測驗狀態: 'start', 'quiz', 'result'

const MAX_QUESTIONS = 4; // 每次測驗的題目數

// --- 預載入 ---
function preload() {
  // 確保 CSV 檔案在 setup 和 draw 執行前載入完成
  // 檔案路徑假設在 /assets/quiz_data.csv 或同層的 quiz_data.csv
  quizTable = loadTable('quiz_data.csv', 'csv', 'header');
}

// --- 設定 ---
function setup() {
  createCanvas(800, 500);
  background(240);
  
  // 1. 將 p5.Table 資料轉換成易於操作的物件陣列
  let rows = quizTable.getRows();
  for (let i = 0; i < rows.length; i++) {
    allQuestions.push({
      question: rows[i].getString('question'),
      options: {
        A: rows[i].getString('optionA'),
        B: rows[i].getString('optionB'),
        C: rows[i].getString('optionC')
      },
      correct: rows[i].getString('correctAnswer')
    });
  }
  
  // 2. 開始畫面按鈕
  startButton = createButton('開始測驗 (共 ' + MAX_QUESTIONS + ' 題)');
  startButton.position(width / 2 - 100, height / 2 + 50);
  startButton.size(200, 50);
  startButton.mousePressed(startQuiz);
  startButton.style('font-size', '18px');
}

// --- 繪圖迴圈 ---
function draw() {
  background(240);
  
  if (quizState === 'start') {
    drawStartScreen();
  } else if (quizState === 'quiz') {
    drawQuizScreen();
  } else if (quizState === 'result') {
    drawResultScreen();
  }
}

// --- 狀態函數：開始畫面 ---
function drawStartScreen() {
  textAlign(CENTER, CENTER);
  textSize(32);
  fill(50);
  text('p5.js 隨機測驗卷', width / 2, height / 2 - 50);
  textSize(16);
  text('請點擊按鈕開始', width / 2, height / 2);
}

// --- 狀態函數：測驗畫面 ---
function drawQuizScreen() {
  let q = quizQuestions[currentQuestionIndex];
  if (!q) return;

  textAlign(LEFT, TOP);
  textSize(18);
  fill(0);
  // 顯示題目編號和總題數
  text('第 ' + (currentQuestionIndex + 1) + ' / ' + MAX_QUESTIONS + ' 題', 50, 40);
  
  // 顯示題目
  textSize(24);
  text(q.question, 50, 80, width - 100);

  // 繪製選項
  textSize(20);
  let optionY = 180;
  let optionLabels = ['A', 'B', 'C'];
  
  for (let i = 0; i < optionLabels.length; i++) {
    let label = optionLabels[i];
    let optionText = label + '. ' + q.options[label];
    
    // 繪製選項框 (互動效果)
    let boxX = 50;
    let boxY = optionY + i * 80;
    let boxW = width - 100;
    let boxH = 60;
    
    // 檢查滑鼠是否在選項上
    if (mouseX > boxX && mouseX < boxX + boxW && mouseY > boxY && mouseY < boxY + boxH) {
      fill(180, 200, 255); // 懸停顏色
      cursor(HAND);
    } else {
      fill(255);
      cursor(ARROW);
    }
    stroke(50);
    rect(boxX, boxY, boxW, boxH, 10);
    
    // 繪製選項文字
    fill(0);
    textAlign(LEFT, CENTER);
    text(optionText, boxX + 20, boxY + boxH / 2);
  }
}

// --- 狀態函數：結果畫面 ---
function drawResultScreen() {
  textAlign(CENTER, CENTER);
  textSize(40);
  fill(50);
  text('測驗結束！', width / 2, height / 2 - 100);

  // 呈現成績
  textSize(60);
  fill(0, 150, 0); // 綠色
  text('成績：' + score + ' / ' + MAX_QUESTIONS, width / 2, height / 2);

  // 回饋用語
  textSize(24);
  let feedback = getFeedback(score);
  fill(150, 50, 0); // 棕色
  text(feedback, width / 2, height / 2 + 80);
}

// --- 輔助函數：開始測驗 ---
function startQuiz() {
  // 1. 隱藏開始按鈕
  startButton.hide();
  
  // 2. 重設分數和題目索引
  score = 0;
  currentQuestionIndex = 0;
  quizQuestions = [];

  // 3. 亂數抽取題目 (不重複)
  let availableIndices = [...Array(allQuestions.length).keys()]; // [0, 1, 2, ..., N-1]
  
  for (let i = 0; i < MAX_QUESTIONS; i++) {
    if (availableIndices.length === 0) break; // 避免題庫不足
    
    let randomIndex = floor(random(availableIndices.length));
    let questionIndex = availableIndices[randomIndex];
    
    quizQuestions.push(allQuestions[questionIndex]);
    
    // 從可用索引中移除已選取的
    availableIndices.splice(randomIndex, 1);
  }
  
  // 4. 進入測驗狀態
  quizState = 'quiz';
}

// --- 輔助函數：取得回饋用語 ---
function getFeedback(s) {
  if (s === MAX_QUESTIONS) {
    return "太棒了！您是滿分高手！";
  } else if (s >= MAX_QUESTIONS * 0.75) {
    return "表現優異！非常接近滿分！";
  } else if (s >= MAX_QUESTIONS * 0.5) {
    return "表現不錯，再努力一點！";
  } else {
    return "繼續加油，多複習喔！";
  }
}

// --- 互動：處理滑鼠點擊 ---
function mousePressed() {
  if (quizState === 'quiz') {
    // 檢查點擊了哪個選項
    let optionLabels = ['A', 'B', 'C'];
    let boxX = 50;
    let boxW = width - 100;
    let boxH = 60;
    let startY = 180;
    
    for (let i = 0; i < optionLabels.length; i++) {
      let boxY = startY + i * 80;
      
      if (mouseX > boxX && mouseX < boxX + boxW && mouseY > boxY && mouseY < boxY + boxH) {
        // 點擊了選項
        checkAnswer(optionLabels[i]);
        break; // 處理完畢，退出迴圈
      }
    }
  } else if (quizState === 'result') {
     // 點擊畫面任意處回到開始畫面
     setup();
     quizState = 'start';
  }
}

// --- 輔助函數：檢查答案 ---
function checkAnswer(selectedOption) {
  let q = quizQuestions[currentQuestionIndex];
  
  if (selectedOption === q.correct) {
    score++;
    console.log("正確! 目前分數: " + score);
    // 可以加入短暫的視覺回饋，例如顯示綠色勾勾
  } else {
    console.log("錯誤! 正確答案是: " + q.correct);
    // 可以加入短暫的視覺回饋，例如顯示紅色叉叉
  }
  
  // 進入下一題或結束測驗
  currentQuestionIndex++;
  
  if (currentQuestionIndex >= MAX_QUESTIONS) {
    // 測驗結束
    quizState = 'result';
  }
  
  // 短暫停止以顯示回饋（可選，這裡為了簡化直接跳轉）
  // 如果要短暫停止，需要使用 setTimeout 或設定一個短暫的 'feedback' 狀態
}

// --- 視窗大小改變時的處理 (讓按鈕和畫面能適應) ---
function windowResized() {
  resizeCanvas(800, 500); // 保持固定大小
  if (quizState === 'start') {
    startButton.position(width / 2 - 100, height / 2 + 50);
  }
}