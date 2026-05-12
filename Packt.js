const wrap = document.getElementById('orbitWrap');
  const svg = document.getElementById('connectorSvg');
  const infoPanel = document.getElementById('infoPanel');

  // 원 반지름 (원의 테두리 위에 스냅)
  const ORBITS = [350, 240, 130]; // circle-wrap 기준 반지름 (px)
  const SNAP_THRESHOLD = 60; // 이 거리 안에 들어오면 궤도에 스냅
  const CENTER = { x: 350, y: 350 }; // circle-wrap 중심

  const chips = document.querySelectorAll('.circle_sub');

  // 초기 위치 세팅 — data-angle, data-orbit 기준
  chips.forEach(chip => {
    const angle = parseFloat(chip.dataset.angle) * (Math.PI / 180);
    const orbitIdx = parseInt(chip.dataset.orbit);
    const r = ORBITS[orbitIdx];
    const x = CENTER.x + r * Math.cos(angle);
    const y = CENTER.y + r * Math.sin(angle);
    placeChip(chip, x, y);
    chip.dataset.cx = x;
    chip.dataset.cy = y;
    updateOrbitClass(chip, orbitIdx);
  });

  drawLines();

  // ── 드래그 ──
  let dragging = null;
  let offsetX = 0, offsetY = 0;

  chips.forEach(chip => {
    chip.addEventListener('mousedown', e => {
      dragging = chip;
      const rect = wrap.getBoundingClientRect();
      const chipRect = chip.getBoundingClientRect();
      offsetX = e.clientX - chipRect.left;
      offsetY = e.clientY - chipRect.top;
      chip.style.transition = 'none';
      e.preventDefault();
    });
  });

  document.addEventListener('mousemove', e => {
    if (!dragging) return;
    const rect = wrap.getBoundingClientRect();
    let mx = e.clientX - rect.left - offsetX + dragging.offsetWidth / 2;
    let my = e.clientY - rect.top - offsetY + dragging.offsetHeight / 2;

    // 스냅 체크
    const dist = Math.hypot(mx - CENTER.x, my - CENTER.y);
    let snapped = false;

    for (let i = 0; i < ORBITS.length; i++) {
      if (Math.abs(dist - ORBITS[i]) < SNAP_THRESHOLD) {
        // 궤도에 스냅
        const angle = Math.atan2(my - CENTER.y, mx - CENTER.x);
        mx = CENTER.x + ORBITS[i] * Math.cos(angle);
        my = CENTER.y + ORBITS[i] * Math.sin(angle);
        updateOrbitClass(dragging, i);
        snapped = true;
        break;
      }
    }

    if (!snapped) {
      // 어느 궤도에도 스냅 안 됨 — 자유 이동, 가장 가까운 궤도 기준으로 클래스
      const closest = ORBITS.reduce((prev, r, i) =>
        Math.abs(dist - r) < Math.abs(dist - ORBITS[prev]) ? i : prev, 0);
      updateOrbitClass(dragging, closest);
    }

    dragging.dataset.cx = mx;
    dragging.dataset.cy = my;
    placeChip(dragging, mx, my);
    drawLines();
    updateInfo();
  });

  document.addEventListener('mouseup', () => {
    if (dragging) {
      dragging.style.transition = '';
      dragging = null;
    }
  });

  // ── 헬퍼 ──
  function placeChip(chip, cx, cy) {
    chip.style.left = (cx - chip.offsetWidth / 2) + 'px';
    chip.style.top = (cy - chip.offsetHeight / 2) + 'px';
  }

  function updateOrbitClass(chip, orbitIdx) {
    chip.classList.remove('orbit-0', 'orbit-1', 'orbit-2');
    chip.classList.add('orbit-' + orbitIdx);
    chip.dataset.currentOrbit = orbitIdx;

    // 별점
    const badge = chip.querySelector('.interest-badge');
    badge.textContent = orbitIdx === 2 ? '★★★' : orbitIdx === 1 ? '★★☆' : '★☆☆';
  }

  function drawLines() {
    svg.innerHTML = '';
    chips.forEach(chip => {
      const cx = parseFloat(chip.dataset.cx);
      const cy = parseFloat(chip.dataset.cy);
      if (isNaN(cx) || isNaN(cy)) return;

      const line = document.createElementNS('http://www.w3.org/2000/svg', 'line');
      line.setAttribute('x1', CENTER.x);
      line.setAttribute('y1', CENTER.y);
      line.setAttribute('x2', cx);
      line.setAttribute('y2', cy);

      const orbit = parseInt(chip.dataset.currentOrbit ?? chip.dataset.orbit);
      const opacity = orbit === 2 ? 0.5 : orbit === 1 ? 0.3 : 0.15;
      line.setAttribute('stroke', '#2ABFCF');
      line.setAttribute('stroke-width', '1');
      line.setAttribute('stroke-dasharray', '4 4');
      line.setAttribute('stroke-opacity', opacity);
      svg.appendChild(line);
    });
  }

  function updateInfo() {
    const inner = [...chips].filter(c => parseInt(c.dataset.currentOrbit ?? c.dataset.orbit) === 2);
    if (inner.length > 0) {
      const names = inner.map(c => `<span>${c.dataset.label}</span>`).join(', ');
      infoPanel.innerHTML = `${names} — 관심도 높음 ★★★`;
    } else {
      infoPanel.innerHTML = `드래그해서 관심 있는 음악을 <span>you</span> 에 가까이 당겨봐요`;
    }
  }