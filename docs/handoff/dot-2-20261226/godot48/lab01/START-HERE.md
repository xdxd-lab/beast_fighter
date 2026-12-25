# 萌獸鬥技場｜視覺試作開發包

基準 v10.7.0 · Godot 4.8 stable · 2026-12-23

## 開啟 3D 場景

1. 完整解壓縮，讓 Godot 能在專案目錄寫入匯入快取。用 Godot 4.8 匯入 `godot48/project.godot`，等素材匯入完成後按 F5。已附七個原始 GLB 部件和竹影底圖，不用另抓素材庫。
2. 按空白鍵停住動作，按 Z 近看波洛、X 近看糰糰。再按一次相同的近景鍵即可回全景。C 切換卡通光影及描線，F 切換短毛。以上五項也能按畫面底部按鈕操作。
3. 建議先看波洛的耳根與手掌，再回全景觀察火球飛過時糰糰臉上的暖色。預設採 Mobile 渲染器。中文按鈕使用作業系統字型，建議安裝思源黑體或 Noto Sans CJK TC。

這是獨立的即時 3D 演出循環。角色由程式組合，執行後才會顯示。頭身與動作使用節點，短毛使用靜態三角面。目前沒有蒙皮、動態毛髮物理或第二套對戰規則。角色與技能分別見 `fighter.gd` 和 `stage.gd`，材質見 `shaders/`。

## 還原網頁測試分支

若只要玩，直接用瀏覽器開啟另附的 Beast-Fighter-Toon.html。若要修改專案，將本資料夾與乾淨的 beast_fighter 倉庫並排。以下命令在 beast_fighter 根目錄執行，會建立新的本機分支。已經有本次提交時不用再套一次。

```bash
git switch -c test/godot48-visual-lab f8ece18d9e2deff994c58bfe020303ce2253d3f4
git apply --check ../Beast-Fighter-Lab/visual-lab.patch
git apply ../Beast-Fighter-Lab/visual-lab.patch
npm test
python3 -m http.server 8000 --bind 127.0.0.1
```

開啟 [本機對戰](http://127.0.0.1:8000/?look=toon&intro=0&autostart=1)，可在同一場切換原版和卡通短毛。一般網址維持原畫風。試作只更新波洛、糰糰，沒有變更出手順序、傷害或回合邏輯。測試採 Node.js 24 及 Python 3.12。另開終端機從同一根目錄執行 `node scripts/build-look-preview.mjs preview.html` 可重新產生離線試玩檔，請用尚未存在的輸出檔名。

## 重新出圖與來源

- [LOOK-LAB.md](LOOK-LAB.md) 列出 32 項方案、測試結果和批次出圖指令。該文件的相對路徑以套用補丁後的 beast_fighter 為準。
- 補丁已包含網頁用的預渲染圖包。要在儲存庫裡重製圖包，可把本開發包的 `godot48/source/` 複製到倉庫的 `lab/godot48/source/`，或照文件從 3D_Assets 準備素材，兩種方式擇一。
- [網頁基準](https://github.com/xdxd-lab/beast_fighter/tree/f8ece18d9e2deff994c58bfe020303ce2253d3f4) 取用月下竹影戲臺底圖。本機提交為 `4606c05661941d6324cd1389f6ef7f346e24d5b0`。
- [部件來源](https://github.com/xdxd-lab/3D_Assets/tree/bf43a81fbc32b1360f96008d98d2c47e1a2fc0f9f7dc61e1e6afb876fde9ed3e/beast_fighter) 的原始路徑和 SHA-256 記在 `godot48/parts.json`，製作紀錄在 `credits/`。原倉庫權利聲明保留於 `LICENSE`。
- `evidence/` 保存三個渲染器、瀏覽器、回合一致性和重建測試的輸出。這些是雲端環境的記錄。尚未測實體 Android 手機、長時溫度或聽感。
- 在解壓後的本目錄以 `sha256sum -c SHA256SUMS` 可核對所有交付檔案。
