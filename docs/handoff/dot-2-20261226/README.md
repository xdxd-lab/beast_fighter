# 萌獸鬥技場｜Dot#2 交接上傳備份資料

2026-12-26（台灣時間）。**這是研發檔案備份，不是遊戲更新。** 正式版、GitHub Pages、Release 附件及正式目錄的 .gitignore 都沒有改。備份整理者是 Dot#2，不代表每個建模部件都出自同一位作者；原始署名和專案權利聲明均照原紀錄。

## 可直接接手的內容

| 要做的事 | 從哪裡開始 |
|---|---|
| 將 Godot 畫風試作重現到網頁 | 從正式基準 `f8ece18d9e2deff994c58bfe020303ce2253d3f4` 開**本機**分支，依序套用 [第一輪補丁](godot48/lab02/patches/01-visual-lab.patch)、[第二輪補丁](godot48/lab02/patches/02-water-lab.patch)。這兩份檔案是實際程式、資產與測試修改，不是工作清單。第一輪研究提交 `4606c056`，第二輪 `44093619` 是原工作目錄的識別碼，不是假定存在的遠端分支。 |
| 用 Godot 4.8 編輯場景 | [第一輪原生工程](godot48/lab01/native-project.zip)／[第二輪原生工程](godot48/lab02/native-project.zip)。解壓，用 Godot 匯入 `godot48/project.godot`；工程含必要模型、舞台、腳本、著色器與素材署名，不必先打開網頁遊戲。 |
| 查看規畫和兩輪進度 | [32 項開發方案 PDF](godot48/Beast-Fighter-32-Plans.pdf)、[第一輪筆記](godot48/lab01/LOOK-LAB.md)、[第二輪筆記](godot48/lab02/LOOK-LAB.md)、兩輪各自的 evidence.zip。原 START-HERE 記的是當時的原始交付包布局，備份位置以本表為準。 |
| 查看效果 | [無聲離線 HTML 試玩](godot48/offline)（先解壓 .gz 再開 .html）與[原始無聲展示影片](godot48/showcase)。試玩衍生檔移除了已發布的內嵌音訊，沒有重複搬整份正式遊戲或歌曲。 |
| 繼續 Blender 製作 | [未在正式主線找到的可編輯 .blend](blender) 和[美術與運鏡驗證資料](visual-development)。含三代技能效果模板、模組拆件、雙角色 LOD 及早期擂台分層。這些是歷史試作，**不取代正式場景**。 |

第一輪試作波洛／糰糰的卡通明暗、描線、短毛、技能光影。第二輪加入坦波、水彈、耳朵與配件回彈、毛量分級、護盾碎裂。先前紀錄：第一輪 58／58、第二輪 62／62 程式測試，每輪 720 場 CPU 對戰；這是原開發紀錄，**並非此次重測**。此次在正式基準受影響的六份原始檔上先後執行兩次 `git apply --check` 並成功套用，並檢查已備份場景與測試資料。沒有因此宣稱實體 Android 效能已驗證。

## 和主線、Release 的區別

- 正式四景的 Blender 母檔、配對 1920×1128 PNG、雪山全員原型，以及倉庫已有的場景交接紀錄：[正式入口](https://github.com/xdxd-lab/beast_fighter/tree/f8ece18d9e2deff994c58bfe020303ce2253d3f4/docs/arena-cinematics)。雪山、雷鼓母檔的原交付 SHA 與開發紀錄一致，主線保留無損重壓版本；不上傳第二份。
- [既有 Release（16 檔）](https://github.com/xdxd-lab/beast_fighter/releases/tag/arena-masters-rev02) 的四張 3840×2256 PNG 正確；3.png 是帶「竹影臺」匾額的 rev01。12 支為已接受的 H.264 yuv420p 交接影片。**Release 中的 12 支並非當時校驗名單內的 12 支 RGB 無損母帶**，不可因檔名近似就宣告位元組完全相同。依擂台母帶不放 Git、現有影片先用的既有約定，本次不把百 MB 無損母帶塞進 Git 或覆蓋 Release。參見 [Release 檔名與 SHA](https://github.com/xdxd-lab/beast_fighter/blob/f8ece18d9e2deff994c58bfe020303ce2253d3f4/docs/arena-cinematics/REV02-RELEASE-FILES.md) 與[無損母帶校驗值](https://github.com/xdxd-lab/beast_fighter/blob/f8ece18d9e2deff994c58bfe020303ce2253d3f4/docs/arena-cinematics/REV02-VALIDATION.md)。
- 七份早期 Blender 檔保留可編輯場景，只將舊工作目錄欄位清為相對路徑並重壓縮；原交付 SHA 與歸檔 SHA 分列。單純位元組不同比不上證明美術不同；玻璃港前置母檔不是新的正式母檔。

[交付來源及排重清單](SOURCE-INVENTORY.tsv) ｜ [備份檔 SHA-256](SHA256SUMS)。在此目錄下執行 `sha256sum -c SHA256SUMS` 即可驗證保存的檔案。雲端暫存路徑、個人私有連結不作為交接依賴。

## 本次額外核對

- 七份存檔已用 Blender 4.3.2 逐份重新開啟；[場景、物件、網格與相機清點](BLENDER-CHECK.json)。這不是重新渲染。
- 四份舊擂台 ZIP 共 24 個檔案逐一核對：12 支 MP4 全部和現有 Release 的各支 SHA-256 相同；8 份 .blend／.png 已在正式樹或有明載的無損重壓等價檔。另保存四份首輪文字紀錄。[逐檔比對](arena-audit/FOUR-ARCHIVES.tsv)。
- 另有 [12 支 RGB 無損片的原始檔名與大小](arena-audit/UNPUBLISHED-LOSSLESS.tsv)，共 1,847,379,718 bytes。它們不在這個 Git 備份中，不能以現有 Release 小檔取代其校驗。
