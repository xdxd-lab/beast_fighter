# Dot#2 交接備份｜未採用的竹影 REV02 4K 母圖（完整原位元）
  
2026-12-26，台灣時間。此圖是當時製作但**未採用的無字牌匾**母圖，供未來研究與交接保管，**不是遊戲正在使用的圖**。正式 `3.png` 有牌匾文字，及既有運鏡版本，全部保持不變。無損影片原檔亦未加進 Git。
  
為便於可靠備份，14,446,784 bytes 的原 PNG 按原順序切成七個未重新編碼的二進位分片；下列雜湊均從原完整檔直接計算，GitHub 存入的 blob SHA 已逐一核對。拆分只改容器，不改圖像內容。

| 檔案 | bytes | SHA-256 |
|---|---:|---|
| [bamboo-theater-stage-3840.png.part01](./bamboo-theater-stage-3840.png.part01) | 2400000 | `9111d76600944e3dad146f9778b502a9721d0fd48804a43cbbad2343ea1972e5` |
| [bamboo-theater-stage-3840.png.part02](./bamboo-theater-stage-3840.png.part02) | 2400000 | `7d9e120ded437d29354dccedaa517d3fe5b1ded6e909a261ee8e6aab45d0b24b` |
| [bamboo-theater-stage-3840.png.part03](./bamboo-theater-stage-3840.png.part03) | 2400000 | `d111e9224de1fdee76316b07a47b6123305a52a129ce15e5f5a2c0b3c0f81a12` |
| [bamboo-theater-stage-3840.png.part04](./bamboo-theater-stage-3840.png.part04) | 2400000 | `8fb70687cbdc299ea0099afc28f5e681e1030c66b826a8ab89f83063ed8ff521` |
| [bamboo-theater-stage-3840.png.part05](./bamboo-theater-stage-3840.png.part05) | 2400000 | `54f8388ba22a13d402f4304ce1312f274de14cd99c9ccec40617fe42bb792140` |
| [bamboo-theater-stage-3840.png.part06](./bamboo-theater-stage-3840.png.part06) | 2400000 | `5ff12ed9fdb0b7010840efcc6f298251d24196cd19d683398b576149b27ee3be` |
| [bamboo-theater-stage-3840.png.part07](./bamboo-theater-stage-3840.png.part07) | 46784 | `3bb9358107191d530f83fe9f47f7fd0014851268a94d57924c445d339b25603c` |

### 復原

將此資料夾七個分片完整下載到同一資料夾（用原始檔案方式下載，不能存取網頁內容代替），在該資料夾執行：

```sh
cat bamboo-theater-stage-3840.png.part01 bamboo-theater-stage-3840.png.part02 bamboo-theater-stage-3840.png.part03 bamboo-theater-stage-3840.png.part04 bamboo-theater-stage-3840.png.part05 bamboo-theater-stage-3840.png.part06 bamboo-theater-stage-3840.png.part07 > bamboo-theater-stage-3840.png
wc -c bamboo-theater-stage-3840.png
shasum -a 256 bamboo-theater-stage-3840.png
```

完整檔應為：

- 名稱：`bamboo-theater-stage-3840.png`
- 規格：3840 × 2256，RGB PNG，14,446,784 bytes
- SHA-256：`93ee9ef574f9e7081794a0ec6bbefd63238a44b0ea6f7175b0a53da5cb18a4b4`
- Git blob SHA-1（如用 `git hash-object`）：`3a96346135df828c87785aa8871cd72ce373a7ec`

[正式 Release 與先前 12 支無損影片的差異、復原索引](../../REV02-RECOVERY-2026-12-26.md)。不要將這張未採用圖替換正式圖或匯入遊戲，除非另有設計決策。
