// THE BOOK OF THE LAND (play/game/book/, built from design/world/lore by design/world/lore/wiki/build.js): the lore as a wiki, laid over the whole game in a frame of its own.
// GameBook.open(at): at, if given, the name of an article ('sevar'). The book closes with Escape or its own button and tells so with a message; what stood under it is as it was.
(function (root) {
'use strict';
const doc = root.document; let box = null, before = null;
function close() { if (!box) return; box.remove(); box = null; root.removeEventListener('keydown', keys, true); if (before && before.isConnected) before.focus(); before = null; }
function keys(e) { if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); close(); } else e.stopPropagation(); }   // no key reaches the game while the book lies open
function open(at) { if (!box) { before = doc.activeElement; box = doc.createElement('div'); box.id = 'gamebook'; box.style.cssText = 'position:fixed;inset:0;z-index:9000;background:#14171c';
    const f = doc.createElement('iframe'); f.title = 'The Book of the Land'; f.src = 'book/index.html' + (at ? '#' + at : ''); f.style.cssText = 'width:100%;height:100%;border:0;display:block;color-scheme:dark'; f.addEventListener('load', () => f.contentWindow.focus()); box.appendChild(f); doc.body.appendChild(box); root.addEventListener('keydown', keys, true); }
  else if (at) box.firstChild.contentWindow.postMessage({ book: 'open', at }, '*'); }
root.addEventListener('message', e => { if (box && e.source === box.firstChild.contentWindow && e.data && e.data.book === 'close') close(); });
root.GameBook = { open, close, get isOpen() { return !!box; } };
})(window);
