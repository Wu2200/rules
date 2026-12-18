(() => {
  const POLYFILL_URL = "https://raw.githubusercontent.com/Wu2200/simple/main/Scripts/compat_polyfill.js";
  const CACHE_CODE_KEY = "gh_ios16_compat_polyfill_code_v1";
  const CACHE_TIME_KEY = "gh_ios16_compat_polyfill_time_v1";

  let cacheMinutes = 360;
  let debug = false;

  if (typeof $argument === "object" && $argument !== null) {
    if ($argument.cacheMinutes !== undefined && $argument.cacheMinutes !== "") {
      const n = Number($argument.cacheMinutes);
      if (!isNaN(n) && n >= 0) cacheMinutes = n;
    }
    if ($argument.debug !== undefined) {
      debug = $argument.debug === true || $argument.debug === "true" || $argument.debug === "1";
    }
  } else if (typeof $argument === "string" && $argument.trim() && !$argument.includes("{{{")) {
    try {
      const parsed = JSON.parse($argument);
      if (parsed.cacheMinutes !== undefined && parsed.cacheMinutes !== "") {
        const n = Number(parsed.cacheMinutes);
        if (!isNaN(n) && n >= 0) cacheMinutes = n;
      }
      if (parsed.debug !== undefined) {
        debug = parsed.debug === true || parsed.debug === "true" || parsed.debug === "1";
      }
    } catch (_) {}
  }

  const isLoon = typeof $httpClient !== "undefined" && typeof $persistentStore !== "undefined";
  const isQX = typeof $task !== "undefined" && typeof $prefs !== "undefined";

  function log(msg) {
    if (debug) console.log(`[GH-iOS16-Compat] ${msg}`);
  }

  function readStore(key) {
    try {
      if (isLoon) return $persistentStore.read(key) || "";
      if (isQX) return $prefs.valueForKey(key) || "";
    } catch (_) {}
    return "";
  }

  function writeStore(key, val) {
    try {
      if (isLoon) return $persistentStore.write(String(val), key);
      if (isQX) return $prefs.setValueForKey(String(val), key);
    } catch (_) {}
    return false;
  }

  const resp = typeof $response !== "undefined" ? $response : null;
  if (!resp || typeof resp.body !== "string" || !resp.body) {
    $done({});
    return;
  }

  const rawHeaders = resp.headers || {};
  let contentType = "";
  for (const k of Object.keys(rawHeaders)) {
    if (k.toLowerCase() === "content-type") {
      contentType = String(rawHeaders[k] || "").toLowerCase();
      break;
    }
  }

  if (contentType.indexOf("text/html") === -1) {
    $done({});
    return;
  }

  const body = resp.body;
  if (!/<head[^>]*>/i.test(body) || body.indexOf("__simple_compat_polyfilled__") !== -1) {
    $done({});
    return;
  }

  function isValidPolyfill(code) {
    if (typeof code !== "string") return false;
    const trimmed = code.trim();
    if (!trimmed || trimmed.charAt(0) === "<") return false;
    return trimmed.indexOf("__simple_compat_polyfilled__") !== -1;
  }

  function finishWithCode(code) {
    if (!isValidPolyfill(code)) {
      log("无效补丁内容，跳过注入");
      $done({});
      return;
    }
    const safeCode = code.replace(/<\/script/gi, "<\\/script");
    const tag = `<script id="__gh_ios16_compat__">${safeCode}</script>`;
    const patchedBody = body.replace(/<head[^>]*>/i, (match) => match + tag);

    if (isLoon) {
      const headers = Object.assign({}, rawHeaders);
      for (const k of Object.keys(headers)) {
        const lower = k.toLowerCase();
        if (
          lower === "content-security-policy" ||
          lower === "content-security-policy-report-only" ||
          lower === "content-length"
        ) {
          delete headers[k];
        }
      }
      log("已注入兼容补丁 (Loon)");
      $done({ headers, body: patchedBody });
    } else {
      log("已注入兼容补丁 (QX)");
      $done({ body: patchedBody });
    }
  }

  const cachedCode = readStore(CACHE_CODE_KEY);
  const cachedTime = Number(readStore(CACHE_TIME_KEY) || "0");
  const now = Date.now();
  const ttlMs = cacheMinutes * 60 * 1000;

  if (ttlMs > 0 && isValidPolyfill(cachedCode) && cachedTime > 0 && now - cachedTime < ttlMs) {
    log("命中本地缓存补丁");
    finishWithCode(cachedCode);
    return;
  }

  function fetchRemote(cb) {
    if (isLoon) {
      $httpClient.get({ url: POLYFILL_URL }, (err, r, data) => {
        const st = r ? (r.status || r.statusCode || 0) : 0;
        if (err || st < 200 || st >= 300 || !isValidPolyfill(data)) {
          cb(null, err ? String(err) : `HTTP ${st}`);
          return;
        }
        cb(data, null);
      });
    } else if (isQX) {
      $task.fetch({ url: POLYFILL_URL, method: "GET" }).then(
        (r) => {
          const code = r && typeof r.body === "string" ? r.body : "";
          const st = r ? r.statusCode : 0;
          if (st < 200 || st >= 300 || !isValidPolyfill(code)) {
            cb(null, `HTTP ${st}`);
            return;
          }
          cb(code, null);
        },
        (err) => cb(null, String(err))
      );
    } else {
      cb(null, "unsupported runtime");
    }
  }

  fetchRemote((remoteCode, errMsg) => {
    if (remoteCode) {
      writeStore(CACHE_CODE_KEY, remoteCode);
      writeStore(CACHE_TIME_KEY, String(Date.now()));
      log("远程拉取并更新缓存成功");
      finishWithCode(remoteCode);
    } else if (isValidPolyfill(cachedCode)) {
      log(`远程拉取失败 (${errMsg})，回退旧缓存`);
      finishWithCode(cachedCode);
    } else {
      log(`远程拉取失败且无可用缓存 (${errMsg})`);
      $done({});
    }
  });
})();
