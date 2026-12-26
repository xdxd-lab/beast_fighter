# Dot#2 交接備份｜四場景無損母帶回收清單

日期：2026-12-26 晚（台灣時間）｜**母帶內容核驗 12/12；此文件不是影音檔的託管位置。**

這次從原始交付檔完整取回四景各三支 MP4，重新計算全檔 SHA-256 與 byte 數，12 支都符合[原母帶指紋表](./UNPUBLISHED-LOSSLESS.tsv)，總共 **1,847,379,718 bytes**。逐支使用 ffprobe 讀到 H.264、RGB 平面格式 `gbrp`、1920×1128、54 幀。前次手冊最後一欄是當時的歷史狀態；雪山三支與雷鼓台斜景如今也都通過。此處的 RGB 無損母帶身分是依原交付檔的 SHA-256 確認，不是只憑編碼器名稱或肉眼觀察。

| 原檔名（維持不變） | bytes | 完整 SHA-256 |
|---|---:|---|
| `bamboo-theater-aerial.mp4` | 173382719 | `0db62031d93ab74e494ff33508717c3e3496f6c7f8157443a37d23a302b4f53d` |
| `bamboo-theater-diagonal.mp4` | 157968240 | `1819179ae2757192f3752f45d34a68762ab9b25a24de5bdaff1bcac9d821d843` |
| `bamboo-theater-original.mp4` | 123718696 | `ee6d9045e03358b9906c4f6d11c1af7243c40976f2fb5772f2409fc6b53737e1` |
| `snow-arena-aerial.mp4` | 182417809 | `53d337ac004f7801321e974eacbe9e57e2b434b70c1febd1b5c5953b455dfd4c` |
| `snow-arena-diagonal.mp4` | 164753080 | `200d68c03ddd44a5e80e8da3b88991c39a9e251d780b54db275aefc0a185e26a` |
| `snow-arena-original.mp4` | 143383897 | `53de0a68d4a6a3d17ce24cef66a006ef9ccac6b7faa3be366c28930ce3d57c2d` |
| `thunder-terrace-aerial.mp4` | 186806768 | `85a5d52af6a4992f57d421694ce1eb09b8e7adfd405be5b22b6c66a795b1c673` |
| `thunder-terrace-diagonal.mp4` | 170952391 | `8c6f21b1c165cca6e0c6b5e922dcb68a19fe0d7efe1bc5ca8bc6b71274e98caf` |
| `thunder-terrace-original.mp4` | 152009003 | `094e8cbee0052b9066e587404dce1112369615157e0da6b88213381d0f4e706c` |
| `tide-harbor-aerial.mp4` | 161573929 | `3cfdd011331bebbf5304e3f75d7180c4010a0289b7451f86d5641313620bff70` |
| `tide-harbor-diagonal.mp4` | 128530588 | `75516baed171a79ca8b248e34d83ac0c353496e0aec10dd841df156b4c8f927e` |
| `tide-harbor-original.mp4` | 101882598 | `59e357fe1e8134836794e2ffb19eb483e53fd5a77aa9c1cf22cb77d334972c9c` |

## 如何區分已發布的版本

[arena-masters-rev02](https://github.com/xdxd-lab/beast_fighter/releases/tag/arena-masters-rev02) 保留 12 支數字命名的可播放 MP4 與 4 張 PNG。今晚以 GitHub Release 資產的大小及 SHA-256 交叉核對，**上述 12 支無損原檔沒有任何一支與那批已發布 MP4 逐位元相同**。請勿把原檔改成數字檔名來覆蓋既有附件；兩組用途不同。現行竹影 `3.png` 為使用者選用、有牌匾文字的 4K 版，SHA-256 `32353a9cf9aeec4026303319d0f80abd437fa60bb0a06b722b95116e7efe9ba1`；不要拿 REV02 無字母圖覆蓋它。

### 未採用的無字竹影母圖（不覆蓋正式圖）

同輪也從原交付處完整取回 `bamboo-theater-stage-3840.png`：14,446,784 bytes、3840×2256、RGB PNG，SHA-256 `93ee9ef574f9e7081794a0ec6bbefd63238a44b0ea6f7175b0a53da5cb18a4b4`，與[REV02 原始驗證清單](../../../arena-cinematics/REV02-VALIDATION.md)一致。它屬 REV02 無字版，不是數字檔 `3.png`，已在 [獨立未採用參考圖目錄](./unadopted-reference/bamboo-theater-rev02/README.md) 實際保管完整 PNG 原位元的七個分片，可逐片核對後無損還原原檔。其餘三座擂台目前的 4K PNG 已在既有 Release。

## 復原與獨立備份

1. 從先前交付的 12 支原檔或同帳戶可讀的檔案庫，以表內完整英文檔名逐一找回。若換帳戶，不要把檔案庫紀錄當作可跨帳戶的備份。比對完整位元數，不截斷、不轉碼。
2. 以 `shasum -a 256 FILE`（macOS）或 `sha256sum FILE`（Linux）對照表格。大小或指紋不符即分開保留，不覆寫。將影片放在同一資料夾時，也可從原指紋表產生一次性核對清單：`awk -F '\t' 'NR>1 {print $3 "  " $1}' UNPUBLISHED-LOSSLESS.tsv > SHA256SUMS`，再於該資料夾執行 `shasum -a 256 -c SHA256SUMS`。
3. 有 Release 上傳權限時，建議另建標為 **pre-release** 的無損母帶保管版，例如 `arena-masters-rev02-rgb-lossless`。這是建議的新標籤，**不是已發布的連結**。保留本頁的英文檔名，不加進 Git、不同步到遊戲 main。
4. 上傳後重新列出全部資產，逐一比對相同檔名、bytes 及 SHA-256；有缺件就保留清單與缺口，不將其標成完整備份。若服務沒有提供 digest，則下載該檔重新計算。

這輪已備份未採用的無字圖本體、驗證十二支影片與文件交接；**十二支無損影片本體沒有上傳 GitHub Release 或 Git 歷史**，也沒有替換既有 Release、改動正式遊戲或 .gitignore。
