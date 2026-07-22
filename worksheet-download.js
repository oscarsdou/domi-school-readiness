(() => {
  window.downloadWorksheetImage = (title, values) => {
    const pageWidth = 1240;
    const pageHeight = 1754;
    const canvas = document.createElement('canvas');
    canvas.width = pageWidth;
    canvas.height = pageHeight;
    const context = canvas.getContext('2d');
    if (!context) return;

    context.fillStyle = '#fffdf8';
    context.fillRect(0, 0, pageWidth, pageHeight);
    context.strokeStyle = '#c7dfc9';
    context.lineWidth = 3;
    context.strokeRect(55, 55, pageWidth - 110, pageHeight - 110);

    context.fillStyle = '#52615a';
    context.font = '28px "Noto Sans SC", sans-serif';
    context.fillText('姓名：________________', 825, 125);

    const rows = Array.from({ length: 10 }, (_, index) => values[index % values.length]);
    const left = 90;
    const top = 190;
    const gridWidth = pageWidth - 180;
    const cellWidth = gridWidth / 5;
    const rowHeight = Math.min(125, (pageHeight - top - 155) / Math.max(rows.length, 1));
    context.textAlign = 'center';
    context.textBaseline = 'middle';

    rows.forEach((value, rowIndex) => {
      const y = top + rowIndex * rowHeight;
      for (let column = 0; column < 5; column += 1) {
        const x = left + column * cellWidth;
        context.strokeStyle = '#9fc7a4';
        context.lineWidth = 2;
        context.strokeRect(x, y, cellWidth, rowHeight);
        context.strokeStyle = '#dcebdd';
        context.setLineDash([8, 8]);
        context.beginPath();
        context.moveTo(x + cellWidth / 2, y);
        context.lineTo(x + cellWidth / 2, y + rowHeight);
        context.moveTo(x, y + rowHeight / 2);
        context.lineTo(x + cellWidth, y + rowHeight / 2);
        context.stroke();
        context.setLineDash([]);
        if (column < 3) {
          context.fillStyle = column === 0 ? '#17211c' : column === 1 ? '#888f8b' : '#c8ccca';
          context.font = `bold ${Math.min(64, rowHeight * 0.56)}px "Noto Sans SC", sans-serif`;
          context.fillText(value, x + cellWidth / 2, y + rowHeight / 2 + 2);
        }
      }
    });

    context.textAlign = 'center';
    context.fillStyle = '#718078';
    context.font = '24px "Noto Sans SC", sans-serif';
    context.fillText('请使用 A4 纸纵向打印', pageWidth / 2, pageHeight - 85);

    let modal = document.getElementById('worksheet-image-preview');
    if (!modal) {
      modal = document.createElement('div');
      modal.id = 'worksheet-image-preview';
      modal.className = 'fixed inset-0 z-[130] hidden flex-col bg-black/80 p-3';
      modal.innerHTML = '<div class="flex items-center justify-between text-white px-1 pb-3"><strong>长按图片保存</strong><button type="button" class="w-10 h-10 rounded-full bg-white/20 flex items-center justify-center" aria-label="关闭大图"><span class="material-symbols-outlined">close</span></button></div><div class="min-h-0 flex-1 overflow-auto flex items-start justify-center"><img class="w-full max-w-2xl h-auto bg-white" alt="可长按保存的字帖大图" style="-webkit-touch-callout:default;touch-action:pinch-zoom"></div>';
      document.body.appendChild(modal);
      modal.querySelector('button').addEventListener('click', () => {
        modal.classList.add('hidden');
        modal.classList.remove('flex');
      });
    }
    modal.querySelector('img').src = canvas.toDataURL('image/png');
    modal.classList.remove('hidden');
    modal.classList.add('flex');
  };
})();
