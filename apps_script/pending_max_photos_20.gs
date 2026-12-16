/**
 * KitShun「待處理工作」確認完成 — 相片上限 6 → 20（未部署）
 *
 * 成個 Apps Script 專案「KitShun App 伺服器」唔喺呢個 repo。
 * 呢度只有要改嘅位。唔好用呢個檔取代 Code.gs，亦未有重新部署。
 *
 * 對應 App v0.6.594：index.html 嘅 PW_CF_MAX 已經係 20。
 * 只改 App 唔夠：而家線上伺服器仍然係 PENDING_MAX_PHOTOS = 6，
 * 多過 6 張會回 error 'pending_bad_photo'。
 * App 見到呢個碼會顯示：
 *   相片有問題（只收 JPEG／PNG，每張 8MB 以下，最多 20 張）。
 *
 * FAN 要生效先至重新部署（呢個 PR 唔做）：
 *   部署 → 管理部署作業 → 鉛筆編輯 → 版本揀「新版本」→ 部署。
 *   網址唔變（kitshun-edge 仍然打去同一條 /exec）。
 *
 * 改法（pending_confirm 收相嗰段）：
 *
 *   - var PENDING_MAX_PHOTOS = 6;
 *   + var PENDING_MAX_PHOTOS = 20;
 *
 * 如果個數係寫死喺檢查而唔係用常數，同一段改做 20，錯誤碼保持 pending_bad_photo：
 *
 *   if (!photosOk_(photos)) return { ok: false, error: 'pending_bad_photo' };
 *
 * 唔改：
 *   - 只收 JPEG／PNG
 *   - 每張 8MB 以下
 *   - 0 張仍然要 no_photo:true（「冇相，直接提交」）先收
 *   - 其他上限：滅火筒 8、單據報銷 20、年檢草稿 15、checklist 提交 80
 *
 * 搜尋：PENDING_MAX_PHOTOS、pending_bad_photo、pending_confirm。
 * 只改待處理工作確認完成呢個檢查。
 */
