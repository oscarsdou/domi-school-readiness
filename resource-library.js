(() => {
  const catalog = {
    '拼音': [
      { title: '单韵母字帖', image: '../resources/pinyin/pinyin-vowels-basic.png' },
      { title: '声母字帖', image: '../resources/pinyin/pinyin-initials.png' },
      { title: '韵母字帖', image: '../resources/pinyin/pinyin-finals.png' },
      { title: '拼音飞行棋 1', image: '../resources/pinyin/pinyin-board-01.png' },
      { title: '拼音飞行棋 2', image: '../resources/pinyin/pinyin-board-02.png' },
      { title: '拼音飞行棋 3', image: '../resources/pinyin/pinyin-board-03.png' },
      { title: '拼音飞行棋 4', image: '../resources/pinyin/pinyin-board-04.png' }
    ],
    '识字': [
      { title: '教室场景识字卡', image: '../science/science-15.jpg', route: 'literacy-scene-cards.html' },
      { title: '木字家族识字卡', image: '../science/science-12.jpg' },
      { title: '口字家族识字卡', image: '../science/science-13.jpg' }
    ],
    '数学': [
      { title: '算数练习 1', image: '../resources/math/arithmetic-01.png' },
      { title: '算数练习 2', image: '../resources/math/arithmetic-02.png' },
      { title: '算数练习 3', image: '../resources/math/arithmetic-03.png' },
      { title: '儿童数独 1', image: '../resources/math/sudoku-01.png' },
      { title: '儿童数独 2', image: '../resources/math/sudoku-02.png' },
      { title: '儿童数独 3', image: '../resources/math/sudoku-03.png' },
      { title: '儿童数独 4', image: '../resources/math/sudoku-04.png' },
      { title: '儿童数独 5', image: '../resources/math/sudoku-05.png' },
    ],
    '控笔': [
      { title: '森林迷宫', image: '../resources/control/forest-maze.png' },
      { title: '书包造型迷宫', image: '../resources/control/backpack-maze.png' },
      { title: '校园迷宫', image: '../resources/control/campus-maze.png' }
    ],
    '专注力': [
      { title: '方格变图卡 1', image: '../resources/math/grid-change-01.png' },
      { title: '方格变图卡 2', image: '../resources/math/grid-change-02.png' },
      { title: '方格变图卡 3', image: '../resources/math/grid-change-03.png' },
      { title: '数字点连线 1', image: '../resources/math/connect-dots-01.png' },
      { title: '数字点连线 2', image: '../resources/math/connect-dots-02.png' },
      { title: '数字点连线 3', image: '../resources/math/connect-dots-03.png' }
    ],
    '生成字帖': [],
    '英语卡': [
      { title: '英文字母卡', image: '../resources/english-alphabet-card.png' },
      { title: '动物园英语点读卡', image: '../science/science-14.jpg', route: 'english-cards.html' }
    ]
  };

  const grid = document.getElementById('resource-grid');
  const empty = document.getElementById('resource-empty');
  const pinyinGeneratorEntry = document.getElementById('pinyin-generator-entry');
  const nameGeneratorEntry = document.getElementById('name-generator-entry');
  if (!grid || !empty) return;

  const categoryButtons = Array.from(document.querySelectorAll('main nav button')).filter((button) => catalog[button.textContent.trim()]);
  const printableUrl = (item, category) => {
    const title = category === '拼音' ? '拼音图卡' : item.title;
    return `printable-resource.html?title=${encodeURIComponent(title)}&image=${encodeURIComponent(item.image)}`;
  };

  const createCard = (item, category) => {
    const card = document.createElement('a');
    card.className = 'resource-image-link';
    card.href = item.route || printableUrl(item, category);
    card.setAttribute('aria-label', item.route ? `进入${item.title}` : `查看、保存并打印${item.title}`);

    const image = document.createElement('img');
    image.className = 'resource-image';
    image.src = item.image;
    image.alt = item.title;
    image.loading = 'lazy';
    card.appendChild(image);
    return card;
  };

  const render = (category) => {
    const items = catalog[category] || [];
    if (pinyinGeneratorEntry) pinyinGeneratorEntry.classList.toggle('hidden', category !== '生成字帖');
    if (nameGeneratorEntry) nameGeneratorEntry.classList.toggle('hidden', category !== '生成字帖');
    categoryButtons.forEach((button) => {
      const selected = button.textContent.trim() === category;
      button.classList.toggle('resource-category-active', selected);
      button.setAttribute('aria-pressed', String(selected));
    });
    grid.replaceChildren(...items.map((item) => createCard(item, category)));
    empty.hidden = items.length > 0 || category === '生成字帖';
    if (!items.length) empty.querySelector('strong').textContent = `${category}资料正在整理中`;
  };

  categoryButtons.forEach((button) => button.addEventListener('click', (event) => {
    event.preventDefault();
    event.stopPropagation();
    render(button.textContent.trim());
  }));

  render('拼音');
})();
