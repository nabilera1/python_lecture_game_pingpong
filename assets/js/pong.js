// 첫 화면의 핑퐁. source/pingpong/의 규칙과 숫자(constants.py)를 그대로 옮겼습니다.
{
  const W = 800, H = 500, PW = 14, PH = 90, MARGIN = 30, SIZE = 16, SPEED = 6, PADDLE = 7, WIN = 5;
  const cv = document.getElementById('court'), g = cv.getContext('2d'), msg = document.getElementById('msg');
  const ratio = Math.min(2, window.devicePixelRatio || 1);
  cv.width = W * ratio; cv.height = H * ratio; g.scale(ratio, ratio);

  const keys = {}, left = { x: MARGIN, y: 150 }, right = { x: W - MARGIN - PW, y: 250 };
  let ball = { x: 520, y: 170, vx: SPEED, vy: SPEED }, score = [0, 0];
  let duo = false, on = false, last = 0, rest = 0;

  const clamp = y => Math.max(0, Math.min(H - PH, y));
  const serve = dir => { ball = { x: W / 2 - SIZE / 2, y: H / 2 - SIZE / 2, vx: SPEED * dir, vy: Math.random() < .5 ? -SPEED : SPEED }; };
  const hit = p => ball.x < p.x + PW && ball.x + SIZE > p.x && ball.y < p.y + PH && ball.y + SIZE > p.y;

  function draw() {
    g.fillStyle = '#121218'; g.fillRect(0, 0, W, H);
    g.fillStyle = '#5a5a6e';
    for (let y = 0; y < H; y += 28) g.fillRect(W / 2 - 1.5, y, 3, 16);
    g.fillStyle = '#f0f0f0'; g.textAlign = 'center';
    g.font = '700 56px "Pretendard Variable", sans-serif';
    g.fillText(score[0], W / 4, 78); g.fillText(score[1], W * 3 / 4, 78);
    for (const [p, c] of [[left, '#50b4ff'], [right, '#ff8c5a']]) {
      g.fillStyle = c; g.beginPath(); g.roundRect(p.x, p.y, PW, PH, 6); g.fill();
    }
    g.fillStyle = '#ffe650'; g.beginPath();
    g.arc(ball.x + SIZE / 2, ball.y + SIZE / 2, SIZE / 2, 0, 7); g.fill();
  }

  function step() {
    if (keys.KeyW) left.y -= PADDLE;
    if (keys.KeyS) left.y += PADDLE;
    if (duo) {
      if (keys.ArrowUp) right.y -= PADDLE;
      if (keys.ArrowDown) right.y += PADDLE;
    } else {
      if (keys.ArrowUp) left.y -= PADDLE;
      if (keys.ArrowDown) left.y += PADDLE;
      // 컴퓨터는 공이 다가올 때만, 사람보다 느리게 따라간다.
      const gap = ball.y + SIZE / 2 - (right.y + PH / 2);
      if (ball.vx > 0 && ball.x > W * .45) right.y += Math.max(-4.6, Math.min(4.6, gap));
    }
    left.y = clamp(left.y); right.y = clamp(right.y);

    ball.x += ball.vx; ball.y += ball.vy;
    if (ball.y <= 0) { ball.y = 0; ball.vy *= -1; }
    else if (ball.y + SIZE >= H) { ball.y = H - SIZE; ball.vy *= -1; }
    if (hit(left)) { ball.vx = SPEED; ball.x = left.x + PW; }
    if (hit(right)) { ball.vx = -SPEED; ball.x = right.x - SIZE; }

    if (ball.x + SIZE < 0) { score[1]++; serve(1); }
    else if (ball.x > W) { score[0]++; serve(-1); }
    const winner = score.findIndex(s => s >= WIN);
    if (winner >= 0) {
      on = false;
      msg.textContent = (duo ? ['왼쪽 플레이어 승리!', '오른쪽 플레이어 승리!'] : ['승리했습니다!', '컴퓨터가 이겼습니다.'])[winner] + ' 버튼을 누르면 다시 시작합니다.';
    }
  }

  function loop(now) {
    if (!on) return draw();
    // 화면 주사율과 상관없이 1초에 60번만 계산한다.
    rest = Math.min(rest + now - last, 100); last = now;
    while (on && rest >= 1000 / 60) { step(); rest -= 1000 / 60; }
    draw(); requestAnimationFrame(loop);
  }

  function start(two) {
    const idle = !on;
    duo = two; score = [0, 0]; left.y = right.y = H / 2 - PH / 2; serve(1);
    msg.textContent = two ? '왼쪽은 W / S, 오른쪽은 ↑ / ↓ 키. 화면을 끌어도 움직입니다. 멈춤은 Esc.' : 'W / S 또는 ↑ / ↓ 키로 왼쪽 패들을 움직이세요. 화면을 끌어도 됩니다. 멈춤은 Esc.';
    cv.focus({ preventScroll: true });
    on = true; last = performance.now(); rest = 0;
    if (idle) requestAnimationFrame(loop);
  }
  function stop() { if (on) { on = false; msg.textContent = '멈췄습니다. 버튼을 누르면 새 게임을 시작합니다.'; } }

  document.getElementById('solo').onclick = () => start(false);
  document.getElementById('duo').onclick = () => start(true);
  // 게임 화면에 초점이 있을 때만 키를 받아서 페이지 스크롤을 방해하지 않는다.
  cv.addEventListener('keydown', e => {
    if (e.code === 'Escape') return stop();
    if (on && /^(KeyW|KeyS|ArrowUp|ArrowDown)$/.test(e.code)) { keys[e.code] = true; e.preventDefault(); }
  });
  addEventListener('keyup', e => { keys[e.code] = false; });
  cv.addEventListener('blur', () => { for (const k in keys) keys[k] = false; });
  document.addEventListener('visibilitychange', () => { if (document.hidden) stop(); });
  const drag = e => {
    if (!on) return;
    const r = cv.getBoundingClientRect(), x = (e.clientX - r.left) / r.width;
    (duo && x > .5 ? right : left).y = clamp((e.clientY - r.top) / r.height * H - PH / 2);
  };
  cv.addEventListener('pointerdown', drag);
  cv.addEventListener('pointermove', e => { if (e.pointerType !== 'mouse' || e.buttons) drag(e); });
  // 게임 중에만 손가락 끌기가 스크롤 대신 패들을 움직인다.
  cv.addEventListener('touchmove', e => { if (on) e.preventDefault(); }, { passive: false });

  draw();
  if (document.fonts) document.fonts.ready.then(() => { if (!on) draw(); });
}
