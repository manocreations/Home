(() => {
  'use strict';
  const root = document.querySelector('#work');
  const studio = document.body.classList.contains('studio');
  const categories = ['Logos', 'Letterheads', 'Posters', 'UI designs'];
  const colors = ['#ffffff','#efefed','#e1e4ff','#ffdcd2','#f9eab5','#d2f0e1','#191a21','#1e2de6'];
  const paths = {
    eye:'M2 12Q12 -4 22 12Q12 28 2 12Z M15 12a3 3 0 1 0-6 0a3 3 0 1 0 6 0',
    download:'M12 3v12m-5-5 5 5 5-5M4 15v5h16v-5',
    upload:'M12 16V3m-5 5 5-5 5 5M4 15v5h16v-5',
    grid:'M3 3h7v7H3ZM14 3h7v7h-7ZM3 14h7v7H3ZM14 14h7v7h-7Z',
    list:'M3 5h2m4 0h12M3 12h2m4 0h12M3 19h2m4 0h12',
    drive:'M3 14l3-10h12l3 10v6H3ZM3 14h18M7 17h1m3 0h1',
    folder:'M3 5h6l2 3h10v12H3ZM3 11h18',
    arrow:'M5 19 19 5M6 5h13v13',
    edit:'m4 15 12-12 5 5-12 12-6 1Zm9-9 5 5',
    plus:'M12 4v16M4 12h16', x:'M5 5l14 14M19 5 5 19',
    back:'m15 5-7 7 7 7', next:'m9 5 7 7-7 7',
    expand:'M14 4h6v6M10 20H4v-6M20 4l-6 6M4 20l6-6'
  };
  function icons(scope) {
    scope.querySelectorAll('[data-icon]').forEach(node => {
      node.innerHTML = '<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="' + paths[node.dataset.icon] + '"/></svg>';
    });
  }
  icons(document);
  let filter = 'All designs', items = [], selected = [], current = 0;
  const pieces = root.querySelector('.pieces');
  const tabs = root.querySelector('.filters');
  const modal = document.createElement('dialog');
  modal.className = 'viewer';
  modal.setAttribute('aria-label','Design preview');
  modal.innerHTML = '<button class="icon dismiss" aria-label="Close preview"><i data-icon="x"></i></button><div class="stage"><img alt=""></div><div class="caption"><div><b></b><span></span></div><div class="actions"><button class="icon prev" aria-label="Previous design"><i data-icon="back"></i></button><span class="count"></span><button class="icon next" aria-label="Next design"><i data-icon="next"></i></button></div></div>';
  document.body.append(modal);
  icons(modal);

  // Disable right-click on gallery images
  document.addEventListener('contextmenu', function(e) {
    if (e.target.closest('.art, .stage')) {
      e.preventDefault();
    }
  });

  // Disable image dragging
  document.addEventListener('dragstart', function(e) {
    if (e.target.closest('.art, .stage')) {
      e.preventDefault();
    }
  });
  function show(index) {
    current = (index + selected.length) % selected.length;
    const item = selected[current];
    const img = modal.querySelector('img');
    img.src = item.src;
    img.alt = item.alt || item.title;
    modal.querySelector('.stage').style.backgroundColor = item.color;
    modal.querySelector('b').textContent = item.title;
    modal.querySelector('.caption span').textContent = item.category;
    modal.querySelector('.count').textContent = (current+1) + ' / ' + selected.length;
    modal.querySelector('.actions').hidden = selected.length < 2;
    if (!modal.open) modal.showModal();
  }
  modal.querySelector('.dismiss').onclick = () => modal.close();
  modal.querySelector('.prev').onclick = () => show(current-1);
  modal.querySelector('.next').onclick = () => show(current+1);
  modal.onkeydown = e => {
    if (e.key === 'ArrowLeft') show(current-1);
    if (e.key === 'ArrowRight') show(current+1);
  };
  modal.onclick = e => { if (e.target === modal) modal.close(); };
  const editor = () => studio && !root.classList.contains('previewing');
  function render(data, active = filter) {
    items = data;
    filter = active;
    pieces.replaceChildren();
    tabs.replaceChildren();
    const manage = editor();
    const available = categories.filter(c => manage || items.some(item => item.category === c));
    if (!available.includes(filter)) filter = 'All designs';
    for (const name of ['All designs', ...available]) {
      const tab = document.createElement('button');
      tab.textContent = name;
      const number = document.createElement('span');
      number.textContent = name === 'All designs' ? items.length : items.filter(item => item.category === name).length;
      tab.append(number);
      tab.setAttribute('aria-pressed',name === filter);
      tab.onclick = () => {
        const left = tabs.scrollLeft;
        render(items,name);
        tabs.scrollLeft = left;
        tabs.querySelector('[aria-pressed=true]').focus({preventScroll:true});
      };
      tabs.append(tab);
    }
    const visible = items.filter(item => filter === 'All designs' || item.category === filter);
    for (const item of visible) {
      const tile = document.createElement('article');
      tile.className = 'piece';
      tile.innerHTML = '<button class="open"><span class="art"><img loading="lazy" alt=""><i data-icon="expand"></i></span><span class="meta"><b></b><small></small></span></button>';
      const art = tile.querySelector('.art');
      art.style.backgroundColor = item.color;
      art.classList.toggle('mark',item.category === 'Logos');
      art.querySelector('img').src = item.src;
      art.querySelector('img').alt = item.alt || '';
      tile.querySelector('b').textContent = item.title;
      tile.querySelector('small').textContent = item.category;
      tile.querySelector('.open').onclick = () => { selected = visible; show(visible.indexOf(item)); };
      if (manage) {
        const edit = document.createElement('button');
        edit.className = 'icon edit';
        edit.innerHTML = '<i data-icon="edit"></i>';
        edit.title = 'Edit ' + item.title;
        edit.setAttribute('aria-label',edit.title);
        edit.onclick = () => window.manoStudio.edit(item);
        tile.append(edit);
      }
      pieces.append(tile);
    }
    if (manage) {
      const add = document.createElement('button');
      add.className = 'drop';
      add.innerHTML = '<span class="drop-content"><i data-icon="plus"></i><b>Drop designs here</b><small>or click to browse files</small><span>PNG · JPG · SVG · WebP</span></span>';
      add.onclick = () => document.querySelector('#files').click();
      pieces.append(add);
    } else if (!items.length) {
      pieces.textContent = 'New work coming soon.';
    }
    icons(pieces);
  }
  window.manoView = { render, colors, categories, icons, category: () => filter };
  if (!studio) {
    if (location.protocol === 'file:' || ['localhost','127.0.0.1'].includes(location.hostname)) {
      root.querySelector('.manage').hidden = false;
    }
    render(window.manoGallery || []);
  }
})();
