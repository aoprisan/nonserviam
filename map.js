// The map: a plan of the floor the player is on, drawn from ROOMS and the live act's obstacles. It only draws; game.js owns the view, the way and the input.
// view: { x, z what is in the middle, k pixels to a metre, rot, cx, cy where the middle falls on the canvas }.
// what: { floors [{ k, r, shut }], bars, obst, signs [{ x, z, on, name }], me, dir, goal, mark, way [[x, z]], mini, cross, font, top, bot }.
const PACE = .75; // metres
const Plan = {
  gold: '#ffd98a', blood: '#e0392e', blue: '#9cc4ff',
  at(v, x, z) { const c = Math.cos(v.rot || 0), s = Math.sin(v.rot || 0), a = (x - v.x) * v.k, b = (z - v.z) * v.k; return [v.cx + a * c - b * s, v.cy + a * s + b * c]; },
  draw(g, w, h, px, v, o) {
    const { gold, blood, blue } = this, mini = o.mini, u = 1 / v.k, big = o.font || 1; g.setTransform(px, 0, 0, px, 0, 0); g.lineCap = g.lineJoin = 'round'; g.setLineDash([]);
    const p = g.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, Math.hypot(w, h) / 2); p.addColorStop(0, '#20120f'); p.addColorStop(1, '#0b0607'); g.fillStyle = p; g.fillRect(0, 0, w, h);
    /* the floor, in metres: every outline first and every floor over it, so that rooms which share a floor open into each other */
    g.save(); g.translate(v.cx, v.cy); g.rotate(v.rot || 0); g.scale(v.k, v.k); g.translate(-v.x, -v.z);
    const box = ([a, b, c, d]) => [a, c, b - a, d - c], open = o.floors.filter(f => !f.shut); g.strokeStyle = '#7d5a4a'; g.lineWidth = 1.5 * u; g.setLineDash([5 * u, 5 * u]); for (const f of o.floors) if (f.shut) { g.fillStyle = '#2a1a16'; g.fillRect(...box(f.r)); g.strokeRect(...box(f.r)); } g.setLineDash([]);
    g.strokeStyle = '#b48a66'; g.lineWidth = (mini ? 3 : 4.4) * u; for (const f of open) g.strokeRect(...box(f.r)); g.fillStyle = '#5a4238'; for (const f of open) g.fillRect(...box(f.r));
    g.fillStyle = '#2b1b17'; g.beginPath(); for (const q of o.obst) { const a = q.hx + q.r, b = q.hz + q.r; if (Math.max(a, b) > .3) g.roundRect(q.x - a, q.z - b, a * 2, b * 2, Math.min(q.r, a, b)); } g.fill();
    g.strokeStyle = blood; g.lineWidth = (mini ? 3 : 5) * u; g.beginPath(); for (const [x0, z0, x1, z1] of o.bars) { g.moveTo(x0, z0); g.lineTo(x1, z1); } g.stroke();
    if (o.way) { g.strokeStyle = o.mark ? blue : gold; g.lineWidth = (mini ? 2 : 2.6) * u; g.setLineDash([(mini ? 3 : 7) * u, (mini ? 4 : 6) * u]); g.beginPath(); o.way.forEach(([x, z], i) => i ? g.lineTo(x, z) : g.moveTo(x, z)); g.stroke(); g.setLineDash([]); }
    g.restore();
    /* signs and names, in pixels: they keep their size at every zoom */
    for (const s of o.signs) { const [x, y] = this.at(v, s.x, s.z), r = mini ? 3 : 5.5; g.beginPath(); g.moveTo(x, y - r * 1.3); g.lineTo(x + r, y); g.lineTo(x, y + r * 1.3); g.lineTo(x - r, y); g.closePath(); g.lineWidth = mini ? 1.2 : 2; g.fillStyle = s.on ? gold : '#1a0c0c'; g.strokeStyle = s.on ? '#1a0c0c' : '#b48a66'; g.fill(); g.stroke(); }
    const star = ([x, y], c, n) => { g.beginPath(); for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4, l = i % 2 ? n * .36 : n; g[i ? 'lineTo' : 'moveTo'](x + Math.sin(a) * l, y - Math.cos(a) * l); } g.closePath(); g.lineWidth = 3.5; g.strokeStyle = '#120809'; g.stroke(); g.fillStyle = c; g.fill(); };
    const rim = q => { if (!mini) return q; const a = q[0] - v.cx, b = q[1] - v.cy, d = Math.hypot(a, b), m = w / 2 - 8; return d > m ? [v.cx + a / d * m, v.cy + b / d * m] : q; };
    if (!mini) {
      const used = [o.me, o.goal, o.mark, ...o.signs].filter(Boolean).map(q => this.at(v, q.x, q.z)).map(([x, y]) => [x - 9, y - 9, x + 9, y + 9]), hit = b => used.some(a => b[0] < a[2] && b[2] > a[0] && b[1] < a[3] && b[3] > a[1]);
      const word = (t, x, z, size, off, c) => { const [X, Y] = this.at(v, x, z); if (!t || X < -90 || X > w + 90 || Y < -20 || Y > h + 20) return; g.font = `${size * big}px Grenze,Georgia,serif`; const l = g.measureText(t).width / 2, s = size * big; for (const d of off) { const y = Y + d * (s * .5 + 11) + (Math.abs(d) > 1 ? Math.sign(d) * s * .6 : 0), b = [X - l - 3, y - s * .5, X + l + 3, y + s * .5]; if (hit(b)) continue; used.push(b); g.lineWidth = 4; g.strokeStyle = '#120809d0'; g.strokeText(t, X, y); g.fillStyle = c; g.fillText(t, X, y); return; } };
      g.textAlign = 'center'; g.textBaseline = 'middle'; for (const f of open) word(FLOORS[f.k], (f.r[0] + f.r[1]) / 2, (f.r[2] + f.r[3]) / 2, 19, [0, 1, -1], '#eadfce'); if (v.k > 5) for (const s of o.signs) word(s.name, s.x, s.z, 16, [1, -1], s.on ? gold : '#c3b09b');
    }
    if (o.goal) star(rim(this.at(v, o.goal.x, o.goal.z)), blood, mini ? 6 : 10); if (o.mark) star(rim(this.at(v, o.mark.x, o.mark.z)), blue, mini ? 6 : 10);
    if (o.me) { const [x, y] = this.at(v, o.me.x, o.me.z), s = mini ? .62 : 1; g.save(); g.translate(x, y); g.rotate(Math.PI - o.dir + (v.rot || 0)); g.scale(s, s); g.beginPath(); g.moveTo(0, -13); g.lineTo(8.5, 9); g.lineTo(0, 4.5); g.lineTo(-8.5, 9); g.closePath(); g.lineWidth = 4; g.strokeStyle = '#120809'; g.stroke(); g.fillStyle = '#fff3e0'; g.fill(); g.restore(); }
    const ink = '#d8c6ae'; g.strokeStyle = g.fillStyle = ink; g.lineWidth = 1.5; g.textAlign = 'center'; g.textBaseline = 'middle';
    if (o.cross) { g.beginPath(); g.moveTo(v.cx - 11, v.cy); g.lineTo(v.cx + 11, v.cy); g.moveTo(v.cx, v.cy - 11); g.lineTo(v.cx, v.cy + 11); g.stroke(); }
    if (mini) { const a = v.rot || 0, m = w / 2 - 8, x = v.cx + Math.sin(a) * m, y = v.cy - Math.cos(a) * m; g.font = '600 13px Grenze,serif'; g.lineWidth = 3; g.strokeStyle = '#120809'; g.strokeText('N', x, y); g.fillText('N', x, y); return; }
    { const x = o.left + 24, y = o.top + 22; g.beginPath(); g.moveTo(x, y + 26); g.lineTo(x, y - 6); g.moveTo(x - 5, y + 1); g.lineTo(x, y - 8); g.lineTo(x + 5, y + 1); g.stroke(); g.font = `${16 * big}px Grenze,serif`; g.fillText('N', x - 13, y + 16); }
    { const n = [100, 50, 25, 10, 5].find(n => n * PACE * v.k < 130) || 5, l = n * PACE * v.k, x = o.left + 4, y = h - o.bot - 14; g.beginPath(); g.moveTo(x, y - 5); g.lineTo(x, y); g.lineTo(x + l, y); g.lineTo(x + l, y - 5); g.stroke(); g.font = `${15 * big}px Grenze,serif`; g.textAlign = 'left'; g.fillText(`${n} paces`, x + 4, y - 11); }
  }
};
