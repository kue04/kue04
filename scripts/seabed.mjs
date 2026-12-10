// 海床：把过去一年的 GitHub 贡献画成海底的珍珠。每颗珍珠是有提交的一天，越大说明那天提交越多。
// 用法：GITHUB_TOKEN=xxx node scripts/seabed.mjs            （GitHub Actions 每天跑一次）
//       CAL_JSON=cal.json node scripts/seabed.mjs           （本地用已下载的数据预览）
import { readFileSync, writeFileSync, mkdirSync } from "node:fs";

const LOGIN = process.env.GH_LOGIN || "kue04";
const OUT = process.env.OUT || "assets/seabed.svg";

async function loadCalendar() {
  if (process.env.CAL_JSON) return JSON.parse(readFileSync(process.env.CAL_JSON, "utf8"));
  const query = `query($login: String!) { user(login: $login) { contributionsCollection {
    contributionCalendar { totalContributions weeks { contributionDays { date contributionCount } } } } } }`;
  const res = await fetch("https://api.github.com/graphql", {
    method: "POST",
    headers: { Authorization: `bearer ${process.env.GITHUB_TOKEN}`, "Content-Type": "application/json", "User-Agent": "seabed" },
    body: JSON.stringify({ query, variables: { login: LOGIN } }),
  });
  if (!res.ok) throw new Error(`GitHub API ${res.status}: ${await res.text()}`);
  return res.json();
}

const W = 1280, H = 320, X0 = 64, X1 = 1216;
const ridge = (x) => 250 + 7 * Math.sin(x / 83) + 4 * Math.sin(x / 31 + 1.3);
// 用日期算一个稳定的随机数，让每天的珍珠位置固定、重新生成也不跳
const hash = (s) => { let h = 2166136261; for (const c of s) h = Math.imul(h ^ c.charCodeAt(0), 16777619); return ((h >>> 0) % 1000) / 1000; };
const f = (n) => Math.round(n * 10) / 10;
const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;");

function render(cal) {
  const days = cal.weeks.flatMap((w) => w.contributionDays);
  const total = cal.totalContributions;
  const n = days.length;
  const xAt = (i) => X0 + (i * (X1 - X0)) / Math.max(1, n - 1);

  const byMonth = {};
  for (const d of days) byMonth[d.date.slice(0, 7)] = (byMonth[d.date.slice(0, 7)] || 0) + d.contributionCount;
  const [busyKey, busyCount] = Object.entries(byMonth).sort((a, b) => b[1] - a[1])[0];
  const active = days.filter((d) => d.contributionCount > 0).length;
  const maxDay = days.reduce((a, d) => (d.contributionCount > a.contributionCount ? d : a), days[0]);
  const lastActive = [...days].reverse().find((d) => d.contributionCount > 0);

  // 沙脊与沙粒
  let sand = `M0 ${H} L0 ${f(ridge(0))}`;
  for (let x = 0; x <= W; x += 16) sand += ` L${x} ${f(ridge(x))}`;
  sand += ` L${W} ${H} Z`;
  const grains = days.map((d, i) => {
    const x = xAt(i), y = ridge(x) + 6 + hash(d.date + "g") * 22;
    return `<circle cx="${f(x)}" cy="${f(y)}" r="${f(0.8 + hash(d.date) * 0.9)}"/>`;
  }).join("");

  // 月份刻度
  const months = [];
  days.forEach((d, i) => { if (d.date.endsWith("-01") || i === 0) months.push([i, d.date]); });
  const monthName = (s) => ["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"][+s.slice(5, 7) - 1];
  const ticks = months.filter(([i], k) => k > 0 || i === 0).map(([i, date]) =>
    `<text x="${f(xAt(i))}" y="306">${monthName(date)}${date.slice(5, 7) === "01" ? " " + date.slice(0, 4) : ""}</text>`).join("");

  // 珍珠：大的在后面画，小的不被挡住
  const pearls = days.map((d, i) => ({ d, i })).filter(({ d }) => d.contributionCount > 0)
    .map(({ d, i }) => {
      const r = Math.min(20, 5 + 3.6 * Math.sqrt(d.contributionCount));
      const x = xAt(i) + (hash(d.date + "x") - 0.5) * 4;
      const y = ridge(x) - r * 0.55 - hash(d.date + "y") * 3;
      return { d, r, x, y };
    }).sort((a, b) => b.r - a.r);

  const pearlSvg = pearls.map(({ d, r, x, y }) => {
    const glow = r > 8 ? `<circle cx="${f(x)}" cy="${f(y)}" r="${f(r * 1.9)}" fill="url(#halo)"/>` : "";
    return `${glow}<g transform="translate(${f(x)} ${f(y)}) scale(${f(r / 10)})"><use href="#pearl" xlink:href="#pearl"><title>${d.date}: ${d.contributionCount} contributions</title></use></g>`;
  }).join("");

  // 最大几颗珍珠冒泡
  const bubbles = pearls.slice(0, 4).map(({ x, y, r }, k) =>
    [0, 1, 2].map((j) => `<circle class="bubble" cx="${f(x + (j - 1) * 3)}" cy="${f(y - r)}" r="${f(1.6 + j * 0.6)}" style="animation-delay:${f(-(k * 1.7 + j * 1.1))}s"/>`).join("")).join("");

  // 最忙的一天：画一条注释线
  const top = pearls.find((p) => p.d === maxDay);
  const note = top ? (() => {
    const lx = Math.min(Math.max(top.x, 300), W - 260), ly = 150;
    return `<path d="M${f(top.x)} ${f(top.y - top.r - 6)} L${f(top.x)} ${ly + 8} L${f(lx)} ${ly + 8}" class="leader"/>
      <text x="${f(lx + (lx < top.x ? -8 : 8))}" y="${ly + 12}" text-anchor="${lx < top.x ? "end" : "start"}" class="code note">${maxDay.date}: ${maxDay.contributionCount} commits</text>`;
  })() : "";

  // 最近有提交的那天，一圈慢慢扩散的涟漪
  const last = pearls.find((p) => p.d === lastActive);
  const ripple = last ? `<circle class="ripple" cx="${f(last.x)}" cy="${f(last.y)}" r="${f(last.r + 10)}"/><circle class="ripple" cx="${f(last.x)}" cy="${f(last.y)}" r="${f(last.r + 10)}" style="animation-delay:-2s"/>` : "";

  // 水面：一条从 -W 到 W 的正弦线，整体平移 W 后无缝循环（周期 80 能整除 W）
  let wave = "";
  for (let x = -W; x <= W; x += 10) wave += `${x === -W ? "M" : " L"}${x} ${f(34 + 4 * Math.sin((x / 80) * 2 * Math.PI))}`;

  return `<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" role="img" aria-label="过去一年的 GitHub 贡献：${total} 次，${active} 天">
  <defs>
    <linearGradient id="sea" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#123a45"/><stop offset="1" stop-color="#081519"/></linearGradient>
    <linearGradient id="sand" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1f4550"/><stop offset="1" stop-color="#0b1d23"/></linearGradient>
    <radialGradient id="light" cx="0.7" cy="0" r="0.7"><stop offset="0" stop-color="#8fe0e0" stop-opacity="0.18"/><stop offset="1" stop-color="#8fe0e0" stop-opacity="0"/></radialGradient>
    <radialGradient id="halo"><stop offset="0" stop-color="#d7f2f3" stop-opacity="0.35"/><stop offset="1" stop-color="#d7f2f3" stop-opacity="0"/></radialGradient>
    <radialGradient id="pb" cx="0.5" cy="0.5" r="0.5" fx="0.36" fy="0.3"><stop offset="0" stop-color="#fff"/><stop offset="0.45" stop-color="#eef3f6"/><stop offset="0.8" stop-color="#c9d9e3"/><stop offset="1" stop-color="#8fa9b8"/></radialGradient>
    <linearGradient id="pi" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#f6bcd6"/><stop offset="0.35" stop-color="#c9c7ff"/><stop offset="0.65" stop-color="#a9e6ec"/><stop offset="1" stop-color="#f3dcb4"/></linearGradient>
    <g id="pearl"><circle r="10" fill="url(#pb)"/><circle r="10" fill="url(#pi)" opacity="0.36" style="mix-blend-mode:multiply"/><ellipse cx="-3.4" cy="-3.8" rx="3.2" ry="2.2" fill="#fff" opacity="0.9"/></g>
    <clipPath id="frame"><rect width="${W}" height="${H}" rx="22"/></clipPath>
  </defs>
  <style>
    .cjk { font-family: "PingFang SC", "Microsoft YaHei", "Noto Sans CJK SC", sans-serif; }
    .sans { font-family: -apple-system, "Segoe UI", "Helvetica Neue", sans-serif; }
    .code { font-family: ui-monospace, "SFMono-Regular", Menlo, Consolas, monospace; }
    .ticks text { font-family: ui-monospace, Menlo, Consolas, monospace; font-size: 11px; fill: #4f7a82; text-anchor: middle; }
    .note { font-size: 12.5px; fill: #9cc3c8; }
    .leader { fill: none; stroke: #9cc3c8; stroke-opacity: .5; stroke-width: 1; stroke-dasharray: 2 3; }
    .surface { fill: none; stroke: #bfeaf0; stroke-opacity: .16; stroke-width: 1.5; animation: tide 12s linear infinite; }
    @keyframes tide { to { transform: translateX(${W}px); } }
    .bubble { fill: none; stroke: #d7f2f3; stroke-opacity: .6; stroke-width: 1; opacity: 0; animation: bubble 5.5s ease-in infinite; }
    @keyframes bubble { 0% { transform: translateY(0); opacity: 0; } 15% { opacity: .8; } 100% { transform: translateY(-120px); opacity: 0; } }
    .ripple { fill: none; stroke: #d7f2f3; stroke-width: 1.2; transform-box: fill-box; transform-origin: center; opacity: 0; animation: ripple 4s ease-out infinite; }
    @keyframes ripple { 0% { transform: scale(.4); opacity: .6; } 100% { transform: scale(2); opacity: 0; } }
    @media (prefers-reduced-motion: reduce) { * { animation: none !important; } }
  </style>
  <g clip-path="url(#frame)">
    <rect width="${W}" height="${H}" fill="url(#sea)"/>
    <rect width="${W}" height="${H}" fill="url(#light)"/>
    <path class="surface" d="${wave}"/>
    <text x="48" y="78" class="cjk" font-size="24" letter-spacing="2" fill="#e8f4f4">海床</text>
    <text x="110" y="78" class="cjk" font-size="15" fill="#8db0b6">过去一年，每颗珍珠是我写了代码的一天</text>
    <text x="48" y="104" class="sans" font-size="14" fill="#5f8c94">Each pearl is a day I shipped something. The bigger the pearl, the more I pushed.</text>
    <g class="code" font-size="13" text-anchor="end" fill="#8db0b6">
      <text x="1232" y="62"><tspan fill="#e8f4f4" font-size="20">${total}</tspan> contributions</text>
      <text x="1232" y="86"><tspan fill="#e8f4f4">${active}</tspan> pearl days</text>
      <text x="1232" y="106">busiest month <tspan fill="#e8f4f4">${busyKey}</tspan> (${busyCount})</text>
      <text x="1232" y="126" font-size="10.5" fill="#3f666d">regenerated ${new Date().toISOString().slice(0, 10)}</text>
    </g>
    ${note}
    <path d="${sand}" fill="url(#sand)"/>
    <path d="${sand.replace(/ L\d+ \d+ Z$/, "").replace(/^M0 \d+ /, "M")}" fill="none" stroke="#bfeaf0" stroke-opacity=".12" stroke-width="1.2"/>
    <g fill="#bfeaf0" fill-opacity=".14">${grains}</g>
    ${ripple}
    ${pearlSvg}
    ${bubbles}
    <g class="ticks">${ticks}</g>
    <rect x="0.75" y="0.75" width="${W - 1.5}" height="${H - 1.5}" rx="21.5" fill="none" stroke="#fff" stroke-opacity=".08" stroke-width="1.5"/>
  </g>
</svg>`;
}

const json = await loadCalendar();
const cal = json.data.user.contributionsCollection.contributionCalendar;
mkdirSync(OUT.replace(/[\\/][^\\/]+$/, ""), { recursive: true });
writeFileSync(OUT, render(cal));
console.log(`seabed: ${cal.totalContributions} contributions -> ${OUT}`);
