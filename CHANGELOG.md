# Changelog

本專案遵循 [Keep a Changelog](https://keepachangelog.com/zh-TW/1.1.0/) 格式，版本號採用 [Semantic Versioning](https://semver.org/lang/zh-TW/)。

## [10.5.0] — 2026-12-08

### Changed

- **正式英文名稱統一為 Beast Fighter**：頁面標題、`application-name`、Open Graph、頂部標誌、頁尾、分享預覽圖、`package.json` 與文件一併更新。內部識別字（`BeastBrawl` 命名空間、`beastbrawl:*` 事件、`localStorage` 設定鍵）維持不變，玩家設定不會重設。
- 頂部標誌副標改為 `// TURN-BASED ARCADE`，避免與新名稱重複 FIGHTER。
- 寬度 400 px 以下時標誌縮小並保持一行，避免較長的新名稱在 320／360 px 擠壓「重新選角」按鈕。
- 說明視窗與 Reference 對話框：速↓ 改寫為只影響下一回合的出手順序；快捷鍵註明例外；Reference 改為目前版本與 3D 素材來源，參考與原創聲明不變。
- 角色被動說明改為「威力」：波洛、坦波、糰糰、啾槌的被動是放大招式威力，不是最終傷害。數值與計算方式不變。
- README 重寫：頂部改為「立即遊玩」連結與版本徽章，接著是新橫幅與實際遊玩擷圖；補上全部招式數值、場景說明與 `arena`、`art`、`intro`、`introStyle` 網址參數；修正測試數量、架構樹、音訊與素材來源的敘述，效能段落標明量測版本。
- `docs/ARCHITECTURE.md`、`docs/AUDIO.md` 補上 3D 美術模組與 MP3 音效樣本。
- `scripts/qa/render_assets.py` 改經本機 HTTP 伺服器擷取 3D 美術，固定擂台與種子，可重現產生分享預覽圖、README 橫幅與遊玩擷圖。

### Added

- `docs/images/banner.jpg`（2560×1000）與 `docs/images/gameplay.jpg`（1920×1320）。
- `SECURITY.md`、Issue／PR 範本與 `CONTRIBUTING.md`（說明不接受外部貢獻）。

### Removed

- `docs/images/battle.png`、`battle-hud.png`、`select.png`、`mobile.png`：v10.0.0 的經典畫面擷圖，已由上述新圖取代。

## [10.4.0] — 2026-11-28

### Changed

- 四座擂台的 1920×1128 預渲染底圖全部換新：雪山極光觀測台、玻璃港潮鐘、竹影雙鶴錦幕、雷鼓台雙龍鼓。
- 同步換新每座擂台三條開場路徑，保留 WebM 和 MP4 備援、減少動態效果與跳過功能。影片末段與新底圖對齊。
- 透光招式、出招音效、角色站位及戰鬥數值維持原樣。

## [10.3.0] — 2026-11-28

### Changed

- 小螢幕手機上的角色詳情與技能說明不再被裁切。
- 新選角畫面預設 1P 用 A 配色、2P 用 B 配色；再戰時沿用上一場實際使用的配色。
- 選角畫面直接顯示場景選項，「隨機場景」排第一。
- 預設場景由雪山擂台改為隨機。
- 每次開場從原路徑、上空俯視、斜上方滑入三條預錄運鏡中抽一條播放。
- **璃璃護盾**：以固定護盾量取代 30% 加成，水晶聖盾 32 點、不動水母城 52 點；20% 流失與蓄電轉換不變。

## [10.2.0] — 2026-11-28

### Added

- 新增三座擂台：潮汐玻璃港、月下竹影戲臺、雲階雷鼓台，以離線 Blender 渲染。各自懶載入 WebP 底圖與 VP9／H.264 開場影片；雪山擂台仍為預設。

### Changed

- 3D 肖像與戰鬥畫面就緒前先顯示中性遮罩，再切換到 3D；載入失敗時改用可遊玩的經典畫面，正常載入時不會閃出舊版美術。
- 右側的肖像、角色、必殺特寫與結算畫面改為面向中央，HUD 與文字不翻轉。不改戰鬥規則。
- 頁尾顯示實際部署的版本號，並以單元測試檢查與 `package.json` 一致（#6）。

## [10.1.0] — 2026-11-28

### Added

- **3D 預渲染美術**：六名角色的 A／B 配色 × 5 個姿勢，以及選角、必殺、勝利肖像改用 3D 渲染圖；雪山擂台附約 2 秒、可跳過的開場影片；預渲染 19 款招式，盾牌分前後兩層。縮圖、角色與特效圖包分開、按需載入。出招演出節奏不變；同版的規則與平衡調整列在下方 Changed。
- 3D 美術載入失敗時可回退；`?art=classic` 強制使用經典畫面。原本的 2D 介面、粒子與標示保留。
- 波洛火球、璃璃護盾與通用防禦的 MP3 音效樣本。

### Changed

- **水母平衡**：被動「無骨重甲」護盾加成由 +25% 改為 +30%；每次再行動（不含失衡跳過）時，剩餘護盾先流失 20%（無條件進位）。
- **水母蓄電**（新）：攻擊命中時消耗目前護盾的 50%，其中 80% 轉為追加傷害（加在暴擊、防禦減傷之後，仍會被對手護盾吸收）；戰鬥紀錄會顯示釋放量與追加傷害。
- **CPU 選招**：隨機選招恢復 V9 行為，有護盾仍可能續盾、MP 全滿也可能凝神；CPU 水母護盾 ≥ 40 時有 80% 機率優先攻擊以釋放蓄電。CPU 對 CPU 模擬：水母鏡像戰中位數 75 → 31 回合，水母勝率 51.7% → 52.7%。
- **虎鯨**：基礎攻擊 10 → 11，CPU 對 CPU 模擬勝率 20.6% → 31.3%（同時含上述 CPU 選招變動）。
- 背景音樂音量提高約 7 dB（300 Hz 以上 RMS 約 −27 → −20 dB），音效匯流排增益加倍（+6 dB，量測 300 Hz 以上 RMS 約 +4–5 dB），以維持在音樂之上。
- `audio_check.py` 的音樂試聽檔改為完整渲染一整輪樂曲加殘響尾音，不再在樂句中途截斷。
- 收順波洛兩頰的輪廓。

### Fixed

- 觸控圓環在瀏覽器較早的 RAF 時間戳下會出現負半徑。

## [10.0.0] — 2026-11-20

V10 把 V9 原型整理成可長期維護、可測試的商業級網頁遊戲。所有角色數值與技能說明維持不變。

### Added

- **音訊**：以 Web Audio 即時合成的介面音、16 種技能效果各自的施放音與依屬性疊加的命中音、回合鑼聲、cut-in、K.O.；原創選角與戰鬥 BGM、勝利音樂；設有混音匯流排、殘響、壓縮與限幅，並依出手方向做左右聲道定位。
- **特效**：Canvas 粒子系統（加色混合、半透明光暈、物件池）、依技能屬性區分的命中特效、半透明護盾泡泡、六角防禦結界、低血量暈影、命中停頓、重擊加強震動、勝利彩帶、場景漂浮微粒。
- **觸控回饋**：沿用 MultiTouchKit `mtk-viewer` 風格的觸控漣漪與多點編號。
- **介面**：延遲扣血 HP 條、護盾條、狀態標籤、戰鬥倍速標示；指令卡加上快捷鍵、類型、威力、命中與 MP 不足提示；選角畫面加上能力值條、技能預覽、隨機選角；結算畫面加上勝者頭像與雙方戰鬥統計。
- **設定對話框**：音量、靜音、戰鬥速度（1×／1.5×／2×）、特效品質（自動／高／省電）、減少動態效果；設定存在 `localStorage`。
- **操作說明對話框**，以及完整的鍵盤操作（<kbd>1</kbd>–<kbd>5</kbd>、<kbd>Enter</kbd>、<kbd>M</kbd>、<kbd>S</kbd>、<kbd>?</kbd>、<kbd>Esc</kbd>）。
- **CPU 觀戰模式**，以及 `mode`、`autostart`、`seed`、`speed`、`mute` 網址參數。
- **無障礙**：skip link、`:focus-visible`、對話框焦點管理與 Tab 循環、`aria-live` 戰鬥紀錄、HP／MP 條 `role="meter"`、遵循「減少動態效果」。
- **SEO 與分享**：description、Open Graph、Twitter Card、canonical、SVG favicon、apple-touch-icon、1200×630 分享預覽圖。
- **測試與 CI**：34 項 Node 單元測試；以 headless Chrome 執行的端到端冒煙測試；GitHub Actions；音量量測與素材產生腳本。
- **授權聲明**：新增 `LICENSE`，明示保留所有權利、未授權他人使用。

### Changed

- 單一 HTML 拆成 `css/` 與 `js/` 模組：純邏輯戰鬥引擎、資料、繪圖、音訊、特效、控制器。仍可用 `file://` 開啟。
- **效能**：動作改在 `requestAnimationFrame` 時間軸播放，特效 SVG 改為常駐節點，姿勢 class 只在改變時更新，HP／MP 條改用 `transform` 動畫，並移除舞台容器層級的混色與場內元素的模糊濾鏡。以同一段固定指令量測，每個指令建立的 DOM 節點減少 47%，Layout 次數減少 21%（已包含新增的 HUD 與特效）。
- CPU 不再於隨機選招時無限疊護盾，或在 MP 幾乎全滿時凝神。
- 凝神的紀錄與飄字改為顯示實際回復的 MP。

### Fixed

- 結算途中按「重新選角」後再開新局，舊的流程會繼續在新的一局出招，或因 `battle` 為 `null` 而報錯；K.O. 結算畫面也可能在選角畫面跳出。
- CPU 被打到失衡時不會跳過回合，失衡技能對 CPU 完全無效。
- 熊貓被動「若本回合先行動」原本是重新擲一次速度判定，與說明不符；現在依實際出手順序判定。
- 角色卡名稱沿用瀏覽器預設的黑色按鈕文字，在深色背景上幾乎看不見。
- 護盾完全吸收傷害時，畫面會顯示「-0」。

## [9.0.0] — 2026-09-13

- 以 V9 Ultimate Overhaul Edition 作為 GitHub Pages 的網頁入口，所有程式都放在單一 `index.html`。

[10.5.0]: https://github.com/xdxd-lab/beast_fighter/compare/6a20c08...v10.5.0
[10.4.0]: https://github.com/xdxd-lab/beast_fighter/compare/302daa9...6a20c08
[10.3.0]: https://github.com/xdxd-lab/beast_fighter/compare/1c9b53d...302daa9
[10.2.0]: https://github.com/xdxd-lab/beast_fighter/compare/5292bb3...1c9b53d
[10.1.0]: https://github.com/xdxd-lab/beast_fighter/compare/5ec7382...5292bb3
[10.0.0]: https://github.com/xdxd-lab/beast_fighter/compare/508645e...5ec7382
[9.0.0]: https://github.com/xdxd-lab/beast_fighter/commit/3734eee
