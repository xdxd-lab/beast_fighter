<div align="center">

### ▶ [立即遊玩 Beast Fighter](https://xdxd-lab.github.io/beast_fighter/) &nbsp; [![Version](https://img.shields.io/github/package-json/v/xdxd-lab/beast_fighter?label=version&color=ffd45c)](CHANGELOG.md)

![Beast Fighter 萌獸鬥技場：熊貓糰糰與蜂鳥啾槌在月下竹影戲臺對峙](docs/images/banner.jpg)

# 萌獸鬥技場 · Beast Fighter

**回合制指令 × 街機格鬥演出的網頁對戰遊戲**<br>
Turn-based mind games with arcade-fighter presentation. Runs in a modern browser, no install.

[![CI](https://github.com/xdxd-lab/beast_fighter/actions/workflows/ci.yml/badge.svg)](https://github.com/xdxd-lab/beast_fighter/actions/workflows/ci.yml)
![Runtime dependencies](https://img.shields.io/badge/runtime%20dependencies-0-58e08f)
![License](https://img.shields.io/badge/license-All%20rights%20reserved-lightgrey)

</div>

![實際遊玩畫面：波洛施放反季節火球命中璃璃，雲階雷鼓台](docs/images/gameplay.jpg)

<sub>上圖為遊戲實際畫面（v10.4 美術，1920×1320），以 `scripts/qa/render_assets.py` 擷取，未經合成。</sub>

## 目錄

- [特色](#特色)
- [快速開始](#快速開始)
- [操作方式](#操作方式)
- [遊戲規則](#遊戲規則)
- [角色一覽](#角色一覽)
- [對戰場景](#對戰場景)
- [設定與網址參數](#設定與網址參數)
- [技術架構](#技術架構)
- [開發與測試](#開發與測試)
- [效能](#效能)
- [瀏覽器支援](#瀏覽器支援)
- [部署](#部署)
- [版本紀錄、授權與安全性](#版本紀錄授權與安全性)

## 特色

| 面向 | 內容 |
| --- | --- |
| 玩法 | 六名角色，各有兩套配色；1P vs CPU、1P vs 2P 雙人同機、CPU 觀戰三種模式 |
| 美術 | 透過 HTTP(S) 開啟時，角色、招式與四座擂台使用離線 3D 預渲染圖（WebP），開場有三種運鏡影片；`file://` 或載入失敗時改用原本的 SVG 經典畫面 |
| 演出 | 各招有獨立的蓄力、連擊與收招節奏，多發攻擊只結算一次；必殺技全螢幕 cut-in、命中停頓（hit-stop）、依招式輕重調整震動 |
| 特效 | Canvas 粒子系統（加色混合、光暈貼圖、物件池），16 種技能特效分屬 8 種元素色系；半透明護盾、防禦結界、低血量暈影、勝利彩帶 |
| 音訊 | 介面音、技能音、BGM 與勝利音樂以 Web Audio 即時合成，並經混音匯流排、殘響、壓縮與限幅，輸出端固定衰減 1.5 dB；靜音時暫停整個音訊處理；波洛火球、璃璃護盾與防禦另有 7 個 MP3 音效 |
| 介面 | 延遲扣血 HP 條、護盾條、狀態標籤、附快捷鍵與 MP 不足提示的指令卡、能力值條、技能預覽、戰果統計 |
| 無障礙 | 全程可用鍵盤操作、對話框開啟時背景設為 `inert`、`aria-live` 戰鬥紀錄、遵循「減少動態效果」系統設定、觸控按鈕至少 44 px |
| 行動裝置 | 觸控漣漪與多點編號回饋；版面在 320–390 px 寬度下經自動化測試 |
| 工程 | 純邏輯戰鬥引擎與畫面分離、可設種子的亂數、66 項 Node 單元測試（含 720 場固定種子對戰結果鎖定）、9 支無頭 Chrome 端到端測試、GitHub Actions CI |
| 部署 | 無建置步驟、無執行期相依套件；GitHub Pages 直接提供靜態檔，每場只載入參戰角色與當場擂台的素材 |

## 快速開始

**線上遊玩**：使用本頁最上方的「立即遊玩」連結，不需要安裝。

**本機執行**：

```bash
git clone https://github.com/xdxd-lab/beast_fighter.git
cd beast_fighter
python3 -m http.server 8000   # 然後開啟 http://localhost:8000
```

3D 預渲染美術需要經由 HTTP(S) 載入圖包。直接用瀏覽器開啟 `index.html`（`file://`）也能玩，但只會顯示經典畫面。

**離線遊玩**：在 GitHub 按 **Code → Download ZIP**，解壓後開啟 `index.html`（經典畫面），或在資料夾內執行上面的本機伺服器指令（完整美術）。程式分成多個檔案，請保留整個資料夾。

## 操作方式

| 動作 | 滑鼠／觸控 | 鍵盤 |
| --- | --- | --- |
| 選角 | 點選角色卡 | <kbd>Tab</kbd> 移到角色區，方向鍵切換 |
| 選擇場景 | 點選「對戰場景」選項 | <kbd>Tab</kbd> 移到場景區，方向鍵切換（焦點在場景選項時，<kbd>Enter</kbd>、<kbd>M</kbd>、<kbd>S</kbd>、<kbd>?</kbd> 不作用，請先 <kbd>Tab</kbd> 離開） |
| 開始對戰 | 點 **FIGHT!** | <kbd>Enter</kbd>（焦點不在按鈕或場景選項上時；角色卡也是按鈕，焦點在角色卡上按 <kbd>Enter</kbd> 是選角，不會開戰） |
| 再戰 | 點 **REMATCH** | <kbd>Enter</kbd>（結算視窗開啟時焦點預設在 **REMATCH**） |
| 跳過開場影片 | 點「跳過開場」 | <kbd>Esc</kbd> |
| 選擇指令 | 點指令卡 | <kbd>1</kbd>–<kbd>5</kbd> |
| 失衡時繼續 | 點「失衡中」 | <kbd>Enter</kbd>／<kbd>Space</kbd> |
| 靜音 | 🔊 | <kbd>M</kbd> |
| 設定／說明 | ⚙／? | <kbd>S</kbd>／<kbd>?</kbd>（或 <kbd>H</kbd>） |
| 關閉對話框 | 點背景或按鈕 | <kbd>Esc</kbd>（結算視窗例外：只能按 **REMATCH** 或「重新選角」離開） |

雙人同機時，1P 鎖定指令後畫面會切換給 2P；2P 選擇期間 1P 請先不要偷看。

## 遊戲規則

- **回合流程**：雙方各選一個指令後，依速度決定先後。速度 = 基礎 SPD ＋ 0–3 的隨機值，速↓ 時再 −3；選「防禦」的一方 +20，所以一定先發動。速度相同時 1P 先。
- **命中**：攻擊招式依各自的命中率判定，未命中不造成傷害。
- **傷害**：`威力 + ATK × 0.72 + (−2～+3) − DEF × 0.63`，四捨五入，最低 3 點。魔法只計算對手 32% 的 DEF，貫穿只計算 20%。
  - 暴擊：傷害 ×1.5；基本暴擊率 8%，部分招式較高。
  - 對手本回合防禦：傷害 ×0.55。
  - 最後由對手的護盾先吸收，剩下的才扣 HP。
- **護盾**：可以疊加，先於 HP 承受傷害。
- **MP**：專屬技能消耗 MP；「凝神」回復 14 MP（不超過上限）。
- **狀態**：攻↓（ATK ×0.8）與速↓（速度 −3）持續到下一回合結束；本回合的出手順序已經決定，所以速↓ 實際影響的是下一回合。失衡技能命中後依機率使對手失衡，失衡的一方下回合無法行動。
- **勝負**：先把對手 HP 歸零的一方獲勝。

角色與招式數值定義在 [`js/data/roster.js`](js/data/roster.js)；戰鬥常數在 [`js/core/engine.js`](js/core/engine.js) 的 `RULES`，被動倍率在同檔的 `PASSIVE_POWER`。單元測試鎖定傷害公式、出手順序、狀態、被動倍率與璃璃護盾量等規則；各角色能力值與招式威力沒有逐一鎖定。

## 角色一覽

| 角色 | 職業 | HP | MP | ATK | DEF | SPD | 被動 |
| --- | --- | ---: | ---: | ---: | ---: | ---: | --- |
| 波洛・北極熊 | 烈焰法師 | 104 | 118 | 12 | 7 | 9 | HP 低於 50% 時，招式威力 +12% |
| 坦波・大象 | 遠擊砲手 | 138 | 78 | 13 | 12 | 5 | 專屬技能（非基本技）威力 +8% |
| 糰糰・熊貓 | 疾影刺客 | 96 | 94 | 16 | 6 | 18 | 本回合先行動時，招式威力 +12% |
| 啾槌・蜂鳥 | 巨槌狂戰士 | 98 | 72 | 19 | 5 | 13 | HP 低於 35% 時，招式威力 +18% |
| 歐洛・虎鯨 | 深海吟遊詩人 | 122 | 108 | 11 | 9 | 9 | 使用「凝神」時額外回復 6 HP |
| 璃璃・水母 | 重裝聖騎士 | 128 | 92 | 9 | 14 | 6 | 每次行動時（失衡跳過除外），剩餘護盾先流失 20%（無條件進位）；攻擊命中時消耗目前護盾的一半，其中八成（無條件捨去）轉為追加傷害 |

每名角色有一招不耗 MP 的基本技與兩招專屬技，另外共用「防禦」（本回合承受傷害 ×0.55）與「凝神」（回復 14 MP），共 5 個指令。

<details>
<summary><b>全部招式數值</b></summary>

「數值」欄：攻擊招式為威力，治療為回復的 HP，護盾為獲得的護盾量。

| 角色 | 招式 | MP | 類型 | 數值 | 命中 | 附加效果 |
| --- | --- | ---: | --- | ---: | ---: | --- |
| 波洛・北極熊 | 火星彈 | 0 | 魔法 | 14 | 97% | — |
|  | 反季節火球 | 15 | 魔法 | 28 | 95% | — |
|  | 白夜隕星 | 27 | 失衡 | 34 | 89% | 22% 使對手失衡 |
| 坦波・大象 | 鼻砲水彈 | 0 | 魔法 | 15 | 97% | — |
|  | 耳翼暴風 | 16 | 減速 | 22 | 94% | 速↓ |
|  | 地脈震波 | 22 | 失衡 | 29 | 91% | 28% 使對手失衡 |
| 糰糰・熊貓 | 竹葉瞬步 | 0 | 物理 | 16 | 98% | — |
|  | 竹影飛刃 | 14 | 貫穿 | 24 | 96% | — |
|  | 一秒七掌 | 23 | 物理 | 29 | 93% | 暴擊率 30% |
| 啾槌・蜂鳥 | 小翼大槌 | 0 | 物理 | 18 | 96% | — |
|  | 蜂鳴衝槌 | 15 | 物理 | 27 | 94% | 暴擊率 22% |
|  | 天空墜星槌 | 22 | 失衡 | 31 | 90% | 30% 使對手失衡 |
| 歐洛・虎鯨 | 鯨歌音符 | 0 | 魔法 | 13 | 98% | — |
|  | 潮汐和弦 | 17 | 削弱 | 21 | 95% | 攻↓ |
|  | 鯨歌安魂曲 | 22 | 治療 | 28 | — | 回復 HP（不超過上限） |
| 璃璃・水母 | 麻麻聖光 | 0 | 魔法 | 13 | 98% | — |
|  | 水晶聖盾 | 16 | 護盾 | 32 | — | 護盾 +32 |
|  | 不動水母城 | 28 | 護盾 | 52 | — | 護盾 +52 |

「失衡」「減速」「削弱」類招式的傷害計算與物理相同。

</details>

## 對戰場景

選角畫面的 **對戰場景** 列出「隨機場景」與四座擂台：雪山擂台、潮汐玻璃港、月下竹影戲臺、雲階雷鼓台。場景選單只在 3D 美術下出現；`?art=classic` 或以 `file://` 開啟時使用經典畫面，沒有場景選擇，`arena` 參數也不作用。預設為隨機，每次開始對戰或再戰時等機率抽一座；同一場對戰不會中途換景。手動選擇的場景會沿用到再戰。

場景只影響畫面，不改變規則；抽場景不使用戰鬥亂數，所以固定種子的對戰結果與場景無關。每次開場會從三種運鏡（原路徑、上空俯視、斜上方滑入）隨機播放約 2 秒的影片，可以跳過；「減少動態效果」、在設定中手動選「省電」或 `?intro=0` 時不載入影片（「自動」品質因掉幀降為省電時仍會播放）。桌面且網路夠快時，播放 1920×1128 的開場影片並使用高畫質底圖；手機、省流量模式或慢速網路改用 1280×752 影片與 250 KB 以內的底圖。美術的載入方式與回退機制見[預渲染對戰美術](docs/SNOW-PILOT.md)與[四座擂台美術升級](docs/ARENA-ART-REFRESH.md)。

## 設定與網址參數

遊戲內的 ⚙ 設定會存在瀏覽器的 `localStorage`；如果瀏覽器封鎖儲存空間，會改用預設值。

| 設定 | 選項 | 預設 |
| --- | --- | --- |
| 主音量／音樂／音效 | 0–100%（每格 5%） | 50% / 50% / 50% |
| 全部靜音 | 開／關 | 關 |
| 戰鬥速度 | 1× / 1.5× / 2× | 1× |
| 特效品質 | 自動 / 高 / 省電 | 自動（偵測到掉幀時自動降為省電） |
| 減少動態效果 | 跟隨系統 / 開 / 關 | 跟隨系統 |

首次遊玩或重設時使用上表預設值。舊設定會保留，包括 0% 與靜音。相同滑桿位置下，主音量倍率維持不變，音樂增益調為原來的 0.8 倍，音效增益調為 1.1 倍。

給展示與自動化測試使用的網址參數。無法辨識的值會改用預設；`seed` 例外，非數字（如 `?seed=abc`）會變成種子 0：

| 參數 | 說明 | 範例 |
| --- | --- | --- |
| `mode` | `cpu`（預設）、`local`（雙人同機）、`demo`（CPU 觀戰） | `?mode=demo` |
| `autostart=1` | 載入後直接開打 | `?mode=demo&autostart=1` |
| `seed` | 固定戰鬥亂數種子，重現同一場戰鬥 | `?seed=42` |
| `speed` | 覆寫戰鬥速度：`1`、`1.5`、`2`、`4`（`4` 只能由網址指定） | `?speed=2` |
| `mute=1` | 停用所有音訊 | `?mute=1` |
| `arena` | 指定場景：`snow`、`tide-harbor`、`bamboo-theater`、`thunder-terrace`；其他值為隨機 | `?arena=snow` |
| `art=classic` | 不載入 3D 美術，使用經典畫面 | `?art=classic` |
| `art=3d` | 右側預選璃璃（相容舊的試玩連結），美術與預設相同 | `?art=3d` |
| `intro=0` | 不播放開場影片 | `?intro=0` |
| `introStyle` | 指定開場運鏡：`original`、`aerial`、`diagonal` | `?introStyle=aerial` |
| `media` | 指定素材級別：`hi`（1920 影片與高畫質底圖）或 `lite`（1280 影片與輕量底圖）；不指定時依視窗與網路自動選 | `?media=lite` |

## 技術架構

```
index.html                 頁面結構、SEO／分享用 meta、對話框
css/main.css               版面、動畫、特效、品質與減少動態的 CSS 開關
js/core/settings.js        設定存取（含驗證與儲存失敗時的退路）
js/data/roster.js          角色與技能資料（UMD，瀏覽器與 Node 共用）
js/core/engine.js          純邏輯戰鬥引擎：回合順序、傷害、狀態、勝負、CPU AI、可設種子的 RNG
js/render/sprites.js       經典畫面的角色與招式 SVG
js/render/choreography.js  動作時間、連擊節點、發射位置與受擊反應
js/render/sequence.js      動作、飛行軌跡、施法及命中圖層
js/render/release-art.js   3D 預渲染圖包的路徑與索引（UMD）
js/render/arenas.js        四座擂台的素材路徑與隨機抽選（UMD）
js/render/intro-plans.js   開場運鏡的選擇（UMD）
js/render/pilot.js         3D 美術的載入、開場影片、招式演出、音效樣本與回退
js/audio/audio.js          Web Audio 合成器、音效庫、BGM 音序器、混音、MP3 樣本播放
js/fx/particles.js         Canvas 粒子系統與自動品質調整
js/fx/touch.js             觸控／點擊漣漪
js/main.js                 控制器：畫面、對戰演出、HUD、輸入、對話框
assets/                    圖示、分享圖、3D 圖包（pilot/packs）、擂台底圖與開場影片、MP3 音效
tests/                     Node 單元測試（node:test，無相依套件）
scripts/qa/                無頭 Chrome 端到端測試、素材與 README 圖片產生、音量量測（只用 Python 標準函式庫）
scripts/pack-rendered-art.py  把離線渲染的 WebP 打包成圖包 JSON
```

設計重點：

- **規則與演出分離**：`Engine.resolveAction()` 先算出結果，控制器再依結果播放動畫。規則可以單獨測試，換掉畫面也不會改到平衡。
- **戰鬥生命週期**：每場戰鬥是一個 `BattleSession`，所有延遲都透過它排程。離開或重開時會一次取消，舊的流程不會碰到新的一場。
- **時間軸**：動作在 `requestAnimationFrame` 時間軸上播放，支援命中停頓與戰鬥倍速；分頁切到背景再回來時，會直接跳到動作結尾，不會補播。
- **美術可回退**：3D 圖包按需載入；載入失敗、`file://` 或 `?art=classic` 時使用經典 SVG 畫面，遊戲照常進行。

詳見 [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) 與 [docs/AUDIO.md](docs/AUDIO.md)；所有文件見 [docs/README.md](docs/README.md)。

## 開發與測試

不需要安裝任何套件。需要 Node 18 以上與 Python 3；端到端測試需要 Chrome 或 Chromium（找不到時可用 `CHROME=/path/to/chrome` 指定）。

```bash
npm test                                  # 單元測試：引擎、角色資料、擂台、開場運鏡、圖包、固定種子對戰結果
python3 scripts/qa/landscape_test.py      # 短橫屏戰場、血量與指令操作、旋轉及縮放
python3 scripts/qa/landscape_combat_test.py --shots .qa/combat  # 640×288 近身與多發對戰，另存圖證
python3 scripts/qa/landscape_combat_test.py --arena all --crit-stun --shots .qa/crit-stun  # 四擂台暴擊失衡
python3 scripts/qa/choreography_test.py   # 多發、命中與護盾同步、落空、減少動態及重設
python3 scripts/qa/ko_test.py             # 六角雙配色 12 場，核對受擊、踉蹌、倒地與勝利圖及結算順序
python3 scripts/qa/smoke_test.py          # 端到端冒煙測試
python3 scripts/qa/pilot_view_test.py     # 3D 美術冷啟動、回退與右側角色朝向
python3 scripts/qa/arena_picker_test.py   # 場景選擇與每場懶載入
python3 scripts/qa/select_detail_test.py  # 320–390 px 選角詳情與配色沿用
python3 scripts/qa/jelly_shields_test.py  # 璃璃護盾數值
python3 scripts/qa/regression.py          # 選角配色、說明視窗、失衡跳過、再戰與 CPU 回應的整體回歸
python3 scripts/qa/perf_bench.py [URL]    # 固定對戰的 DOM 節點與 Layout 次數（「效能」第一張表）
python3 scripts/qa/audio_volume_test.py   # 音量、靜音、殘響、七個 MP3 樣本及疊音峰值
python3 scripts/qa/audio_check.py         # 離線渲染音樂與音效、量測響度，輸出 WAV 到 .qa/audio
python3 scripts/qa/render_assets.py       # 重新產生 favicon PNG、分享預覽圖與 README 圖片
```

冒煙測試會檢查：角色選擇正常顯示；固定種子的 CPU 觀戰能打到結算畫面；只用鍵盤能打完一場 1P 對戰；結算中重開不會殘留上一場；沒有 console 錯誤；390 px 寬度沒有水平捲軸。

GitHub Actions（`.github/workflows/ci.yml`）在每次 push 到 `main` 與每個 PR 時，執行單元測試與八支 `*_test.py` 瀏覽器測試，並把冒煙測試與短橫屏截圖上傳為 artifact。`regression.py` 和 `landscape_combat_test.py` 另在本機執行。

短橫屏對戰測試預設在雪山擂台以 3D、正常速度執行。熊貓普攻與七掌、蜂鳥三招、北極熊火球與隕星，以及大象、虎鯨、水母的普攻各對六種角色，交換左右，固定種子 73 落空、1 命中，共 240 案。對手選凝神。測試檢查出招至接觸時的血量、受擊反應、特效及文字位置。加上 `--shots` 會保留每案的 JSON、出招與結果截圖，供目視檢查角色輪廓、投射物和文字遮擋。可加 `--move panda.s2 --opponent elephant` 單跑一組四案。

用 `--arena` 指定 `snow`、`tide-harbor`、`bamboo-theater` 或 `thunder-terrace`，也可用 `all` 跑四座擂台。檔名以擂台 ID 開頭。加上 `--crit-stun` 時只測蜂鳥「天空墜星槌」對凝神，以種子 13 觸發暴擊與失衡，四擂台共 48 案。測試核對傷害數字與血量差、CRIT 標籤和 STUN!，並在動畫中檢查同時可見的浮字是否越界或相互遮擋。

## 效能

以下數據量測於 v10.0.0（經典 SVG 畫面，尚未加入 3D 美術）。在 headless Chrome 中，以同一組種子、同一段固定指令序列跑雙人對戰，比較 V9 與 v10.0.0。兩版戰鬥長度不同（V9 共 8 個指令、V10 共 12 個），因此以「每個指令」平均比較，每版各跑 3 次取中位數：

| 每個指令的平均成本 | V9 | v10.0.0 | 變化 |
| --- | ---: | ---: | ---: |
| 建立的 DOM 節點 | 425 | 224 | −47% |
| Layout 次數 | 49 | 39 | −21% |

主要做法：

- 動作改在 rAF 時間軸播放，不再串接 32 個計時器。
- 特效 SVG 與濾鏡改成常駐節點，不再每格重建。
- 姿勢 class 只在改變時才更新。
- HP 與 MP 條改用 `transform` 動畫。
- 移除舞台容器層級的 `mix-blend-mode`、場內元素的 `backdrop-filter` 與角色的雙重 `drop-shadow`；其餘混色與模糊在「省電」品質下全部關閉。
- 粒子使用物件池與預先繪製的光暈貼圖，閒置或分頁隱藏時自動停止。
- 戰鬥紀錄最多保留 80 筆。

2026-12 檢診（3D 美術、CPU 觀戰 seed=1、4 倍速、1280×900 headless Chrome，含開場影片；以 rAF 間隔量每格時間，PerformanceObserver 記錄 long task，每 0.5 秒取樣 `performance.memory`）。「開場打磨前」是 v10.6.0 加入開場淡出交接之前的版本（1c53502），「v10.6.0」是發佈版（72efd51），「新美術」是 v10.7.0（桌面級，載入 1920×1128 影片與高畫質底圖；量測於發佈前的開發分支），三者各跑 3 次：

| 指標 | 檢診前（v10.5.0） | 開場打磨前 | v10.6.0 | 新美術（1920 影片） |
| --- | ---: | ---: | ---: | ---: |
| 從開戰到結算 | 約 8.5 秒 | 8.4–8.5 秒 | 8.7–8.8 秒 | 8.6–8.9 秒 |
| 每格時間中位數／p99 | 16.7／16.8 ms | 16.7／16.8 ms | 16.7／16.8 ms | 16.7／16.8 ms |
| 開場影片期間每格時間中位數／最長 | — | 16.7／16.8 ms | 16.7／16.8 ms | 16.7／16.8 ms |
| 單格最長（戰鬥後段同一時點，只出現一格） | — | 33 ms | 33–50 ms | 33–50 ms |
| Long task（>50 ms） | 0 | 0 | 0 | 0 |
| JS heap | 2–4 MB | 2–5 MB | 2–4 MB | 2–3 MB |

v10.6.0 的開場在影片結束後多出 0.32 秒淡出交接，總時長因此多約 0.3 秒；淡出期間沒有掉格。換成 1920 影片後，解碼沒有造成掉格或 long task。手機與慢網的首格時間見[擂台美術](docs/ARENA-ART-REFRESH.md)。

主執行緒沒有瓶頸，因此沒有改用 Web Worker 或 `OffscreenCanvas`，理由見 [ARCHITECTURE.md](docs/ARCHITECTURE.md#多執行緒評估不採用)。

Paint 與 Raster 時間在 headless 環境下雜訊太大，沒有列入比較。

## 瀏覽器支援

自動化測試在 Chrome（桌面、320–390 px 直向與 640×288、667×375、800×360、844×390 橫向行動版模擬）上執行。使用者曾回報手機與 Safari 遊玩大致正常，v10.9.1 的音量與短橫屏修正仍待實機確認。程式只使用 Firefox、Safari、Edge 現行版本也支援的標準 API：Web Audio、Canvas 2D、Web Animations、CSS `aspect-ratio`、WebP，開場影片提供 WebM（VP9）與 MP4（H.264）兩種格式。不支援 Web Audio 的環境仍可正常遊玩，只是沒有聲音。

### v10.9.1 待驗項目

- 在實機確認首次遊玩與舊版偏好的音量、切換音樂時的靜音，以及連續重擊的聽感。
- 在 iPhone、iPad 的 Safari 與 Android 手機的 Chrome 實測橫直切換、瀏覽器工具列伸縮、顯示縮放與觸控，確認五個指令都能點選。
- 在 macOS 與 iOS 的 Safari 檢查 WebP 動作包更新、慢速載入時的姿勢回退，以及開啟「減少動態」後的倒地首幀。
- 在效能較低的實機測試不同擂台與角色配對，觀察多發招式和近身落空時的流暢度、遮擋與 MISS 提示。Chrome 模擬截圖未涵蓋所有配對和幀率。

## 部署

GitHub Pages 設定為 **Deploy from a branch → `main` / (root)**。合併到 `main` 後網站會自動更新，沒有建置步驟。`.nojekyll` 讓 Pages 直接提供靜態檔案。

## 版本紀錄、授權與安全性

- 版本紀錄：[CHANGELOG.md](CHANGELOG.md)
- 授權：**保留所有權利（All rights reserved）**。本專案目前為非商業個人作品，未授權他人使用、複製、修改或散布；詳見 [LICENSE](LICENSE)。本專案不接受外部程式碼貢獻。
- 安全性問題：請見 [SECURITY.md](SECURITY.md)。
- 素材來源：角色、招式與擂台為離線 3D 渲染，網站只發布渲染結果，不分發模型母檔。雪山擂台的冰拱、松樹、火炬與冰刺依 [3DGarden Licence](https://www.3dgarden.app/licence) 使用。合成音效與音樂在執行時產生；MP3 音效的說明見 [docs/SNOW-PILOT.md](docs/SNOW-PILOT.md)。
- 設計參考：介面只參考「左右對峙、HP 資源條、角色異色、街機式演出」等高層概念，完整說明請見遊戲內的 **Reference** 按鈕。
