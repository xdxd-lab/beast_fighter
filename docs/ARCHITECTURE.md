# 架構說明

本文件說明 Beast Fighter V10 的模組分工、資料流與主要設計決策，供日後維護與擴充參考。

## 設計原則

1. **零相依、零建置**：不使用 bundler、框架或 CDN。所有檔案以傳統 `<script src>` 依序載入，同一份檔案可以直接放上 GitHub Pages，也能用 `file://` 離線開啟（ES modules 與 `fetch` 在 `file://` 會被 CORS 擋下，所以刻意不用）。
2. **規則與演出分離**：戰鬥規則是純函式，不碰 DOM，可以在 Node 測試；控制器只負責「怎麼演」。
3. **可重現**：所有隨機都經過 `state.rng`。給定種子，就能重播同一場戰鬥。
4. **一定能玩**：音訊、儲存空間、粒子特效失敗時都會安靜退回，不會中斷遊戲。

## 模組與載入順序

```
settings.js ─┐
roster.js  ──┼─> engine.js ──┐
             │               ├─> main.js（控制器）
sprites.js ──┤   audio.js ───┤
             │   particles.js┤
             │   touch.js ───┤
release-art.js ─┐            │
arenas.js ──────┼─> pilot.js ┘   （3D 預渲染美術，可回退到 sprites.js）
intro-plans.js ─┘
```

實際載入順序見 `index.html` 底部的 `<script>` 列表。

每個檔案都是 IIFE，掛在全域命名空間 `window.BeastBrawl` 底下：

| 模組 | 命名空間 | 職責 | Node 可載入 |
| --- | --- | --- | :---: |
| `js/core/settings.js` | `BeastBrawl.Settings` | 設定存取、驗證、訂閱通知、`localStorage` 失敗時退回預設值 | — |
| `js/data/roster.js` | `BeastBrawl.Roster` | 角色、技能、共用指令 | ✅ |
| `js/core/engine.js` | `BeastBrawl.Engine` | 規則常數 `RULES`、回合順序、行動結算、狀態、勝負、CPU AI、`createRng` | ✅ |
| `js/render/sprites.js` | `BeastBrawl.Sprites` | 經典畫面的角色 SVG、技能特效 SVG（1000×520 座標系） | — |
| `js/render/release-art.js` | `BeastBrawl.ReleaseArt` | 3D 預渲染圖包的路徑與索引 | ✅ |
| `js/render/arenas.js` | `BeastBrawl.Arenas` | 四座擂台的素材路徑、隨機抽選（不使用戰鬥亂數） | ✅ |
| `js/render/intro-plans.js` | `BeastBrawl.Intros` | 三種開場運鏡的選擇 | ✅ |
| `js/render/choreography.js` | `BeastBrawl.Choreography` | 動作時間軸、接觸位置、受擊與倒地姿勢 | ✅ |
| `js/render/sequence.js` | `BeastBrawl.Sequence` | 同步 WebP、SVG 和粒子，動作結束時清理圖層 | — |
| `js/render/pilot.js` | `BeastBrawl.PilotArt` | 3D 美術載入、開場影片、招式圖層、MP3 音效樣本、失敗時回退經典畫面 | — |
| `js/audio/audio.js` | `BeastBrawl.Audio` | 合成器、音效、BGM 音序器、混音、離線渲染、MP3 樣本播放 | — |
| `js/fx/particles.js` | `BeastBrawl.Particles` | Canvas 粒子、自動品質調整 | — |
| `js/fx/touch.js` | `BeastBrawl.TouchFeedback` | 觸控漣漪與多點編號 | — |
| `js/main.js` | `BeastBrawl.Game`（唯讀） | 畫面切換、對戰演出、HUD、指令、對話框、鍵盤 | — |

`roster.js`、`engine.js` 與標示 ✅ 的 render 模組使用 UMD 包裝：瀏覽器掛在命名空間上，Node 透過 `module.exports` 輸出。

## 一個回合的資料流

```
beginRound()
  └ Engine.startRound(state)            清除防禦、結算中毒
  └ 顯示指令（或 CPU／觀戰自動選擇）
chooseAction(side, skill)
  └ Engine.cpuChooseAction()            CPU 方（失衡時回傳 SKIP 並清除失衡）
resolveRound()
  └ Engine.resolveTurnOrder(state, locked)
  └ for side of order:
       presentAction(side, skill)
         └ outcome = Engine.resolveAction(state, side, skill)   先決定結果並更新狀態
         └ showCutin() / playFiveFrameAction(outcome)           再依結果演出
         └ 飄字、紀錄、HUD
  └ Engine.endRound(state)              遞減攻↓／速↓，回合數 +1
  └ checkEnd() → K.O. 演出 → showResult()
```

`resolveAction` 會回傳純資料物件：`{ kind, hit, damage, absorbed, crit, mpGain, hpGain, shieldGain, shieldDecay, chargeSpent, chargeBonus, statuses }`。控制器不會自己算傷害。

## BattleSession：戰鬥生命週期

每場戰鬥建立一個 `BattleSession`，負責所有時間相關的工作：

- `wait(ms)`：可中止的延遲，在 session 結束後 reject 為 `ABORTED`。
- `later(fn, ms)`：session 還在時才執行的延遲回呼。
- `timeline(duration, onFrame)`：rAF 驅動的時間軸，支援 `control.hold(ms)`（命中停頓）。分頁從背景回來、單格間隔超過 250 ms 時，直接跳到結尾。
- `tempo`：戰鬥倍速。上述三者都以 1× 撰寫時間，再除以 `tempo`。
- `dispose()`：清掉所有計時器與時間軸。

最上層的 `resolveRound().catch(ignoreAbort)` 會吞掉 `ABORTED`。因此離開或重開對戰時，舊的協程會在下一個 `await` 停下，不會碰到新的一場。

## 渲染與效能

- **舞台**：每次出手建立一組可重用的特效節點，以相同座標驅動投射物、SVG 裝飾與 Canvas 粒子。
- **多發與結算**：`presentAction` 只呼叫一次 `Engine.resolveAction`。出手前的顯示快照先反映 MP 消耗與護盾自然流失，前幾發只提供視覺回饋。到達 `plan.contact` 才呈現最終血盾、飄字與命中反應。完全吸收時只有盾面反應。
- **倒地過渡**：在 KO 開始時一次確認失衡、兩張過渡圖與倒地圖是否全數就緒。缺圖時跳過兩張過渡圖，避免中途插入遲到的影格。每名角色的兩次換圖及著地時間由 `reactions[id].fall` 指定。減少動態時直接顯示倒地姿勢。
- **合成成本**：舞台宣告 `contain: layout paint` 與 `isolation: isolate`，角色只提升 `transform`；HP／MP 條用 `scaleX`；畫面內的元素不使用 `backdrop-filter`。
- **品質分級**：`html[data-quality]` 為 `high` 或 `low`。`low` 由 CSS 關閉混色、背景模糊與掃描線，由 JS 略過殘影並縮小粒子上限。設定為「自動」時，粒子系統以 90 格為一個量測窗，連續兩個窗的平均每格都超過約 24 ms 才會切到 `low`；超過 100 ms 的格（分頁切回、暫停）不列入，避免一次卡頓就讓整場降級。
- **減少動態效果**：`html[data-motion="reduced"]` 由 CSS 停用閃光與待機循環動畫；畫面震動、鏡頭推近與殘影則在 JS 端略過，粒子數量也會減少。`main.js` 套用設定前，CSS 直接依系統的 `prefers-reduced-motion` 縮短動畫。
- **效果計時器**：震動與鏡頭推近的移除計時器每種只保留一個，新效果重新開始時會取消舊計時器，連續命中不會把後一次效果提早切掉。

### 多執行緒評估（不採用）

2026-12 檢診時評估過 Web Worker、`OffscreenCanvas` 與 `SharedArrayBuffer`，結論是都不採用：

- **主執行緒沒有瓶頸**：CPU 觀戰（seed=1、4 倍速）491 格，每格中位數 16.7 ms、p99 16.8 ms（即 60 Hz 的 vsync），long task 0 次，JS heap 2–4 MB。
- **戰鬥引擎**：每回合只有幾十次整數運算，搬到 Worker 的訊息往返成本比計算本身大，也會讓同一個 seed 的重播多一層非同步。
- **粒子 Canvas**：粒子數有上限，上面的量測已包含粒子繪製且沒有掉格；`OffscreenCanvas` 在舊版 Safari 不可用，仍須保留主執行緒版本，收益不足以抵銷維護兩套路徑。
- **圖片解碼**：已用 `img.decode()` 在瀏覽器自己的解碼執行緒完成，不佔主執行緒。
- **`SharedArrayBuffer`**：需要 COOP／COEP 標頭，GitHub Pages 無法設定，因此一律不依賴。

之後若加入重運算（例如更深的 CPU 搜尋），應先量到 long task，再以「Worker 可用就用、否則留在主執行緒」的方式加入。

## 無障礙

- 對話框開啟時，頁面其餘部分與其他對話框設為 `inert`；焦點在對話框外時按 Tab 會回到對話框內。
- 觸控裝置（`pointer: coarse`）上的小按鈕至少 44×44 px。
- 停用 JavaScript 時顯示 `<noscript>` 說明；腳本沒有正常啟動時顯示重新整理提示。

## 測試策略

| 層級 | 工具 | 涵蓋範圍 |
| --- | --- | --- |
| 單元 | `node --test tests/*.test.js` | 角色資料完整性、RNG、回合順序、傷害公式、被動、狀態、勝負、CPU AI、重播一致性、36 組對戰都能結束、720 場固定 seed 對戰結果的雜湊與 v10.5.0 一致（`seed-parity.test.js`）；擂台、開場運鏡、圖包索引與版本標示 |
| 端到端 | `scripts/qa/smoke_test.py`（headless Chrome，透過 CDP 控制） | 選角、觀戰打到結算、純鍵盤對戰、中途重開、console 錯誤、390 px 版面 |
| 端到端 | `pilot_view_test.py`、`arena_picker_test.py`、`select_detail_test.py`、`jelly_shields_test.py`、`choreography_test.py`、`ko_test.py` | 3D 美術冷啟動與回退、右側角色朝向、場景選擇與懶載入、320–390 px 選角詳情、護盾數值、多發與主擊同步、雙配色 KO 與勝利姿勢 |
| 素材 | `scripts/qa/render_assets.py` | 經本機 HTTP 伺服器重新產生 favicon PNG、分享預覽圖與 README 圖片 |
| 音訊 | `scripts/qa/audio_check.py` | 離線渲染後量測 300 Hz 以上響度，輸出 WAV 試聽檔 |

QA 腳本只用 Python 標準函式庫，內建一個最小的 CDP WebSocket client（`scripts/qa/cdp.py`）。這樣本機與 CI 都不需要安裝 Playwright 或 Node 套件。

## 擴充指南

- **新增角色**：在 `roster.js` 加入一筆資料，並在 `sprites.js` 的 `BODIES` 加入對應 SVG；有新被動時，在 `engine.js` 的 `PASSIVE_POWER` 加一列。最後執行 `npm test`，`roster` 測試會檢查資料格式。
- **新增技能特效**：選一個新的 `fx` 名稱，然後依序在 `choreography.js`（動作與節點）、`release-art.js`（飛行軌跡）、`sprites.js` 的 `localEffect`（經典特效）、`particles.js` 的 `FX_FAMILY`／`impact`（粒子）、`audio.js` 的 `CAST`／`IMPACT`（聲音）補上對應內容。
- **調整平衡**：只改 `roster.js` 或 `RULES`。單元測試裡寫死的期望值會提醒你哪些公式結果跟著變了。
