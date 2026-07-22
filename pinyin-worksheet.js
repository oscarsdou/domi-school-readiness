(() => {
  const params = new URLSearchParams(location.search);
  if (params.get('mode') === 'name') return;

  const pinyinGroups = [
    ['声母', ['b', 'p', 'm', 'f', 'd', 't', 'n', 'l', 'g', 'k', 'h', 'j', 'q', 'x', 'zh', 'ch', 'sh', 'r', 'z', 'c', 's', 'y', 'w']],
    ['韵母', ['a', 'o', 'e', 'i', 'u', 'ü', 'ai', 'ei', 'ui', 'ao', 'ou', 'iu', 'ie', 'üe', 'er', 'an', 'en', 'in', 'un', 'ün', 'ang', 'eng', 'ing', 'ong']],
    ['整体认读', ['zhi', 'chi', 'shi', 'ri', 'zi', 'ci', 'si', 'yi', 'wu', 'yu', 'ye', 'yue', 'yuan', 'yin', 'yun', 'ying']]
  ];
  const allPinyin = pinyinGroups.flatMap(([, items]) => items);
  const allowed = new Set(allPinyin);
  const requested = (params.get('chars') || '').split(/[、,，\s]+/).filter((item) => allowed.has(item));
  let selectedPinyin = Array.from(new Set(requested)).slice(0, 10);
  if (!selectedPinyin.length) selectedPinyin = ['a', 'o', 'e'];

  const clean = (value) => String(value || '').replace(/\s+/g, ' ').trim();
  const toast = (message) => {
    let node = document.getElementById('pinyin-worksheet-toast');
    if (!node) {
      node = document.createElement('div');
      node.id = 'pinyin-worksheet-toast';
      node.className = 'fixed left-1/2 bottom-28 -translate-x-1/2 z-[120] rounded-full bg-primary text-white px-5 py-3 text-sm font-bold shadow-xl transition-opacity';
      document.body.appendChild(node);
    }
    node.textContent = message;
    node.classList.remove('opacity-0');
    clearTimeout(node.hideTimer);
    node.hideTimer = setTimeout(() => node.classList.add('opacity-0'), 1800);
  };

  const selectionHeading = Array.from(document.querySelectorAll('h3')).find((node) => clean(node.textContent).includes('已选择拼音字母'));
  const selectionList = selectionHeading?.closest('section')?.querySelector('.flex.flex-wrap.gap-2');
  const previewContent = document.querySelector('.a4-preview .relative.z-10');
  const preview = document.querySelector('.a4-preview');
  const previewFooter = previewContent ? Array.from(previewContent.children).find((node) => node.classList.contains('mt-auto')) : null;
  if (preview) {
    preview.classList.add('cursor-pointer');
    preview.setAttribute('role', 'button');
    preview.setAttribute('tabindex', '0');
    preview.setAttribute('aria-label', '点击保存拼音字帖图片');
    preview.addEventListener('click', () => window.downloadWorksheetImage?.('拼音字帖', selectedPinyin));
  }

  const createPracticeRow = (value) => {
    const row = document.createElement('div');
    row.className = 'grid grid-cols-5 gap-0 border border-secondary/30 h-8';
    ['opacity-90', 'opacity-35', 'opacity-15', '', ''].forEach((opacity, index) => {
      const cell = document.createElement('div');
      cell.className = `flex items-center justify-center${index < 4 ? ' border-r border-secondary/30' : ''}`;
      if (index < 3) {
        const sample = document.createElement('span');
        sample.className = `text-xl text-black font-serif ${opacity}`;
        sample.textContent = value;
        cell.appendChild(sample);
      }
      row.appendChild(cell);
    });
    return row;
  };

  const renderWorksheet = () => {
    if (selectionList) {
      selectionList.replaceChildren();
      selectedPinyin.forEach((value) => {
        const chip = document.createElement('button');
        chip.type = 'button';
        chip.className = 'bg-surface-container-lowest border border-outline-variant rounded-xl px-4 py-2 flex items-center gap-2 shadow-sm';
        chip.setAttribute('aria-label', `移除${value}`);
        chip.innerHTML = `<span class="text-headline-md-mobile text-secondary font-bold"></span><span class="material-symbols-outlined text-outline text-[16px]">close</span>`;
        chip.firstElementChild.textContent = value;
        chip.addEventListener('click', () => {
          if (selectedPinyin.length === 1) return toast('至少保留一个拼音');
          selectedPinyin = selectedPinyin.filter((item) => item !== value);
          renderWorksheet();
        });
        selectionList.appendChild(chip);
      });
      const addButton = document.createElement('button');
      addButton.type = 'button';
      addButton.className = 'bg-secondary-container/20 border border-dashed border-secondary rounded-xl px-4 py-2 flex items-center gap-1';
      addButton.innerHTML = '<span class="material-symbols-outlined text-secondary text-[20px]">add</span><span class="text-secondary font-label-sm">添加更多</span>';
      addButton.addEventListener('click', openPinyinSelector);
      selectionList.appendChild(addButton);
    }

    if (previewContent && previewFooter) {
      previewContent.classList.remove('gap-8');
      previewContent.classList.add('gap-2');
      Array.from(previewContent.children).filter((node) => node.matches('.grid.grid-cols-5')).forEach((node) => node.remove());
      const rows = Array.from({ length: 10 }, (_, index) => selectedPinyin[index % selectedPinyin.length]);
      rows.forEach((value) => previewContent.insertBefore(createPracticeRow(value), previewFooter));
    }
  };

  const closeModal = (modal) => {
    modal.classList.add('hidden');
    modal.classList.remove('flex');
  };

  const ensureModal = () => {
    let modal = document.getElementById('pinyin-selector');
    if (modal) return modal;
    modal = document.createElement('div');
    modal.id = 'pinyin-selector';
    modal.className = 'fixed inset-0 z-[110] hidden items-end justify-center bg-black/55 p-3 sm:items-center';
    modal.innerHTML = '<div class="w-full max-w-md max-h-[86dvh] overflow-hidden rounded-3xl bg-surface shadow-2xl flex flex-col"><div class="flex items-center justify-between px-5 py-4 border-b border-outline-variant"><div><h2 class="font-bold text-lg text-primary">选择拼音</h2><p id="pinyin-selector-count" class="text-xs text-on-surface-variant mt-1"></p></div><button id="pinyin-selector-close" type="button" class="w-10 h-10 rounded-full bg-white flex items-center justify-center" aria-label="关闭"><span class="material-symbols-outlined">close</span></button></div><div id="pinyin-selector-groups" class="overflow-y-auto p-5 space-y-5"></div><div class="p-4 border-t border-outline-variant bg-white"><button id="pinyin-selector-confirm" type="button" class="w-full rounded-2xl bg-secondary text-white font-bold py-3.5 shadow-md">生成拼音字帖</button></div></div>';
    document.body.appendChild(modal);
    modal.querySelector('#pinyin-selector-close').addEventListener('click', () => closeModal(modal));
    modal.addEventListener('click', (event) => { if (event.target === modal) closeModal(modal); });
    return modal;
  };

  function openPinyinSelector() {
    const modal = ensureModal();
    const groups = modal.querySelector('#pinyin-selector-groups');
    const count = modal.querySelector('#pinyin-selector-count');
    let draft = [...selectedPinyin];
    const renderChoices = () => {
      count.textContent = `已选择 ${draft.length}/10，一页最多10个拼音`;
      groups.replaceChildren();
      pinyinGroups.forEach(([title, values]) => {
        const section = document.createElement('section');
        const heading = document.createElement('h3');
        heading.className = 'font-bold text-primary mb-2';
        heading.textContent = title;
        const grid = document.createElement('div');
        grid.className = 'grid grid-cols-5 gap-2';
        values.forEach((value) => {
          const selected = draft.includes(value);
          const button = document.createElement('button');
          button.type = 'button';
          button.className = `min-h-11 rounded-xl border text-sm font-bold active:scale-95 ${selected ? 'bg-secondary text-white border-secondary' : 'bg-white text-primary border-outline-variant'}`;
          button.textContent = value;
          button.setAttribute('aria-pressed', String(selected));
          button.addEventListener('click', () => {
            if (selected) {
              if (draft.length === 1) return toast('至少保留一个拼音');
              draft = draft.filter((item) => item !== value);
            } else {
              if (draft.length >= 10) return toast('一页最多选择10个拼音');
              draft.push(value);
            }
            renderChoices();
          });
          grid.appendChild(button);
        });
        section.append(heading, grid);
        groups.appendChild(section);
      });
    };
    renderChoices();
    modal.querySelector('#pinyin-selector-confirm').onclick = () => {
      selectedPinyin = [...draft];
      renderWorksheet();
      closeModal(modal);
      toast('拼音字帖已更新');
    };
    modal.classList.remove('hidden');
    modal.classList.add('flex');
  }

  window.addEventListener('open-pinyin-selector', openPinyinSelector);
  renderWorksheet();
})();
