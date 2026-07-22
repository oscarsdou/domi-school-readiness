(() => {
  const page = location.pathname.split('/').pop();
  const routes = {
    '首页': 'home.html',
    '今日计划': 'today.html',
    '资料': 'print-library.html',
    '我的': 'profile.html'
  };

  const clean = (value) => (value || '').replace(/\s+/g, ' ').trim();
  const go = (target) => { location.href = target; };
  const profileStorageKey = 'domi-child-profile';
  const defaultProfileAvatar = '../assets/backpack-character-v2.png';
  const readProfile = () => {
    try {
      return JSON.parse(localStorage.getItem(profileStorageKey) || '{}');
    } catch {
      return {};
    }
  };
  const syncProfileShell = () => {
    const profile = readProfile();
    const nickname = clean(profile.nickname) || '哆咪';
    const header = document.querySelector('body > header');
    if (!header) return;

    const title = header.querySelector('h1');
    if (title && /(小书包|成长书包)/.test(clean(title.textContent))) {
      title.textContent = `${nickname}的小书包`;
    }

    const avatar = header.querySelector('img');
    if (avatar) {
      avatar.src = profile.avatar || defaultProfileAvatar;
      avatar.alt = `${nickname}的头像`;
      avatar.style.objectFit = profile.avatar ? 'cover' : 'contain';
    }
  };

  syncProfileShell();
  window.addEventListener('storage', (event) => {
    if (event.key === profileStorageKey) syncProfileShell();
  });
  window.addEventListener('domi-profile-updated', syncProfileShell);
  const toast = (message) => {
    let node = document.querySelector('.app-toast');
    if (!node) {
      node = document.createElement('div');
      node.className = 'app-toast';
      document.body.appendChild(node);
    }
    node.textContent = message;
    node.classList.add('is-visible');
    clearTimeout(window.__appToastTimer);
    window.__appToastTimer = setTimeout(() => node.classList.remove('is-visible'), 1800);
  };
  const makeClickable = (element, label) => {
    if (!element) return;
    element.classList.add('app-clickable');
    if (!/^(BUTTON|A)$/.test(element.tagName)) {
      element.setAttribute('role', 'button');
      element.setAttribute('tabindex', '0');
      element.setAttribute('aria-label', label);
    }
  };
  const closestCard = (node) => node.closest('.kid-card, .kid-card-border, .rounded-\[24px\], .group, section, article, div');

  document.querySelectorAll('nav a, nav button, nav > div').forEach((item) => {
    const target = Object.entries(routes).find(([label]) => clean(item.innerText).endsWith(label));
    if (!target) return;
    makeClickable(item, target[0]);
    if (item.tagName === 'A') item.href = target[1];
    item.dataset.appRoute = target[1];
  });

  const homeCards = {
    '今日计划': 'today.html',
    '学什么': '#year-title',
    '打印资料': 'print-library.html',
    '拼音在线学习': 'pinyin-path.html'
  };
  if (page === 'home.html') {
    document.querySelectorAll('h2, h3').forEach((title) => {
      const route = homeCards[clean(title.innerText)];
      if (!route) return;
      const card = title.closest('.kid-card') || title.parentElement;
      makeClickable(card, title.innerText);
      card.dataset.appRoute = route;
    });
  }

  if (page === 'roadmap.html') {
    const official = Array.from(document.querySelectorAll('a')).find((node) => clean(node.innerText).includes('教育部官方指导要点'));
    if (official) {
      official.href = 'https://www.moe.gov.cn/srcsite/A06/s3327/202104/t20210408_525137.html';
      official.target = '_blank';
      official.rel = 'noopener noreferrer';
    }
  }

  const printSets = {
    '拼音': ['声母描红字帖', '韵母描红字帖', '拼音听读卡'],
    '识字': ['场景识字卡', '木字家族识字卡', '口字家族识字卡'],
    '英语卡': ['动物园英语点读卡'],
    '数学': ['数字0—10字帖', '10以内分合练习', '20以内加减练习'],
    '控笔': ['姓名练习字帖', '宽线趣味迷宫', '图形连线练习'],
    '阅读': ['绘本复述三问卡', '看图说话练习', '亲子阅读记录'],
    '习惯': ['整理书包步骤卡', '两步指令任务卡', '生活自理任务卡']
  };

  const printImageSets = {
    '识字': ['../science/science-15.jpg', '../science/science-12.jpg', '../science/science-13.jpg'],
    '英语卡': ['../science/science-14.jpg']
  };

  const pointReadingCards = {
    '场景识字卡': {
      image: '../science/science-15.jpg', lang: 'zh-CN',
      words: ['教室', '国旗', '操场', '窗户', '时钟', '老师', '粉笔', '课本', '文具盒', '讲台', '门', '学生']
    },
    '动物园英语点读卡': {
      image: '../science/science-14.jpg', lang: 'en-US',
      words: ['bear', 'bird', 'panda', 'monkey', 'giraffe', 'lion', 'elephant', 'grass']
    }
  };

  const openPointReadingCard = (title) => {
    const data = pointReadingCards[title];
    if (!data) return false;
    let modal = document.getElementById('point-reading-modal');
    if (!modal) {
      modal = document.createElement('div');
      modal.id = 'point-reading-modal';
      modal.className = 'fixed inset-0 z-[90] hidden bg-black/70 p-4 items-center justify-center';
      modal.innerHTML = '<div class="bg-white rounded-3xl w-full max-w-md max-h-[88dvh] overflow-y-auto p-4"><div class="flex items-center justify-between mb-3"><div><h2 class="font-bold text-lg" id="point-reading-title"></h2><p class="text-xs text-on-surface-variant mt-1">点击下面的字词听发音</p></div><button id="point-reading-close" class="w-10 h-10 rounded-full bg-surface-container flex items-center justify-center" aria-label="关闭点读卡"><span class="material-symbols-outlined">close</span></button></div><img id="point-reading-image" class="w-full rounded-2xl object-contain bg-surface-container-low" alt="点读卡"><div id="point-reading-words" class="grid grid-cols-3 gap-2 mt-4"></div></div>';
      document.body.appendChild(modal);
      modal.querySelector('#point-reading-close').addEventListener('click', () => { modal.classList.add('hidden'); modal.classList.remove('flex'); });
    }
    modal.querySelector('#point-reading-title').textContent = title;
    modal.querySelector('#point-reading-image').src = data.image;
    const words = modal.querySelector('#point-reading-words');
    words.replaceChildren();
    data.words.forEach((word) => {
      const wordButton = document.createElement('button');
      wordButton.className = 'rounded-xl bg-secondary-container text-on-secondary-container py-3 px-2 font-bold active:scale-95';
      wordButton.textContent = word;
      wordButton.addEventListener('click', () => speak(word, data.lang));
      words.appendChild(wordButton);
    });
    modal.classList.remove('hidden');
    modal.classList.add('flex');
    return true;
  };

  const printCards = () => Array.from(document.querySelectorAll('.bento-grid .kid-card-border h3')).slice(0, 3);

  const setPrintCategory = (category, button, silent = false) => {
    const names = printSets[category];
    if (!names) return;
    printCards().forEach((title, index) => {
      if (names[index]) title.textContent = names[index];
      const card = title.closest('.kid-card-border');
      card?.classList.toggle('hidden', category === '英语卡' && index > 0);
      const libraryRoute = index === 0 && category === '英语卡' ? 'english-cards.html' : index === 0 && category === '识字' ? 'literacy-scene-cards.html' : '';
      if (card && libraryRoute) {
        card.dataset.appRoute = libraryRoute;
        makeClickable(card, category === '英语卡' ? '进入英语点读卡库' : '进入场景识字卡库');
      } else if (card) {
        delete card.dataset.appRoute;
      }
      const image = card?.querySelector('img');
      if (!image) return;
      if (!image.dataset.defaultSrc) image.dataset.defaultSrc = image.getAttribute('src');
      const categoryImage = printImageSets[category]?.[index];
      image.setAttribute('src', categoryImage || image.dataset.defaultSrc);
      image.classList.toggle('object-contain', Boolean(categoryImage));
      image.classList.toggle('object-cover', !categoryImage);
      const printableRoute = `printable-resource.html?title=${encodeURIComponent(names[index] || '学习资料')}&image=${encodeURIComponent(image.getAttribute('src'))}`;
      card.dataset.appRoute = libraryRoute || printableRoute;
      makeClickable(card, libraryRoute ? (category === '英语卡' ? '进入英语点读卡库' : '进入场景识字卡库') : `打开${names[index] || '学习资料'}`);
      const actionLabel = Array.from(card.querySelectorAll('button span')).find((node) => ['预览', '点读', '进入'].includes(clean(node.textContent)));
      const actionButton = actionLabel?.closest('button');
      if (actionLabel) actionLabel.textContent = libraryRoute ? '进入' : pointReadingCards[names[index]] ? '点读' : '预览';
      if (actionButton && libraryRoute) actionButton.dataset.appRoute = libraryRoute;
      else if (actionButton) delete actionButton.dataset.appRoute;
    });
    document.querySelectorAll('main button').forEach((item) => {
      const label = clean(item.innerText);
      if (printSets[label]) {
        item.classList.toggle('bg-secondary', label === category);
        item.classList.toggle('text-white', label === category);
        item.classList.toggle('resource-category-active', label === category);
        item.setAttribute('aria-pressed', String(label === category));
      }
    });
    if (!silent) toast(`已切换到${category}`);
  };

  if (page === 'print-library.html' && !document.getElementById('resource-grid')) {
    const initialCategory = Array.from(document.querySelectorAll('main nav button')).find((item) => clean(item.innerText) === '拼音');
    setPrintCategory('拼音', initialCategory, true);
  }

  const speak = (text, lang = 'zh-CN') => {
    if (!('speechSynthesis' in window)) return toast('当前浏览器暂不支持语音');
    speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    speechSynthesis.resume();
    utterance.lang = lang;
    utterance.rate = 0.75;
    speechSynthesis.speak(utterance);
  };
  const playPinyinSound = () => {
    const audio = document.getElementById('pinyin-b-audio');
    if (!audio) return speak(currentPinyinQuestion.spoken);
    audio.currentTime = 0;
    const playback = audio.play();
    if (playback && typeof playback.catch === 'function') {
      playback.catch(() => speak(currentPinyinQuestion.spoken));
    }
  };
  const pinyinQuestions = [
    { answer: 'b', spoken: '波', audio: '../assets/pinyin-b.wav', options: ['b', 'p', 'm', 'f'] },
    { answer: 'd', spoken: '得', audio: '../assets/pinyin-d.wav', options: ['d', 't', 'n', 'l'] },
    { answer: 'g', spoken: '哥', audio: '../assets/pinyin-g.wav', options: ['g', 'k', 'h', 'j'] },
    { answer: 'j', spoken: '鸡', audio: '../assets/pinyin-j.wav', options: ['j', 'q', 'x', 'h'] },
    { answer: 'zh', spoken: '知', audio: '../assets/pinyin-zh.wav', options: ['zh', 'ch', 'sh', 'r'] },
    { answer: 'z', spoken: '资', audio: '../assets/pinyin-z.wav', options: ['z', 'c', 's', 'zh'] },
    { answer: 'y', spoken: '衣', audio: '../assets/pinyin-y.wav', options: ['y', 'w', 'r', 'l'] },
    { answer: 'a', spoken: '啊', audio: '../assets/pinyin-a.wav', options: ['a', 'o', 'e', 'i'] }
  ];
  const quizIndex = (() => {
    const value = Number.parseInt(new URLSearchParams(location.search).get('q') || '0', 10);
    return Number.isInteger(value) && value >= 0 ? value % pinyinQuestions.length : 0;
  })();
  const currentPinyinQuestion = pinyinQuestions[quizIndex];

  if (page === 'pinyin-quiz.html') {
    const cards = Array.from(document.querySelectorAll('.pinyin-card'));
    cards.forEach((card, index) => {
      const value = currentPinyinQuestion.options[index];
      card.textContent = value;
      card.dataset.answer = value;
      card.setAttribute('onclick', `selectOption(this, '${value}')`);
    });
    const audio = document.getElementById('pinyin-b-audio');
    if (audio) {
      audio.src = currentPinyinQuestion.audio;
      audio.load();
    }
  }


  if (page === 'roadmap.html') {
    document.querySelectorAll('.group').forEach((node) => {
      const label = clean(node.innerText);
      if (!label) return;
      makeClickable(node, label);
      node.dataset.pinyinNode = label.includes('lock') ? 'locked' : 'open';
    });
  }

  if (page === 'feedback.html') {
    const result = new URLSearchParams(location.search).get('result') || 'success';
    if (typeof window.toggleFeedback === 'function') window.toggleFeedback(result);
  }

  /* Parent home interactions */
  if (page === 'home.html') {
    const versionCopy = {
      light: '<strong>轻量版 · 约15分钟：</strong>亲子阅读10分钟，再完成1项生活整理。',
      standard: '<strong>标准版 · 约20分钟：</strong>阅读表达、数感或控笔各做1项，再完成1项自理任务。',
      boost: '<strong>加强版 · 约30分钟：</strong>在标准版上增加1项打印练习，做到标准立即停止。'
    };
    document.querySelectorAll('[data-parent-version]').forEach((button) => {
      button.addEventListener('click', () => {
        document.querySelectorAll('[data-parent-version]').forEach((item) => {
          item.classList.remove('bg-secondary', 'text-white');
          item.classList.add('bg-surface-container', 'text-on-surface');
        });
        button.classList.add('bg-secondary', 'text-white');
        button.classList.remove('bg-surface-container', 'text-on-surface');
        document.getElementById('parent-version-copy').innerHTML = versionCopy[button.dataset.parentVersion];
        localStorage.setItem('parent-plan-version', button.dataset.parentVersion);
      });
    });
    document.querySelectorAll('[data-home-check]').forEach((input) => {
      const key = 'home-check-' + input.dataset.homeCheck;
      input.checked = localStorage.getItem(key) === '1';
      input.addEventListener('change', () => localStorage.setItem(key, input.checked ? '1' : '0'));
    });
  }
  /* Parent home interactions end */
  /* Draggable mascots */
  document.querySelectorAll('.draggable-mascot').forEach((character, index) => {
    let startX = 0, startY = 0, baseX = 0, baseY = 0;
    const key = 'mascot-position-' + page + '-' + (character.dataset.mascot || character.id || index);
    const saved = JSON.parse(localStorage.getItem(key) || '{"x":0,"y":0}');
    baseX = Number(saved.x) || 0; baseY = Number(saved.y) || 0;
    character.style.transform = `translate(${baseX}px, ${baseY}px)`;
    character.style.zIndex = '60';
    character.addEventListener('pointerdown', (event) => {
      event.preventDefault(); event.stopPropagation();
      startX = event.clientX; startY = event.clientY;
      character.setPointerCapture(event.pointerId);
      character.classList.remove('cursor-grab'); character.classList.add('cursor-grabbing');
    });
    character.addEventListener('pointermove', (event) => {
      if (!character.hasPointerCapture(event.pointerId)) return;
      character.style.transform = `translate(${baseX + event.clientX - startX}px, ${baseY + event.clientY - startY}px)`;
    });
    const finishDrag = (event) => {
      if (!character.hasPointerCapture(event.pointerId)) return;
      baseX += event.clientX - startX; baseY += event.clientY - startY;
      localStorage.setItem(key, JSON.stringify({x: baseX, y: baseY}));
      character.releasePointerCapture(event.pointerId);
      character.classList.add('cursor-grab'); character.classList.remove('cursor-grabbing');
    };
    character.addEventListener('pointerup', finishDrag);
    character.addEventListener('pointercancel', finishDrag);
  });
  /* Draggable mascots end */
  document.addEventListener('keydown', (event) => {
    if ((event.key === 'Enter' || event.key === ' ') && event.target.dataset.appRoute) {
      event.preventDefault();
      go(event.target.dataset.appRoute);
    }
  });

  document.addEventListener('click', (event) => {
    const routeNode = event.target.closest('[data-app-route]');
    const nestedAction = event.target.closest('button, a');
    if (routeNode && (!nestedAction || nestedAction === routeNode)) {
      event.preventDefault();
      event.stopImmediatePropagation();
      return go(routeNode.dataset.appRoute);
    }

    const button = event.target.closest('button');
    const label = clean(button?.innerText);

    if (page === 'today.html' && label === '继续任务') {
      event.preventDefault();
      event.stopImmediatePropagation();
      button.textContent = '已完成 ✓';
      const progress = Array.from(document.querySelectorAll('*')).find((node) => clean(node.textContent) === '2/3');
      if (progress) progress.textContent = '3/3';
      localStorage.setItem('today-math-done', '1');
      return toast('数字配对完成，获得1枚贴贴');
    }
    if (page === 'today.html' && label.includes('换一组')) {
      event.preventDefault();
      event.stopImmediatePropagation();
      const title = Array.from(document.querySelectorAll('*')).find((node) => clean(node.textContent) === '听一听 b p m f');
      if (title) title.textContent = title.textContent.includes('b p m f') ? '听一听 d t n l' : '听一听 b p m f';
      return toast('已经换成一组新的拼音');
    }
    if (page === 'today.html' && label.includes('添加任务')) {
      event.preventDefault();
      event.stopImmediatePropagation();
      const count = Number(localStorage.getItem('parent-task-count') || 0);
      if (count >= 3) return toast('今天最多添加3项家长任务');
      localStorage.setItem('parent-task-count', String(count + 1));
      return toast(`已添加“控笔小游戏” · 家长任务 ${count + 1}/3`);
    }

    if (page === 'print-library.html' && !document.getElementById('resource-grid') && printSets[label]) {
      event.preventDefault();
      event.stopImmediatePropagation();
      return setPrintCategory(label, button);
    }
    if (page === 'print-library.html' && (label.includes('预览') || label.includes('点读') || label.includes('打印'))) {
      event.preventDefault();
      event.stopImmediatePropagation();
      const card = button.closest('.kid-card-border') || button.closest('.rounded-\[24px\]') || button.parentElement.parentElement;
      const title = clean(card.querySelector('h3')?.innerText) || '练习资料';
      if (label.includes('点读') && openPointReadingCard(title)) return;
      return go(`worksheet.html?template=${encodeURIComponent(title)}${label.includes('打印') ? '&print=1' : ''}`);
    }

    if (page === 'roadmap.html' && label === 'add') {
      event.preventDefault();
      event.stopImmediatePropagation();
      return go('today.html');
    }

    if ((page === 'pinyin-path.html' || page === 'roadmap.html') && label === 'lightbulb') {
      event.preventDefault();
      event.stopImmediatePropagation();
      return toast('从绿色关卡开始，完成后会自动解锁下一关');
    }
    const pinyinNode = event.target.closest('[data-pinyin-node]');
    if ((page === 'pinyin-path.html' || page === 'roadmap.html') && pinyinNode) {
      event.preventDefault();
      event.stopImmediatePropagation();
      if (pinyinNode.dataset.pinyinNode === 'locked') return toast('先完成前面的关卡吧');
      return go('pinyin-quiz.html');
    }

    if (page === 'pinyin-quiz.html' && (button?.id === 'audio-play' || label === 'volume_up' || label.includes('再听一次'))) {
      event.preventDefault();
      event.stopImmediatePropagation();
      return playPinyinSound();
    }
    if (page === 'pinyin-quiz.html' && button?.classList.contains('pinyin-card')) {
      document.querySelectorAll('.app-selected-answer').forEach((node) => node.classList.remove('app-selected-answer'));
      button.classList.add('app-selected-answer');
      button.dataset.answer = label;
      return;
    }
    if (page === 'pinyin-quiz.html' && label.includes('检查答案')) {
      event.preventDefault();
      event.stopImmediatePropagation();
      const selected = document.querySelector('.app-selected-answer')?.dataset.answer || window.selectedValue;
      if (!selected) return toast('先选一个答案哦');
      return go(`feedback.html?result=${selected === currentPinyinQuestion.answer ? 'success' : 'error'}&q=${quizIndex}`);
    }
    if (page === 'pinyin-quiz.html' && label === 'close') {
      event.preventDefault();
      event.stopImmediatePropagation();
      return go('pinyin-path.html');
    }

    if (page === 'feedback.html' && (label.includes('继续挑战') || label.includes('再试一次'))) {
      event.preventDefault();
      event.stopImmediatePropagation();
      const nextIndex = label.includes('继续挑战') ? (quizIndex + 1) % pinyinQuestions.length : quizIndex;
      return go(`pinyin-quiz.html?q=${nextIndex}`);
    }
    if (page === 'feedback.html' && label.includes('查看正确答案')) {
      event.preventDefault();
      event.stopImmediatePropagation();
      return toast(`正确答案是 ${currentPinyinQuestion.answer}，读作“${currentPinyinQuestion.spoken}”`);
    }

    if (page === 'worksheet.html') {
      if (label === 'arrow_back') {
        event.preventDefault(); event.stopImmediatePropagation(); return go('print-library.html');
      }
      if (label === '修改选择') {
        event.preventDefault();
        event.stopImmediatePropagation();
        if (new URLSearchParams(location.search).get('mode') === 'name') {
          window.dispatchEvent(new CustomEvent('open-name-selector'));
          return;
        }
        return go('pinyin-path.html');
      }
      if (label.includes('保存图片')) {
        event.preventDefault(); event.stopImmediatePropagation(); return toast('演示版：图片已生成，可长按保存');
      }
      if (label.includes('保存PDF')) {
        event.preventDefault(); event.stopImmediatePropagation(); return window.print();
      }
      if (label.includes('分享家人')) {
        event.preventDefault(); event.stopImmediatePropagation();
        if (navigator.share) navigator.share({ title: '哆咪的小书包', text: '这份练习资料分享给你', url: location.href }).catch(() => {});
        else navigator.clipboard?.writeText(location.href).then(() => toast('页面链接已复制'));
        return;
      }
    }

    if (page === 'profile.html' && label.includes('今日计划设置')) {
      event.preventDefault(); event.stopImmediatePropagation(); return go('today.html');
    }
    if (page === 'profile.html' && label.includes('纠错与建议')) {
      event.preventDefault(); event.stopImmediatePropagation();
      const feedback = prompt('请写下需要纠正的内容或建议：');
      if (feedback) { localStorage.setItem('last-feedback', feedback); toast('建议已记录，感谢反馈'); }
      return;
    }
    if (page === 'profile.html' && label.includes('隐私说明')) {
      event.preventDefault(); event.stopImmediatePropagation();
      return alert('演示版仅在当前浏览器保存昵称、预计入学月份、头像和学习进度，不会上传服务器。');
    }
  }, true);

  if (page === 'worksheet.html') {
    const params = new URLSearchParams(location.search);
    const template = params.get('template');
    if (template) {
      const heading = Array.from(document.querySelectorAll('h1, h2, h3')).find((node) => clean(node.textContent).includes('字帖生成预览'));
      if (heading) heading.textContent = `${template}预览`;
    }
    if (params.get('print') === '1') setTimeout(() => toast('资料已生成，点击“保存PDF”即可打印'), 300);
  }
})();
