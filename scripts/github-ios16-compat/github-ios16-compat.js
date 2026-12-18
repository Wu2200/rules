function __ghCompatPolyfill() {
var applied = [];
if (!window.__simple_compat_polyfilled__) {
window.__simple_compat_polyfilled__ = true;
try {
if (typeof Promise === 'function' && typeof Promise.withResolvers !== 'function') {
Promise.withResolvers = function() {
var resolve, reject;
var promise = new Promise(function(res, rej) {
resolve = res;
reject = rej;
});
return { promise: promise, resolve: resolve, reject: reject };
};
applied.push('Promise.withResolvers');
}
} catch (e) {}
try {
if (typeof Object.groupBy !== 'function') {
Object.groupBy = function(items, callbackFn) {
var result = Object.create(null);
var i = 0;
for (var item of items) {
var key = callbackFn(item, i++);
if (!Object.prototype.hasOwnProperty.call(result, key)) {
result[key] = [];
}
result[key].push(item);
}
return result;
};
applied.push('Object.groupBy');
}
} catch (e) {}
try {
if (typeof Map === 'function' && typeof Map.groupBy !== 'function') {
Map.groupBy = function(items, callbackFn) {
var result = new Map();
var i = 0;
for (var item of items) {
var key = callbackFn(item, i++);
var list = result.get(key);
if (!list) {
list = [];
result.set(key, list);
}
list.push(item);
}
return result;
};
applied.push('Map.groupBy');
}
} catch (e) {}
try {
if (typeof AbortSignal === 'function' && typeof AbortSignal.any !== 'function') {
AbortSignal.any = function(signals) {
var controller = new AbortController();
var list = Array.from(signals || []);
for (var i = 0; i < list.length; i++) {
if (list[i] && list[i].aborted) {
controller.abort(list[i].reason);
return controller.signal;
}
}
var onAbort = function(ev) {
var src = ev && ev.target ? ev.target : null;
for (var j = 0; j < list.length; j++) {
if (list[j]) {
list[j].removeEventListener('abort', onAbort);
}
}
controller.abort(src ? src.reason : undefined);
};
for (var k = 0; k < list.length; k++) {
if (list[k]) {
list[k].addEventListener('abort', onAbort, { once: true });
}
}
return controller.signal;
};
applied.push('AbortSignal.any');
}
} catch (e) {}
try {
if (typeof URL === 'function' && typeof URL.canParse !== 'function') {
URL.canParse = function(url, base) {
try {
new URL(url, base);
return true;
} catch (_) {
return false;
}
};
applied.push('URL.canParse');
}
if (typeof URL === 'function' && typeof URL.parse !== 'function') {
URL.parse = function(url, base) {
try {
return new URL(url, base);
} catch (_) {
return null;
}
};
applied.push('URL.parse');
}
} catch (e) {}
try {
if (typeof Element === 'function' && Element.prototype && typeof Element.prototype.checkVisibility !== 'function') {
Element.prototype.checkVisibility = function(options) {
if (!this.isConnected) return false;
var checkOpacity = !!(options && (options.checkOpacity || options.opacityProperty));
var checkVisibilityCSS = !!(options && (options.checkVisibilityCSS || options.visibilityProperty));
var cur = this;
while (cur && cur.nodeType === 1) {
var cs = window.getComputedStyle(cur);
if (!cs || cs.display === 'none') return false;
if (checkOpacity && parseFloat(cs.opacity) === 0) return false;
if (checkVisibilityCSS && (cs.visibility === 'hidden' || cs.visibility === 'collapse')) return false;
cur = cur.parentElement;
}
return true;
};
applied.push('Element.checkVisibility');
}
} catch (e) {}
try {
if (typeof Set === 'function' && Set.prototype) {
if (typeof Set.prototype.union !== 'function') {
Set.prototype.union = function(other) {
var out = new Set(this);
for (var v of other) out.add(v);
return out;
};
applied.push('Set.methods');
}
if (typeof Set.prototype.intersection !== 'function') {
Set.prototype.intersection = function(other) {
var out = new Set();
var otherSet = other instanceof Set ? other : new Set(other);
for (var v of this) {
if (otherSet.has(v)) out.add(v);
}
return out;
};
}
if (typeof Set.prototype.difference !== 'function') {
Set.prototype.difference = function(other) {
var out = new Set(this);
for (var v of other) out.delete(v);
return out;
};
}
if (typeof Set.prototype.symmetricDifference !== 'function') {
Set.prototype.symmetricDifference = function(other) {
var out = new Set(this);
for (var v of other) {
if (out.has(v)) out.delete(v);
else out.add(v);
}
return out;
};
}
if (typeof Set.prototype.isSubsetOf !== 'function') {
Set.prototype.isSubsetOf = function(other) {
var otherSet = other instanceof Set ? other : new Set(other);
for (var v of this) {
if (!otherSet.has(v)) return false;
}
return true;
};
}
if (typeof Set.prototype.isSupersetOf !== 'function') {
Set.prototype.isSupersetOf = function(other) {
for (var v of other) {
if (!this.has(v)) return false;
}
return true;
};
}
if (typeof Set.prototype.isDisjointFrom !== 'function') {
Set.prototype.isDisjointFrom = function(other) {
for (var v of other) {
if (this.has(v)) return false;
}
return true;
};
}
}
} catch (e) {}
try {
if (typeof window.requestIdleCallback !== 'function') {
window.requestIdleCallback = function(cb, opts) {
var start = Date.now();
var delay = (opts && typeof opts.timeout === 'number') ? Math.min(opts.timeout, 50) : 24;
return setTimeout(function() {
cb({
didTimeout: false,
timeRemaining: function() {
return Math.max(0, 12 - (Date.now() - start));
}
});
}, delay);
};
window.cancelIdleCallback = function(id) {
clearTimeout(id);
};
applied.push('requestIdleCallback');
}
} catch (e) {}
try {
if (typeof ReadableStream === 'function' && ReadableStream.prototype && typeof ReadableStream.prototype[Symbol.asyncIterator] !== 'function') {
ReadableStream.prototype[Symbol.asyncIterator] = function() {
var reader = this.getReader();
return {
next: function() { return reader.read(); },
return: function() {
try { reader.releaseLock(); } catch (_) {}
return Promise.resolve({ done: true, value: undefined });
},
[Symbol.asyncIterator]: function() { return this; }
};
};
applied.push('ReadableStream.asyncIterator');
}
} catch (e) {}
try {
if (typeof ArrayBuffer === 'function' && ArrayBuffer.prototype && typeof ArrayBuffer.prototype.transfer !== 'function') {
ArrayBuffer.prototype.transfer = function(newByteLength) {
var len = newByteLength === undefined ? this.byteLength : Math.max(0, Number(newByteLength) || 0);
var next = new ArrayBuffer(len);
var copyLen = Math.min(this.byteLength, len);
new Uint8Array(next, 0, copyLen).set(new Uint8Array(this, 0, copyLen));
return next;
};
applied.push('ArrayBuffer.transfer');
}
} catch (e) {}
try {
if (typeof RegExp === 'function' && typeof RegExp.escape !== 'function') {
RegExp.escape = function(str) {
return String(str).replace(/[\\^$.*+?()[\]{}|]/g, '\\$&');
};
applied.push('RegExp.escape');
}
} catch (e) {}
try {
if (typeof Promise === 'function' && typeof Promise.try !== 'function') {
Promise.try = function(fn) {
var args = Array.prototype.slice.call(arguments, 1);
return new Promise(function(resolve) {
resolve(fn.apply(undefined, args));
});
};
applied.push('Promise.try');
}
} catch (e) {}
try {
if (typeof URLSearchParams === 'function' && URLSearchParams.prototype && !('size' in URLSearchParams.prototype)) {
Object.defineProperty(URLSearchParams.prototype, 'size', {
get: function() {
var count = 0;
this.forEach(function() { count++; });
return count;
},
configurable: true
});
applied.push('URLSearchParams.size');
}
} catch (e) {}
try {
if (typeof Error === 'function' && typeof Error.isError !== 'function') {
Error.isError = function(val) {
return val instanceof Error || Object.prototype.toString.call(val) === '[object Error]';
};
applied.push('Error.isError');
}
} catch (e) {}
try {
if (typeof Array.fromAsync !== 'function') {
Array.fromAsync = function(items, mapFn, thisArg) {
return new Promise(function(resolve, reject) {
try {
if (items == null) throw new TypeError('Array.fromAsync requires an array-like or iterable');
if (mapFn !== undefined && typeof mapFn !== 'function') throw new TypeError('mapFn is not a function');
var out = [];
var idx = 0;
var asyncMethod = items[Symbol.asyncIterator];
var syncMethod = typeof asyncMethod === 'function' ? null : items[Symbol.iterator];
if (typeof asyncMethod === 'function' || typeof syncMethod === 'function') {
var iter = typeof asyncMethod === 'function' ? asyncMethod.call(items) : syncMethod.call(items);
var step = function() {
Promise.resolve(iter.next()).then(function(res) {
if (res && res.done) { resolve(out); return; }
Promise.resolve(res ? res.value : undefined).then(function(val) {
return mapFn ? Promise.resolve(mapFn.call(thisArg, val, idx++)) : (idx++, val);
}).then(function(mapped) {
out.push(mapped);
step();
}, reject);
}, reject);
};
step();
} else {
var len = Math.max(0, Math.min(Number.MAX_SAFE_INTEGER, Number(items.length) || 0));
var stepArr = function(k) {
if (k >= len) { resolve(out); return; }
Promise.resolve(items[k]).then(function(val) {
return mapFn ? Promise.resolve(mapFn.call(thisArg, val, k)) : val;
}).then(function(mapped) {
out.push(mapped);
stepArr(k + 1);
}, reject);
};
stepArr(0);
}
} catch (err) {
reject(err);
}
});
};
applied.push('Array.fromAsync');
}
} catch (e) {}
try {
if (typeof String === 'function' && String.prototype) {
if (typeof String.prototype.isWellFormed !== 'function') {
String.prototype.isWellFormed = function() {
var str = String(this);
for (var i = 0; i < str.length; i++) {
var c = str.charCodeAt(i);
if (c >= 0xD800 && c <= 0xDBFF) {
var next = i + 1 < str.length ? str.charCodeAt(i + 1) : 0;
if (next < 0xDC00 || next > 0xDFFF) return false;
i++;
} else if (c >= 0xDC00 && c <= 0xDFFF) {
return false;
}
}
return true;
};
applied.push('String.wellFormed');
}
if (typeof String.prototype.toWellFormed !== 'function') {
String.prototype.toWellFormed = function() {
var str = String(this);
var out = '';
for (var i = 0; i < str.length; i++) {
var c = str.charCodeAt(i);
if (c >= 0xD800 && c <= 0xDBFF) {
var next = i + 1 < str.length ? str.charCodeAt(i + 1) : 0;
if (next >= 0xDC00 && next <= 0xDFFF) {
out += str.charAt(i) + str.charAt(i + 1);
i++;
} else {
out += '\uFFFD';
}
} else if (c >= 0xDC00 && c <= 0xDFFF) {
out += '\uFFFD';
} else {
out += str.charAt(i);
}
}
return out;
};
}
}
} catch (e) {}
try {
if (typeof ArrayBuffer === 'function' && ArrayBuffer.prototype && typeof ArrayBuffer.prototype.transferToFixedLength !== 'function') {
ArrayBuffer.prototype.transferToFixedLength = function(newByteLength) {
var len = newByteLength === undefined ? this.byteLength : Math.max(0, Number(newByteLength) || 0);
var next = new ArrayBuffer(len);
var copyLen = Math.min(this.byteLength, len);
new Uint8Array(next, 0, copyLen).set(new Uint8Array(this, 0, copyLen));
return next;
};
applied.push('ArrayBuffer.transferToFixedLength');
}
} catch (e) {}
try {
if (typeof Uint8Array === 'function' && Uint8Array.prototype && typeof Uint8Array.prototype.toBase64 !== 'function') {
var B64_STD = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/';
var B64_URL = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_';
var HEX_CHARS = '0123456789abcdef';
var decodeB64 = function(str, opts) {
if (typeof str !== 'string') throw new TypeError('Expected string');
var useUrl = opts && opts.alphabet === 'base64url';
var table = useUrl ? B64_URL : B64_STD;
var clean = str.replace(/[\t\n\f\r ]+/g, '');
var padIdx = clean.indexOf('=');
if (padIdx !== -1) clean = clean.slice(0, padIdx);
if (clean.length % 4 === 1) throw new SyntaxError('Invalid base64 string');
var bytes = [];
for (var i = 0; i < clean.length; i += 4) {
var c0 = table.indexOf(clean.charAt(i));
var c1 = table.indexOf(clean.charAt(i + 1));
if (c0 < 0 || c1 < 0) throw new SyntaxError('Invalid base64 character');
var has2 = i + 2 < clean.length;
var has3 = i + 3 < clean.length;
var c2 = has2 ? table.indexOf(clean.charAt(i + 2)) : 0;
var c3 = has3 ? table.indexOf(clean.charAt(i + 3)) : 0;
if ((has2 && c2 < 0) || (has3 && c3 < 0)) throw new SyntaxError('Invalid base64 character');
var triple = (c0 << 18) | (c1 << 12) | (c2 << 6) | c3;
bytes.push((triple >> 16) & 0xFF);
if (has2) bytes.push((triple >> 8) & 0xFF);
if (has3) bytes.push(triple & 0xFF);
}
return new Uint8Array(bytes);
};
var decodeHex = function(str) {
if (typeof str !== 'string' || str.length % 2 !== 0) throw new SyntaxError('Invalid hex string');
var out = new Uint8Array(str.length / 2);
for (var i = 0; i < str.length; i += 2) {
var b = parseInt(str.slice(i, i + 2), 16);
if (isNaN(b) || !/^[0-9a-fA-F]{2}$/.test(str.slice(i, i + 2))) throw new SyntaxError('Invalid hex byte');
out[i / 2] = b;
}
return out;
};
Uint8Array.prototype.toBase64 = function(opts) {
var useUrl = opts && opts.alphabet === 'base64url';
var omitPad = !!(opts && opts.omitPadding);
var table = useUrl ? B64_URL : B64_STD;
var out = '';
for (var i = 0; i < this.length; i += 3) {
var b0 = this[i];
var has1 = i + 1 < this.length;
var has2 = i + 2 < this.length;
var b1 = has1 ? this[i + 1] : 0;
var b2 = has2 ? this[i + 2] : 0;
var triple = (b0 << 16) | (b1 << 8) | b2;
out += table.charAt((triple >> 18) & 0x3F);
out += table.charAt((triple >> 12) & 0x3F);
out += has1 ? table.charAt((triple >> 6) & 0x3F) : (omitPad ? '' : '=');
out += has2 ? table.charAt(triple & 0x3F) : (omitPad ? '' : '=');
}
return out;
};
Uint8Array.prototype.toHex = function() {
var out = '';
for (var i = 0; i < this.length; i++) {
var v = this[i];
out += HEX_CHARS.charAt(v >> 4) + HEX_CHARS.charAt(v & 0x0F);
}
return out;
};
Uint8Array.fromBase64 = function(str, opts) { return decodeB64(str, opts); };
Uint8Array.fromHex = function(str) { return decodeHex(str); };
Uint8Array.prototype.setFromBase64 = function(str, opts) {
var arr = decodeB64(str, opts);
var written = Math.min(this.length, arr.length);
this.set(arr.subarray(0, written));
return { read: str.length, written: written };
};
Uint8Array.prototype.setFromHex = function(str) {
var arr = decodeHex(str);
var written = Math.min(this.length, arr.length);
this.set(arr.subarray(0, written));
return { read: written * 2, written: written };
};
applied.push('Uint8Array.base64Hex');
}
} catch (e) {}
try {
var iterProto = typeof Symbol === 'function' && Symbol.iterator && [][Symbol.iterator]
? Object.getPrototypeOf(Object.getPrototypeOf([][Symbol.iterator]()))
: null;
if (iterProto && typeof iterProto.map !== 'function') {
var defIterMethod = function(name, fn) {
if (typeof iterProto[name] !== 'function') {
Object.defineProperty(iterProto, name, {
value: fn,
writable: true,
configurable: true,
enumerable: false
});
}
};
var makeLazyIter = function(nextFn, underlying) {
return Object.create(iterProto, {
next: { value: nextFn, writable: true, configurable: true },
'return': {
value: function() {
if (underlying && typeof underlying.return === 'function') {
try { underlying.return(); } catch (_) {}
}
return { value: undefined, done: true };
},
writable: true,
configurable: true
}
});
};
defIterMethod('map', function(fn) {
var self = this, i = 0;
return makeLazyIter(function() {
var r = self.next();
return r.done ? r : { value: fn(r.value, i++), done: false };
}, self);
});
defIterMethod('filter', function(fn) {
var self = this, i = 0;
return makeLazyIter(function() {
while (true) {
var r = self.next();
if (r.done) return r;
if (fn(r.value, i++)) return { value: r.value, done: false };
}
}, self);
});
defIterMethod('take', function(limit) {
var self = this, rem = Math.max(0, Number(limit) || 0);
return makeLazyIter(function() {
if (rem <= 0) {
if (typeof self.return === 'function') { try { self.return(); } catch (_) {} }
return { value: undefined, done: true };
}
rem--;
return self.next();
}, self);
});
defIterMethod('drop', function(limit) {
var self = this, rem = Math.max(0, Number(limit) || 0);
return makeLazyIter(function() {
while (rem > 0) {
rem--;
var d = self.next();
if (d.done) return d;
}
return self.next();
}, self);
});
defIterMethod('flatMap', function(fn) {
var self = this, i = 0, inner = null;
return makeLazyIter(function() {
while (true) {
if (inner) {
var ir = inner.next();
if (!ir.done) return { value: ir.value, done: false };
inner = null;
}
var r = self.next();
if (r.done) return r;
var mapped = fn(r.value, i++);
var sym = mapped && mapped[Symbol.iterator];
inner = typeof sym === 'function' ? sym.call(mapped) : mapped;
}
}, self);
});
defIterMethod('toArray', function() {
var out = [];
while (true) {
var r = this.next();
if (r.done) break;
out.push(r.value);
}
return out;
});
defIterMethod('forEach', function(fn) {
var i = 0;
while (true) {
var r = this.next();
if (r.done) break;
fn(r.value, i++);
}
});
defIterMethod('some', function(fn) {
var i = 0;
while (true) {
var r = this.next();
if (r.done) return false;
if (fn(r.value, i++)) return true;
}
});
defIterMethod('every', function(fn) {
var i = 0;
while (true) {
var r = this.next();
if (r.done) return true;
if (!fn(r.value, i++)) return false;
}
});
defIterMethod('find', function(fn) {
var i = 0;
while (true) {
var r = this.next();
if (r.done) return undefined;
if (fn(r.value, i++)) return r.value;
}
});
defIterMethod('reduce', function(fn) {
var hasInit = arguments.length > 1;
var acc = hasInit ? arguments[1] : undefined;
var i = 0;
if (!hasInit) {
var first = this.next();
if (first.done) throw new TypeError('Reduce of empty iterator with no initial value');
acc = first.value;
i = 1;
}
while (true) {
var r = this.next();
if (r.done) return acc;
acc = fn(acc, r.value, i++);
}
});
if (typeof window.Iterator !== 'function') {
window.Iterator = function Iterator() {};
window.Iterator.prototype = iterProto;
}
if (typeof window.Iterator.from !== 'function') {
window.Iterator.from = function(obj) {
if (obj && typeof obj[Symbol.iterator] === 'function') {
var it = obj[Symbol.iterator]();
if (iterProto.isPrototypeOf(it)) return it;
return makeLazyIter(function() { return it.next(); }, it);
}
if (obj && typeof obj.next === 'function') {
if (iterProto.isPrototypeOf(obj)) return obj;
return makeLazyIter(function() { return obj.next(); }, obj);
}
throw new TypeError('Iterator.from requires an iterable or iterator');
};
}
applied.push('Iterator.helpers');
}
} catch (e) {}
try {
if (typeof Math.f16round !== 'function') {
var f32View = new Float32Array(1);
var u32View = new Uint32Array(f32View.buffer);
Math.f16round = function(x) {
var num = Number(x);
if (!num || !isFinite(num)) return num;
f32View[0] = num;
var bits = u32View[0];
var sign = (bits >>> 16) & 0x8000;
var exp = ((bits >>> 23) & 0xFF) - 127 + 15;
var mant = bits & 0x7FFFFF;
if (exp >= 31) return sign ? -Infinity : Infinity;
if (exp <= 0) {
if (exp < -10) return sign ? -0 : 0;
mant = (mant | 0x800000) >>> (1 - exp);
var halfBitsSub = sign | ((mant + 0x1000) >>> 13);
var signVal = (halfBitsSub & 0x8000) ? -1 : 1;
return signVal * ((halfBitsSub & 0x3FF) / 1024) * Math.pow(2, -14);
}
var halfBits = sign | (exp << 10) | ((mant + 0x1000) >>> 13);
var s = (halfBits & 0x8000) ? -1 : 1;
var e = (halfBits >>> 10) & 0x1F;
var m = halfBits & 0x3FF;
if (e === 31) return m ? NaN : s * Infinity;
return s * (1 + m / 1024) * Math.pow(2, e - 15);
};
applied.push('Math.f16round');
}
if (typeof Math.sumPrecise !== 'function') {
Math.sumPrecise = function(items) {
var sum = 0;
var comp = 0;
for (var v of items) {
if (typeof v !== 'number') throw new TypeError('Math.sumPrecise requires numbers');
var t = sum + v;
if (Math.abs(sum) >= Math.abs(v)) comp += (sum - t) + v;
else comp += (v - t) + sum;
sum = t;
}
return sum + comp;
};
applied.push('Math.sumPrecise');
}
} catch (e) {}
try {
if (typeof Document === 'function' && Document.prototype && typeof Document.prototype.startViewTransition !== 'function') {
Document.prototype.startViewTransition = function(updateCallback) {
var cb = typeof updateCallback === 'function'
? updateCallback
: (updateCallback && typeof updateCallback.update === 'function' ? updateCallback.update : null);
var updateDone = new Promise(function(resolve, reject) {
try {
Promise.resolve(cb ? cb() : undefined).then(function() { resolve(); }, reject);
} catch (err) {
reject(err);
}
});
return {
updateCallbackDone: updateDone,
ready: updateDone.then(function() {}, function() {}),
finished: updateDone.then(function() {}, function() {}),
skipTransition: function() {},
types: new Set()
};
};
applied.push('startViewTransition');
}
} catch (e) {}
}
try {
var supportsLightDark = typeof CSS !== 'undefined' && typeof CSS.supports === 'function' && CSS.supports('color', 'light-dark(#000, #fff)');
if (!supportsLightDark && !window.__simple_light_dark_patched__) {
window.__simple_light_dark_patched__ = true;
applied.push('CSS.light-dark');
var replaceLightDark = function(cssText, isDark) {
if (!cssText || cssText.indexOf('light-dark(') === -1) return cssText;
var out = '';
var idx = 0;
var needle = 'light-dark(';
var len = cssText.length;
while (idx < len) {
var pos = cssText.indexOf(needle, idx);
if (pos === -1) {
out += cssText.slice(idx);
break;
}
if (pos > 0 && /[a-zA-Z0-9_-]/.test(cssText.charAt(pos - 1))) {
out += cssText.slice(idx, pos + needle.length);
idx = pos + needle.length;
continue;
}
out += cssText.slice(idx, pos);
var scan = pos + needle.length;
var depth = 1;
var commaPos = -1;
var inQuote = '';
var escaped = false;
while (scan < len && depth > 0) {
var ch = cssText.charAt(scan);
if (escaped) {
escaped = false;
} else if (ch === '\\') {
escaped = true;
} else if (inQuote) {
if (ch === inQuote) inQuote = '';
} else if (ch === '"' || ch === "'") {
inQuote = ch;
} else if (ch === '(') {
depth++;
} else if (ch === ')') {
depth--;
if (depth === 0) break;
} else if (ch === ',' && depth === 1 && commaPos === -1) {
commaPos = scan;
}
scan++;
}
if (depth !== 0 || commaPos === -1) {
out += needle;
idx = pos + needle.length;
continue;
}
var lightPart = cssText.slice(pos + needle.length, commaPos).trim();
var darkPart = cssText.slice(commaPos + 1, scan).trim();
var chosen = isDark ? darkPart : lightPart;
out += replaceLightDark(chosen, isDark);
idx = scan + 1;
}
return out;
};
var absolutizeCssUrls = function(cssText, baseUrl) {
if (!baseUrl || cssText.indexOf('url(') === -1) return cssText;
return cssText.replace(/url\(\s*(['"]?)([^)'"]+)\1\s*\)/gi, function(match, quote, rawUrl) {
var trimmed = rawUrl.trim();
if (!trimmed || /^(data:|blob:|https?:|#|\/{2})/i.test(trimmed)) return match;
try {
return 'url("' + new URL(trimmed, baseUrl).href + '")';
} catch (_) {
return match;
}
});
};
var hasExactClassToken = function(el, tokenList) {
if (!el) return false;
var raw = typeof el.className === 'string'
? el.className
: (el.getAttribute && el.getAttribute('class')) || '';
if (!raw) return false;
var tokens = raw.toLowerCase().trim().split(/\s+/);
for (var i = 0; i < tokens.length; i++) {
if (tokenList.indexOf(tokens[i]) !== -1) return true;
}
return false;
};
var checkExplicitThemeAttr = function(el) {
if (!el || !el.getAttribute) return null;
var attrs = ['data-theme', 'data-color-mode', 'data-color-scheme', 'data-bs-theme'];
for (var i = 0; i < attrs.length; i++) {
var val = (el.getAttribute(attrs[i]) || '').trim().toLowerCase();
if (!val) continue;
if (val === 'light' || val === 'day') return false;
if (val === 'dark' || val === 'night') return true;
}
return null;
};
var detectIsDark = function() {
try {
var html = document.documentElement;
var body = document.body;
var cs = '';
if (html && window.getComputedStyle) {
cs = (window.getComputedStyle(html).colorScheme || '').toLowerCase().replace(/\s+/g, ' ').trim();
}
if (cs === 'light' || cs === 'only light') {
return false;
}
if (cs === 'dark' || cs === 'only dark') {
return true;
}
var htmlAttr = checkExplicitThemeAttr(html);
if (htmlAttr !== null) return htmlAttr;
var lightTokens = ['light', 'light-theme', 'theme-light', 'light-mode'];
var darkTokens = ['dark', 'dark-theme', 'theme-dark', 'dark-mode'];
if (hasExactClassToken(html, lightTokens)) return false;
if (hasExactClassToken(html, darkTokens)) return true;
var bodyAttr = checkExplicitThemeAttr(body);
if (bodyAttr !== null) return bodyAttr;
if (hasExactClassToken(body, lightTokens)) return false;
if (hasExactClassToken(body, darkTokens)) return true;
var schemeTokens = cs ? cs.split(' ') : [];
var allowsDarkScheme = schemeTokens.indexOf('dark') !== -1;
if (!allowsDarkScheme && document.querySelector) {
var metaScheme = document.querySelector('meta[name="color-scheme"]');
var metaContent = metaScheme ? (metaScheme.getAttribute('content') || '').toLowerCase() : '';
var metaTokens = metaContent.trim().split(/\s+/);
if (metaTokens.indexOf('dark') !== -1) {
if (metaTokens.indexOf('light') === -1) return true;
allowsDarkScheme = true;
}
}
if (allowsDarkScheme && window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches) {
return true;
}
} catch (_) {}
return false;
};
var nodeRecords = new Map();
var pendingLinks = new WeakSet();
var fetchedCache = new Map();
var lastIsDark = detectIsDark();
var syncPatchAttributes = function(sourceEl, patchEl) {
if (!sourceEl || !patchEl) return;
try {
var mediaAttr = sourceEl.getAttribute ? sourceEl.getAttribute('media') : '';
if (mediaAttr) {
if (patchEl.getAttribute('media') !== mediaAttr) {
patchEl.setAttribute('media', mediaAttr);
}
} else if (patchEl.hasAttribute('media')) {
patchEl.removeAttribute('media');
}
patchEl.disabled = !!sourceEl.disabled;
} catch (_) {}
};
var applyPatchForRecord = function(sourceEl, rec, isDark) {
if (!rec.rawCss || rec.rawCss.indexOf('light-dark(') === -1) return;
var transformed = replaceLightDark(rec.rawCss, isDark);
if (rec.baseUrl) transformed = absolutizeCssUrls(transformed, rec.baseUrl);
if (!rec.patchEl) {
var patchEl = document.createElement('style');
patchEl.setAttribute('data-simple-light-dark-patch', '1');
syncPatchAttributes(sourceEl, patchEl);
patchEl.textContent = transformed;
if (sourceEl.parentNode) {
sourceEl.parentNode.insertBefore(patchEl, sourceEl.nextSibling);
} else {
(document.head || document.documentElement).appendChild(patchEl);
}
rec.patchEl = patchEl;
} else {
syncPatchAttributes(sourceEl, rec.patchEl);
if (rec.patchEl.textContent !== transformed) {
rec.patchEl.textContent = transformed;
}
}
};
var processStyleElement = function(styleEl) {
if (!styleEl || styleEl.getAttribute('data-simple-light-dark-patch') === '1') return;
var cssText = styleEl.textContent || '';
if (cssText.indexOf('light-dark(') === -1) return;
var rec = nodeRecords.get(styleEl);
if (!rec) {
rec = { patchEl: null, rawCss: cssText, baseUrl: null };
nodeRecords.set(styleEl, rec);
} else {
rec.rawCss = cssText;
}
applyPatchForRecord(styleEl, rec, lastIsDark);
};
var processLinkElement = function(linkEl) {
if (!linkEl || !linkEl.href) return;
var relTokens = (linkEl.getAttribute('rel') || '').toLowerCase().trim().split(/\s+/);
if (relTokens.indexOf('stylesheet') === -1 || relTokens.indexOf('alternate') !== -1) return;
if (pendingLinks.has(linkEl) || nodeRecords.has(linkEl)) return;
pendingLinks.add(linkEl);
var href = linkEl.href;
try {
if (linkEl.sheet && linkEl.sheet.cssRules) {
var rules = [];
for (var i = 0; i < linkEl.sheet.cssRules.length; i++) {
rules.push(linkEl.sheet.cssRules[i].cssText);
}
var joined = rules.join('\n');
if (joined.indexOf('light-dark(') !== -1) {
var rec0 = { patchEl: null, rawCss: joined, baseUrl: href };
nodeRecords.set(linkEl, rec0);
applyPatchForRecord(linkEl, rec0, lastIsDark);
}
return;
}
} catch (_) {}
if (fetchedCache.has(href)) {
var cached = fetchedCache.get(href);
if (cached && cached.indexOf('light-dark(') !== -1) {
var rec1 = { patchEl: null, rawCss: cached, baseUrl: href };
nodeRecords.set(linkEl, rec1);
applyPatchForRecord(linkEl, rec1, lastIsDark);
}
return;
}
if (typeof window.fetch === 'function') {
window.fetch(href, { credentials: 'omit', cache: 'force-cache' })
.then(function(res) {
if (!res || !res.ok) return '';
return res.text();
})
.then(function(cssText) {
if (!cssText) return;
fetchedCache.set(href, cssText);
if (cssText.indexOf('light-dark(') !== -1) {
var rec2 = { patchEl: null, rawCss: cssText, baseUrl: href };
nodeRecords.set(linkEl, rec2);
applyPatchForRecord(linkEl, rec2, lastIsDark);
}
})
.catch(function() {});
}
};
var scanAllStyles = function() {
try {
var styles = document.getElementsByTagName('style');
for (var i = 0; i < styles.length; i++) processStyleElement(styles[i]);
var links = document.getElementsByTagName('link');
for (var j = 0; j < links.length; j++) processLinkElement(links[j]);
} catch (_) {}
};
var refreshThemeIfNeeded = function() {
var nowDark = detectIsDark();
if (nowDark !== lastIsDark) {
lastIsDark = nowDark;
nodeRecords.forEach(function(rec, sourceEl) {
applyPatchForRecord(sourceEl, rec, lastIsDark);
});
}
};
var observerAttached = false;
var ensureObserver = function() {
if (observerAttached || !document.documentElement) return;
try {
var mo = new MutationObserver(function(mutations) {
var checkTheme = false;
for (var i = 0; i < mutations.length; i++) {
var m = mutations[i];
if (m.type === 'attributes') {
if (m.target === document.documentElement || m.target === document.body) {
checkTheme = true;
} else if (m.target && nodeRecords.has(m.target)) {
var recAttr = nodeRecords.get(m.target);
if (recAttr && recAttr.patchEl) syncPatchAttributes(m.target, recAttr.patchEl);
}
continue;
}
if (m.target && m.target.tagName === 'STYLE') {
processStyleElement(m.target);
}
for (var j = 0; j < m.addedNodes.length; j++) {
var node = m.addedNodes[j];
if (node.nodeType !== 1) continue;
if (node.tagName === 'STYLE') {
processStyleElement(node);
} else if (node.tagName === 'LINK') {
processLinkElement(node);
} else if (node.getElementsByTagName) {
if (node.tagName === 'BODY') checkTheme = true;
var subStyles = node.getElementsByTagName('style');
for (var a = 0; a < subStyles.length; a++) processStyleElement(subStyles[a]);
var subLinks = node.getElementsByTagName('link');
for (var b = 0; b < subLinks.length; b++) processLinkElement(subLinks[b]);
}
}
}
if (checkTheme) refreshThemeIfNeeded();
});
mo.observe(document.documentElement, {
childList: true,
subtree: true,
attributes: true,
attributeFilter: ['class', 'style', 'data-theme', 'data-color-mode', 'data-color-scheme', 'data-bs-theme', 'media', 'disabled']
});
observerAttached = true;
} catch (_) {}
};
ensureObserver();
try {
if (window.matchMedia) {
var mq = window.matchMedia('(prefers-color-scheme: dark)');
if (mq.addEventListener) mq.addEventListener('change', refreshThemeIfNeeded);
}
} catch (_) {}
document.addEventListener('DOMContentLoaded', function() {
ensureObserver();
refreshThemeIfNeeded();
scanAllStyles();
});
window.addEventListener('load', function() {
refreshThemeIfNeeded();
scanAllStyles();
});
scanAllStyles();
}
} catch (e) {}
try {
var supportsPopoverApi = typeof HTMLElement === 'function' &&
HTMLElement.prototype &&
typeof HTMLElement.prototype.showPopover === 'function';
var supportsPopoverSelector = false;
try {
if (typeof document !== 'undefined' && document.createElement) {
document.createElement('div').matches(':popover-open');
supportsPopoverSelector = true;
}
} catch (_) {}
if ((!supportsPopoverApi || !supportsPopoverSelector) && !window.__simple_popover_polyfilled__) {
window.__simple_popover_polyfilled__ = true;
var POPOVER_OPEN_ATTR = 'data-simple-popover-open';
var POPOVER_OPEN_CLASS = ':popover-open';
var POPOVER_SELECTOR_RE = /:popover-open(?![a-zA-Z0-9_-])/g;
var rewritePopoverSelector = function(sel) {
if (typeof sel !== 'string' || sel.indexOf(':popover-open') === -1) return sel;
return sel.replace(POPOVER_SELECTOR_RE, '[' + POPOVER_OPEN_ATTR + '="1"]');
};
var patchSelectorMethod = function(proto, methodName) {
if (!proto || typeof proto[methodName] !== 'function') return;
var orig = proto[methodName];
proto[methodName] = function(selectors) {
return orig.call(this, rewritePopoverSelector(selectors));
};
};
if (!supportsPopoverSelector) {
if (typeof Element === 'function') {
patchSelectorMethod(Element.prototype, 'matches');
patchSelectorMethod(Element.prototype, 'webkitMatchesSelector');
patchSelectorMethod(Element.prototype, 'closest');
patchSelectorMethod(Element.prototype, 'querySelector');
patchSelectorMethod(Element.prototype, 'querySelectorAll');
}
if (typeof Document === 'function') {
patchSelectorMethod(Document.prototype, 'querySelector');
patchSelectorMethod(Document.prototype, 'querySelectorAll');
}
if (typeof DocumentFragment === 'function') {
patchSelectorMethod(DocumentFragment.prototype, 'querySelector');
patchSelectorMethod(DocumentFragment.prototype, 'querySelectorAll');
}
}
if (!supportsPopoverApi && typeof HTMLElement === 'function' && HTMLElement.prototype) {
var getPopoverType = function(el) {
if (!el || !el.hasAttribute || !el.hasAttribute('popover')) return null;
var raw = (el.getAttribute('popover') || '').toLowerCase();
if (raw === '' || raw === 'auto') return 'auto';
if (raw === 'hint') return 'hint';
return 'manual';
};
var makeToggleEvent = function(type, oldState, newState, cancelable) {
if (typeof window.ToggleEvent === 'function') {
try {
return new window.ToggleEvent(type, {
oldState: oldState,
newState: newState,
cancelable: !!cancelable
});
} catch (_) {}
}
var ev = null;
try {
ev = new Event(type, { bubbles: false, cancelable: !!cancelable });
} catch (_) {
if (document.createEvent) {
ev = document.createEvent('Event');
ev.initEvent(type, false, !!cancelable);
}
}
if (ev) {
try {
ev.oldState = oldState;
ev.newState = newState;
} catch (_) {}
}
return ev;
};
var dispatchToggleLater = function(el, oldState, newState) {
setTimeout(function() {
try {
var ev = makeToggleEvent('toggle', oldState, newState, false);
if (ev) el.dispatchEvent(ev);
} catch (_) {}
}, 0);
};
if (!('popover' in HTMLElement.prototype)) {
Object.defineProperty(HTMLElement.prototype, 'popover', {
get: function() {
return getPopoverType(this);
},
set: function(val) {
if (val === null || val === undefined) this.removeAttribute('popover');
else this.setAttribute('popover', String(val));
},
configurable: true
});
}
HTMLElement.prototype.showPopover = function() {
var pType = getPopoverType(this);
if (!pType || !this.isConnected) return;
if (this.getAttribute(POPOVER_OPEN_ATTR) === '1') return;
var beforeEv = makeToggleEvent('beforetoggle', 'closed', 'open', true);
if (beforeEv && !this.dispatchEvent(beforeEv)) return;
if (pType === 'auto') {
try {
var openList = document.querySelectorAll('[' + POPOVER_OPEN_ATTR + '="1"]');
for (var i = 0; i < openList.length; i++) {
var other = openList[i];
if (other !== this && getPopoverType(other) === 'auto' && !other.contains(this)) {
try { other.hidePopover(); } catch (_) {}
}
}
} catch (_) {}
}
if (!this.isConnected) return;
this.setAttribute(POPOVER_OPEN_ATTR, '1');
try { this.classList.add(POPOVER_OPEN_CLASS); } catch (_) {}
dispatchToggleLater(this, 'closed', 'open');
};
HTMLElement.prototype.hidePopover = function() {
if (this.getAttribute(POPOVER_OPEN_ATTR) !== '1') return;
var beforeEv = makeToggleEvent('beforetoggle', 'open', 'closed', false);
if (beforeEv) {
try { this.dispatchEvent(beforeEv); } catch (_) {}
}
this.removeAttribute(POPOVER_OPEN_ATTR);
try { this.classList.remove(POPOVER_OPEN_CLASS); } catch (_) {}
dispatchToggleLater(this, 'open', 'closed');
};
HTMLElement.prototype.togglePopover = function(force) {
var hasForce = typeof force === 'boolean' || (force && typeof force === 'object' && typeof force.force === 'boolean');
var desired = typeof force === 'boolean' ? force : (force && typeof force === 'object' ? force.force : undefined);
var isOpen = this.getAttribute(POPOVER_OPEN_ATTR) === '1';
if (hasForce) {
if (desired && !isOpen) this.showPopover();
else if (!desired && isOpen) this.hidePopover();
} else {
if (isOpen) this.hidePopover();
else this.showPopover();
}
return this.getAttribute(POPOVER_OPEN_ATTR) === '1';
};
var injectPopoverUAStyle = function() {
try {
if (document.getElementById('__simple_popover_ua_style__')) return;
var st = document.createElement('style');
st.id = '__simple_popover_ua_style__';
st.textContent = ':where([popover]:not([' + POPOVER_OPEN_ATTR + '="1"])){display:none;}:where([popover][' + POPOVER_OPEN_ATTR + '="1"]){display:block;}';
var parent = document.head || document.documentElement;
if (parent) parent.appendChild(st);
} catch (_) {}
};
injectPopoverUAStyle();
if (!document.head && document.addEventListener) {
document.addEventListener('DOMContentLoaded', injectPopoverUAStyle, { once: true });
}
}
applied.push('Popover');
}
} catch (e) {}
window.__simple_compat_applied__ = applied;
}

(() => {
  const resp = typeof $response !== "undefined" ? $response : null;
  if (!resp || typeof resp.body !== "string" || !resp.body) {
    $done({});
    return;
  }

  const url = (typeof $request !== "undefined" && $request && $request.url) ? String($request.url) : "";
  const rawHeaders = resp.headers || {};
  let contentType = "";
  for (const k of Object.keys(rawHeaders)) {
    if (k.toLowerCase() === "content-type") {
      contentType = String(rawHeaders[k] || "").toLowerCase();
      break;
    }
  }

  const isLoon = typeof $httpClient !== "undefined";
  const body = resp.body;
  const polyfillCall = `(${__ghCompatPolyfill.toString()})();`.replace(/<\/script/gi, "<\\/script");

  if (contentType.indexOf("text/html") !== -1) {
    if (!/<head[^>]*>/i.test(body) || body.indexOf("__gh_ios16_compat__") !== -1) {
      $done({});
      return;
    }
    const tag = `<script id="__gh_ios16_compat__">${polyfillCall}</script>`;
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
      console.log(`[GH-iOS16-Compat] HTML injected (Loon): ${url}`);
      $done({ headers, body: patchedBody });
    } else {
      console.log(`[GH-iOS16-Compat] HTML injected (QX): ${url}`);
      $done({ body: patchedBody });
    }
    return;
  }

  if (contentType.indexOf("javascript") !== -1 || /\.js(\?|$)/i.test(url)) {
    if (body.indexOf("__simple_compat_polyfilled__") !== -1) {
      $done({});
      return;
    }
    const patchedJS = polyfillCall + "\n" + body;
    if (isLoon) {
      const headers = Object.assign({}, rawHeaders);
      for (const k of Object.keys(headers)) {
        if (k.toLowerCase() === "content-length") delete headers[k];
      }
      console.log(`[GH-iOS16-Compat] JS module prepended (Loon): ${url}`);
      $done({ headers, body: patchedJS });
    } else {
      console.log(`[GH-iOS16-Compat] JS module prepended (QX): ${url}`);
      $done({ body: patchedJS });
    }
    return;
  }

  $done({});
})();
