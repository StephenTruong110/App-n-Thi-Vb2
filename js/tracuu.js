/* ================================================================
   tracuu.js — TRA CỨU: công thức & hình học không gian
   ✅ Menu chọn bảng ở bên trái, nội dung bên phải
   ✅ Hình 3D vẽ bằng canvas, màu lấy theo biến giao diện (chạy cả nền tối)
   ✅ Thêm bảng mới: chỉ cần thêm một phần tử vào mảng TRACUU
================================================================ */

let refCurrent = 0;
const REF_KEY = 'vb2_tracuu_muc_v2';

/* ── Màu lấy từ CSS để hình vẽ hợp cả nền sáng và nền tối ── */
function refVar(name, fallback) {
  const v = getComputedStyle(document.documentElement).getPropertyValue(name).trim();
  return v || fallback;
}

/* ================================================================
   HÌNH 3D — chiếu trục đo (axonometric)
================================================================ */
const AZ = 0.52, EL = 0.42;
const cosAZ = Math.cos(AZ), sinAZ = Math.sin(AZ), sinEL = Math.sin(EL), cosEL = Math.cos(EL);

function Pj(x, y, z, ox, oy, sc) {
  const rx = x * cosAZ - y * sinAZ;
  const ry = x * sinAZ + y * cosAZ;
  const fz = ry * sinEL + z * cosEL;
  return { x: ox + rx * sc, y: oy - fz * sc };
}

function ell(ctx, ox, oy, sc, cx, cy, cz, r, stroke, lw, fill) {
  ctx.beginPath();
  for (let i = 0; i <= 64; i++) {
    const a = i / 64 * 2 * Math.PI, p = Pj(cx + r * Math.cos(a), cy + r * Math.sin(a), cz, ox, oy, sc);
    i ? ctx.lineTo(p.x, p.y) : ctx.moveTo(p.x, p.y);
  }
  ctx.closePath();
  if (fill) { ctx.fillStyle = fill; ctx.fill(); }
  if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = lw || 1; ctx.stroke(); }
}

function axes(ctx, ox, oy, sc, len) {
  const ac = refVar('--ref-axis', '#ccc8be');
  const o = Pj(0, 0, 0, ox, oy, sc), xa = Pj(len, 0, 0, ox, oy, sc),
        ya = Pj(0, len, 0, ox, oy, sc), za = Pj(0, 0, len, ox, oy, sc);
  ctx.strokeStyle = ac; ctx.lineWidth = .9;
  [[o, xa], [o, ya], [o, za]].forEach(([a, b]) => {
    ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();
  });
  ctx.fillStyle = ac; ctx.font = 'italic 11px Be Vietnam Pro,sans-serif';
  ctx.fillText('x', xa.x + 3, xa.y + 4); ctx.fillText('y', ya.x + 3, ya.y + 5); ctx.fillText('z', za.x - 4, za.y - 2);
}

function dot(ctx, p, col) { ctx.beginPath(); ctx.arc(p.x, p.y, 3, 0, 2 * Math.PI); ctx.fillStyle = col; ctx.fill(); }
function label(ctx, p, text, col, dx, dy) {
  ctx.fillStyle = col; ctx.font = '11px Be Vietnam Pro,sans-serif';
  ctx.fillText(text, p.x + (dx || 4), p.y + (dy || 3));
}
function rgba(hex, a) {
  const n = parseInt(hex.slice(1), 16);
  return `rgba(${(n >> 16) & 255},${(n >> 8) & 255},${n & 255},${a})`;
}

/* ── 6 mặt cơ bản ── */
const SURFACES = [
  {
    name: 'Mặt phẳng', eq: 'z = c', coord: 'Đề-các', cc: '#6366f1', h: 155,
    tips: ['z hoặc biến bất kỳ = hằng số', 'Không có bình phương', 'Chia khối V thành các tầng'],
    draw(ctx, W, H) {
      const ox = W * .50, oy = H * .62, sc = H * .25, z0 = .72, col = this.cc;
      const cs = [Pj(-1, -1, z0, ox, oy, sc), Pj(1, -1, z0, ox, oy, sc), Pj(1, 1, z0, ox, oy, sc), Pj(-1, 1, z0, ox, oy, sc)];
      ctx.beginPath(); cs.forEach((p, i) => i ? ctx.lineTo(p.x, p.y) : ctx.moveTo(p.x, p.y)); ctx.closePath();
      ctx.fillStyle = rgba(col, .13); ctx.fill();
      ctx.strokeStyle = rgba(col, .3); ctx.lineWidth = .6;
      for (let v = -1; v <= 1; v += .5) {
        const a = Pj(v, -1, z0, ox, oy, sc), b = Pj(v, 1, z0, ox, oy, sc);
        ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();
        const c = Pj(-1, v, z0, ox, oy, sc), d = Pj(1, v, z0, ox, oy, sc);
        ctx.beginPath(); ctx.moveTo(c.x, c.y); ctx.lineTo(d.x, d.y); ctx.stroke();
      }
      ctx.beginPath(); cs.forEach((p, i) => i ? ctx.lineTo(p.x, p.y) : ctx.moveTo(p.x, p.y)); ctx.closePath();
      ctx.strokeStyle = col; ctx.lineWidth = 1.5; ctx.stroke();
      const o2 = Pj(0, 0, 0, ox, oy, sc), top = Pj(0, 0, z0, ox, oy, sc);
      ctx.beginPath(); ctx.moveTo(o2.x, o2.y); ctx.lineTo(top.x, top.y);
      ctx.strokeStyle = rgba(col, .5); ctx.lineWidth = 1; ctx.setLineDash([3, 2]); ctx.stroke(); ctx.setLineDash([]);
      dot(ctx, top, col);
      ctx.fillStyle = col; ctx.font = 'bold 12px JetBrains Mono,monospace'; ctx.fillText('c', top.x + 5, top.y + 2);
      axes(ctx, ox, oy, sc, 1.1);
    }
  },
  {
    name: 'Mặt trụ tròn', eq: 'x² + y² = R²', coord: 'Tọa độ trụ', cc: '#10b981', h: 165,
    tips: ['Tổng bình phương x, y = R²', 'Biến z không xuất hiện', 'Trụ thẳng đứng, trục là Oz'],
    draw(ctx, W, H) {
      const ox = W * .44, oy = H * .88, sc = H * .24, R = 1, HT = 1.65, col = this.cc;
      for (let i = 0; i < 14; i++) {
        const a = i / 14 * 2 * Math.PI, fr = Math.sin(a + AZ) < 0;
        const p0 = Pj(R * Math.cos(a), R * Math.sin(a), 0, ox, oy, sc);
        const p1 = Pj(R * Math.cos(a), R * Math.sin(a), HT, ox, oy, sc);
        ctx.beginPath(); ctx.moveTo(p0.x, p0.y); ctx.lineTo(p1.x, p1.y);
        ctx.strokeStyle = rgba(col, fr ? .5 : .22); ctx.lineWidth = .7; ctx.stroke();
      }
      [.55, 1.1].forEach(z => ell(ctx, ox, oy, sc, 0, 0, z, R, rgba(col, .25), .6));
      ell(ctx, ox, oy, sc, 0, 0, 0, R, col, 1.5, rgba(col, .15));
      ell(ctx, ox, oy, sc, 0, 0, HT, R, col, 1.5, rgba(col, .15));
      const pr1 = Pj(0, 0, 0, ox, oy, sc), pr2 = Pj(R, 0, 0, ox, oy, sc);
      ctx.beginPath(); ctx.moveTo(pr1.x, pr1.y); ctx.lineTo(pr2.x, pr2.y);
      ctx.strokeStyle = rgba(col, .55); ctx.lineWidth = 1; ctx.setLineDash([3, 2]); ctx.stroke(); ctx.setLineDash([]);
      ctx.fillStyle = col; ctx.font = 'italic 11.5px Be Vietnam Pro,sans-serif'; ctx.fillText('R', pr2.x + 4, pr2.y - 2);
      axes(ctx, ox, oy, sc, 1.2);
    }
  },
  {
    name: 'Mặt nón', eq: 'z = √(x² + y²)', coord: 'Tọa độ cầu', cc: '#ef4444', h: 165,
    tips: ['z bằng căn của tổng bình phương', 'Tạo góc 45° với trục Oz', 'Đỉnh nhọn tại gốc tọa độ'],
    draw(ctx, W, H) {
      const ox = W * .44, oy = H * .90, sc = H * .24, R = 1.25, HT = 1.45, col = this.cc;
      const apex = Pj(0, 0, HT, ox, oy, sc);
      for (let i = 0; i < 14; i++) {
        const a = i / 14 * 2 * Math.PI, fr = Math.sin(a + AZ) < 0;
        const base = Pj(R * Math.cos(a), R * Math.sin(a), 0, ox, oy, sc);
        ctx.beginPath(); ctx.moveTo(apex.x, apex.y); ctx.lineTo(base.x, base.y);
        ctx.strokeStyle = rgba(col, fr ? .5 : .22); ctx.lineWidth = .7; ctx.stroke();
      }
      ell(ctx, ox, oy, sc, 0, 0, HT * .5, R * .5, rgba(col, .35), .65);
      ell(ctx, ox, oy, sc, 0, 0, 0, R, col, 1.5, rgba(col, .15));
      dot(ctx, apex, col); label(ctx, apex, 'đỉnh', col, 5, -2);
      axes(ctx, ox, oy, sc, 1.15);
    }
  },
  {
    name: 'Paraboloid (mở lên)', eq: 'z = x² + y²', coord: 'Tọa độ trụ', cc: '#3b82f6', h: 165,
    tips: ['z bằng tổng bình phương, không có căn', 'Hình chảo mở lên', 'Đỉnh thấp nhất tại (0; 0; 0)'],
    draw(ctx, W, H) {
      const ox = W * .44, oy = H * .88, sc = H * .25, col = this.cc, maxR = Math.sqrt(1.5);
      for (let k = 0; k <= 6; k++) {
        const z = k / 6 * 1.5, r = Math.sqrt(z + .0001);
        ell(ctx, ox, oy, sc, 0, 0, z, r, rgba(col, .33), .65 + (k === 6 ? .4 : 0));
      }
      for (let i = 0; i < 8; i++) {
        const ang = i / 8 * 2 * Math.PI;
        ctx.beginPath();
        for (let j = 0; j <= 36; j++) {
          const r = j / 36 * maxR, z = r * r, p = Pj(r * Math.cos(ang), r * Math.sin(ang), z, ox, oy, sc);
          j ? ctx.lineTo(p.x, p.y) : ctx.moveTo(p.x, p.y);
        }
        ctx.strokeStyle = rgba(col, .33); ctx.lineWidth = .65; ctx.stroke();
      }
      const vp = Pj(0, 0, 0, ox, oy, sc);
      dot(ctx, vp, col); label(ctx, vp, 'đỉnh (0;0;0)', col, 5, 4);
      axes(ctx, ox, oy, sc, 1.3);
    }
  },
  {
    name: 'Paraboloid (mở xuống)', eq: 'z = a² − x² − y²', coord: 'Tọa độ trụ', cc: '#3b82f6', h: 165,
    tips: ['Hằng số trừ tổng bình phương', 'Hình chảo mở xuống', 'Đỉnh cao nhất tại (0; 0; a²)'],
    draw(ctx, W, H) {
      const ox = W * .44, oy = H * .70, sc = H * .25, a2 = 1.5, col = this.cc, maxR = Math.sqrt(a2);
      for (let k = 0; k <= 6; k++) {
        const z = (1 - k / 6) * a2, r = Math.sqrt(a2 - z + .0001);
        ell(ctx, ox, oy, sc, 0, 0, z, r, rgba(col, .33), .65 + (k === 6 ? .4 : 0));
      }
      for (let i = 0; i < 8; i++) {
        const ang = i / 8 * 2 * Math.PI;
        ctx.beginPath();
        for (let j = 0; j <= 36; j++) {
          const r = j / 36 * maxR, z = a2 - r * r, p = Pj(r * Math.cos(ang), r * Math.sin(ang), z, ox, oy, sc);
          j ? ctx.lineTo(p.x, p.y) : ctx.moveTo(p.x, p.y);
        }
        ctx.strokeStyle = rgba(col, .33); ctx.lineWidth = .65; ctx.stroke();
      }
      const apex = Pj(0, 0, a2, ox, oy, sc);
      dot(ctx, apex, col); label(ctx, apex, 'đỉnh (0;0;a²)', col, 5, -4);
      axes(ctx, ox, oy, sc, 1.3);
    }
  },
  {
    name: 'Mặt cầu', eq: 'x² + y² + z² = R²', coord: 'Tọa độ cầu', cc: '#2563eb', h: 160,
    tips: ['Cả ba biến đều bình phương', 'Tổng bình phương = R²', 'Đối xứng mọi chiều, tâm tại O'],
    draw(ctx, W, H) {
      const ox = W * .50, oy = H * .60, sc = H * .27, R = 1.1, col = this.cc;
      [.25, .5, .75].forEach(f => {
        const th = f * Math.PI;
        ell(ctx, ox, oy, sc, 0, 0, R * Math.cos(th), R * Math.sin(th), rgba(col, .26), .6);
      });
      for (let i = 0; i < 6; i++) {
        const ph = i / 6 * Math.PI;
        ctx.beginPath();
        for (let j = 0; j <= 48; j++) {
          const th = j / 48 * 2 * Math.PI;
          const p = Pj(R * Math.sin(th) * Math.cos(ph), R * Math.sin(th) * Math.sin(ph), R * Math.cos(th), ox, oy, sc);
          j ? ctx.lineTo(p.x, p.y) : ctx.moveTo(p.x, p.y);
        }
        ctx.strokeStyle = rgba(col, .26); ctx.lineWidth = .6; ctx.stroke();
      }
      ell(ctx, ox, oy, sc, 0, 0, 0, R, col, 1.4);
      const top = Pj(0, 0, R, ox, oy, sc), bot = Pj(0, 0, -R, ox, oy, sc), cen = Pj(0, 0, 0, ox, oy, sc);
      [top, bot].forEach(p => dot(ctx, p, col));
      ctx.beginPath(); ctx.moveTo(cen.x, cen.y); ctx.lineTo(top.x, top.y);
      ctx.strokeStyle = rgba(col, .45); ctx.lineWidth = 1; ctx.setLineDash([3, 2]); ctx.stroke(); ctx.setLineDash([]);
      const rm = Pj(0, 0, R * .52, ox, oy, sc);
      ctx.fillStyle = col; ctx.font = 'italic 12px Be Vietnam Pro,sans-serif'; ctx.fillText('R', rm.x + 4, rm.y);
      axes(ctx, ox, oy, sc, 1.4);
    }
  }
];

function surfacesHtml() {
  const cards = SURFACES.map((s, i) => `
    <div class="ref-card">
      <div class="ref-canvas-wrap"><canvas data-surf="${i}" width="280" height="${s.h}"></canvas></div>
      <div class="ref-card-body">
        <div class="ref-surf-name">${s.name}</div>
        <div class="ref-surf-eq">${s.eq}</div>
        <ul class="ref-surf-tips">${s.tips.map(t => `<li>${t}</li>`).join('')}</ul>
        <span class="ref-badge" style="background:${s.cc}22;color:${s.cc}">${s.coord}</span>
      </div>
    </div>`).join('');
  return `
    <div class="ref-grid">${cards}</div>
    <div class="ref-table-card">
      <div class="ref-table-hdr">🔑 Nhận dạng nhanh</div>
      <div class="ref-table-scroll"><table class="ref-table">
        <thead><tr><th>Phương trình có dạng</th><th>Mặt gì?</th><th>Tọa độ nên dùng</th><th>Ghi chú</th></tr></thead>
        <tbody>
          <tr><td class="eq">z = c</td><td>Mặt phẳng nằm ngang</td><td><span class="ref-badge" style="background:#6366f122;color:#6366f1">Đề-các</span></td><td>z là hằng số, không có bình phương</td></tr>
          <tr><td class="eq">x² + y² = R²</td><td>Mặt trụ tròn đứng</td><td><span class="ref-badge" style="background:#10b98122;color:#10b981">Trụ</span></td><td>Không xuất hiện z — trụ vô hạn theo trục z</td></tr>
          <tr><td class="eq">z = √(x² + y²)</td><td>Mặt nón</td><td><span class="ref-badge" style="background:#ef444422;color:#ef4444">Cầu / Trụ</span></td><td>z bằng <em>căn</em> tổng bình phương, góc 45° với Oz</td></tr>
          <tr><td class="eq">z = x² + y²</td><td>Paraboloid mở lên</td><td><span class="ref-badge" style="background:#10b98122;color:#10b981">Trụ</span></td><td>z bằng tổng bình phương, <em>không</em> có căn</td></tr>
          <tr><td class="eq">z = a² − x² − y²</td><td>Paraboloid mở xuống</td><td><span class="ref-badge" style="background:#10b98122;color:#10b981">Trụ</span></td><td>Dạng hằng số trừ tổng bình phương</td></tr>
          <tr><td class="eq">x² + y² + z² = R²</td><td>Mặt cầu</td><td><span class="ref-badge" style="background:#2563eb22;color:#2563eb">Cầu</span></td><td>Cả 3 biến đều bình phương, tổng = R²</td></tr>
        </tbody>
      </table></div>
    </div>`;
}

function drawSurfaces(root) {
  root.querySelectorAll('canvas[data-surf]').forEach(cv => {
    const s = SURFACES[+cv.dataset.surf];
    const ctx = cv.getContext('2d');
    ctx.clearRect(0, 0, cv.width, cv.height);
    s.draw(ctx, cv.width, cv.height);
  });
}

/* ================================================================
   BẢNG CÔNG THỨC — đổi tọa độ trong tích phân bội
================================================================ */
function doiToaDoHtml() {
  return `
    <div class="ref-note">
      Thứ tự làm bài: <b>nhận dạng miền</b> → <b>chọn hệ tọa độ</b> → <b>đổi biến kèm Jacobian</b> → <b>đặt cận</b>.
      Quên Jacobian là lỗi mất điểm phổ biến nhất.
    </div>

    <div class="ref-block">
      <div class="ref-block-hdr">1 · Tích phân kép — tọa độ cực</div>
      <div class="ref-formula">\\(x=r\\cos\\varphi,\\quad y=r\\sin\\varphi,\\quad dx\\,dy=r\\,dr\\,d\\varphi\\)</div>
      <table class="ref-table"><thead><tr><th>Miền D</th><th>Cận</th><th>Dấu hiệu</th></tr></thead><tbody>
        <tr><td class="eq">x²+y² ≤ R²</td><td class="eq">0 ≤ r ≤ R, 0 ≤ φ ≤ 2π</td><td>Hình tròn tâm O</td></tr>
        <tr><td class="eq">r² ≤ x²+y² ≤ R²</td><td class="eq">r ≤ r ≤ R, 0 ≤ φ ≤ 2π</td><td>Hình vành khăn</td></tr>
        <tr><td class="eq">x²+y² ≤ 2ax</td><td class="eq">0 ≤ r ≤ 2a·cosφ, −π/2 ≤ φ ≤ π/2</td><td>Tròn tâm (a;0), <b>qua gốc</b></td></tr>
        <tr><td class="eq">x²+y² ≤ 2ay</td><td class="eq">0 ≤ r ≤ 2a·sinφ, 0 ≤ φ ≤ π</td><td>Tròn tâm (0;a), <b>qua gốc</b></td></tr>
      </tbody></table>
    </div>

    <div class="ref-block ref-block-hot">
      <div class="ref-block-hdr">2 · Đường tròn lệch tâm — không qua gốc</div>
      <p class="ref-p">Miền <span class="eq">(x−a)² + (y−b)² ≤ R²</span> với tâm <span class="eq">(a; b) ≠ O</span>: <b>đừng</b> dùng tọa độ cực quanh gốc. Hai cách:</p>
      <div class="ref-two">
        <div class="ref-sub">
          <div class="ref-sub-hdr">Cách 1 — tịnh tiến tâm (nên dùng)</div>
          <div class="ref-formula">\\(x=a+r\\cos\\varphi,\\ y=b+r\\sin\\varphi\\)</div>
          <p class="ref-p">Jacobian vẫn là \\(r\\); cận gọn: \\(0\\le r\\le R,\\ 0\\le\\varphi\\le 2\\pi\\). Nhớ thay \\(x, y\\) trong hàm dưới dấu tích phân.</p>
        </div>
        <div class="ref-sub">
          <div class="ref-sub-hdr">Cách 2 — cực quanh gốc</div>
          <p class="ref-p">Chỉ dùng khi đường tròn <b>đi qua gốc</b> (khi \\(a^2+b^2=R^2\\)), lúc đó rút gọn được \\(r = 2a\\cos\\varphi + 2b\\sin\\varphi\\). Ngoài ra cận \\(r\\) rất xấu.</p>
        </div>
      </div>
      <div class="ref-warn">Luôn đưa phương trình về dạng chính tắc trước: nhóm bình phương đủ để tìm tâm và bán kính.</div>
    </div>

    <div class="ref-block">
      <div class="ref-block-hdr">3 · Tích phân bội ba — tọa độ trụ</div>
      <div class="ref-formula">\\(x=r\\cos\\varphi,\\ y=r\\sin\\varphi,\\ z=z,\\quad dV=r\\,dr\\,d\\varphi\\,dz\\)</div>
      <p class="ref-p">Dùng khi khối có <b>mặt trụ, paraboloid</b>, hoặc hình chiếu xuống Oxy là hình tròn. Đặt cận <span class="eq">z</span> trước (mặt dưới → mặt trên), rồi mới đến <span class="eq">r, φ</span> của hình chiếu.</p>
    </div>

    <div class="ref-block">
      <div class="ref-block-hdr">4 · Tích phân bội ba — tọa độ cầu</div>
      <div class="ref-formula">\\(x=\\rho\\sin\\theta\\cos\\varphi,\\ y=\\rho\\sin\\theta\\sin\\varphi,\\ z=\\rho\\cos\\theta,\\quad dV=\\rho^{2}\\sin\\theta\\,d\\rho\\,d\\theta\\,d\\varphi\\)</div>
      <p class="ref-p">Dùng khi khối có <b>mặt cầu, mặt nón</b>. Góc \\(\\theta\\) tính <b>từ trục Oz xuống</b>: nửa trên \\(0\\le\\theta\\le\\pi/2\\), nón \\(z=\\sqrt{x^2+y^2}\\) ứng với \\(\\theta=\\pi/4\\).</p>
      <div class="ref-formula">Ellipsoid \\(\\dfrac{x^2}{a^2}+\\dfrac{y^2}{b^2}+\\dfrac{z^2}{c^2}\\le 1:\\quad x=a\\rho\\sin\\theta\\cos\\varphi,\\ \\dots,\\ dV=abc\\,\\rho^{2}\\sin\\theta\\,d\\rho\\,d\\theta\\,d\\varphi\\)</div>
    </div>

    <div class="ref-block">
      <div class="ref-block-hdr">5 · Đổi biến tổng quát</div>
      <div class="ref-formula">\\(\\iint_D f\\,dx\\,dy=\\iint_{D'} f\\big(x(u,v),y(u,v)\\big)\\,\\big|J\\big|\\,du\\,dv,\\qquad J=\\dfrac{\\partial(x,y)}{\\partial(u,v)}\\)</div>
      <p class="ref-p">Miền cho bởi <b>bất đẳng thức kép</b> (ví dụ \\(-2\\le 2x+3y\\le 2\\), \\(-1\\le 2x+y\\le 2\\)): đặt \\(u, v\\) chính là hai biểu thức đó, miền mới thành hình chữ nhật. Tính nhanh: \\(\\dfrac{\\partial(x,y)}{\\partial(u,v)}=\\Big[\\dfrac{\\partial(u,v)}{\\partial(x,y)}\\Big]^{-1}\\).</p>
      <div class="ref-warn">Jacobian lấy <b>giá trị tuyệt đối</b>; nếu tính chiều ngược thì nhớ nghịch đảo.</div>
    </div>`;
}

/* ================================================================
   BẢNG CÔNG THỨC — Đại số tuyến tính
================================================================ */
function dsttHtml() {
  return `
    <div class="ref-note">
      Mảng nặng điểm nhất: <b>16/50 câu</b> (câu 1–7, 22–25, 40–42, 46).
      Phần lớn câu khó của đề thật nằm ở <b>ma trận \\(aI+bJ\\)</b> và <b>biện luận theo tham số</b> — hai khối được đánh dấu bên dưới.
    </div>

    <div class="ref-block">
      <div class="ref-block-hdr">1 · Định thức — tính chất phải thuộc</div>
      <table class="ref-table"><thead><tr><th>Tính chất</th><th>Công thức</th><th>Ghi nhớ</th></tr></thead><tbody>
        <tr><td>Nhân cả ma trận với k</td><td class="eq">\\(\\det(kA)=k^{n}\\det A\\)</td><td>Mũ <b>n</b>, không phải nhân k</td></tr>
        <tr><td>Tích hai ma trận</td><td class="eq">\\(\\det(AB)=\\det A\\cdot\\det B\\)</td><td>Suy ra \\(\\det(A^k)=(\\det A)^k\\)</td></tr>
        <tr><td>Chuyển vị</td><td class="eq">\\(\\det(A^{T})=\\det A\\)</td><td>Hàng và cột vai trò như nhau</td></tr>
        <tr><td>Nghịch đảo</td><td class="eq">\\(\\det(A^{-1})=\\dfrac{1}{\\det A}\\)</td><td>Cần \\(\\det A\\neq0\\)</td></tr>
        <tr><td>Ma trận phụ hợp</td><td class="eq">\\(\\det(\\operatorname{adj}A)=(\\det A)^{\\,n-1}\\)</td><td>Hay bị quên mũ \\(n-1\\)</td></tr>
        <tr><td>Nhân một hàng với k</td><td class="eq">\\(\\det\\to k\\det\\)</td><td>Chỉ một hàng</td></tr>
        <tr><td>Đổi chỗ hai hàng</td><td class="eq">\\(\\det\\to-\\det\\)</td><td>Đổi dấu</td></tr>
        <tr><td>Cộng bội hàng khác</td><td class="eq">\\(\\det\\) không đổi</td><td>Công cụ chính để tạo số 0</td></tr>
      </tbody></table>
      <div class="ref-warn"><b>Không có</b> \\(\\det(A+B)=\\det A+\\det B\\), cũng không có \\(\\det(A+kI)=\\det A+k\\).</div>
    </div>

    <div class="ref-block ref-block-hot">
      <div class="ref-block-hdr">2 · Ma trận \\(aI+bJ\\) — chéo a, ngoài chéo b (dạng ra đề thật)</div>
      <p class="ref-p">Nhận dạng: đường chéo chính toàn \\(a\\), mọi vị trí còn lại toàn \\(b\\). Cấp 4 mà khai triển thẳng thì rất mất thời gian — dùng công thức.</p>
      <div class="ref-formula">\\(\\det(aI+bJ)=\\big(a+(n-1)b\\big)\\,(a-b)^{\\,n-1}\\)</div>
      <div class="ref-two">
        <div class="ref-sub">
          <div class="ref-sub-hdr">Cách rút ra (nhớ để không sai)</div>
          <p class="ref-p">Cộng tất cả các cột vào cột 1 → mọi phần tử cột 1 bằng \\(a+(n-1)b\\), rút ra ngoài. Lấy các hàng dưới trừ hàng 1 → ma trận tam giác, đường chéo còn lại là \\(a-b\\), có \\(n-1\\) cái.</p>
        </div>
        <div class="ref-sub">
          <div class="ref-sub-hdr">Trị riêng (không cần giải đa thức)</div>
          <p class="ref-p">\\(\\lambda_1=a+(n-1)b\\) — bội 1, véc tơ riêng \\((1;1;\\dots;1)^T\\).<br>\\(\\lambda_2=a-b\\) — bội \\(n-1\\), véc tơ riêng là mọi véc tơ có <b>tổng các thành phần bằng 0</b>.</p>
        </div>
      </div>
      <table class="ref-table"><thead><tr><th>Đề hỏi</th><th>Quy về</th></tr></thead><tbody>
        <tr><td>Khả nghịch / không khả nghịch</td><td class="eq">\\(\\det\\neq0\\) ⟺ \\(a\\neq-(n-1)b\\) và \\(a\\neq b\\)</td></tr>
        <tr><td>Hệ có nghiệm duy nhất với mọi vế phải</td><td>Cùng điều kiện \\(\\det\\neq0\\)</td></tr>
        <tr><td>Hệ thuần nhất có nghiệm không tầm thường</td><td class="eq">\\(\\det=0\\)</td></tr>
        <tr><td>Hạng khi \\(\\det=0\\)</td><td>\\(a=b\\Rightarrow r=1\\); \\(a=-(n-1)b\\Rightarrow r=n-1\\)</td></tr>
      </tbody></table>
      <div class="ref-warn">Hai bẫy: sai số mũ \\((a-b)^{n-1}\\); và khi \\(b\\) âm thì dấu đảo — ví dụ cấp 4 chéo \\(a\\), ngoài chéo \\(-1\\) cho \\(\\det=(a-3)(a+1)^3\\), nghiệm \\(\\{3;-1\\}\\) chứ không phải \\(\\{-3;1\\}\\).</div>
    </div>

    <div class="ref-block">
      <div class="ref-block-hdr">3 · Nghịch đảo & phương trình ma trận</div>
      <div class="ref-formula">\\(A=\\begin{pmatrix}a&b\\\\c&d\\end{pmatrix}\\Rightarrow A^{-1}=\\dfrac{1}{ad-bc}\\begin{pmatrix}d&-b\\\\-c&a\\end{pmatrix}\\)</div>
      <p class="ref-p">Đổi chỗ hai phần tử <b>chéo chính</b>, đổi dấu hai phần tử còn lại, chia định thức.</p>
      <table class="ref-table"><thead><tr><th>Cần</th><th>Dùng</th></tr></thead><tbody>
        <tr><td>Một phần tử của \\(A^{-1}\\)</td><td class="eq">\\((A^{-1})_{ij}=\\dfrac{A_{ji}}{\\det A}\\) — <b>đảo chỉ số</b></td></tr>
        <tr><td>Biết \\(A^{2}+aA+bI=0\\)</td><td class="eq">\\(A^{-1}=-\\dfrac{1}{b}(A+aI)\\)</td></tr>
        <tr><td>Nghịch đảo của tích</td><td class="eq">\\((AB)^{-1}=B^{-1}A^{-1}\\) — <b>đảo thứ tự</b></td></tr>
        <tr><td>Chuyển vị, nhân hệ số</td><td class="eq">\\((A^{T})^{-1}=(A^{-1})^{T},\\quad (kA)^{-1}=\\tfrac1k A^{-1}\\)</td></tr>
      </tbody></table>
      <div class="ref-block-hdr" style="border-top:1px solid var(--border)">Phương trình ma trận — nhân nghịch đảo đúng phía</div>
      <table class="ref-table"><thead><tr><th>Phương trình</th><th>Nghiệm</th><th>Lý do</th></tr></thead><tbody>
        <tr><td class="eq">\\(AX=B\\)</td><td class="eq">\\(X=A^{-1}B\\)</td><td>X bên phải → nhân trái</td></tr>
        <tr><td class="eq">\\(XA=B\\)</td><td class="eq">\\(X=BA^{-1}\\)</td><td>X bên trái → nhân phải</td></tr>
        <tr><td class="eq">\\(AXB=C\\)</td><td class="eq">\\(X=A^{-1}CB^{-1}\\)</td><td>Giữ nguyên thứ tự</td></tr>
        <tr><td class="eq">\\(AX+B=2X\\)</td><td class="eq">\\(X=(2I-A)^{-1}B\\)</td><td>Phải viết \\(2I\\), không viết \\(2\\)</td></tr>
        <tr><td class="eq">\\(XA-2X=B\\)</td><td class="eq">\\(X=B(A-2I)^{-1}\\)</td><td>Gom thành \\(X(A-2I)\\)</td></tr>
      </tbody></table>
    </div>

    <div class="ref-block ref-block-hot">
      <div class="ref-block-hdr">4 · Hạng & biện luận hệ theo tham số</div>
      <div class="ref-formula">Kronecker–Capelli: so \\(r(A)\\) với \\(r(\\bar A)\\) và số ẩn \\(n\\)</div>
      <div class="ref-flow">
        <div class="ref-flow-row">
          <div class="ref-flow-box">Hệ vuông<br><span class="eq">\\(\\det A\\neq0\\)</span></div>
          <div class="ref-flow-arrow">→</div>
          <div class="ref-flow-box ok">Nghiệm <b>duy nhất</b></div>
        </div>
        <div class="ref-flow-row">
          <div class="ref-flow-box">Thay \\(m\\) làm<br><span class="eq">\\(\\det A=0\\)</span></div>
          <div class="ref-flow-arrow">→</div>
          <div class="ref-flow-col">
            <div class="ref-flow-box bad"><span class="eq">\\(r(A)&lt;r(\\bar A)\\)</span> → <b>vô nghiệm</b></div>
            <div class="ref-flow-box warn"><span class="eq">\\(r(A)=r(\\bar A)&lt;n\\)</span> → <b>vô số</b>, có \\(n-r\\) ẩn tự do</div>
          </div>
        </div>
      </div>
      <div class="ref-warn">Lỗi kinh điển: thấy \\(\\det=0\\) là kết luận ngay "vô số nghiệm". Phải <b>thay giá trị \\(m\\) đó vào</b> rồi mới so \\(r(A)\\) với \\(r(\\bar A)\\) — có thể vô nghiệm.</div>
      <table class="ref-table"><thead><tr><th>Dạng</th><th>Cách làm</th></tr></thead><tbody>
        <tr><td>Hạng ma trận số</td><td>Bậc thang hóa, đếm hàng khác 0. Vuông và \\(\\det\\neq0\\) ⇒ hạng đủ</td></tr>
        <tr><td>Hạng theo tham số</td><td>Bậc thang, đưa \\(m\\) xuống góc dưới; mỗi phần tử trụ bằng 0 làm mất một hàng</td></tr>
        <tr><td>Hạng của \\(\\operatorname{adj}A\\)</td><td class="eq">\\(r(A)=n\\Rightarrow n;\\ \\ r(A)=n-1\\Rightarrow 1;\\ \\ r(A)&lt;n-1\\Rightarrow 0\\)</td></tr>
        <tr><td>Hệ thuần nhất</td><td>Luôn có nghiệm 0; có nghiệm khác 0 ⟺ \\(r(A)&lt;n\\) (vuông: \\(\\det A=0\\)); \\(\\dim=n-r(A)\\)</td></tr>
        <tr><td>Chỉ cần một ẩn</td><td>Cramer \\(x_i=D_i/D\\) — thay <b>đúng cột</b> của ẩn đó bằng vế phải</td></tr>
      </tbody></table>
      <div class="ref-warn">Nghiệm kép của \\(\\det\\) <b>không</b> có nghĩa hạng giảm 2 — phải bậc thang kiểm tra từng giá trị.</div>
    </div>

    <div class="ref-block">
      <div class="ref-block-hdr">5 · Không gian véc tơ</div>
      <table class="ref-table"><thead><tr><th>Câu hỏi</th><th>Quy về</th></tr></thead><tbody>
        <tr><td>\\(n\\) véc tơ trong \\(\\mathbb R^{n}\\) độc lập?</td><td class="eq">\\(\\det\\neq0\\)</td></tr>
        <tr><td>Số véc tơ \\(\\neq n\\)</td><td>Dùng hạng: độc lập ⟺ hạng = số véc tơ</td></tr>
        <tr><td>\\(v\\in\\operatorname{span}\\{u_i\\}\\)?</td><td class="eq">\\(r(A)=r(A\\,|\\,v)\\)</td></tr>
        <tr><td>Xếp các véc tơ thế nào?</td><td>Theo <b>cột</b> khi giải tổ hợp tuyến tính; theo <b>hàng</b> khi chỉ cần hạng</td></tr>
        <tr><td>Số chiều không gian sinh</td><td>\\(\\dim\\operatorname{span}=\\) hạng hệ véc tơ</td></tr>
        <tr><td>Cơ sở của \\(\\mathbb R^{n}\\)</td><td>Đúng \\(n\\) véc tơ và \\(\\det\\neq0\\)</td></tr>
        <tr><td>Không gian con cho bởi \\(k\\) phương trình độc lập</td><td class="eq">\\(\\dim=n-k\\)</td></tr>
        <tr><td>Tổng và giao</td><td class="eq">\\(\\dim(U+W)=\\dim U+\\dim W-\\dim(U\\cap W)\\)</td></tr>
        <tr><td>Hệ vòng \\(\\{e_1+e_2,\\ e_2+e_3,\\dots,e_k+e_1\\}\\)</td><td>Độc lập khi \\(k\\) <b>lẻ</b>, phụ thuộc khi \\(k\\) <b>chẵn</b></td></tr>
      </tbody></table>
      <div class="ref-warn">Hệ chứa véc tơ \\(0\\) luôn phụ thuộc. Nhiều hơn \\(n\\) véc tơ trong \\(\\mathbb R^{n}\\) cũng luôn phụ thuộc — khỏi tính. Tập có ràng buộc dạng \\(x+y=1\\) không phải không gian con (không chứa \\(0\\)).</div>
    </div>

    <div class="ref-block">
      <div class="ref-block-hdr">6 · Trị riêng, véc tơ riêng & chéo hóa</div>
      <div class="ref-formula">Cấp 2: \\(\\lambda^{2}-(\\operatorname{tr}A)\\lambda+\\det A=0\\). Tam giác: trị riêng là các phần tử <b>trên đường chéo</b>.</div>
      <table class="ref-table"><thead><tr><th>Liên hệ</th><th>Công thức</th></tr></thead><tbody>
        <tr><td>Tổng, tích trị riêng</td><td class="eq">\\(\\sum\\lambda_i=\\operatorname{tr}A,\\qquad \\prod\\lambda_i=\\det A\\)</td></tr>
        <tr><td>Tổng bình phương</td><td class="eq">\\(\\sum\\lambda_i^{2}=\\operatorname{tr}(A^{2})\\)</td></tr>
        <tr><td>Đa thức của A</td><td class="eq">\\(\\lambda\\ \\text{của}\\ A\\Rightarrow f(\\lambda)\\ \\text{của}\\ f(A);\\quad \\det f(A)=\\prod f(\\lambda_i)\\)</td></tr>
        <tr><td>Nghịch đảo, dịch chuyển</td><td class="eq">\\(A^{-1}:\\ 1/\\lambda;\\qquad A+kI:\\ \\lambda+k\\)</td></tr>
        <tr><td>Ma trận hạng 1</td><td>Trị riêng \\(0\\) bội \\(n-1\\), còn lại bằng \\(\\operatorname{tr}A\\)</td></tr>
        <tr><td>Không gian riêng</td><td class="eq">\\(\\dim E(\\lambda)=n-r(A-\\lambda I)\\)</td></tr>
        <tr><td>Chéo hóa được</td><td>Với mọi \\(\\lambda\\): \\(\\dim E(\\lambda)=\\) bội của \\(\\lambda\\)</td></tr>
        <tr><td>Đủ \\(n\\) trị riêng phân biệt</td><td>Luôn chéo hóa được — khỏi kiểm tra thêm</td></tr>
        <tr><td>Lũy thừa qua chéo hóa</td><td class="eq">\\(A=PDP^{-1}\\Rightarrow A^{n}=PD^{n}P^{-1}\\)</td></tr>
      </tbody></table>
      <div class="ref-warn">Cột thứ \\(i\\) của \\(P\\) phải là véc tơ riêng ứng với phần tử thứ \\(i\\) của \\(D\\) — sai thứ tự là sai cả bài. Trị riêng kép <b>chưa</b> đủ để kết luận không chéo hóa được; phải tính \\(r(A-\\lambda I)\\).</div>
    </div>

    <div class="ref-table-card">
      <div class="ref-table-hdr">⚠️ Lỗi hay mất điểm — soát nhanh trước khi chọn đáp án</div>
      <div class="ref-table-scroll"><table class="ref-table">
        <thead><tr><th>Hay viết sai</th><th>Đúng phải là</th></tr></thead>
        <tbody>
          <tr><td class="eq">\\(\\det(kA)=k\\det A\\)</td><td class="eq">\\(k^{n}\\det A\\)</td></tr>
          <tr><td class="eq">\\(\\det(A+B)=\\det A+\\det B\\)</td><td>Không có công thức — phải tính trực tiếp</td></tr>
          <tr><td class="eq">\\((AB)^{-1}=A^{-1}B^{-1}\\)</td><td class="eq">\\(B^{-1}A^{-1}\\)</td></tr>
          <tr><td class="eq">\\((AB)^{T}=A^{T}B^{T}\\)</td><td class="eq">\\(B^{T}A^{T}\\)</td></tr>
          <tr><td class="eq">\\(\\operatorname{tr}(AB)=\\operatorname{tr}A\\cdot\\operatorname{tr}B\\)</td><td class="eq">\\(\\operatorname{tr}(AB)=\\operatorname{tr}(BA)\\)</td></tr>
          <tr><td class="eq">\\(\\sum\\lambda_i^{2}=(\\operatorname{tr}A)^{2}\\)</td><td class="eq">\\(\\operatorname{tr}(A^{2})\\)</td></tr>
          <tr><td class="eq">\\(\\det(A+kI)=\\det A+k\\)</td><td class="eq">\\(\\prod(\\lambda_i+k)\\)</td></tr>
          <tr><td class="eq">\\((A+B)^{2}=A^{2}+2AB+B^{2}\\)</td><td class="eq">\\(A^{2}+AB+BA+B^{2}\\) (vì \\(AB\\neq BA\\))</td></tr>
          <tr><td class="eq">\\((A^{-1})_{ij}=A_{ij}/\\det A\\)</td><td class="eq">\\(A_{ji}/\\det A\\) — đảo chỉ số</td></tr>
          <tr><td>\\(\\det=0\\) ⇒ hệ vô số nghiệm</td><td>Thay \\(m\\) vào rồi so \\(r(A)\\) với \\(r(\\bar A)\\)</td></tr>
          <tr><td>Hệ thuần nhất có thể vô nghiệm</td><td>Luôn có ít nhất nghiệm \\(0\\)</td></tr>
          <tr><td>Trị riêng kép ⇒ không chéo hóa được</td><td>Phải so \\(\\dim E(\\lambda)\\) với bội</td></tr>
        </tbody>
      </table></div>
    </div>`;
}

/* ================================================================
   BẢNG CÔNG THỨC — Chuỗi số & chuỗi lũy thừa
================================================================ */
function chuoiHtml() {
  return `
    <div class="ref-note">
      Đề thật hay cho số hạng tổng quát <b>dài, chứa căn – mũ – giai thừa</b> để bạn khó nhìn ra tiêu chuẩn.
      Mẹo: <b>đừng đọc cả biểu thức</b> — chỉ tìm xem trong \\(u_n\\) có \\(n!\\), có \\((\\dots)^n\\), hay chỉ là phân thức, rồi tra bảng ở mục 2.
    </div>

    <div class="ref-block ref-block-hot">
      <div class="ref-block-hdr">1 · Ba bước cố định — làm đúng thứ tự này</div>
      <div class="ref-flow">
        <div class="ref-flow-row">
          <div class="ref-flow-box"><b>Bước 1.</b> Thử điều kiện cần:<br><span class="eq">\\(\\lim u_n\\)</span></div>
          <div class="ref-flow-arrow">→</div>
          <div class="ref-flow-col">
            <div class="ref-flow-box bad"><span class="eq">\\(\\lim u_n\\neq0\\)</span> → <b>phân kỳ</b>, xong luôn</div>
            <div class="ref-flow-box warn"><span class="eq">\\(\\lim u_n=0\\)</span> → <b>chưa kết luận được</b>, sang bước 2</div>
          </div>
        </div>
        <div class="ref-flow-row">
          <div class="ref-flow-box"><b>Bước 2.</b> Nhìn \\(u_n\\) có gì<br>để chọn tiêu chuẩn (mục 2)</div>
          <div class="ref-flow-arrow">→</div>
          <div class="ref-flow-box"><b>Bước 3.</b> Nếu tiêu chuẩn cho \\(L=1\\) → <b>đổi tiêu chuẩn khác</b>, thường là so sánh</div>
        </div>
      </div>
      <div class="ref-warn">\\(\\lim u_n=0\\) <b>không</b> suy ra hội tụ — phản ví dụ kinh điển: \\(\\sum\\dfrac1n\\) phân kỳ.</div>
    </div>

    <div class="ref-block ref-block-hot">
      <div class="ref-block-hdr">2 · Nhìn thấy gì trong \\(u_n\\) → dùng tiêu chuẩn nào</div>
      <div class="ref-table-scroll"><table class="ref-table">
        <thead><tr><th>Trong \\(u_n\\) có</th><th>Dùng</th><th>Vì sao</th></tr></thead><tbody>
          <tr><td class="eq">\\(n!\\), \\((2n)!\\), tích liên tiếp</td><td><b>D'Alembert</b> (tỉ số)</td><td>Giai thừa rút gọn hết khi lập \\(u_{n+1}/u_n\\)</td></tr>
          <tr><td class="eq">\\(a^{n}\\), \\(n^{n}\\), cả cụm mũ \\(n\\)</td><td><b>Cauchy</b> (căn bậc n)</td><td>Căn bậc \\(n\\) khử sạch số mũ \\(n\\)</td></tr>
          <tr><td class="eq">Vừa có \\(n!\\) vừa có \\(a^{n}\\)</td><td><b>D'Alembert</b></td><td>Giai thừa quyết định, ưu tiên tỉ số</td></tr>
          <tr><td>Phân thức đa thức / căn</td><td><b>So sánh</b> với \\(\\sum 1/n^{p}\\)</td><td>Giữ bậc cao nhất tử và mẫu</td></tr>
          <tr><td class="eq">\\(\\ln n\\) ở mẫu</td><td><b>So sánh</b> hoặc <b>tích phân</b></td><td>\\(\\ln n\\) tăng chậm hơn mọi \\(n^{\\varepsilon}\\)</td></tr>
          <tr><td class="eq">\\((-1)^{n}\\)</td><td><b>Leibniz</b></td><td>Xét riêng dấu, xem mục 5</td></tr>
          <tr><td class="eq">\\(\\sin, \\cos\\) bị chặn</td><td><b>So sánh</b> trị tuyệt đối</td><td>\\(|\\sin(\\cdot)|\\le1\\) rồi chặn trên</td></tr>
        </tbody>
      </table></div>
      <div class="ref-formula">Bậc của phân thức: \\(u_n\\sim\\dfrac{n^{\\alpha}}{n^{\\beta}}=\\dfrac{1}{n^{\\beta-\\alpha}}\\Rightarrow\\) hội tụ \\(\\Leftrightarrow \\beta-\\alpha&gt;1\\). Nhớ \\(\\sqrt{n}=n^{1/2}\\), \\(\\sqrt[3]{n^{2}}=n^{2/3}\\).</div>
    </div>

    <div class="ref-block">
      <div class="ref-block-hdr">3 · Chuỗi mẫu phải thuộc — dùng để so sánh</div>
      <table class="ref-table"><thead><tr><th>Chuỗi</th><th>Hội tụ khi</th><th>Tổng (nếu có)</th></tr></thead><tbody>
        <tr><td class="eq">\\(\\sum\\dfrac{1}{n^{p}}\\)</td><td class="eq">\\(p&gt;1\\)</td><td>—</td></tr>
        <tr><td class="eq">\\(\\sum aq^{n}\\) (từ \\(n=0\\))</td><td class="eq">\\(|q|&lt;1\\)</td><td class="eq">\\(\\dfrac{a}{1-q}\\)</td></tr>
        <tr><td class="eq">\\(\\sum\\dfrac{1}{n\\ln n}\\)</td><td>Phân kỳ</td><td>—</td></tr>
        <tr><td class="eq">\\(\\sum\\dfrac{1}{n\\ln^{2}n}\\)</td><td>Hội tụ</td><td>—</td></tr>
        <tr><td class="eq">\\(\\sum\\dfrac{1}{n!}\\)</td><td>Hội tụ</td><td class="eq">\\(e-1\\)</td></tr>
        <tr><td>Lồng nhau (telescoping)</td><td>Khi \\(S_n\\) có giới hạn</td><td>Tách \\(u_n=v_n-v_{n+1}\\), tổng \\(=v_1-\\lim v_n\\)</td></tr>
      </tbody></table>
    </div>

    <div class="ref-block">
      <div class="ref-block-hdr">4 · Các tiêu chuẩn — phát biểu đầy đủ</div>
      <div class="ref-two">
        <div class="ref-sub">
          <div class="ref-sub-hdr">D'Alembert (tỉ số)</div>
          <div class="ref-formula">\\(L=\\lim\\dfrac{u_{n+1}}{u_n}\\)</div>
          <p class="ref-p">\\(L&lt;1\\): hội tụ · \\(L&gt;1\\): phân kỳ · \\(L=1\\): <b>không kết luận</b>.</p>
        </div>
        <div class="ref-sub">
          <div class="ref-sub-hdr">Cauchy (căn bậc n)</div>
          <div class="ref-formula">\\(L=\\lim\\sqrt[n]{u_n}\\)</div>
          <p class="ref-p">Kết luận giống D'Alembert. Nhớ \\(\\sqrt[n]{n}\\to1\\) và \\(\\sqrt[n]{a}\\to1\\).</p>
        </div>
        <div class="ref-sub">
          <div class="ref-sub-hdr">So sánh giới hạn</div>
          <div class="ref-formula">\\(\\lim\\dfrac{u_n}{v_n}=c\\in(0;+\\infty)\\)</div>
          <p class="ref-p">Thì \\(\\sum u_n\\) và \\(\\sum v_n\\) <b>cùng</b> hội tụ hoặc cùng phân kỳ. Chọn \\(v_n\\) là chuỗi mẫu ở mục 3.</p>
        </div>
        <div class="ref-sub">
          <div class="ref-sub-hdr">Tích phân</div>
          <div class="ref-formula">\\(\\sum f(n)\\ \\text{và}\\ \\int_{1}^{+\\infty}f(x)\\,dx\\)</div>
          <p class="ref-p">Cùng tính chất, với \\(f\\) <b>dương, liên tục, giảm</b>. Hợp khi \\(u_n\\) dễ lấy nguyên hàm (có \\(\\ln\\)).</p>
        </div>
      </div>
      <div class="ref-warn">D'Alembert và Cauchy chỉ áp dụng cho chuỗi <b>số hạng dương</b>. Chuỗi có dấu thay đổi thì xét \\(\\sum|u_n|\\) trước (mục 5).</div>
    </div>

    <div class="ref-block">
      <div class="ref-block-hdr">5 · Chuỗi đan dấu — hội tụ tuyệt đối hay bán hội tụ</div>
      <div class="ref-formula">Leibniz: \\(\\sum(-1)^{n}a_n\\) hội tụ nếu \\(a_n&gt;0\\), \\(a_n\\) <b>giảm</b> và \\(a_n\\to0\\).</div>
      <div class="ref-flow">
        <div class="ref-flow-row">
          <div class="ref-flow-box">Xét <span class="eq">\\(\\sum|u_n|\\)</span></div>
          <div class="ref-flow-arrow">→</div>
          <div class="ref-flow-col">
            <div class="ref-flow-box ok">Hội tụ → <b>hội tụ tuyệt đối</b> (suy ra \\(\\sum u_n\\) hội tụ)</div>
            <div class="ref-flow-box warn">Phân kỳ nhưng Leibniz thỏa → <b>bán hội tụ</b></div>
            <div class="ref-flow-box bad">Phân kỳ và \\(a_n\\not\\to0\\) → <b>phân kỳ</b></div>
          </div>
        </div>
      </div>
      <p class="ref-p">Ví dụ phân biệt: \\(\\sum\\dfrac{(-1)^{n}}{n}\\) <b>bán hội tụ</b>; \\(\\sum\\dfrac{(-1)^{n}}{n^{2}}\\) <b>hội tụ tuyệt đối</b>.</p>
      <div class="ref-warn">Đáp án "bán hội tụ" chỉ có nghĩa với chuỗi <b>có dấu thay đổi</b>. Chuỗi toàn số hạng dương thì chỉ có hội tụ hoặc phân kỳ.</div>
    </div>

    <div class="ref-block ref-block-hot">
      <div class="ref-block-hdr">6 · Chuỗi lũy thừa — bán kính và khoảng hội tụ</div>
      <div class="ref-formula">\\(\\sum a_n(x-x_0)^{n}:\\qquad R=\\lim\\left|\\dfrac{a_n}{a_{n+1}}\\right|\\quad\\text{hoặc}\\quad \\dfrac{1}{R}=\\lim\\sqrt[n]{|a_n|}\\)</div>
      <table class="ref-table"><thead><tr><th>Bước</th><th>Làm gì</th></tr></thead><tbody>
        <tr><td>1</td><td>Tìm \\(R\\) từ hệ số \\(a_n\\) (bỏ phần \\((x-x_0)^n\\) ra ngoài)</td></tr>
        <tr><td>2</td><td>Khoảng hội tụ: \\((x_0-R;\\ x_0+R)\\) — <b>tâm là \\(x_0\\)</b>, không phải 0</td></tr>
        <tr><td>3</td><td>Thay riêng từng <b>đầu mút</b> \\(x=x_0\\pm R\\), được chuỗi số, xét lại bằng p-series hoặc Leibniz</td></tr>
      </tbody></table>
      <div class="ref-sub">
        <div class="ref-sub-hdr">Ví dụ mẫu (dạng đề thật)</div>
        <p class="ref-p">Chuỗi \\(\\sum\\dfrac{3^{n}x^{n}}{n+2^{n}}\\): hệ số \\(a_n=\\dfrac{3^{n}}{n+2^{n}}\\). Dùng Cauchy: \\(\\sqrt[n]{a_n}=\\dfrac{3}{\\sqrt[n]{n+2^{n}}}\\to\\dfrac32\\) (vì \\(2^{n}\\) lấn át \\(n\\)). Vậy \\(R=\\dfrac{2}{3}\\). Nếu đề hỏi \\(5a+3b\\) với \\(R=\\dfrac{a}{b}\\) tối giản thì được \\(5\\cdot2+3\\cdot3=19\\).</p>
      </div>
      <div class="ref-warn">Đề thường không hỏi thẳng \\(R\\) mà hỏi một tổ hợp của tử và mẫu — tính xong nhớ <b>đọc lại đề</b> xem phải trả lời cái gì.</div>
    </div>

    <div class="ref-block">
      <div class="ref-block-hdr">7 · Bốn công thức tổng chuỗi — suy ra nhau</div>
      <table class="ref-table"><thead><tr><th>Công thức</th><th>Điều kiện</th><th>Từ đâu ra</th></tr></thead><tbody>
        <tr><td class="eq">\\(\\displaystyle\\sum_{n=0}^{\\infty}x^{n}=\\dfrac{1}{1-x}\\)</td><td class="eq">\\(|x|&lt;1\\)</td><td>Gốc — cấp số nhân</td></tr>
        <tr><td class="eq">\\(\\displaystyle\\sum_{n=1}^{\\infty}nx^{n-1}=\\dfrac{1}{(1-x)^{2}}\\)</td><td class="eq">\\(|x|&lt;1\\)</td><td><b>Đạo hàm</b> hai vế công thức gốc</td></tr>
        <tr><td class="eq">\\(\\displaystyle\\sum_{n=1}^{\\infty}\\dfrac{x^{n}}{n}=-\\ln(1-x)\\)</td><td class="eq">\\(|x|&lt;1\\)</td><td><b>Tích phân</b> hai vế công thức gốc</td></tr>
        <tr><td class="eq">\\(\\displaystyle\\sum_{n=0}^{\\infty}\\dfrac{x^{n}}{n!}=e^{x}\\)</td><td>Mọi \\(x\\)</td><td>Khai triển Maclaurin</td></tr>
      </tbody></table>
      <p class="ref-p">Gặp chuỗi lạ: <b>đổi biến</b> để đưa về bốn dạng trên. Ví dụ \\(\\sum\\dfrac{2^{n}}{n\\,3^{n}}=\\sum\\dfrac{1}{n}\\left(\\dfrac23\\right)^{n}=-\\ln\\left(1-\\dfrac23\\right)=\\ln3\\). Có \\(n\\) ở tử thì nghĩ đạo hàm, có \\(n\\) ở mẫu thì nghĩ tích phân.</p>
    </div>

    <div class="ref-table-card">
      <div class="ref-table-hdr">⚠️ Lỗi hay mất điểm</div>
      <div class="ref-table-scroll"><table class="ref-table">
        <thead><tr><th>Hay nhầm</th><th>Đúng phải là</th></tr></thead><tbody>
          <tr><td class="eq">\\(\\lim u_n=0\\Rightarrow\\) hội tụ</td><td>Chỉ là điều kiện <b>cần</b> — \\(\\sum1/n\\) là phản ví dụ</td></tr>
          <tr><td class="eq">\\(L=1\\) ⇒ phân kỳ</td><td><b>Không kết luận</b> — phải đổi sang so sánh</td></tr>
          <tr><td>Chuỗi dương mà chọn "bán hội tụ"</td><td>Bán hội tụ chỉ dành cho chuỗi đan dấu</td></tr>
          <tr><td>Dùng D'Alembert cho chuỗi có \\((-1)^n\\)</td><td>Phải xét \\(\\sum|u_n|\\) trước</td></tr>
          <tr><td>Khoảng hội tụ luôn là \\((-R;R)\\)</td><td>Tâm là \\(x_0\\): \\((x_0-R;\\ x_0+R)\\)</td></tr>
          <tr><td>Quên xét hai đầu mút</td><td>Thay \\(x=x_0\\pm R\\), xét lại từng cái</td></tr>
          <tr><td class="eq">\\(\\int z\\,dz\\) và \\(\\int\\dfrac{dz}{z}\\)</td><td>Khác nhau: \\(\\dfrac{z^{2}}{2}\\) và \\(\\ln|z|\\)</td></tr>
          <tr><td>Lấy \\(R\\) rồi nộp ngay</td><td>Đề thường hỏi tổ hợp kiểu \\(5a+3b\\)</td></tr>
        </tbody>
      </table></div>
    </div>`;
}

/* ================================================================
   BẢNG CÔNG THỨC — Lượng giác
================================================================ */
function luonggiacHtml() {
  return `
    <div class="ref-note">
      Bảng tra nhanh. Phần hay cần nhất khi làm bài: <b>giá trị góc đặc biệt</b> (mục 1),
      <b>hạ bậc</b> khi gặp \\(\\sin^2,\\cos^2\\) trong tích phân (mục 5), và <b>đặt \\(t=\\tan\\frac{x}{2}\\)</b> cho tích phân hàm hữu tỉ lượng giác (mục 6).
    </div>

    <div class="ref-block ref-block-hot">
      <div class="ref-block-hdr">1 · Giá trị các góc quan trọng</div>
      <div class="ref-table-scroll"><table class="ref-table">
        <thead><tr><th>Độ</th><th>Rad</th><th>\\(\\sin\\)</th><th>\\(\\cos\\)</th><th>\\(\\tan\\)</th><th>\\(\\cot\\)</th></tr></thead>
        <tbody>
          <tr><td>0°</td><td class="eq">\\(0\\)</td><td class="eq">\\(0\\)</td><td class="eq">\\(1\\)</td><td class="eq">\\(0\\)</td><td class="eq">∄</td></tr>
          <tr><td>30°</td><td class="eq">\\(\\dfrac{\\pi}{6}\\)</td><td class="eq">\\(\\dfrac12\\)</td><td class="eq">\\(\\dfrac{\\sqrt3}{2}\\)</td><td class="eq">\\(\\dfrac{\\sqrt3}{3}\\)</td><td class="eq">\\(\\sqrt3\\)</td></tr>
          <tr><td>45°</td><td class="eq">\\(\\dfrac{\\pi}{4}\\)</td><td class="eq">\\(\\dfrac{\\sqrt2}{2}\\)</td><td class="eq">\\(\\dfrac{\\sqrt2}{2}\\)</td><td class="eq">\\(1\\)</td><td class="eq">\\(1\\)</td></tr>
          <tr><td>60°</td><td class="eq">\\(\\dfrac{\\pi}{3}\\)</td><td class="eq">\\(\\dfrac{\\sqrt3}{2}\\)</td><td class="eq">\\(\\dfrac12\\)</td><td class="eq">\\(\\sqrt3\\)</td><td class="eq">\\(\\dfrac{\\sqrt3}{3}\\)</td></tr>
          <tr><td>90°</td><td class="eq">\\(\\dfrac{\\pi}{2}\\)</td><td class="eq">\\(1\\)</td><td class="eq">\\(0\\)</td><td class="eq">∄</td><td class="eq">\\(0\\)</td></tr>
          <tr><td>120°</td><td class="eq">\\(\\dfrac{2\\pi}{3}\\)</td><td class="eq">\\(\\dfrac{\\sqrt3}{2}\\)</td><td class="eq">\\(-\\dfrac12\\)</td><td class="eq">\\(-\\sqrt3\\)</td><td class="eq">\\(-\\dfrac{\\sqrt3}{3}\\)</td></tr>
          <tr><td>135°</td><td class="eq">\\(\\dfrac{3\\pi}{4}\\)</td><td class="eq">\\(\\dfrac{\\sqrt2}{2}\\)</td><td class="eq">\\(-\\dfrac{\\sqrt2}{2}\\)</td><td class="eq">\\(-1\\)</td><td class="eq">\\(-1\\)</td></tr>
          <tr><td>150°</td><td class="eq">\\(\\dfrac{5\\pi}{6}\\)</td><td class="eq">\\(\\dfrac12\\)</td><td class="eq">\\(-\\dfrac{\\sqrt3}{2}\\)</td><td class="eq">\\(-\\dfrac{\\sqrt3}{3}\\)</td><td class="eq">\\(-\\sqrt3\\)</td></tr>
          <tr><td>180°</td><td class="eq">\\(\\pi\\)</td><td class="eq">\\(0\\)</td><td class="eq">\\(-1\\)</td><td class="eq">\\(0\\)</td><td class="eq">∄</td></tr>
        </tbody>
      </table></div>
      <div class="ref-formula">Mẹo nhớ hàng \\(\\sin\\) từ 0° đến 90°: \\(\\dfrac{\\sqrt0}{2},\\ \\dfrac{\\sqrt1}{2},\\ \\dfrac{\\sqrt2}{2},\\ \\dfrac{\\sqrt3}{2},\\ \\dfrac{\\sqrt4}{2}\\). Hàng \\(\\cos\\) là hàng \\(\\sin\\) <b>đọc ngược</b>.</div>
    </div>

    <div class="ref-block">
      <div class="ref-block-hdr">2 · Hệ thức cơ bản & cung liên kết</div>
      <div class="ref-two">
        <div class="ref-sub">
          <div class="ref-sub-hdr">Hệ thức cơ bản</div>
          <div class="ref-formula">\\(\\sin^2x+\\cos^2x=1\\)<br>\\(\\tan x=\\dfrac{\\sin x}{\\cos x},\\quad \\cot x=\\dfrac{\\cos x}{\\sin x},\\quad \\tan x\\cdot\\cot x=1\\)<br>\\(1+\\tan^2x=\\dfrac{1}{\\cos^2x},\\qquad 1+\\cot^2x=\\dfrac{1}{\\sin^2x}\\)</div>
        </div>
        <div class="ref-sub">
          <div class="ref-sub-hdr">Cung liên kết — "cos đối, sin bù, phụ chéo"</div>
          <table class="ref-table"><tbody>
            <tr><td>Đối \\((-x)\\)</td><td class="eq">\\(\\cos\\) giữ dấu, \\(\\sin,\\tan,\\cot\\) đổi dấu</td></tr>
            <tr><td>Bù \\((\\pi-x)\\)</td><td class="eq">\\(\\sin\\) giữ dấu, còn lại đổi dấu</td></tr>
            <tr><td>Phụ \\(\\left(\\frac{\\pi}{2}-x\\right)\\)</td><td class="eq">\\(\\sin\\leftrightarrow\\cos,\\ \\tan\\leftrightarrow\\cot\\)</td></tr>
            <tr><td>Hơn kém \\(\\pi\\)</td><td class="eq">\\(\\tan,\\cot\\) giữ dấu, \\(\\sin,\\cos\\) đổi dấu</td></tr>
          </tbody></table>
        </div>
      </div>
    </div>

    <div class="ref-block">
      <div class="ref-block-hdr">3 · Công thức cộng</div>
      <div class="ref-formula">\\(\\sin(a\\pm b)=\\sin a\\cos b\\pm\\cos a\\sin b\\)<br>\\(\\cos(a\\pm b)=\\cos a\\cos b\\mp\\sin a\\sin b\\)<br>\\(\\tan(a\\pm b)=\\dfrac{\\tan a\\pm\\tan b}{1\\mp\\tan a\\tan b}\\)</div>
      <div class="ref-warn">Chú ý dấu của \\(\\cos\\): cộng góc thì <b>trừ</b> tích, trừ góc thì <b>cộng</b> tích — ngược với \\(\\sin\\).</div>
    </div>

    <div class="ref-block ref-block-hot">
      <div class="ref-block-hdr">4 · Nhân đôi & nhân ba</div>
      <div class="ref-formula">\\(\\sin2a=2\\sin a\\cos a\\)<br>\\(\\cos2a=\\cos^2a-\\sin^2a=2\\cos^2a-1=1-2\\sin^2a\\)<br>\\(\\tan2a=\\dfrac{2\\tan a}{1-\\tan^2a}\\)</div>
      <div class="ref-formula">\\(\\sin3a=3\\sin a-4\\sin^3a\\)<br>\\(\\cos3a=4\\cos^3a-3\\cos a\\)</div>
      <p class="ref-p">Ba dạng của \\(\\cos2a\\) dùng cho ba mục đích khác nhau: dạng \\(2\\cos^2a-1\\) để khử \\(\\cos^2\\), dạng \\(1-2\\sin^2a\\) để khử \\(\\sin^2\\).</p>
    </div>

    <div class="ref-block ref-block-hot">
      <div class="ref-block-hdr">5 · Hạ bậc — dùng nhiều nhất khi tính tích phân</div>
      <div class="ref-formula">\\(\\sin^2a=\\dfrac{1-\\cos2a}{2},\\qquad \\cos^2a=\\dfrac{1+\\cos2a}{2},\\qquad \\tan^2a=\\dfrac{1-\\cos2a}{1+\\cos2a}\\)</div>
      <div class="ref-formula">\\(\\sin^3a=\\dfrac{3\\sin a-\\sin3a}{4},\\qquad \\cos^3a=\\dfrac{3\\cos a+\\cos3a}{4}\\)</div>
      <p class="ref-p">Gặp \\(\\int\\sin^2x\\,dx\\) hay \\(\\int\\cos^2x\\,dx\\) là hạ bậc ngay, đừng tìm cách khác. Kết quả quen thuộc: \\(\\int_0^{2\\pi}\\sin^2x\\,dx=\\int_0^{2\\pi}\\cos^2x\\,dx=\\pi\\).</p>
    </div>

    <div class="ref-block">
      <div class="ref-block-hdr">6 · Chia đôi góc — đặt \\(t=\\tan\\dfrac{x}{2}\\)</div>
      <div class="ref-formula">\\(\\sin x=\\dfrac{2t}{1+t^2},\\qquad \\cos x=\\dfrac{1-t^2}{1+t^2},\\qquad \\tan x=\\dfrac{2t}{1-t^2},\\qquad dx=\\dfrac{2\\,dt}{1+t^2}\\)</div>
      <p class="ref-p">Công dụng chính: biến <b>tích phân hàm hữu tỉ theo \\(\\sin x,\\cos x\\)</b> thành tích phân hàm hữu tỉ theo \\(t\\) — luôn tính được. Nhớ đổi cả \\(dx\\), đây là chỗ hay quên.</p>
      <div class="ref-warn">Phép đặt này làm biểu thức cồng kềnh. Thử hạ bậc hoặc đặt \\(u=\\sin x\\), \\(u=\\cos x\\) trước; chỉ dùng \\(t=\\tan\\frac x2\\) khi không còn cách nào gọn hơn.</div>
    </div>

    <div class="ref-block">
      <div class="ref-block-hdr">7 · Tổng ↔ tích</div>
      <div class="ref-two">
        <div class="ref-sub">
          <div class="ref-sub-hdr">Tổng thành tích</div>
          <div class="ref-formula">\\(\\cos a+\\cos b=2\\cos\\dfrac{a+b}{2}\\cos\\dfrac{a-b}{2}\\)<br>\\(\\cos a-\\cos b=-2\\sin\\dfrac{a+b}{2}\\sin\\dfrac{a-b}{2}\\)<br>\\(\\sin a+\\sin b=2\\sin\\dfrac{a+b}{2}\\cos\\dfrac{a-b}{2}\\)<br>\\(\\sin a-\\sin b=2\\cos\\dfrac{a+b}{2}\\sin\\dfrac{a-b}{2}\\)</div>
        </div>
        <div class="ref-sub">
          <div class="ref-sub-hdr">Tích thành tổng</div>
          <div class="ref-formula">\\(\\cos a\\cos b=\\dfrac12\\big[\\cos(a-b)+\\cos(a+b)\\big]\\)<br>\\(\\sin a\\sin b=\\dfrac12\\big[\\cos(a-b)-\\cos(a+b)\\big]\\)<br>\\(\\sin a\\cos b=\\dfrac12\\big[\\sin(a+b)+\\sin(a-b)\\big]\\)</div>
          <p class="ref-p">Dùng khi tích phân có <b>tích hai hàm lượng giác khác góc</b>.</p>
        </div>
      </div>
      <div class="ref-warn">Chỉ công thức \\(\\cos a-\\cos b\\) mang <b>dấu trừ</b> ở đầu — hay sai chỗ này.</div>
    </div>

    <div class="ref-block">
      <div class="ref-block-hdr">8 · Đạo hàm & nguyên hàm</div>
      <div class="ref-two">
        <div class="ref-sub">
          <div class="ref-sub-hdr">Đạo hàm</div>
          <div class="ref-formula">\\((\\sin x)'=\\cos x\\)<br>\\((\\cos x)'=-\\sin x\\)<br>\\((\\tan x)'=\\dfrac{1}{\\cos^2x}=1+\\tan^2x\\)<br>\\((\\cot x)'=-\\dfrac{1}{\\sin^2x}\\)</div>
        </div>
        <div class="ref-sub">
          <div class="ref-sub-hdr">Nguyên hàm</div>
          <div class="ref-formula">\\(\\displaystyle\\int\\sin x\\,dx=-\\cos x+C\\)<br>\\(\\displaystyle\\int\\cos x\\,dx=\\sin x+C\\)<br>\\(\\displaystyle\\int\\tan x\\,dx=-\\ln|\\cos x|+C\\)<br>\\(\\displaystyle\\int\\dfrac{dx}{\\cos^2x}=\\tan x+C\\)</div>
        </div>
      </div>
    </div>`;
}

/* ================================================================
   BẢNG CÔNG THỨC — Taylor, Maclaurin & VCB / VCL
================================================================ */
function taylorHtml() {
  return `
    <div class="ref-note">
      Ba công cụ cùng phục vụ một việc: <b>khử dạng vô định khi tính giới hạn</b>.
      Mục 6 là bảng chọn công cụ — xem trước để khỏi mất thời gian dùng nhầm cách.
    </div>

    <div class="ref-block">
      <div class="ref-block-hdr">1 · Công thức Taylor & Maclaurin</div>
      <div class="ref-formula">\\(f(x)=\\displaystyle\\sum_{k=0}^{n}\\dfrac{f^{(k)}(x_0)}{k!}(x-x_0)^{k}+o\\big((x-x_0)^{n}\\big)\\)</div>
      <p class="ref-p"><b>Maclaurin</b> là Taylor tại \\(x_0=0\\). Trong đề thi hầu như chỉ dùng Maclaurin với bảng khai triển sẵn ở mục 2 — rất hiếm khi phải đạo hàm nhiều lần.</p>
    </div>

    <div class="ref-block ref-block-hot">
      <div class="ref-block-hdr">2 · Bảng khai triển Maclaurin</div>
      <div class="ref-table-scroll"><table class="ref-table">
        <thead><tr><th>Hàm</th><th>Khai triển</th><th>Miền</th></tr></thead><tbody>
          <tr><td class="eq">\\(e^{x}\\)</td><td class="eq">\\(1+x+\\dfrac{x^{2}}{2!}+\\dfrac{x^{3}}{3!}+\\cdots\\)</td><td>Mọi \\(x\\)</td></tr>
          <tr><td class="eq">\\(\\sin x\\)</td><td class="eq">\\(x-\\dfrac{x^{3}}{3!}+\\dfrac{x^{5}}{5!}-\\cdots\\)</td><td>Mọi \\(x\\)</td></tr>
          <tr><td class="eq">\\(\\cos x\\)</td><td class="eq">\\(1-\\dfrac{x^{2}}{2!}+\\dfrac{x^{4}}{4!}-\\cdots\\)</td><td>Mọi \\(x\\)</td></tr>
          <tr><td class="eq">\\(\\ln(1+x)\\)</td><td class="eq">\\(x-\\dfrac{x^{2}}{2}+\\dfrac{x^{3}}{3}-\\cdots\\)</td><td class="eq">\\(-1&lt;x\\le1\\)</td></tr>
          <tr><td class="eq">\\(\\dfrac{1}{1-x}\\)</td><td class="eq">\\(1+x+x^{2}+x^{3}+\\cdots\\)</td><td class="eq">\\(|x|&lt;1\\)</td></tr>
          <tr><td class="eq">\\((1+x)^{\\alpha}\\)</td><td class="eq">\\(1+\\alpha x+\\dfrac{\\alpha(\\alpha-1)}{2!}x^{2}+\\cdots\\)</td><td class="eq">\\(|x|&lt;1\\)</td></tr>
          <tr><td class="eq">\\(\\arctan x\\)</td><td class="eq">\\(x-\\dfrac{x^{3}}{3}+\\dfrac{x^{5}}{5}-\\cdots\\)</td><td class="eq">\\(|x|\\le1\\)</td></tr>
          <tr><td class="eq">\\(\\tan x\\)</td><td class="eq">\\(x+\\dfrac{x^{3}}{3}+\\dfrac{2x^{5}}{15}+\\cdots\\)</td><td class="eq">\\(|x|&lt;\\dfrac{\\pi}{2}\\)</td></tr>
          <tr><td class="eq">\\(\\arcsin x\\)</td><td class="eq">\\(x+\\dfrac{x^{3}}{6}+\\dfrac{3x^{5}}{40}+\\cdots\\)</td><td class="eq">\\(|x|&lt;1\\)</td></tr>
        </tbody>
      </table></div>
      <p class="ref-p">Nhớ ba cái đầu là đủ cho hầu hết bài. \\(\\sin\\) chỉ có số mũ <b>lẻ</b>, \\(\\cos\\) chỉ có số mũ <b>chẵn</b>, cả hai <b>đan dấu</b>; \\(e^{x}\\) có đủ mọi số mũ và <b>không</b> đan dấu.</p>
    </div>

    <div class="ref-block ref-block-hot">
      <div class="ref-block-hdr">3 · Vô cùng bé tương đương khi \\(x\\to0\\)</div>
      <div class="ref-table-scroll"><table class="ref-table">
        <thead><tr><th>VCB</th><th>Tương đương</th><th>VCB</th><th>Tương đương</th></tr></thead><tbody>
          <tr><td class="eq">\\(\\sin x\\)</td><td class="eq">\\(x\\)</td><td class="eq">\\(\\ln(1+x)\\)</td><td class="eq">\\(x\\)</td></tr>
          <tr><td class="eq">\\(\\tan x\\)</td><td class="eq">\\(x\\)</td><td class="eq">\\(e^{x}-1\\)</td><td class="eq">\\(x\\)</td></tr>
          <tr><td class="eq">\\(\\arcsin x\\)</td><td class="eq">\\(x\\)</td><td class="eq">\\(a^{x}-1\\)</td><td class="eq">\\(x\\ln a\\)</td></tr>
          <tr><td class="eq">\\(\\arctan x\\)</td><td class="eq">\\(x\\)</td><td class="eq">\\((1+x)^{\\alpha}-1\\)</td><td class="eq">\\(\\alpha x\\)</td></tr>
          <tr><td class="eq">\\(1-\\cos x\\)</td><td class="eq">\\(\\dfrac{x^{2}}{2}\\)</td><td class="eq">\\(\\sqrt{1+x}-1\\)</td><td class="eq">\\(\\dfrac{x}{2}\\)</td></tr>
        </tbody>
      </table></div>
      <div class="ref-formula">Thay \\(x\\) bằng biểu thức nào cũng được, miễn nó \\(\\to0\\): ví dụ \\(\\sin(3x^{2})\\sim3x^{2}\\), \\(\\ln(1+5x)\\sim5x\\).</div>
    </div>

    <div class="ref-block ref-block-hot">
      <div class="ref-block-hdr">4 · Quy tắc thay VCB — chỗ sai nhiều nhất</div>
      <div class="ref-flow">
        <div class="ref-flow-row">
          <div class="ref-flow-box ok"><b>Được thay</b> trong <b>tích</b> và <b>thương</b></div>
          <div class="ref-flow-box bad"><b>Không</b> được thay trong <b>tổng / hiệu</b> khi hai số hạng triệt tiêu nhau</div>
        </div>
      </div>
      <p class="ref-p">Ví dụ sai kinh điển: \\(\\lim\\limits_{x\\to0}\\dfrac{\\tan x-\\sin x}{x^{3}}\\). Nếu thay cả hai bằng \\(x\\) thì tử thành \\(0\\) và ra kết quả \\(0\\) — <b>sai</b>.</p>
      <p class="ref-p">Đúng: dùng Taylor thêm một số hạng, \\(\\tan x=x+\\dfrac{x^{3}}{3}+\\cdots\\), \\(\\sin x=x-\\dfrac{x^{3}}{6}+\\cdots\\), nên tử \\(\\sim\\dfrac{x^{3}}{3}+\\dfrac{x^{3}}{6}=\\dfrac{x^{3}}{2}\\), giới hạn bằng \\(\\dfrac12\\).</p>
      <div class="ref-formula">Vài hiệu hay gặp: \\(x-\\sin x\\sim\\dfrac{x^{3}}{6}\\), \\(\\tan x-x\\sim\\dfrac{x^{3}}{3}\\), \\(e^{x}-1-x\\sim\\dfrac{x^{2}}{2}\\)</div>
      <div class="ref-warn">Dấu hiệu phải chuyển sang Taylor: thay VCB vào thì tử (hoặc mẫu) <b>triệt tiêu thành 0</b>.</div>
    </div>

    <div class="ref-block">
      <div class="ref-block-hdr">5 · Vô cùng lớn khi \\(x\\to+\\infty\\)</div>
      <div class="ref-formula">\\(\\ln^{\\beta}x\\ \\ll\\ x^{\\alpha}\\ \\ll\\ a^{x}\\ \\ll\\ x!\\ \\ll\\ x^{x}\\qquad(\\alpha&gt;0,\\ a&gt;1)\\)</div>
      <p class="ref-p">Đọc là: lôgarit chậm nhất, rồi lũy thừa, rồi hàm mũ, rồi giai thừa. Tỉ số của cái trước trên cái sau luôn \\(\\to0\\), bất kể số mũ lớn đến đâu — \\(\\dfrac{x^{100}}{1{,}01^{x}}\\to0\\).</p>
      <p class="ref-p">Phân thức: chỉ giữ <b>bậc cao nhất</b> của tử và mẫu. Bậc tử &lt; bậc mẫu → \\(0\\); bằng nhau → tỉ số hệ số đầu; lớn hơn → \\(\\infty\\).</p>
    </div>

    <div class="ref-block ref-block-hot">
      <div class="ref-block-hdr">6 · Gặp giới hạn thì dùng công cụ nào</div>
      <div class="ref-table-scroll"><table class="ref-table">
        <thead><tr><th>Dạng gặp phải</th><th>Dùng</th><th>Ghi chú</th></tr></thead><tbody>
          <tr><td class="eq">\\(\\dfrac00\\) đơn giản, có \\(\\sin,\\tan,\\ln,e\\)</td><td><b>VCB tương đương</b></td><td>Nhanh nhất, nên thử trước</td></tr>
          <tr><td>Có <b>căn trừ căn</b></td><td><b>Nhân liên hợp</b></td><td>Gọn hơn Taylor nhiều</td></tr>
          <tr><td>Thay VCB thì tử triệt tiêu</td><td><b>Taylor</b></td><td>Lấy thêm số hạng, xem mục 4</td></tr>
          <tr><td class="eq">\\(1^{\\infty},\\ 0^{0},\\ \\infty^{0}\\)</td><td><b>Lấy \\(\\ln\\) rồi L'Hôpital</b></td><td>Tính xong <b>phải lấy mũ lại</b></td></tr>
          <tr><td class="eq">\\(\\dfrac{\\infty}{\\infty}\\), \\(\\dfrac00\\) không rõ dạng</td><td><b>L'Hôpital</b></td><td>Kiểm tra đúng dạng vô định trước khi đạo hàm</td></tr>
          <tr><td class="eq">\\(\\infty-\\infty\\), \\(0\\cdot\\infty\\)</td><td>Biến đổi về \\(\\dfrac00\\) hoặc \\(\\dfrac{\\infty}{\\infty}\\)</td><td>Quy đồng hoặc đưa xuống mẫu</td></tr>
        </tbody>
      </table></div>
      <div class="ref-formula">Giới hạn đặc biệt phải thuộc: \\(\\left(1+\\dfrac{a}{n}\\right)^{n}\\to e^{a},\\qquad \\sqrt[n]{n}\\to1,\\qquad \\dfrac{\\ln n}{n}\\to0\\)</div>
    </div>

    <div class="ref-table-card">
      <div class="ref-table-hdr">⚠️ Lỗi hay mất điểm</div>
      <div class="ref-table-scroll"><table class="ref-table">
        <thead><tr><th>Hay nhầm</th><th>Đúng phải là</th></tr></thead><tbody>
          <tr><td>Thay VCB vào hiệu bị triệt tiêu</td><td>Chuyển sang Taylor, lấy thêm số hạng</td></tr>
          <tr><td class="eq">\\(1-\\cos x\\sim x\\)</td><td class="eq">\\(\\dfrac{x^{2}}{2}\\) — bậc hai, không phải bậc một</td></tr>
          <tr><td>Dạng \\(1^{\\infty}\\): tính \\(\\ln\\) xong nộp luôn</td><td>Kết quả là \\(e^{(\\text{giới hạn vừa tính})}\\)</td></tr>
          <tr><td>L'Hôpital khi chưa phải dạng vô định</td><td>Kiểm tra \\(\\dfrac00\\) hoặc \\(\\dfrac{\\infty}{\\infty}\\) trước mỗi lần đạo hàm</td></tr>
          <tr><td class="eq">\\(a^{x}-1\\sim x\\)</td><td class="eq">\\(x\\ln a\\) — chỉ khi \\(a=e\\) mới là \\(x\\)</td></tr>
          <tr><td>Khai triển \\(\\sin\\) có số mũ chẵn</td><td>\\(\\sin\\) chỉ có mũ lẻ, \\(\\cos\\) chỉ có mũ chẵn</td></tr>
        </tbody>
      </table></div>
    </div>`;
}

/* ================================================================
   DANH SÁCH BẢNG — thêm bảng mới chỉ cần thêm vào đây
================================================================ */
const TRACUU = [
  {
    id: 'luonggiac', icon: '📏',
    title: 'Lượng giác',
    sub: 'Góc đặc biệt · nhân đôi · hạ bậc · chia đôi góc · tổng ↔ tích',
    html: luonggiacHtml
  },
  {
    id: 'taylor', icon: '📉',
    title: 'Taylor – Maclaurin & VCB / VCL',
    sub: 'Bảng khai triển · VCB tương đương · chọn công cụ tính giới hạn',
    html: taylorHtml
  },
  {
    id: 'dstt', icon: '🔢',
    title: 'Đại số tuyến tính',
    sub: '16/50 câu · định thức · aI+bJ · hệ theo tham số · trị riêng',
    html: dsttHtml
  },
  {
    id: 'chuoi', icon: '➗',
    title: 'Chuỗi số & chuỗi lũy thừa',
    sub: 'Sơ đồ chọn tiêu chuẩn · bán kính hội tụ · 4 công thức tổng',
    html: chuoiHtml
  },
  {
    id: 'doitoado', icon: '🔄',
    title: 'Đổi tọa độ trong tích phân bội',
    sub: 'Cực · trụ · cầu · Jacobian · đường tròn lệch tâm',
    html: doiToaDoHtml
  },
  {
    id: 'mat3d', icon: '📐',
    title: 'Mặt trong không gian 3D',
    sub: 'Tích phân bội ba · nhận dạng mặt → chọn tọa độ → tìm cận',
    html: surfacesHtml,
    after: drawSurfaces
  }
];


/* ================================================================
   RENDER
================================================================ */
function initRefMode() {
  showScreen('screen-ref');
  try {
    const saved = TRACUU.findIndex(t => t.id === localStorage.getItem(REF_KEY));
    if (saved >= 0) refCurrent = saved;
  } catch (e) { }
  buildRefMenu();
  renderRef();
}

function buildRefMenu() {
  const menu = document.getElementById('ref-menu');
  if (!menu) return;
  menu.innerHTML = TRACUU.map((s, i) => `
    <button class="ref-menu-item${i === refCurrent ? ' active' : ''}" onclick="selectRef(${i})">
      <span class="ref-menu-icon">${s.icon}</span>
      <span class="ref-menu-text"><b>${s.title}</b><small>${s.sub}</small></span>
    </button>`).join('');
}

function selectRef(i) {
  refCurrent = i;
  try { localStorage.setItem(REF_KEY, TRACUU[i].id); } catch (e) { }
  buildRefMenu();
  renderRef();
  const body = document.getElementById('ref-body');
  if (body && window.innerWidth <= 760) body.scrollIntoView({ behavior: 'smooth', block: 'start' });
}

function renderRef() {
  const body = document.getElementById('ref-body');
  if (!body) return;
  const s = TRACUU[refCurrent];
  body.innerHTML = `
    <div class="ref-hdr">
      <div class="ref-hdr-title">${s.icon} ${s.title}</div>
      <div class="ref-hdr-sub">${s.sub}</div>
    </div>
    ${s.html()}`;
  if (s.after) s.after(body);
  if (typeof typesetDebounced === 'function') typesetDebounced(body, 60);
}

// Vẽ lại hình khi đổi sáng/tối (màu lấy từ biến CSS)
function refOnThemeChange() {
  const scr = document.getElementById('screen-ref');
  if (scr && scr.classList.contains('active')) {
    const body = document.getElementById('ref-body');
    if (body) drawSurfaces(body);
  }
}