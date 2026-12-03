/**
 * KitShun 消防檢查收件箱 — 刪其中一份已上傳紀錄（GAS v1.85）
 *
 * 而家部手機打去嘅公司伺服器係 v1.84，未有刪除。呢段要貼入
 * Apps Script 專案「KitShun App 伺服器」嘅 Code.gs（唔好取代成個檔）。
 * 用現有 Script Properties：TECH_PIN（每次請求已經要）＋ MANAGER_PIN。
 * 唔好喺呢度寫任何 PIN。
 *
 * FAN 一定要重新部署先至生效：
 *   部署 → 管理部署作業 → 鉛筆編輯 → 版本揀「新版本」→ 部署。
 *   網址唔變（kitshun-edge 仍然打去同一條 /exec）。
 *   未部署：App 會見到「未更新到 v1.85」，唔會刪任何紀錄。
 *
 * 貼法：
 * 1. 將 `var VERSION = '1.84'` 改做 `var VERSION = '1.85'`。
 * 2. 喺 handle_ 入面、TECH_PIN 已經核對完、`action === 'list'` 附近加一行：
 *      if (action === 'delete_upload') return deleteUpload_(props, body, cache);
 *    （cache 就係 handle_ 開頭 CacheService.getScriptCache() 嗰個。）
 * 3. 將下面 deleteUpload_ 貼去檔尾。managerGate_、inbox_、folderInRoot_ 沿用現有嗰啲。
 *
 * 行為：主管密碼唔啱 → bad_manager_pin／manager_locked，唔會 setTrashed。
 * 只會把收件箱「消防檢查App提交」入面、id 對應嗰一個資料夾移去垃圾桶。
 * 其他座、同一份嘅其他版本，都唔會郁。
 */
function deleteUpload_(props, body, cache) {
  var gate = managerGate_(props, body && body.manager_pin, true, cache || CacheService.getScriptCache());
  if (gate) return gate;
  var id = String(body && body.id || '');
  if (!/^[a-zA-Z0-9_-]{10,80}$/.test(id)) return { ok: false, error: 'bad_id' };
  var root = inbox_(props);
  if (!root || root.getId() === id) return { ok: false, error: 'not_found' };
  var lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try {
    var folder = folderInRoot_(root, id);
    if (!folder || folder.getId() !== id) return { ok: false, error: 'not_found' };
    folder.setTrashed(true);
    return { ok: true, version: VERSION, id: id, trashed: true };
  } finally {
    try { lock.releaseLock(); } catch (x) {}
  }
}
