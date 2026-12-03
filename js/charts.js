/**
 * Canvas & SVG visualization helpers converting Android's custom views:
 * - GaugeView.java -> drawMananaGauge()
 * - SimpleLineChartView.java -> drawHistoryLineChart()
 * - bg_progress_ring.xml -> buildProgressRingSvg()
 */

export function buildProgressRingSvg(percent, size = 86, stroke = 8) {
  const clamped = Math.max(0, Math.min(100, Number(percent) || 0));
  const r = (size - stroke) / 2;
  const circumference = 2 * Math.PI * r;
  const offset = circumference - (clamped / 100) * circumference;

  return `
    <svg width="${size}" height="${size}" viewBox="0 0 ${size} ${size}" aria-hidden="true">
      <circle
        cx="${size / 2}" cy="${size / 2}" r="${r}"
        fill="none" stroke="var(--border-warm)" stroke-width="${stroke}" />
      <circle
        cx="${size / 2}" cy="${size / 2}" r="${r}"
        fill="none" stroke="var(--green)" stroke-width="${stroke}"
        stroke-linecap="round"
        stroke-dasharray="${circumference.toFixed(2)}"
        stroke-dashoffset="${offset.toFixed(2)}"
        transform="rotate(-90 ${size / 2} ${size / 2})" />
    </svg>
  `;
}

export function drawMananaGauge(canvas, value = 50) {
  if (!canvas) return;
  const dpr = window.devicePixelRatio || 1;
  const rect = canvas.getBoundingClientRect();
  const width = rect.width || 320;
  const height = rect.height || 180;
  canvas.width = width * dpr;
  canvas.height = height * dpr;

  const ctx = canvas.getContext('2d');
  ctx.scale(dpr, dpr);
  ctx.clearRect(0, 0, width, height);

  const clamped = Math.max(0, Math.min(100, value));
  const cx = width / 2;
  const radius = Math.min(width * 0.38, height - 34);
  const cy = height - 20;

  const colors = ['#C65B55', '#D77F4B', '#C58A32', '#88A56F', '#3A9977'];
  const sweepEach = Math.PI / colors.length;

  ctx.lineWidth = 24;
  ctx.lineCap = 'butt';

  colors.forEach((color, idx) => {
    const startAngle = Math.PI + idx * sweepEach;
    const endAngle = startAngle + sweepEach;
    ctx.beginPath();
    ctx.strokeStyle = color;
    ctx.arc(cx, cy, radius, startAngle, endAngle);
    ctx.stroke();
  });

  // Needle: 0 -> PI (left/red), 100 -> 2*PI (right/green)
  const angle = Math.PI + (clamped / 100) * Math.PI;
  const needleLen = radius - 18;
  const endX = cx + needleLen * Math.cos(angle);
  const endY = cy + needleLen * Math.sin(angle);

  ctx.beginPath();
  ctx.strokeStyle = '#29332C';
  ctx.lineWidth = 4;
  ctx.lineCap = 'round';
  ctx.moveTo(cx, cy);
  ctx.lineTo(endX, endY);
  ctx.stroke();

  ctx.beginPath();
  ctx.fillStyle = '#29332C';
  ctx.arc(cx, cy, 10, 0, Math.PI * 2);
  ctx.fill();
}

export function drawHistoryLineChart(canvas, dayScores = []) {
  if (!canvas || !dayScores.length) return;
  const dpr = window.devicePixelRatio || 1;
  const rect = canvas.getBoundingClientRect();
  const width = rect.width || 340;
  const height = rect.height || 210;
  canvas.width = width * dpr;
  canvas.height = height * dpr;

  const ctx = canvas.getContext('2d');
  ctx.scale(dpr, dpr);
  ctx.clearRect(0, 0, width, height);

  const leftPad = 42;
  const rightPad = 18;
  const topPad = 16;
  const bottomPad = 32;
  const plotW = width - leftPad - rightPad;
  const plotH = height - topPad - bottomPad;

  ctx.font = '600 12px "Plus Jakarta Sans", sans-serif';
  ctx.textBaseline = 'middle';

  // Grid lines at 0, 50, 100
  [0, 50, 100].forEach((gv) => {
    const y = topPad + plotH - (gv / 100) * plotH;
    ctx.beginPath();
    ctx.strokeStyle = '#E1E6E2';
    ctx.lineWidth = 1.2;
    ctx.moveTo(leftPad, y);
    ctx.lineTo(leftPad + plotW, y);
    ctx.stroke();

    ctx.fillStyle = '#66716B';
    ctx.textAlign = 'right';
    ctx.fillText(String(gv), leftPad - 8, y);
  });

  const n = dayScores.length;
  const stepX = plotW / Math.max(1, n - 1);

  const points = dayScores.map((item, idx) => ({
    x: leftPad + idx * stepX,
    y: item.score === null ? null : topPad + plotH - (item.score / 100) * plotH,
    label: item.shortDay,
    score: item.score
  }));

  ctx.strokeStyle = '#3A9977';
  ctx.lineWidth = 3;
  ctx.lineJoin = 'round';
  let drawingLine = false;
  points.forEach((pt) => {
    if (pt.y === null) {
      drawingLine = false;
      return;
    }
    if (!drawingLine) {
      ctx.beginPath();
      ctx.moveTo(pt.x, pt.y);
      drawingLine = true;
    } else {
      ctx.lineTo(pt.x, pt.y);
    }
    ctx.stroke();
  });

  // Dots + day labels
  points.forEach((pt) => {
    if (pt.y !== null) {
      ctx.beginPath();
      ctx.fillStyle = '#3A9977';
      ctx.arc(pt.x, pt.y, 6, 0, Math.PI * 2);
      ctx.fill();

      ctx.beginPath();
      ctx.strokeStyle = '#FFFFFF';
      ctx.lineWidth = 2;
      ctx.arc(pt.x, pt.y, 6, 0, Math.PI * 2);
      ctx.stroke();
    }

    ctx.fillStyle = pt.y === null ? '#87918B' : '#202722';
    ctx.textAlign = 'center';
    ctx.fillText(pt.y === null ? 'no data' : pt.label, pt.x, height - 12);
  });
}
