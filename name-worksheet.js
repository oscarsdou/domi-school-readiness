(() => {
  const params = new URLSearchParams(location.search);
  if (params.get('mode') !== 'name') return;

  const allowedNameChars = [
    '哆', '咪', '张', '珈', '豪', '周', '奕', '含', '颉', '沐', '莀', '奇', '林', '李',
    '霏', '彦', '辰', '晨', '陈', '姝', '懿', '石', '昕', '若', '代', '安',
    '泽', '苏', '艺', '刘', '灿', '熙', '马', '展', '禄', '世', '涵', '宸',
    '莯', '罗', '尧', '洲', '宇', '杨', '觐', '仲', '家', '运', '郑', '屹',
    '郭', '语', '王', '霞', '启', '梵', '卞', '钰', '赵', '奚', '笛', '婉',
    '初', '田', '昱', '萱', '师', '诗', '昊', '谢', '何', '昀', '窦', '均', '陶'
  ];
  const allowedSet = new Set(allowedNameChars);
  const displayNameChars = [...allowedNameChars].sort(() => Math.random() - 0.5);
  const requested = (params.get('chars') || '').split(/[、,，\s]+/).filter((char) => allowedSet.has(char));
  let selectedNameChars = Array.from(new Set(requested)).slice(0, 4);
  if (!selectedNameChars.length) selectedNameChars = ['哆', '咪'];

  const clean = (value) => String(value || '').replace(/\s+/g, ' ').trim();
  const toast = (message) => {
    let node = document.getElementById('name-worksheet-toast');
    if (!node) {
      node = document.createElement('div');
      node.id = 'name-worksheet-toast';
      node.className = 'fixed left-1/2 bottom-28 -translate-x-1/2 z-[100] rounded-full bg-primary text-white px-5 py-3 text-sm font-bold shadow-xl transition-opacity';
      document.body.appendChild(node);
    }
    node.textContent = message;
    node.classList.remove('opacity-0');
    clearTimeout(node.hideTimer);
    node.hideTimer = setTimeout(() => node.classList.add('opacity-0'), 1800);
  };

  const heading = Array.from(document.querySelectorAll('h1, h2')).find((node) => clean(node.textContent).includes('字帖生成预览'));
  if (heading) heading.textContent = '姓名字帖生成';

  const selectionHeading = Array.from(document.querySelectorAll('h3')).find((node) => clean(node.textContent).includes('已选择拼音字母'));
  if (selectionHeading) selectionHeading.textContent = '已选择姓名用字';
  const selectionList = selectionHeading?.closest('section')?.querySelector('.flex.flex-wrap.gap-2');
  const previewContent = document.querySelector('.a4-preview .relative.z-10');
  const preview = document.querySelector('.a4-preview');
  const previewFooter = previewContent ? Array.from(previewContent.children).find((node) => node.classList.contains('mt-auto')) : null;
  const previewTitle = previewContent?.querySelector('.flex.justify-between span');
  if (previewTitle) previewTitle.textContent = '';
  if (preview) {
    preview.classList.add('cursor-pointer');
    preview.setAttribute('role', 'button');
    preview.setAttribute('tabindex', '0');
    preview.setAttribute('aria-label', '点击保存姓名字帖图片');
    preview.addEventListener('click', () => window.downloadWorksheetImage?.('姓名字帖', selectedNameChars));
  }

  const createPracticeRow = (char) => {
    const row = document.createElement('div');
    row.className = 'grid grid-cols-5 gap-0 border border-secondary/30 h-8';
    ['opacity-90', 'opacity-35', 'opacity-15', '', ''].forEach((opacity, index) => {
      const cell = document.createElement('div');
      cell.className = `flex items-center justify-center${index < 4 ? ' border-r border-secondary/30' : ''}`;
      if (index < 3) {
        const sample = document.createElement('span');
        sample.className = `text-xl text-black font-serif ${opacity}`;
        sample.textContent = char;
        cell.appendChild(sample);
      }
      row.appendChild(cell);
    });
    return row;
  };

  const renderWorksheet = () => {
    if (selectionList) {
      selectionList.replaceChildren();
      selectedNameChars.forEach((char) => {
        const chip = document.createElement('button');
        chip.type = 'button';
        chip.className = 'bg-surface-container-lowest border border-outline-variant rounded-xl px-4 py-2 flex items-center gap-2 shadow-sm';
        chip.setAttribute('aria-label', `移除${char}`);
        const label = document.createElement('span');
        label.className = 'text-headline-md-mobile text-secondary font-bold';
        label.textContent = char;
        const close = document.createElement('span');
        close.className = 'material-symbols-outlined text-outline text-[16px]';
        close.textContent = 'close';
        chip.append(label, close);
        chip.addEventListener('click', () => {
          if (selectedNameChars.length === 1) return toast('至少保留一个字');
          selectedNameChars = selectedNameChars.filter((item) => item !== char);
          renderWorksheet();
        });
        selectionList.appendChild(chip);
      });
      const addButton = document.createElement('button');
      addButton.type = 'button';
      addButton.className = 'bg-secondary-container/20 border border-dashed border-secondary rounded-xl px-4 py-2 flex items-center gap-1';
      addButton.innerHTML = '<span class="material-symbols-outlined text-secondary text-[20px]">add</span><span class="text-secondary font-label-sm">添加更多</span>';
      addButton.addEventListener('click', openNameSelector);
      selectionList.appendChild(addButton);
    }

    if (previewContent && previewFooter) {
      previewContent.classList.remove('gap-8');
      previewContent.classList.add('gap-2');
      Array.from(previewContent.children).filter((node) => node.matches('.grid.grid-cols-5')).forEach((node) => node.remove());
      const rows = Array.from({ length: 10 }, (_, index) => selectedNameChars[index % selectedNameChars.length]);
      rows.forEach((char) => previewContent.insertBefore(createPracticeRow(char), previewFooter));
    }
  };

  const ensureModal = () => {
    let modal = document.getElementById('name-char-selector');
    if (modal) return modal;
    modal = document.createElement('div');
    modal.id = 'name-char-selector';
    modal.className = 'fixed inset-0 z-[110] hidden items-end justify-center bg-black/55 p-3 sm:items-center';
    modal.innerHTML = '<div class="w-full max-w-md max-h-[82dvh] overflow-hidden rounded-3xl bg-surface shadow-2xl flex flex-col"><div class="flex items-center justify-between px-5 py-4 border-b border-outline-variant"><div><h2 class="font-bold text-lg text-primary">选择姓名用字</h2><p class="text-xs text-on-surface-variant mt-1">最多选择4个字</p></div><button id="name-char-close" type="button" class="w-10 h-10 rounded-full bg-white flex items-center justify-center" aria-label="关闭"><span class="material-symbols-outlined">close</span></button></div><div id="name-char-grid" class="grid grid-cols-6 gap-2 overflow-y-auto p-5"></div><div class="p-4 border-t border-outline-variant bg-white"><button id="name-char-confirm" type="button" class="w-full rounded-2xl bg-secondary text-white font-bold py-3.5 shadow-md">生成姓名字帖</button></div></div>';
    document.body.appendChild(modal);
    modal.querySelector('#name-char-close').addEventListener('click', () => closeModal(modal));
    modal.addEventListener('click', (event) => { if (event.target === modal) closeModal(modal); });
    return modal;
  };

  const closeModal = (modal) => {
    modal.classList.add('hidden');
    modal.classList.remove('flex');
  };

  function openNameSelector() {
    const modal = ensureModal();
    const grid = modal.querySelector('#name-char-grid');
    let draft = [...selectedNameChars];
    const renderChoices = () => {
      grid.replaceChildren();
      displayNameChars.forEach((char) => {
        const selected = draft.includes(char);
        const button = document.createElement('button');
        button.type = 'button';
        button.className = `aspect-square rounded-xl border text-lg font-bold active:scale-95 ${selected ? 'bg-secondary text-white border-secondary' : 'bg-white text-primary border-outline-variant'}`;
        button.textContent = char;
        button.setAttribute('aria-pressed', String(selected));
        button.addEventListener('click', () => {
          if (selected) {
            if (draft.length === 1) return toast('至少保留一个字');
            draft = draft.filter((item) => item !== char);
          } else {
            if (draft.length >= 4) return toast('最多选择4个字');
            draft.push(char);
          }
          renderChoices();
        });
        grid.appendChild(button);
      });
    };
    renderChoices();
    modal.querySelector('#name-char-confirm').onclick = () => {
      selectedNameChars = [...draft];
      renderWorksheet();
      closeModal(modal);
      toast('姓名字帖已更新');
    };
    modal.classList.remove('hidden');
    modal.classList.add('flex');
  }

  window.addEventListener('open-name-selector', openNameSelector);
  renderWorksheet();
})();
