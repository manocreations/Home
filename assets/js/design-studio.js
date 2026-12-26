(() => {
  'use strict';
  const $ = id => document.getElementById(id);
  const view = window.manoView;
  const uploader = $('files'), editor = $('editor'), queue = $('queue');
  const prefix = 'window.manoGallery = ';
  let db, items = window.manoGallery || [], editing, staged = [], busy = false;
  const starter = new Map([['mano','assets/img/logo.png'],['love','assets/img/love-permit.png']]);
  function warn(message = '') {
    $('issue').textContent = message;
    $('issue').hidden = !message;
  }
  function render(filter) {
    view.render(items,filter);
    $('export').disabled = busy;
  }
  function setBusy(state) {
    busy = state;
    $('work').inert = state;
    document.querySelector('.studio-head').inert = state;
    $('editForm').inert = state;
  }
  async function load() {
    setBusy(true);
    try {
      const saved = await new Promise((resolve,reject) => {
        const req = indexedDB.open('ManO-studio-v1',1);
        req.onupgradeneeded = () => req.result.createObjectStore('gallery');
        req.onerror = () => reject(req.error);
        req.onsuccess = () => {
          db = req.result;
          const read = db.transaction('gallery').objectStore('gallery').get('draft');
          read.onsuccess = () => resolve(read.result);
          read.onerror = () => reject(read.error);
        };
      });
      if (saved) items = saved;
      $('saved').textContent = saved ? 'Draft saved in this browser' : 'Drafts save in this browser';
    } catch {
      db = null;
      $('saved').textContent = 'Temporary session · Export before closing';
      warn('Browser storage unavailable. Export your gallery to keep your changes.');
    } finally {
      setBusy(false);
      render();
    }
  }
  async function save(data, filter) {
    setBusy(true);
    items = data;
    warn();
    try {
      if (!db) throw Error();
      await new Promise((resolve,reject) => {
        const tx = db.transaction('gallery','readwrite');
        tx.oncomplete = resolve;
        tx.onabort = () => reject(tx.error);
        tx.objectStore('gallery').put(items,'draft');
      });
      $('saved').textContent = 'Draft saved in this browser';
    } catch {
      $('saved').textContent = 'Unsaved · Export before closing';
      warn('Could not save this draft in browser storage. Export it now to keep your changes.');
    } finally {
      setBusy(false);
      render(filter);
    }
  }
  async function processImage(file) {
    if (file.size > 20 * 1024 * 1024) throw Error('over 20 MB');
    if (!['image/png','image/jpeg','image/webp','image/svg+xml'].includes(file.type)) throw Error('unsupported format');
    const image = new Image();
    const url = URL.createObjectURL(file);
    try {
      image.src = url;
      await image.decode();
      const scale = Math.min(1,2400 / Math.max(image.naturalWidth,image.naturalHeight));
      const canvas = document.createElement('canvas');
      canvas.width = Math.max(1,Math.round(image.naturalWidth * scale));
      canvas.height = Math.max(1,Math.round(image.naturalHeight * scale));
      canvas.getContext('2d').drawImage(image,0,0,canvas.width,canvas.height);
      const src = canvas.toDataURL('image/webp',0.94);
      if (!src.startsWith('data:image/')) throw Error();
      const category = view.categories.includes(view.category()) ? view.category() : 'Logos';
      return { id: crypto.randomUUID?.() || Array.from(crypto.getRandomValues(new Uint8Array(16)),n => n.toString(16).padStart(2,'0')).join(''), category, src, alt:'', color:'#ffffff',
        title: file.name.replace(/\.[^.]+$/,'').replace(/[_-]+/g,' ').trim().slice(0,100) || 'Untitled' };
    } finally {
      URL.revokeObjectURL(url);
    }
  }
  function buildRow(item) {
    const row = document.createElement('div');
    row.className = 'entry';
    row.innerHTML = '<div class="sample"><img alt=""></div><div class="fields"><label>Design title<input required maxlength="100" type="text"></label><label>Category<select></select></label><label>Image description (optional)<input type="text" maxlength="240" placeholder="Describe the design for screen readers"></label><div class="palette" role="group" aria-label="Background colour"></div></div>';
    const sample = row.querySelector('.sample');
    sample.querySelector('img').src = item.src;
    const [title,alt] = row.querySelectorAll('input');
    title.value = item.title;
    title.oninput = () => {
      item.title = title.value.trim();
      title.setCustomValidity(item.title ? '' : 'Enter a title');
    };
    alt.value = item.alt;
    alt.oninput = () => item.alt = alt.value.trim();
    const select = row.querySelector('select');
    for (const name of view.categories) select.add(new Option(name,name));
    select.value = item.category;
    select.onchange = () => item.category = select.value;
    const palette = row.querySelector('.palette');
    function paint(color) {
      item.color = color;
      sample.style.backgroundColor = color;
      Array.from(palette.children).forEach((b,i) => b.setAttribute('aria-pressed', view.colors[i] === color));
    }
    view.colors.forEach((color,i) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.style.backgroundColor = color;
      b.title = ['White','Grey','Lavender','Peach','Butter','Mint','Charcoal','Blue'][i];
      b.setAttribute('aria-label',b.title);
      b.onclick = () => paint(color);
      palette.append(b);
    });
    paint(item.color);
    if (!editing) {
      const discard = document.createElement('button');
      discard.type = 'button';
      discard.className = 'icon discard';
      discard.setAttribute('aria-label','Remove file from upload');
      discard.innerHTML = '<i data-icon="x"></i>';
      discard.onclick = () => {
        staged = staged.filter(x => x !== item);
        row.remove();
        if (!staged.length) editor.close();
      };
      row.append(discard);
    }
    view.icons(row);
    queue.append(row);
  }
  function begin(data, existing = false) {
    editing = existing;
    staged = data;
    queue.replaceChildren();
    staged.forEach(buildRow);
    $('edit-heading').textContent = editing ? 'Edit design' : 'Upload designs';
    $('commit').textContent = editing ? 'Save changes' : 'Save designs';
    $('more').hidden = editing;
    $('remove').hidden = !editing;
    editor.showModal();
    queue.scrollTop = 0;
  }
  window.manoStudio = { edit: item => begin([{...item}],true) };
  async function upload(files) {
    if (busy || !files.length) return;
    const adding = editor.open;
    const accepted = [], errors = [];
    const status = $('saved').textContent;
    setBusy(true);
    try {
      for (const file of files) {
        $('saved').textContent = 'Preparing ' + file.name + '…';
        try { accepted.push(await processImage(file)); }
        catch (error) {
          errors.push(file.name + ' — ' + (['over 20 MB','unsupported format'].includes(error.message) ? error.message : 'could not read image'));
        }
      }
    } finally {
      setBusy(false);
      $('saved').textContent = status;
    }
    if (errors.length) alert(errors.join('\n') + '\nChoose PNG, JPG, SVG or WebP images up to 20 MB each.');
    if (!accepted.length) return;
    if (adding) {
      staged.push(...accepted);
      accepted.forEach(buildRow);
      queue.scrollTop = queue.scrollHeight;
    } else begin(accepted);
  }
  uploader.onchange = () => { const files = Array.from(uploader.files); uploader.value = ''; upload(files); };
  $('upload').onclick = $('more').onclick = () => uploader.click();
  $('cancel').onclick = () => editor.close();
  $('editForm').onsubmit = e => {
    e.preventDefault();
    if (busy) return;
    const data = editing ? items.map(item => item.id === staged[0].id ? staged[0] : item) : [...staged,...items];
    editor.close();
    save(data, staged.every(x => x.category === view.category()) ? view.category() : 'All designs');
  };
  $('remove').onclick = () => {
    if (!confirm('Delete “' + staged[0].title + '” from your draft?')) return;
    editor.close();
    save(items.filter(item => item.id !== staged[0].id));
  };
  window.addEventListener('dragover',e => {
    if (!e.dataTransfer.types.includes('Files')) return;
    e.preventDefault();
    if (!document.querySelector('dialog[open]') && !$('work').classList.contains('previewing')) document.body.classList.add('dragging');
  });
  window.addEventListener('dragleave',e => { if (!e.relatedTarget) document.body.classList.remove('dragging'); });
  window.addEventListener('drop',e => {
    e.preventDefault();
    if (document.body.classList.contains('dragging')) upload([...e.dataTransfer.files]);
    document.body.classList.remove('dragging');
  });
  $('how').onclick = () => $('instructions').showModal();
  for (const name of ['grid','list']) $(name).onclick = () => {
    document.querySelector('.pieces').classList.toggle('as-list',name === 'list');
    for (const b of ['grid','list']) $(b).setAttribute('aria-pressed',b === name);
  };
  $('preview').onclick = () => {
    const preview = $('work').classList.toggle('previewing');
    $('preview').innerHTML = preview ? '<i data-icon="back"></i>Back to editor' : '<i data-icon="eye"></i>Preview';
    view.icons($('preview'));
    document.querySelector('h1').innerHTML = preview ? 'Selected work<span>.</span>' : 'My designs<span>.</span>';
    document.querySelector('.kicker').innerHTML = '<span></span>' + (preview ? 'Gallery preview' : 'Portfolio studio');
    $('grid').click();
    render('All designs');
  };
  $('export').onclick = () => {
    const blob = new Blob([prefix, JSON.stringify(items).replaceAll('<','\\u003c'),';\n'], {type:'text/javascript'});
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = 'gallery-data.js';
    link.click();
    setTimeout(() => URL.revokeObjectURL(link.href),60000);
    $('instructions').showModal();
  };
  // Only accept the data portion of an export. Never run imported code.
  function parse(text) {
    text = text.trim();
    if (!text.startsWith(prefix) || !text.endsWith(';')) throw Error();
    const data = JSON.parse(text.slice(prefix.length,-1));
    const ids = new Set();
    return data.map(({id,src,title,alt,category,color}) => {
      if (typeof id !== 'string' || !/^[a-z0-9-]{1,64}$/i.test(id) || ids.has(id) ||
          typeof title !== 'string' || !title.trim() || title.length > 100 ||
          typeof alt !== 'string' || alt.length > 240 ||
          !view.colors.includes(color) || !view.categories.includes(category) ||
          typeof src !== 'string' || !(starter.get(id) === src ||
          /^data:image\/(webp|png);base64,[A-Za-z0-9+/]+=*$/.test(src))) throw Error();
      ids.add(id);
      return {id,src,title,alt,category,color};
    });
  }
  $('restore').onclick = () => $('importFile').click();
  $('importFile').onchange = async e => {
    const file = e.target.files[0];
    e.target.value = '';
    if (!file) return;
    try {
      const data = parse(await file.text());
      if (confirm('Replace this browser draft with ' + data.length + ' imported designs?')) await save(data,'All designs');
    } catch { warn('Invalid gallery. Choose the gallery-data.js file downloaded from this studio.'); }
  };
  load();
})();
