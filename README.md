# 魔方公式练习 · 安卓离线版 🧊📱

把原来的「前后端分离网页版」改造成 **完全离线的安卓 App**(Vue3 + Three.js + Capacitor 打包)。
后端不再需要——公式库 / 符号库等数据已打包进 App,打乱在本地生成,练习记录存手机本地。
装一次就能用,**不需要电脑、不需要网络、不依赖原来的服务器**。

## 成品

- **`魔方公式练习.apk`**(项目根目录,约 4 MB)——直接传到手机安装。

## 装到手机(小米 15 Pro / HyperOS)

任选一种方式把 `魔方公式练习.apk` 传到手机,然后点开安装:

1. **微信/QQ 传文件给自己** 或 **USB 数据线** 复制到手机,文件管理里点 APK 安装。
2. 首次安装会提示「未知来源应用」——按提示允许「文件管理 / 浏览器」安装未知应用即可。
   （路径一般是:设置 → 应用设置 → 应用管理 → 右上角菜单 → 安装未知应用 → 选对应 App 允许。）
3. 安装后桌面会出现「魔方公式练习」图标,点开即用,全程离线。

> 用数据线 + adb 也行(电脑已装好 platform-tools):
> ```powershell
> & "$env:ANDROID_HOME\platform-tools\adb.exe" install -r "魔方公式练习.apk"
> ```

## 改了公式后,如何重新打包

1. 编辑 `src/data/algorithms.js`(加/改公式)或 `src/data/notation.js`(符号说明)。
2. 双击根目录的 **`打包APK.bat`**,等它跑完。
3. 新的 `魔方公式练习.apk` 会生成在根目录,重新传到手机覆盖安装。

## 这个安卓版相对原项目改了什么

| 原(前后端分离) | 现(离线 App) |
| --- | --- |
| 公式/符号由 Express 后端 `/api` 提供 | 数据打包进 `src/data/`,`src/api.js` 直接读本地 |
| `/api/scramble` 后端生成打乱 | `src/api.js` 里本地生成(逻辑同后端) |
| 练习进度写后端 `progress.json` | 改存浏览器 `localStorage` |
| `vite.config.js` 代理 `/api` 到 3001 | 去掉代理;`base: "./"` 让 WebView 能用相对路径加载 |
| 浏览器访问 | Capacitor 打包成原生 APK |

> 所有 Vue 组件 **一行没改**——只换了 `api.js` 的实现,接口保持一致。

## 开发 / 调试

```bash
npm install        # 装前端依赖(首次)
npm run dev        # 浏览器里开发预览 http://localhost:5173
npm run build      # 只构建网页到 dist/
```

打包安卓需要的工具链(已在本机装好):
- JDK 21 → `C:\Users\Jiang\android-tools\jdk-21\jdk-21.0.11+10`(`JAVA_HOME`)
- Android SDK → `C:\Users\Jiang\android-tools\sdk`(`ANDROID_HOME`,含 platform 36 / build-tools 36 / platform-tools)
- Capacitor 8 + Gradle 8.14.3(wrapper 自动下载)

## 目录结构

```
magic_cube_android/
├── 魔方公式练习.apk      # ← 成品,传手机安装
├── 打包APK.bat           # ← 改完公式双击重新打包
├── src/
│   ├── api.js            # 离线数据接口(替代原后端)
│   ├── data/             # 打包进 App 的公式库 / 符号库
│   ├── components/       # 各模式界面(未改动)
│   └── cube/             # Three.js 魔方模型与动画(未改动)
├── capacitor.config.json # App id/名称/背景色
├── android/             # Capacitor 生成的原生工程(gradle 在这里编 APK)
└── dist/                # vite 构建产物(被打进 APK)
```
