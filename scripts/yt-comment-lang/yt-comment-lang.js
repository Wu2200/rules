(() => {
  const DEFAULT_LANG = "zh-CN";
  let targetLang = DEFAULT_LANG;
  let debug = false;

  if (typeof $argument === "object" && $argument !== null) {
    if ($argument.targetLang) targetLang = String($argument.targetLang).trim();
    if ($argument.debug !== undefined) debug = Boolean($argument.debug);
  } else if (typeof $argument === "string" && $argument.trim() && !$argument.includes("{{{")) {
    try {
      const parsed = JSON.parse($argument);
      if (parsed.targetLang) targetLang = String(parsed.targetLang).trim();
      if (parsed.debug !== undefined) debug = Boolean(parsed.debug);
    } catch (_) {
      targetLang = $argument.trim();
    }
  }

  function log(msg) {
    if (debug) console.log(`[YT-Comment-Lang] ${msg}`);
  }

  function encodeUtf8(str) {
    const out = [];
    for (let i = 0; i < str.length; i++) {
      let c = str.charCodeAt(i);
      if (c < 0x80) {
        out.push(c);
      } else if (c < 0x800) {
        out.push(0xc0 | (c >> 6), 0x80 | (c & 0x3f));
      } else if (c >= 0xd800 && c <= 0xdbff && i + 1 < str.length) {
        const next = str.charCodeAt(i + 1);
        if (next >= 0xdc00 && next <= 0xdfff) {
          c = 0x10000 + (((c & 0x3ff) << 10) | (next & 0x3ff));
          out.push(
            0xf0 | (c >> 18),
            0x80 | ((c >> 12) & 0x3f),
            0x80 | ((c >> 6) & 0x3f),
            0x80 | (c & 0x3f)
          );
          i++;
          continue;
        }
        out.push(0xe0 | (c >> 12), 0x80 | ((c >> 6) & 0x3f), 0x80 | (c & 0x3f));
      } else {
        out.push(0xe0 | (c >> 12), 0x80 | ((c >> 6) & 0x3f), 0x80 | (c & 0x3f));
      }
    }
    return new Uint8Array(out);
  }

  function decodeUtf8(bytes) {
    let out = "";
    let i = 0;
    while (i < bytes.length) {
      const b0 = bytes[i++];
      if (b0 < 0x80) {
        out += String.fromCharCode(b0);
      } else if ((b0 & 0xe0) === 0xc0 && i < bytes.length) {
        const b1 = bytes[i++];
        out += String.fromCharCode(((b0 & 0x1f) << 6) | (b1 & 0x3f));
      } else if ((b0 & 0xf0) === 0xe0 && i + 1 < bytes.length) {
        const b1 = bytes[i++];
        const b2 = bytes[i++];
        out += String.fromCharCode(((b0 & 0x0f) << 12) | ((b1 & 0x3f) << 6) | (b2 & 0x3f));
      } else if ((b0 & 0xf8) === 0xf0 && i + 2 < bytes.length) {
        const b1 = bytes[i++];
        const b2 = bytes[i++];
        const b3 = bytes[i++];
        let cp = ((b0 & 0x07) << 18) | ((b1 & 0x3f) << 12) | ((b2 & 0x3f) << 6) | (b3 & 0x3f);
        cp -= 0x10000;
        out += String.fromCharCode(0xd800 + (cp >> 10), 0xdc00 + (cp & 0x3ff));
      } else {
        out += "\ufffd";
      }
    }
    return out;
  }

  function decodeBase64(str) {
    let s = str.replace(/-/g, "+").replace(/_/g, "/");
    if (!/^[A-Za-z0-9+/]*={0,2}$/.test(s) || s.length === 0 || s.length % 4 === 1) return null;
    while (s.length % 4 !== 0) s += "=";
    const table = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/";
    let pad = 0;
    if (s.endsWith("==")) pad = 2;
    else if (s.endsWith("=")) pad = 1;
    const out = new Uint8Array((s.length / 4) * 3 - pad);
    let j = 0;
    for (let i = 0; i < s.length; i += 4) {
      const a = table.indexOf(s[i]);
      const b = table.indexOf(s[i + 1]);
      const c = s[i + 2] === "=" ? 0 : table.indexOf(s[i + 2]);
      const d = s[i + 3] === "=" ? 0 : table.indexOf(s[i + 3]);
      const n = (a << 18) | (b << 12) | (c << 6) | d;
      out[j++] = (n >> 16) & 0xff;
      if (s[i + 2] !== "=") out[j++] = (n >> 8) & 0xff;
      if (s[i + 3] !== "=") out[j++] = n & 0xff;
    }
    return out;
  }

  function encodeBase64(bytes, urlSafe, withPadding) {
    const table = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/";
    let out = "";
    for (let i = 0; i < bytes.length; i += 3) {
      const b0 = bytes[i];
      const has1 = i + 1 < bytes.length;
      const has2 = i + 2 < bytes.length;
      const b1 = has1 ? bytes[i + 1] : 0;
      const b2 = has2 ? bytes[i + 2] : 0;
      const n = (b0 << 16) | (b1 << 8) | b2;
      out += table[(n >> 18) & 63];
      out += table[(n >> 12) & 63];
      out += has1 ? table[(n >> 6) & 63] : (withPadding ? "=" : "");
      out += has2 ? table[n & 63] : (withPadding ? "=" : "");
    }
    if (urlSafe) out = out.replace(/\+/g, "-").replace(/\//g, "_");
    return out;
  }

  function readVarint(buf, pos) {
    let val = 0;
    let mul = 1;
    for (let count = 0; count < 10 && pos < buf.length; count++) {
      const b = buf[pos++];
      val += (b & 0x7f) * mul;
      if ((b & 0x80) === 0) return [val, pos];
      mul *= 128;
    }
    return null;
  }

  function writeVarint(val) {
    const out = [];
    while (val >= 128) {
      out.push((val % 128) | 0x80);
      val = Math.floor(val / 128);
    }
    out.push(val);
    return new Uint8Array(out);
  }

  function concatBytes(chunks) {
    let total = 0;
    for (const c of chunks) total += c.length;
    const out = new Uint8Array(total);
    let offset = 0;
    for (const c of chunks) {
      out.set(c, offset);
      offset += c.length;
    }
    return out;
  }

  function encodeBytesField(fieldNo, payload) {
    return concatBytes([writeVarint(fieldNo * 8 + 2), writeVarint(payload.length), payload]);
  }

  function parseProto(buf) {
    const fields = [];
    let pos = 0;
    while (pos < buf.length) {
      const rawStart = pos;
      const tagRes = readVarint(buf, pos);
      if (!tagRes) return null;
      const tag = tagRes[0];
      pos = tagRes[1];
      const no = Math.floor(tag / 8);
      const wire = tag % 8;
      if (no <= 0) return null;
      let val = null;
      let data = null;
      if (wire === 0) {
        const vRes = readVarint(buf, pos);
        if (!vRes) return null;
        val = vRes[0];
        pos = vRes[1];
      } else if (wire === 1) {
        if (pos + 8 > buf.length) return null;
        pos += 8;
      } else if (wire === 2) {
        const lenRes = readVarint(buf, pos);
        if (!lenRes) return null;
        const len = lenRes[0];
        pos = lenRes[1];
        if (len < 0 || pos + len > buf.length) return null;
        data = buf.subarray(pos, pos + len);
        pos += len;
      } else if (wire === 5) {
        if (pos + 4 > buf.length) return null;
        pos += 4;
      } else {
        return null;
      }
      fields.push({ no, wire, val, data, raw: buf.subarray(rawStart, pos) });
    }
    return fields;
  }

  function isPrintableAscii(bytes) {
    if (bytes.length < 8) return false;
    for (let i = 0; i < bytes.length; i++) {
      if (bytes[i] < 0x20 || bytes[i] > 0x7e) return false;
    }
    return true;
  }

  function rewriteTranslateActionToken(tokenStr) {
    if (typeof tokenStr !== "string" || tokenStr.length < 8) return null;
    const hasPercent = /%[0-9A-Fa-f]{2}/.test(tokenStr);
    let raw = tokenStr;
    if (hasPercent) {
      try {
        raw = decodeURIComponent(tokenStr);
      } catch (_) {
        return null;
      }
    }
    const isUrlSafe = raw.includes("-") || raw.includes("_");
    const hasPadding = raw.includes("=");
    const bytes = decodeBase64(raw);
    if (!bytes) return null;

    const topFields = parseProto(bytes);
    if (!topFields) return null;

    const isTranslate = topFields.some((f) => f.no === 1 && f.wire === 0 && f.val === 22);
    if (!isTranslate) return null;

    const f31 = topFields.find((f) => f.no === 31 && f.wire === 2);
    if (!f31) return null;

    const subFields = parseProto(f31.data);
    if (!subFields) return null;

    const existingF4 = subFields.find((f) => f.no === 4 && f.wire === 2);
    if (existingF4) {
      const oldLang = decodeUtf8(existingF4.data);
      log(`detected translate action, original targetLang=${oldLang}`);
      if (oldLang === targetLang) return null;
    } else {
      log("detected translate action without f4, injecting targetLang");
    }

    const langBytes = encodeUtf8(targetLang);
    const subChunks = [];
    let replacedF4 = false;
    for (const sf of subFields) {
      if (sf.no === 4 && sf.wire === 2) {
        subChunks.push(encodeBytesField(4, langBytes));
        replacedF4 = true;
      } else {
        subChunks.push(sf.raw);
      }
    }
    if (!replacedF4) subChunks.push(encodeBytesField(4, langBytes));
    const newF31 = concatBytes(subChunks);

    const topChunks = [];
    for (const tf of topFields) {
      if (tf.no === 31 && tf.wire === 2) {
        topChunks.push(encodeBytesField(31, newF31));
      } else {
        topChunks.push(tf.raw);
      }
    }
    const newBytes = concatBytes(topChunks);
    const encoded = encodeBase64(newBytes, isUrlSafe, hasPadding);
    return hasPercent ? encodeURIComponent(encoded) : encoded;
  }

  function tryRewriteJson(text) {
    let json;
    try {
      json = JSON.parse(text);
    } catch (_) {
      return null;
    }
    if (!json || !Array.isArray(json.actions)) return null;
    let changed = false;
    for (let i = 0; i < json.actions.length; i++) {
      const updated = rewriteTranslateActionToken(json.actions[i]);
      if (updated) {
        json.actions[i] = updated;
        changed = true;
      }
    }
    return changed ? JSON.stringify(json) : null;
  }

  function tryRewriteProtobuf(bytes) {
    const outerFields = parseProto(bytes);
    if (!outerFields) {
      log("outer body is neither valid JSON nor valid Protobuf");
      return null;
    }
    let changed = false;
    const chunks = [];
    for (const f of outerFields) {
      if (f.wire === 2 && (f.no === 2 || isPrintableAscii(f.data)) && isPrintableAscii(f.data)) {
        const str = decodeUtf8(f.data);
        const updated = rewriteTranslateActionToken(str);
        if (updated) {
          log(`rewrote action in protobuf field ${f.no}`);
          chunks.push(encodeBytesField(f.no, encodeUtf8(updated)));
          changed = true;
          continue;
        }
      }
      chunks.push(f.raw);
    }
    return changed ? concatBytes(chunks) : null;
  }

  function getBodyInfo() {
    const isQX = typeof $task !== "undefined";
    if (isQX && $request.bodyBytes) {
      const buf = $request.bodyBytes;
      const u8 = buf instanceof ArrayBuffer ? new Uint8Array(buf) : new Uint8Array(buf.buffer || buf);
      return { kind: "bytes", data: u8, isQX: true };
    }
    const body = $request.body;
    if (body instanceof Uint8Array) return { kind: "bytes", data: body, isQX };
    if (body instanceof ArrayBuffer) return { kind: "bytes", data: new Uint8Array(body), isQX };
    if (typeof body === "string") return { kind: "text", data: body, isQX };
    return { kind: "empty", data: null, isQX };
  }

  try {
    const info = getBodyInfo();
    if (info.kind === "empty") {
      log("empty request body");
      $done({});
      return;
    }

    if (info.kind === "text") {
      const updatedText = tryRewriteJson(info.data);
      if (updatedText) {
        log(`JSON updated -> ${targetLang}`);
        $done({ body: updatedText });
        return;
      }
      $done({});
      return;
    }

    const u8 = info.data;
    const trimmedFirst = (() => {
      for (let i = 0; i < u8.length; i++) {
        if (u8[i] > 0x20) return u8[i];
      }
      return 0;
    })();

    if (trimmedFirst === 0x7b) {
      const updatedText = tryRewriteJson(decodeUtf8(u8));
      if (updatedText) {
        log(`JSON(bytes) updated -> ${targetLang}`);
        const outBytes = encodeUtf8(updatedText);
        if (info.isQX) {
          $done({ bodyBytes: outBytes.buffer.slice(outBytes.byteOffset, outBytes.byteOffset + outBytes.byteLength) });
        } else {
          $done({ body: outBytes });
        }
        return;
      }
      $done({});
      return;
    }

    const updatedBytes = tryRewriteProtobuf(u8);
    if (updatedBytes) {
      log(`Protobuf updated -> ${targetLang}`);
      if (info.isQX) {
        $done({ bodyBytes: updatedBytes.buffer.slice(updatedBytes.byteOffset, updatedBytes.byteOffset + updatedBytes.byteLength) });
      } else {
        $done({ body: updatedBytes });
      }
      return;
    }

    $done({});
  } catch (e) {
    log(`error: ${e && e.message ? e.message : e}`);
    $done({});
  }
})();
