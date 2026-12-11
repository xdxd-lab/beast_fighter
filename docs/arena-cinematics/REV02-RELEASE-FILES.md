# 萌獸鬥技場｜REV02 Release 檔名對照

2026-12-12（台灣時間）。[GitHub Release：四景母帶 REV02](https://github.com/xdxd-lab/beast_fighter/releases/tag/arena-masters-rev02) 目前有 4 張 PNG、12 支 MP4（四景各三條運鏡）。舊的 `1-0.png` 至 `4-0.png` 已自 Release 移除。

## 四座擂台

| 場景 | 4K 母圖：上傳名 ← 原名 | 原路徑參考 | 俯視下降 | 斜上方回正 |
|---|---|---|---|---|
| 雪山擂台 | [`1.png`](https://github.com/xdxd-lab/beast_fighter/releases/download/arena-masters-rev02/1.png) ← `snow-arena-stage-3840.png` | [`1-1.mp4`](https://github.com/xdxd-lab/beast_fighter/releases/download/arena-masters-rev02/1-1.mp4) ← `snow-arena-original.mp4` | [`1-2.mp4`](https://github.com/xdxd-lab/beast_fighter/releases/download/arena-masters-rev02/1-2.mp4) ← `snow-arena-aerial.mp4` | [`1-3.mp4`](https://github.com/xdxd-lab/beast_fighter/releases/download/arena-masters-rev02/1-3.mp4) ← `snow-arena-diagonal.mp4` |
| 潮汐玻璃港 | [`2.png`](https://github.com/xdxd-lab/beast_fighter/releases/download/arena-masters-rev02/2.png) ← `tide-harbor-stage-3840.png` | [`2-1.mp4`](https://github.com/xdxd-lab/beast_fighter/releases/download/arena-masters-rev02/2-1.mp4) ← `tide-harbor-original.mp4` | [`2-2.mp4`](https://github.com/xdxd-lab/beast_fighter/releases/download/arena-masters-rev02/2-2.mp4) ← `tide-harbor-aerial.mp4` | [`2-3.mp4`](https://github.com/xdxd-lab/beast_fighter/releases/download/arena-masters-rev02/2-3.mp4) ← `tide-harbor-diagonal.mp4` |
| 月下竹影戲臺 | [`3.png`](https://github.com/xdxd-lab/beast_fighter/releases/download/arena-masters-rev02/3.png) ← `bamboo-theater-stage-3840.png` | [`3-1.mp4`](https://github.com/xdxd-lab/beast_fighter/releases/download/arena-masters-rev02/3-1.mp4) ← `bamboo-theater-original.mp4` | [`3-2.mp4`](https://github.com/xdxd-lab/beast_fighter/releases/download/arena-masters-rev02/3-2.mp4) ← `bamboo-theater-aerial.mp4` | [`3-3.mp4`](https://github.com/xdxd-lab/beast_fighter/releases/download/arena-masters-rev02/3-3.mp4) ← `bamboo-theater-diagonal.mp4` |
| 雲階雷鼓台 | [`4.png`](https://github.com/xdxd-lab/beast_fighter/releases/download/arena-masters-rev02/4.png) ← `thunder-terrace-stage-3840.png` | [`4-1.mp4`](https://github.com/xdxd-lab/beast_fighter/releases/download/arena-masters-rev02/4-1.mp4) ← `thunder-terrace-original.mp4` | [`4-2.mp4`](https://github.com/xdxd-lab/beast_fighter/releases/download/arena-masters-rev02/4-2.mp4) ← `thunder-terrace-aerial.mp4` | [`4-3.mp4`](https://github.com/xdxd-lab/beast_fighter/releases/download/arena-masters-rev02/4-3.mp4) ← `thunder-terrace-diagonal.mp4` |

- **PNG：**四張都是 3840×2256，Release 回報的 SHA-256 與[原始校驗紀錄](REV02-VALIDATION.md)完全一致。儲存庫內原有的 1920×1128 配對底圖不受影響。
- **MP4：**依場景與上傳編號列出預期對應；版本與編碼尚未實際播放確認。依目前決定，開發整合先使用 Release 現有影片，不急著重傳。這批約 7.6–19.6 MB／支，並非與 12 支無損母帶位元相同的備份；造成差異的原因未確認，不以容量或檔名判定可播放性。網頁接入時先核對各支運鏡、畫面裁切及片尾能否平順接回配對底圖。原始無損校驗紀錄不變，正式遊戲未更動。

## Release 目前附件 SHA-256

以下是 GitHub 回報的現有附件雜湊，不是原始無損母帶的雜湊清單。

```text
7086950590de845b7357b6140df99b2a9d18e61977c33de9457f5940bd961d97  1.png
32713612a0272010205541ca1cc68b8495f33d9890799a34a72e7a726fec6ce5  1-1.mp4
0a660986823ac666f4213c4a22e255e68d392599ba73ec22e7d6500512805f71  1-2.mp4
05a93dfb0a6623a1f21ba68dcd69db2be2c5fc4c3ffd8a33291d622018b7efbd  1-3.mp4
5c33d84621db85c4300b079500aa6de05319a97ab7cbd1555dc6203acf47dd3b  2.png
b4c253aa4078c620588f1ab6e9f1423d266def97a42ad89f84bca51f56edb523  2-1.mp4
f709107af2b0aa73ef203e82eb446b55ffad4273e3e88f857a0549454b003d3e  2-2.mp4
82424df0a022798eb849bcb6bd900c35d1a80a1607edc484173bd67eea3156d4  2-3.mp4
93ee9ef574f9e7081794a0ec6bbefd63238a44b0ea6f7175b0a53da5cb18a4b4  3.png
81f1b576449c280bb1b1b533c2c45482b3a8712a4ecd46fa0c1d649db54cdc01  3-1.mp4
537848ce31a2d284f5c7a1115728326cfa9d9a7e680155eb44c587d72dbd2cad  3-2.mp4
fc29ff3c913c2515d50996840f23a547a1f90e097d36144fa7e9d9de1c1563dd  3-3.mp4
a0e2b50a966996fdf4ca56502a202da0bd6365b08bca79d781191808735f9101  4.png
c380ad3b0b0a879708db731cce1b93c859601c2b81d50945c9af0e7b4d3e6e43  4-1.mp4
c7f429b58ec49a8ebf69a12865bec0b2a62c674f409c77f6809b128ecc348c1f  4-2.mp4
17dffe36d344961bd3bd15cac6a8ed07c5093b33ccc40796963ccd034e004d97  4-3.mp4
```
