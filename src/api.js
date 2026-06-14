// 离线版 api —— 与原前端的 api 接口完全一致,但不再请求后端。
// 数据(公式/符号)直接打包进 App;打乱本地生成;练习进度存 localStorage。
// 这样组件代码一行都不用改,App 可完全离线运行。
import { algorithms, categories } from "./data/algorithms.js";
import { notation } from "./data/notation.js";

// 让所有调用保持 async 形态(和原来基于 fetch 的接口一致)
const ok = (v) => Promise.resolve(v);

// ---------- 打乱生成(从后端 server.js 的 makeScramble 移植) ----------
const SCRAMBLE_FACES = ["U", "D", "L", "R", "F", "B"];
const SCRAMBLE_MODS = ["", "'", "2"];
const OPPOSITE = { U: "D", D: "U", L: "R", R: "L", F: "B", B: "F" };

function makeScramble(length = 20) {
  const moves = [];
  let prev = null;
  let prevPrev = null;
  while (moves.length < length) {
    const face = SCRAMBLE_FACES[Math.floor(Math.random() * 6)];
    if (face === prev) continue; // 不连续转同一面
    if (face === OPPOSITE[prev] && face === prevPrev) continue; // 避免 R L R 这种冗余
    const mod = SCRAMBLE_MODS[Math.floor(Math.random() * 3)];
    moves.push(face + mod);
    prevPrev = prev;
    prev = face;
  }
  return moves.join(" ");
}

// ---------- 练习进度(localStorage 持久化,替代后端 JSON 文件) ----------
const PROGRESS_KEY = "magic-cube-progress";

function readProgressStore() {
  try {
    return JSON.parse(localStorage.getItem(PROGRESS_KEY)) || {};
  } catch {
    return {};
  }
}
function writeProgressStore(data) {
  try {
    localStorage.setItem(PROGRESS_KEY, JSON.stringify(data));
  } catch {
    /* 隐私模式等写入失败时忽略,不影响练习 */
  }
}

export const api = {
  categories: () => ok(categories),

  algorithms: (params = {}) => {
    const { category, q } = params;
    let list = algorithms;
    if (category) list = list.filter((a) => a.category === category);
    if (q) {
      const kw = String(q).toLowerCase();
      list = list.filter(
        (a) =>
          a.name.toLowerCase().includes(kw) ||
          (a.alg && a.alg.toLowerCase().includes(kw)) ||
          a.moves.toLowerCase().includes(kw)
      );
    }
    return ok(list);
  },

  algorithm: (id) => ok(algorithms.find((a) => a.id === id) || null),

  notation: () => ok(notation),

  scramble: (length = 20) => {
    const len = Math.min(Math.max(parseInt(length) || 20, 1), 40);
    return ok({ length: len, moves: makeScramble(len) });
  },

  getProgress: (user = "local") => {
    const all = readProgressStore();
    return ok(all[user] || { user, records: [] });
  },

  saveProgress: (record) => {
    const { user = "local", algId, algName, timeMs, mistakes, accuracy } =
      record || {};
    if (!algId) return Promise.reject(new Error("algId required"));
    const all = readProgressStore();
    if (!all[user]) all[user] = { user, records: [] };
    const saved = {
      algId,
      algName,
      timeMs,
      mistakes,
      accuracy,
      at: new Date().toISOString(),
    };
    all[user].records.unshift(saved);
    all[user].records = all[user].records.slice(0, 200); // 最多保留 200 条
    writeProgressStore(all);
    return ok(saved);
  },
};
