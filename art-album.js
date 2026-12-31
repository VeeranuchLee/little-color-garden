"use strict";

// My Art — the in-app album (owner brief, 2026-12-28). A child saves a
// finished or unfinished picture from any mode ("Save to My Art") and looks
// at it later, from the apricot door on the mode menu. Never lose or
// overwrite a saved picture: saves only add, the only removal is the
// child's own two-tap delete, and a storage that will not open keeps the
// picture for this visit instead of dropping it.
//
// The storage is nail-salon-app/photo-album.js's proven design: pictures
// kept as bytes plus a type (older iPad Safari, and Safari private
// browsing, refuse Blobs in IndexedDB while accepting an ArrayBuffer), the
// count and the add in one readwrite transaction so two tabs agree on the
// limit, a three-second give-up on opening, a version change that closes
// the database, a Test Hub slot kept apart in the database name, and a
// this-visit list when storage fails.
//
// save() copies its source canvas at once, before its first await, so a
// mode may redraw its own canvas the moment the call returns (Stamping
// does exactly that to bring its selection ring back). The result is
// { ok, message, kept } with kept one of "saved" (in the album for good),
// "visit" (kept for this visit — storage away, or it never left the
// child's hands) and "full" (the album is full; kept for this visit, and
// said kindly).
(() => {
  const MAX_ART = 60;
  const LONGEST_SIDE = 1200;
  // Test Hub shares the live origin; keep each staging slot's art apart.
  const testSlot = location.pathname.match(/\/test-apps\/([^/]+)/);
  const dbName = testSlot ? "color-garden-art@" + testSlot[1] : "color-garden-art";
  const storeName = "pictures";
  const byId = (id) => document.getElementById(id);

  const albumScreen = byId("artAlbumScreen");
  if (!albumScreen) return;
  const backButton = byId("artAlbumBack");
  const countElement = byId("artAlbumCount");
  const statusElement = byId("artAlbumStatus");
  const gridPage = byId("artAlbumGridPage");
  const grid = byId("artAlbumGrid");
  const emptyMessage = byId("artAlbumEmpty");
  const viewer = byId("artAlbumViewer");
  const pictureElement = byId("artAlbumPicture");
  const captionElement = byId("artAlbumCaption");
  const prevButton = byId("artAlbumPrev");
  const nextButton = byId("artAlbumNext");
  const deleteButton = byId("artAlbumDelete");
  const confirmBox = byId("artAlbumConfirm");
  const animateButton = byId("artAlbumAnimate");
  const shareButton = byId("artAlbumShare");
  const keepButton = byId("artAlbumKeep");
  const removeButton = byId("artAlbumRemove");
  const toast = byId("artSaveToast");
  const toastThumb = byId("artToastThumb");
  const toastMessage = byId("artToastMessage");
  const toastOpen = byId("artToastOpen");
  const menuButton = byId("modeMenuArt");

  let dbPromise;
  let storageLimited = false;
  let savedArt = [];
  let sessionArt = [];
  let sessionId = 0;
  let currentEntry = null;
  let deleting = false;
  let saving = false;
  let returnScreen = null;
  let returnBackground = "";
  let openRequest = 0;
  let toastTimer;
  const urls = new Map();

  const messages = {
    saved: "Saved to My Art.",
    visit: "Saved for this visit.",
    full: "My Art is full. Delete a picture to make room."
  };

  // ---- storage (photo-album.js's design) ---------------------------------

  function openDb() {
    if (!dbPromise) {
      dbPromise = new Promise((resolve, reject) => {
        const request = indexedDB.open(dbName, 1);
        let timedOut = false;
        const timer = setTimeout(() => {
          timedOut = true;
          reject(new Error("My Art storage timed out"));
        }, 3000);
        request.onupgradeneeded = () => {
          try {
            request.result.createObjectStore(storeName, { keyPath: "id", autoIncrement: true });
          } catch (error) {
            request.transaction.abort();
            reject(error);
          }
        };
        request.onerror = () => {
          clearTimeout(timer);
          reject(request.error);
        };
        request.onsuccess = () => {
          clearTimeout(timer);
          const db = request.result;
          if (timedOut) {
            db.close();
            return;
          }
          db.onversionchange = () => {
            db.close();
            dbPromise = null;
          };
          resolve(db);
        };
      }).catch(() => {
        dbPromise = null; // the next save tries again
        return null;
      });
    }
    return dbPromise;
  }

  async function transaction(mode, work) {
    const db = await openDb();
    if (!db) throw new Error("My Art storage is unavailable");
    return new Promise((resolve, reject) => {
      const tx = db.transaction(storeName, mode);
      let result;
      tx.oncomplete = () => resolve(result);
      tx.onabort = () => reject(tx.error || new Error("My Art storage was interrupted"));
      work(tx.objectStore(storeName), (value) => { result = value; });
    });
  }

  async function refreshSaved() {
    try {
      savedArt = await transaction("readonly", (store, finish) => {
        const request = store.getAll();
        request.onsuccess = () => finish(request.result);
      });
      storageLimited = false;
    } catch (_) {
      storageLimited = true;
    }
  }

  // Stored as bytes plus a type rather than as a Blob: older iPad Safari
  // versions, and Safari private browsing, refuse Blobs in IndexedDB while
  // accepting an ArrayBuffer.
  function blobBytes(blob) {
    if (blob.arrayBuffer) return blob.arrayBuffer();
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(reader.result);
      reader.onerror = () => reject(reader.error);
      reader.readAsArrayBuffer(blob);
    });
  }

  function entries() {
    return [...savedArt, ...sessionArt].sort((a, b) => b.createdAt - a.createdAt
      || Number(!!b.temporary) - Number(!!a.temporary)
      || Math.abs(b.id) - Math.abs(a.id));
  }

  async function storeArt(record) {
    try {
      const id = await transaction("readwrite", (store, finish) => {
        // Count and add in the same transaction so two tabs share the limit.
        const count = store.count();
        count.onsuccess = () => {
          if (count.result >= MAX_ART) {
            finish(null);
            return;
          }
          try {
            const add = store.add(record);
            add.onsuccess = () => finish(add.result);
          } catch (_) {
            store.transaction.abort();
          }
        };
      });
      await refreshSaved();
      return id === null ? "full" : "saved";
    } catch (_) {
      storageLimited = true;
      if (entries().length >= MAX_ART) return "full";
      sessionArt.push({ ...record, id: --sessionId, temporary: true });
      return "visit";
    }
  }

  // ---- saving ------------------------------------------------------------

  function thumbnail(source) {
    const thumb = document.createElement("canvas");
    thumb.width = 132;
    thumb.height = 99;
    const context = thumb.getContext("2d");
    context.fillStyle = "#fff";
    context.fillRect(0, 0, 132, 99);
    const scale = Math.max(132 / source.width, 99 / source.height);
    context.drawImage(source, (132 - source.width * scale) / 2, (99 - source.height * scale) / 2,
      source.width * scale, source.height * scale);
    try {
      return thumb.toDataURL("image/png");
    } catch (_) {
      return "";
    }
  }

  async function save(source, meta) {
    const info = meta || {};
    if (!source || typeof source.toBlob !== "function" || !source.width || !source.height) {
      return { ok: false, message: "Nothing to save yet.", kept: "visit" };
    }
    if (saving) {
      // One save at a time: a second tap while a picture is already going
      // in is ignored, and the toast keeps the first save's news.
      return { ok: false, message: "Still saving your picture.", kept: "visit" };
    }
    saving = true;
    try {
      // Copied at once, before the first await, on a white ground and no
      // longer than 1200px on the long side.
      const scale = Math.min(1, LONGEST_SIDE / Math.max(source.width, source.height));
      const width = Math.max(1, Math.round(source.width * scale));
      const height = Math.max(1, Math.round(source.height * scale));
      const copy = document.createElement("canvas");
      copy.width = width;
      copy.height = height;
      const context = copy.getContext("2d");
      context.fillStyle = "#fff";
      context.fillRect(0, 0, width, height);
      context.drawImage(source, 0, 0, width, height);
      const thumb = thumbnail(copy);
      const encode = (type) => new Promise((resolve) => copy.toBlob(resolve, type, .88));
      let blob = await encode("image/webp");
      if (blob && blob.type !== "image/webp") blob = await encode("image/jpeg");
      if (!blob || (blob.type !== "image/webp" && blob.type !== "image/jpeg")) {
        throw new Error("The picture could not be encoded");
      }
      const record = {
        bytes: await blobBytes(blob),
        type: blob.type,
        mode: String(info.mode || "picture"),
        title: String(info.title || "my picture"),
        createdAt: Date.now(),
        w: width,
        h: height
      };
      const kept = await storeArt(record);
      if (kept === "full") {
        // Said kindly, and never dropped: the picture stays with the child
        // for this visit, and deleting one from My Art makes room again.
        sessionArt.push({ ...record, id: --sessionId, temporary: true });
      }
      const message = messages[kept] || messages.visit;
      showToast(message, kept === "full" ? "" : thumb);
      return { ok: kept !== "full", message, kept };
    } catch (_) {
      const message = "The picture did not save. Try again.";
      showToast(message, "");
      return { ok: false, message, kept: "visit" };
    } finally {
      saving = false;
    }
  }

  // ---- the save toast: three seconds over whatever screen the child is on -

  function showToast(message, thumb) {
    if (!toast) return;
    window.clearTimeout(toastTimer);
    toastMessage.textContent = message;
    toastThumb.hidden = !thumb;
    if (thumb) toastThumb.src = thumb;
    toast.hidden = false;
    toastTimer = window.setTimeout(() => { toast.hidden = true; }, 3000);
  }

  if (toastOpen) toastOpen.addEventListener("click", () => {
    window.clearTimeout(toastTimer);
    toast.hidden = true;
    open();
  });

  // ---- object URLs (made once, released when their picture goes) --------

  function urlFor(entry) {
    if (!urls.has(entry.id)) {
      urls.set(entry.id, URL.createObjectURL(new Blob([entry.bytes], { type: entry.type })));
    }
    return urls.get(entry.id);
  }

  function releaseUrls(present) {
    for (const [id, url] of urls) {
      if (!present.has(id)) {
        URL.revokeObjectURL(url);
        urls.delete(id);
      }
    }
  }

  // ---- the grid and the viewer -------------------------------------------

  function backLabel() {
    if (currentEntry) return "Back to My Art";
    if (returnScreen && returnScreen.id === "modeMenuScreen") return "Back to the menu";
    return "Back to my picture";
  }

  function showGrid(focusId) {
    currentEntry = null;
    confirmBox.hidden = true;
    deleteButton.hidden = false;
    viewer.hidden = true;
    gridPage.hidden = false;
    pictureElement.removeAttribute("src");
    backButton.setAttribute("aria-label", backLabel());
    const list = entries();
    releaseUrls(new Set(list.map((entry) => entry.id)));
    countElement.textContent = list.length + " / " + MAX_ART;
    emptyMessage.hidden = list.length !== 0;
    statusElement.textContent = storageLimited ? "New pictures stay here only until you close Color Garden." : "";
    let focusTarget = null;
    grid.replaceChildren(...list.map((entry, index) => {
      const tile = document.createElement("button");
      tile.className = "art-tile";
      tile.type = "button";
      tile.setAttribute("aria-label", "View picture " + (index + 1) + (entry.title ? ": " + entry.title : ""));
      const image = document.createElement("img");
      image.alt = "";
      image.loading = "lazy";
      image.src = urlFor(entry);
      tile.append(image);
      if (entry.temporary) {
        const note = document.createElement("span");
        note.className = "art-tile-note";
        note.textContent = "This visit";
        tile.append(note);
      }
      tile.addEventListener("click", () => showPicture(entry));
      if (entry.id === focusId) focusTarget = tile;
      return tile;
    }));
    if (focusTarget) focusTarget.focus();
    else if (!grid.childElementCount) backButton.focus();
  }

  function showPicture(entry) {
    currentEntry = entry;
    confirmBox.hidden = true;
    deleteButton.hidden = false;
    pictureElement.src = urlFor(entry);
    pictureElement.alt = entry.title || "Saved picture";
    captionElement.textContent = entry.title || "";
    // Art Studio reads this album itself, so only a picture that is really in it can go there.
    if (animateButton) animateButton.hidden = !!entry.temporary;
    statusElement.textContent = storageLimited ? "New pictures stay here only until you close Color Garden." : "";
    gridPage.hidden = true;
    viewer.hidden = false;
    backButton.setAttribute("aria-label", backLabel());
    const list = entries();
    const index = list.findIndex((item) => item.id === entry.id);
    prevButton.disabled = index <= 0;
    nextButton.disabled = index === -1 || index >= list.length - 1;
    backButton.focus();
  }

  function stepPicture(step) {
    if (!currentEntry) return;
    const list = entries();
    const index = list.findIndex((item) => item.id === currentEntry.id);
    const next = list[index + step];
    if (next) showPicture(next);
  }

  // To Art Studio, which shares this site and opens the picture by its name.
  function animatePicture() {
    if (!currentEntry || currentEntry.temporary) return;
    location.href = animateButton.dataset.artStudio + "?my-art=" + encodeURIComponent(dbName + ":" + currentEntry.id);
  }

  // Out of the app: the iPad's share sheet (Save Image puts it in Photos), or a download.
  // Always a PNG or JPEG, because Photos and other apps may refuse WebP.
  async function saveImage() {
    if (!currentEntry || shareButton.disabled) return;
    shareButton.disabled = true;
    try {
      const width = pictureElement.naturalWidth;
      const height = pictureElement.naturalHeight;
      if (!width || !height) throw new Error("The picture is not ready");
      const canvas = document.createElement("canvas");
      canvas.width = width;
      canvas.height = height;
      canvas.getContext("2d").drawImage(pictureElement, 0, 0);
      const blob = await new Promise((resolve) => canvas.toBlob(resolve, "image/png"));
      if (!blob) throw new Error("The picture could not be made");
      const name = (currentEntry.title || "my picture").replace(/[^\w -]+/g, "").trim() || "my picture";
      const file = typeof File === "function" ? new File([blob], name + ".png", { type: "image/png" }) : null;
      if (file && navigator.canShare && navigator.canShare({ files: [file] })) {
        await navigator.share({ files: [file] });
      } else {
        const link = document.createElement("a");
        link.href = URL.createObjectURL(blob);
        link.download = name + ".png";
        document.body.append(link);
        link.click();
        link.remove();
        setTimeout(() => URL.revokeObjectURL(link.href), 10000);
        statusElement.textContent = "Image saved.";
      }
    } catch (error) {
      if (!error || error.name !== "AbortError") statusElement.textContent = "The image did not save. Try again.";
    } finally {
      shareButton.disabled = false;
    }
  }

  function keepPicture() {
    confirmBox.hidden = true;
    deleteButton.hidden = false;
    deleteButton.focus();
  }

  async function removePicture() {
    if (deleting || !currentEntry) return;
    deleting = true;
    keepButton.disabled = true;
    removeButton.disabled = true;
    try {
      const entry = currentEntry;
      if (entry.temporary) {
        sessionArt = sessionArt.filter((item) => item.id !== entry.id);
      } else {
        await transaction("readwrite", (store) => store.delete(entry.id));
        savedArt = savedArt.filter((item) => item.id !== entry.id);
        // Room again: a picture that was only kept for this visit moves in.
        if (sessionArt.length) {
          const { id, temporary, ...record } = sessionArt[0];
          if (await storeArt(record) === "saved") sessionArt = sessionArt.filter((item) => item.id !== id);
        }
      }
      showGrid();
      statusElement.textContent = "Picture deleted.";
      backButton.focus();
    } catch (_) {
      statusElement.textContent = "That picture is still here. Try again.";
      keepPicture();
    } finally {
      deleting = false;
      keepButton.disabled = false;
      removeButton.disabled = false;
    }
  }

  // ---- opening and leaving ----------------------------------------------

  async function open() {
    if (!albumScreen.hidden) {
      await refresh();
      return;
    }
    if (typeof window.stopMenuMusic === "function") window.stopMenuMusic();
    // Remember where the child came from: back from the grid returns there.
    returnScreen = document.querySelector(".screen:not([hidden])");
    returnBackground = document.body.style.background;
    document.querySelectorAll(".screen").forEach((screen) => { screen.hidden = true; });
    albumScreen.hidden = false;
    document.body.style.background = "#6f52d6";
    gridPage.hidden = false;
    viewer.hidden = true;
    grid.replaceChildren();
    countElement.textContent = "";
    emptyMessage.hidden = true;
    statusElement.textContent = "Opening My Art…";
    currentEntry = null;
    backButton.setAttribute("aria-label", backLabel());
    const request = ++openRequest;
    try {
      await refreshSaved();
      if (request === openRequest) showGrid();
    } catch (_) {
      if (request === openRequest) statusElement.textContent = "My Art could not open. Please try again.";
    }
  }

  async function refresh() {
    await refreshSaved();
    if (albumScreen.hidden) return;
    if (currentEntry) {
      const still = entries().find((entry) => entry.id === currentEntry.id);
      if (still) {
        showPicture(still);
        return;
      }
    }
    showGrid();
  }

  function closeAlbum() {
    document.querySelectorAll(".screen").forEach((screen) => { screen.hidden = true; });
    const target = returnScreen;
    if (target && target !== albumScreen) {
      target.hidden = false;
      document.body.style.background = returnBackground;
      if (target.id === "modeMenuScreen" && menuButton) menuButton.focus();
    } else if (typeof window.showModeMenu === "function") {
      window.showModeMenu();
    } else {
      albumScreen.hidden = false;
    }
    returnScreen = null;
  }

  function goBack() {
    if (deleting) return;
    if (!confirmBox.hidden) {
      keepPicture();
    } else if (currentEntry) {
      showGrid(currentEntry.id);
    } else {
      closeAlbum();
    }
  }

  if (menuButton) menuButton.addEventListener("click", () => { open(); });
  if (backButton) backButton.addEventListener("click", goBack);
  if (prevButton) prevButton.addEventListener("click", () => stepPicture(-1));
  if (nextButton) nextButton.addEventListener("click", () => stepPicture(1));
  if (deleteButton) deleteButton.addEventListener("click", () => {
    if (!currentEntry) return;
    deleteButton.hidden = true;
    confirmBox.hidden = false;
    keepButton.focus();
  });
  if (animateButton) animateButton.addEventListener("click", animatePicture);
  if (shareButton) shareButton.addEventListener("click", saveImage);
  if (keepButton) keepButton.addEventListener("click", keepPicture);
  if (removeButton) removeButton.addEventListener("click", removePicture);
  window.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && !albumScreen.hidden) goBack();
  });

  window.cgArtAlbum = { save, open, refresh };

  // Warm the list once so the first open is quick.
  refreshSaved();
})();
