let handPose;
let video;
let hands = [];

// 배경 폭죽 파티클을 저장할 배열
let bgParticles = [];
// 생일 케이크 이모지
let cakeEmoji = "🎂";

// 아치형 텍스트 설정
let archText = "HAPPY BIRTHDAY";
let archRadius = 220; // 아치의 반지름 (약간 줄여서 위쪽에 모이게)

function preload() {
  handPose = ml5.handPose();
}

function setup() {
  createCanvas(640, 480);
  video = createCapture(VIDEO);
  video.size(640, 480);
  video.hide();
  handPose.detectStart(video, gotHands);
}

function draw() {
  // 1. 배경 영상 그리기 및 블러 처리
  push();
  image(video, 0, 0, width, height);
  filter(BLUR, 8); // 배경을 흐립니다.
  pop();

  // 2. 배경 폭죽 처리
  if (random(1) < 0.02) {
    createRandomFirework();
  }
  for (let i = bgParticles.length - 1; i >= 0; i--) {
    bgParticles[i].update();
    bgParticles[i].show();
    if (bgParticles[i].isDead()) {
      bgParticles.splice(i, 1);
    }
  }

  // 3. [수정] 화면 맨 위쪽에 아치형 "HAPPY BIRTHDAY" 텍스트 그리기 (핑크색)
  drawArchTextTop();

  // 4. 중앙 생일 케이크 그리기 (이전보다 약간 위로 복귀)
  push();
  textSize(150);
  textAlign(CENTER, CENTER);
  fill(255, 210); // 약간 투명하게
  text(cakeEmoji, width / 2, height / 2); 
  pop();

  // 5. 손 데이터 처리 (숫자 표시)
  for (let i = 0; i < hands.length; i++) {
    let hand = hands[i];
    
    // 손가락 개수 계산
    let fingerCount = countFingers(hand);

    // 숫자 디자인 (핑크색 + 그림자 효과)
    push();
    
    // 그림자 효과 설정
    drawingContext.shadowOffsetX = 5;
    drawingContext.shadowOffsetY = 5;
    drawingContext.shadowBlur = 10;
    drawingContext.shadowColor = 'rgba(255, 255, 255, 0.8)'; // 하얀색 그림자
    
    // 핑크색 텍스트 설정
    fill(255, 105, 180); // Hot Pink 색상
    stroke(255);         // 하얀색 테두리
    strokeWeight(8);
    textSize(200);       // 더 크게
    textAlign(CENTER, CENTER);
    textFont('Verdana');  // 고딕 계열 폰트 사용 (가독성)
    textStyle(BOLD);
    
    // 손의 중심부 위치에 숫자 표시
    text(fingerCount, hand.keypoints[9].x, hand.keypoints[9].y);
    pop();
  }
}

function gotHands(results) {
  hands = results;
}

// ==========================================
// 🌈 [수정] 아치형 텍스트를 화면 맨 위에 그리는 함수 (핑크색)
// ==========================================
function drawArchTextTop() {
  push();
  
  // 아치 텍스트에도 그림자 효과 적용
  drawingContext.shadowOffsetX = 3;
  drawingContext.shadowOffsetY = 3;
  drawingContext.shadowBlur = 8;
  drawingContext.shadowColor = 'rgba(255, 255, 255, 0.7)';
  
  textAlign(CENTER, CENTER);
  textSize(45); // 약간 키움
  textFont('Verdana'); // 숫자와 같은 폰트로 통일
  textStyle(BOLD);
  
  // [수정] 핑크색으로 변경
  fill(255, 105, 180); // Hot Pink 색상
  stroke(255);         // 하얀색 테두리
  strokeWeight(3);

  // [수정] 아치의 중심점 및 배치 조정 (화면 상단으로 올림)
  let centerX = width / 2;
  // 아치의 중심을 화면 아래쪽에 두어 위로 굽어지게 하되, 
  // 반지름과 높이를 조절하여 텍스트가 맨 위에 위치하게 함
  let archCenterY = height + 100; 
  let topOffset = 70; // 텍스트가 화면 맨 위에서 얼마나 떨어질지

  // 텍스트를 한 글자씩 분리하여 아치를 따라 회전시키며 그리기
  for (let i = 0; i < archText.length; i++) {
    let char = archText.charAt(i);
    
    // 각 글자가 위치할 각도 계산 (무지개 형태)
    // -55도에서 55도까지 넓게 퍼지도록 설정
    let angle = map(i, 0, archText.length - 1, radians(-55), radians(55));
    
    // 극좌표계를 사용하여 각 글자의 x, y 좌표 계산
    let x = centerX + archRadius * sin(angle);
    let y = archCenterY - archRadius * cos(angle) - (archCenterY - archRadius - topOffset); // 위로 올림

    push();
    translate(x, y);
    rotate(angle); // 글자 자체도 각도에 맞게 회전
    text(char, 0, 0);
    pop();
  }
  pop();
}

// ==========================================
// 🎇 무작위 배경 폭죽 생성 함수 (이전과 동일)
// ==========================================
function createRandomFirework() {
  let startX = random(width);
  let startY = random(height / 2, height);
  let numParticles = random(20, 40);
  let fwColor = color(random(180, 255), random(180, 255), random(180, 255)); // 밝은색

  for (let i = 0; i < numParticles; i++) {
    bgParticles.push(new BGParticle(startX, startY, fwColor));
  }
}

// ==========================================
// 🎇 배경 폭죽 파티클 클래스 (이전과 동일)
// ==========================================
class BGParticle {
  constructor(x, y, fwColor) {
    this.x = x;
    this.y = y;
    this.vx = random(-4, 4);
    this.vy = random(-6, -2);
    this.color = fwColor;
    this.size = random(3, 8);
    this.alpha = 255;
  }
  update() {
    this.x += this.vx;
    this.y += this.vy;
    this.vy += 0.18;
    this.alpha -= 5;
  }
  show() {
    push();
    noStroke();
    fill(red(this.color), green(this.color), blue(this.color), this.alpha);
    circle(this.x, this.y, this.size);
    pop();
  }
  isDead() { return this.alpha <= 0; }
}

// ==========================================
// 🖐️ 손가락 개수 계산 알고리즘 (이전과 동일)
// ==========================================
function countFingers(hand) {
  let count = 0;
  let kp = hand.keypoints;
  let dThumbTip = dist(kp[0].x, kp[0].y, kp[4].x, kp[4].y);
  let dThumbBase = dist(kp[0].x, kp[0].y, kp[2].x, kp[2].y);
  if (dThumbTip > dThumbBase * 1.3) count++;
  if (kp[8].y < kp[6].y) count++;
  if (kp[12].y < kp[10].y) count++;
  if (kp[16].y < kp[14].y) count++;
  if (kp[20].y < kp[18].y) count++;
  return count;
}