<script setup>
import { ref, onMounted, watch } from "vue";
import CubeViewer from "./components/CubeViewer.vue";
import MoveBar from "./components/MoveBar.vue";
import PlaybackBar from "./components/PlaybackBar.vue";
import NotationGuide from "./components/NotationGuide.vue";
import AlgorithmLibrary from "./components/AlgorithmLibrary.vue";
import PracticePanel from "./components/PracticePanel.vue";
import SightRead from "./components/SightRead.vue";
import LastLayerSolver from "./components/LastLayerSolver.vue";
import { cubeStore } from "./cube/store.js";
import { settings, COLOR_HEX, COLOR_NAME, BOTTOM_CHOICES } from "./cube/settings.js";
import { api } from "./api.js";

const showColors = ref(false);

const tabs = [
  { key: "demo", label: "观看演示", icon: "▶" },
  { key: "notation", label: "符号教学", icon: "✱" },
  { key: "practice", label: "跟练打分", icon: "✎" },
  { key: "sightread", label: "读谱执行", icon: "♪" },
  { key: "solver", label: "还原助手", icon: "✚" },
  { key: "library", label: "公式库", icon: "▤" },
];
const activeTab = ref("demo");
const currentAlg = ref({
  id: "sune",
  name: "小鱼(Sune)",
  category: "basics",
  alg: "Sune",
  moves: "R U R' U R U2 R'",
  desc: "翻顶层角块的招牌公式。点上方按钮播放,看每一步怎么转。",
});

onMounted(() => {
  cubeStore.loadSequence(currentAlg.value.moves, { inverseSetup: false });
});

function handleSelect(alg, mode) {
  currentAlg.value = alg;
  if (mode === "practice") {
    activeTab.value = "practice";
  } else {
    activeTab.value = "demo";
    cubeStore.loadSequence(alg.moves, { inverseSetup: cubeStore.inverseSetup });
  }
}

async function scramble() {
  const s = await api.scramble(20);
  currentAlg.value = {
    id: "scramble",
    name: "随机打乱",
    category: "basics",
    moves: s.moves,
    desc: "随机生成的打乱序列,可单步观察每一步。",
  };
  activeTab.value = "demo";
  cubeStore.loadSequence(s.moves, { inverseSetup: false });
}

// 切换标签时整理魔方状态
watch(activeTab, (tab) => {
  if (tab === "notation") {
    cubeStore.loadSequence("", { inverseSetup: false }); // 还原成纯净魔方
  } else if (tab === "demo" && currentAlg.value) {
    cubeStore.loadSequence(currentAlg.value.moves, { inverseSetup: false });
  }
});
</script>

<template>
  <div class="app">
    <header class="topbar">
      <div class="brand">
        <span class="logo">🧊</span>
        <div>
          <div class="t1">魔方公式练习</div>
          <div class="t2 muted">认符号 · 看演示 · 跟着练</div>
        </div>
      </div>
      <nav class="tabs">
        <button
          v-for="t in tabs"
          :key="t.key"
          class="tab"
          :class="{ active: activeTab === t.key }"
          @click="activeTab = t.key"
        >
          <span class="ic">{{ t.icon }}</span>{{ t.label }}
        </button>
        <div class="colorbox">
          <button class="tab" :class="{ active: showColors }" @click="showColors = !showColors">
            🎨 底色:{{ COLOR_NAME[settings.bottom] }}
          </button>
          <div v-if="showColors" class="colorpanel card">
            <div class="cp-title">底面是哪个颜色?</div>
            <div class="cp-grid">
              <button
                v-for="k in BOTTOM_CHOICES"
                :key="k"
                class="cp-sw"
                :class="{ on: settings.bottom === k }"
                :style="{ background: COLOR_HEX[k] }"
                :title="COLOR_NAME[k]"
                @click="settings.setBottom(k); showColors = false"
              >
                <span v-if="settings.bottom === k" class="chk">✓</span>
              </button>
            </div>
            <div class="cp-hint muted">其余面按标准配色自动转向(白↔黄、绿↔蓝、红↔橙)</div>
          </div>
        </div>
      </nav>
    </header>

    <main class="main">
      <!-- 左:3D 魔方 -->
      <section class="left">
        <div class="cube-wrap"><CubeViewer /></div>
        <MoveBar v-if="activeTab === 'demo'" />
      </section>

      <!-- 右:随标签变化的面板 -->
      <section class="right card">
        <!-- 演示 -->
        <div v-show="activeTab === 'demo'">
          <div class="alg-head">
            <div>
              <div class="alg-name">{{ currentAlg.name }}</div>
              <div class="alg-moves">{{ currentAlg.moves }}</div>
            </div>
            <button @click="scramble">🎲 随机打乱</button>
          </div>
          <p class="alg-desc muted">{{ currentAlg.desc }}</p>
          <PlaybackBar />
          <p class="muted small tip">
            想换公式?去「公式库」标签挑一个,点「演示」即可载入这里。
          </p>
        </div>

        <!-- 符号教学 -->
        <div v-show="activeTab === 'notation'">
          <NotationGuide />
        </div>

        <!-- 跟练 -->
        <div v-show="activeTab === 'practice'">
          <PracticePanel :alg="currentAlg" />
        </div>

        <!-- 读谱执行 -->
        <div v-show="activeTab === 'sightread'">
          <SightRead />
        </div>

        <!-- 还原助手(手动输入最后一层 -> 出公式) -->
        <div v-show="activeTab === 'solver'">
          <LastLayerSolver />
        </div>

        <!-- 公式库 -->
        <div v-show="activeTab === 'library'" class="libwrap">
          <AlgorithmLibrary @select="handleSelect" />
        </div>
      </section>
    </main>

    <footer class="foot muted">
      离线版 · Vue3 + Three.js ·
      公式可在 <code>src/data/algorithms.js</code> 中增改后重新打包
    </footer>
  </div>
</template>

<style scoped>
.app {
  max-width: 1280px;
  margin: 0 auto;
  /* Android 15(targetSdk 36)默认全面屏,内容会画到状态栏/手势条下面。
     用安全区内边距把内容让开,避免被状态栏遮挡。 */
  padding:
    calc(16px + env(safe-area-inset-top, 0px))
    calc(20px + env(safe-area-inset-right, 0px))
    calc(24px + env(safe-area-inset-bottom, 0px))
    calc(20px + env(safe-area-inset-left, 0px));
  display: flex;
  flex-direction: column;
  gap: 16px;
  min-height: 100%;
}
.topbar {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 16px;
  flex-wrap: wrap;
}
.brand { display: flex; align-items: center; gap: 12px; }
.logo { font-size: 32px; }
.t1 { font-size: 20px; font-weight: 800; letter-spacing: 0.5px; }
.t2 { font-size: 12px; }
.tabs { display: flex; gap: 6px; flex-wrap: wrap; }
.tab { display: flex; align-items: center; gap: 6px; padding: 9px 14px; }
.tab .ic { opacity: 0.8; }
.tab.active { background: var(--accent); border-color: var(--accent); color: #fff; }

.colorbox { position: relative; }
.colorpanel {
  position: absolute;
  right: 0;
  top: 110%;
  z-index: 20;
  width: 200px;
  display: flex;
  flex-direction: column;
  gap: 8px;
  padding: 12px;
}
.cp-title { font-size: 13px; font-weight: 600; margin-bottom: 2px; }
.cp-grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 8px; }
.cp-sw {
  height: 40px; border-radius: 8px; border: 2px solid var(--border); padding: 0;
  display: flex; align-items: center; justify-content: center; cursor: pointer;
}
.cp-sw.on { border-color: var(--text); box-shadow: 0 0 0 2px var(--accent); }
.cp-sw .chk { color: #000; font-weight: 900; text-shadow: 0 0 3px #fff; font-size: 16px; }
.cp-hint { font-size: 11px; line-height: 1.5; }

.main {
  display: grid;
  grid-template-columns: 1fr 440px;
  gap: 16px;
  align-items: start;
}
.left { display: flex; flex-direction: column; gap: 12px; position: sticky; top: 16px; }
.cube-wrap { height: 520px; }
.right { min-height: 520px; }
.libwrap { height: 560px; display: flex; }

.alg-head { display: flex; justify-content: space-between; align-items: flex-start; gap: 12px; }
.alg-name { font-size: 19px; font-weight: 700; }
.alg-moves {
  font-family: "Consolas", monospace;
  font-size: 15px;
  color: var(--accent);
  margin-top: 4px;
  word-break: break-word;
}
.alg-desc { font-size: 13px; line-height: 1.6; margin: 12px 0 16px; }
.tip { margin-top: 14px; font-size: 12px; }
.small { font-size: 12px; }

.foot { font-size: 12px; text-align: center; padding-top: 4px; }
code {
  background: var(--panel-2);
  padding: 1px 6px;
  border-radius: 4px;
  font-family: "Consolas", monospace;
}

@media (max-width: 900px) {
  .main { grid-template-columns: 1fr; }
  /* 手机单列:把 3D 魔方固定吸顶,下面的控制面板在它下方滚动。
     这样「演示 / 还原助手 / 读谱」里,魔方始终可见、上一步/下一步等按钮也随时点得到。
     z-index + 不透明背景:让下方面板滚到魔方区域时被魔方挡住,而不是盖在魔方上。 */
  .left {
    position: sticky;
    top: env(safe-area-inset-top, 0px);
    z-index: 5;
    background: var(--bg);
    padding-bottom: 8px;
  }
  .right { min-height: auto; }
  .libwrap { height: auto; }
  .cube-wrap { height: min(42vh, 380px); }
  /* 手机上「底色」取色面板原来锚在按钮右侧、会跑到屏幕外被裁切。
     改成固定定位贴右上角,保证始终在屏内可见。 */
  .colorpanel {
    position: fixed;
    top: calc(env(safe-area-inset-top, 0px) + 8px);
    right: 10px;
    left: auto;
    width: min(260px, 88vw);
    z-index: 50;
  }
}
</style>
