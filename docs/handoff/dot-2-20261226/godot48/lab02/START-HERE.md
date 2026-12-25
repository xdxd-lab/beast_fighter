# 萌獸鬥技場・畫風試作 02

2026-12-23　｜　網頁基準 v10.7.0　｜　Godot 4.8 stable

## 先玩兩回合

解壓縮後用瀏覽器開啟 [Beast-Fighter-Toon02.html](Beast-Fighter-Toon02.html)，第一回合選招前按「破盾示範」。坦波的鼻砲水彈先被全擋，下一發會擊碎護盾。第三回合由你接手，依序選擇 1P 和 2P 的指令。「重新選角」可選 CPU 對戰。單檔包略過開場影片。

「原版」與「卡通光影」可在同一場對戰切換。新版更新坦波、波洛、糰糰的角色圖。璃璃的護盾使用新特效，角色本體仍為原版。建議開啟高畫質、關閉「減少動態」來看完整演出。兩回合的數值、限制與 32 項方案進度見 [LOOK-LAB.md](LOOK-LAB.md)。

## 開啟 Godot 場景

用 Godot 4.8 匯入 `godot48/project.godot`，等待首次匯入後按 F5。內含十件 GLB 和一張舞臺底圖，可獨立執行。節點在執行時組裝。中文按鈕會使用系統字型，可使用 Noto Sans CJK TC、微軟正黑體或蘋方。

| 操作 | 功能 |
|---|---|
| V | 切換坦波對波洛、波洛對糰糰兩個組合 |
| Z / X | 近看左邊或右邊角色，同鍵再按回全景 |
| C | 開關卡通分色和描線 |
| F | 開關短毛。啟用時依鏡位切換毛量 |
| 空白鍵 | 暫停或繼續，可停住同一姿勢比較 |

坦波瞄準的模型形變見 `godot48/elephant.gd`。短毛與耳朵、圍巾擺動見 `fighter.gd`，技能與鏡頭見 `stage.gd`。Godot 版本負責角色和技能演示，沒有回合制對戰。璃璃盾面演出在網頁補丁的 `js/render/look-lab.js`。

## 還原原始碼

以 [beast_fighter 基準](https://github.com/xdxd-lab/beast_fighter/tree/f8ece18d9e2deff994c58bfe020303ce2253d3f4) 為起點。以下命令在乾淨的 beast_fighter 根目錄執行，假設解壓縮後的目錄與倉庫並排。第一種方式在新分支還原兩輪開發。

```bash
git switch -c test/godot48-lab02 f8ece18d9e2deff994c58bfe020303ce2253d3f4
git am ../Beast-Fighter-Lab02/patches/01-visual-lab.patch ../Beast-Fighter-Lab02/patches/02-water-lab.patch
```

如果已在上輪提交 `4606c05661941d6324cd1389f6ef7f346e24d5b0`，只需要第二份補丁。已具備本輪變更時不必再套用。

```bash
git am ../Beast-Fighter-Lab02/patches/02-water-lab.patch
```

兩份補丁已在新工作目錄驗證，可產生與本機提交 `44093619d82fa2e04a148f95eb85b3b554df33f0` 相同的檔案。Git 提交識別碼會受提交者與時間影響。

```bash
npm test
node scripts/build-look-preview.mjs preview02.html
python3 -m http.server 8000 --bind 127.0.0.1
```

使用尚未存在的輸出檔名。伺服器啟動後可開啟 [本機對戰](http://127.0.0.1:8000/?look=toon&pair=water&intro=0&autostart=1)。不用自行裝 Godot 就能執行網頁版。若需重拍角色，把本開發包的 `godot48/source/` 複製至倉庫內的 `lab/godot48/source/`，或按 LOOK-LAB.md 從 [3D_Assets](https://github.com/xdxd-lab/3D_Assets/tree/bf43a81fbc32b1360f96008d98d2c47e1a2fc0f9f7dc61e1e6afb876fde9ed3e/beast_fighter) 準備素材。

## 測試紀錄

- 使用 Godot 4.8.stable.official.6b1d9928d、Chromium 138.0.7204.0、Node.js 24.24.0、Python 3.12.16。Godot 使用 llvmpipe 軟體渲染與無聲音訊驅動，沒有測實體手機。紀錄中的網路介面列舉警告未中止渲染。
- `evidence/node.log` 及 `suite.log` 記錄規則、圖包和七組瀏覽器測試。`water_lab_test.log` 含普通指令、示範、離線、省電、減少動態和中斷測試。`probes.log` 比較三個渲染器及毛量。`pose2.log` 與 `rebake.log` 為原始及乾淨工作目錄的出圖記錄。
- `visibility.log` 比較修正前後的兩次瀏覽器實錄，逐格計算左側角色區域內的紫色像素。修正後 298 格全有角色色彩。這個檢查只針對預設造型及固定鏡位。
- `godot48/parts.json` 提供原始模型路徑及雜湊，`credits/` 保存模型製作紀錄。保留原專案的 LICENSE。
- 可從解壓縮目錄執行 `sha256sum -c SHA256SUMS` 核對開發包。
