void (async () => {
  try {
    const teks = document.body.innerText;
    const pola = /(?:^|\n)[ \t]*(\d{6})[ \t]*[\n\t ]+([^\n\t]+?)[ \t]*[\n\t]+[ \t]*(-?\d+)[ \t]*(?=\n|$)/g;
    const data = [...teks.matchAll(pola)].map(m => [m[1], m[2].trim(), Number(m[3])]);
    if (!data.length) return alert('Data tabel tidak ditemukan. Tekan "Muat ulang" dulu.');
    const tgl = document.querySelector('input[type="date"]')?.value || new Date().toLocaleDateString('sv');
    const sel = document.querySelector('select');
    const rak = sel ? sel.options[sel.selectedIndex].text.trim() : '-';
    if (!window.ExcelJS) await new Promise((ok, gagal) => {
      const s = document.createElement('script');
      s.src = 'https://cdnjs.cloudflare.com/ajax/libs/exceljs/4.4.0/exceljs.min.js';
      s.onload = ok;
      s.onerror = () => gagal(new Error('Gagal memuat ExcelJS, cek internet'));
      document.head.appendChild(s);
    });
    const wb = new ExcelJS.Workbook();
    const ws = wb.addWorksheet('OH Parsial', {
      views: [{ state: 'frozen', ySplit: 4 }],
      pageSetup: { paperSize: 9, fitToPage: true, fitToWidth: 1, fitToHeight: 0 }
    });
    ws.columns = [{ width: 6 }, { width: 11 }, { width: 42 }, { width: 9 }, { width: 11 }, { width: 11 }];
    const warna = c => ({ type: 'pattern', pattern: 'solid', fgColor: { argb: c } });
    const garis = { style: 'thin', color: { argb: 'FFB4C6E7' } };
    const kotak = { top: garis, left: garis, bottom: garis, right: garis };
    const judul = (baris, isi, ukuran, bg) => {
      ws.mergeCells(`A${baris}:F${baris}`);
      const c = ws.getCell(`A${baris}`);
      c.value = isi;
      c.font = { bold: true, size: ukuran, color: { argb: 'FFFFFFFF' } };
      c.fill = warna(bg);
      c.alignment = { horizontal: 'center', vertical: 'middle' };
      ws.getRow(baris).height = ukuran + 10;
    };
    judul(1, 'OH SEBELUM PARSIAL - TOKO W204', 15, 'FF0B57D0');
    judul(2, `Tanggal SO: ${tgl.split('-').reverse().join('/')}   |   Rak: ${rak}`, 11, 'FF1A88F0');
    const kepala = ws.getRow(4);
    kepala.values = ['NO', 'PLU', 'NAMA BARANG', 'OH', 'FISIK', 'SELISIH'];
    kepala.height = 20;
    kepala.eachCell(c => {
      c.font = { bold: true, color: { argb: 'FFFFFFFF' } };
      c.fill = warna('FF1F4E78');
      c.border = kotak;
      c.alignment = { horizontal: 'center', vertical: 'middle' };
    });
    data.forEach((d, i) => {
      const n = 5 + i;
      const r = ws.getRow(n);
      r.values = [i + 1, d[0], d[1], d[2], null, { formula: `IF(E${n}="","",E${n}-D${n})` }];
      for (let k = 1; k <= 6; k++) {
        const c = r.getCell(k);
        c.border = kotak;
        c.fill = warna(k === 5 ? 'FFFFF2CC' : i % 2 ? 'FFDDEBF7' : 'FFFFFFFF');
        c.alignment = { horizontal: k === 3 ? 'left' : 'center' };
      }
    });
    const akhir = 4 + data.length;
    const total = ws.getRow(akhir + 1);
    total.values = ['', '', 'TOTAL',
      { formula: `SUM(D5:D${akhir})` },
      { formula: `SUM(E5:E${akhir})` },
      { formula: `SUM(F5:F${akhir})` }];
    for (let k = 1; k <= 6; k++) {
      const c = total.getCell(k);
      c.font = { bold: true };
      c.fill = warna('FFFFD966');
      c.border = kotak;
      c.alignment = { horizontal: 'center' };
    }
    ws.addConditionalFormatting({
      ref: `F5:F${akhir}`,
      rules: [
        { type: 'expression', priority: 1, formulae: ['AND(ISNUMBER(F5),F5<0)'], style: { font: { color: { argb: 'FFC00000' }, bold: true } } },
        { type: 'expression', priority: 2, formulae: ['AND(ISNUMBER(F5),F5>0)'], style: { font: { color: { argb: 'FF00B050' }, bold: true } } }
      ]
    });
    const buf = await wb.xlsx.writeBuffer();
    const a = document.createElement('a');
    const nama = `OH_Parsial_W204_${rak.replace(/[^A-Za-z0-9]+/g, '_')}_${tgl}.xlsx`;
    const url = 'data:application/vnd.openxmlformats-officedocument.spreadsheetml.sheet;base64,';
    let biner = '';
    new Uint8Array(buf).forEach(b => biner += String.fromCharCode(b));
    a.href = url + btoa(biner);
    a.download = nama;
    document.body.appendChild(a);
    a.click();
    a.remove();
    alert(`${data.length} barang diekspor: ${nama}`);
  } catch (e) {
    alert('Error: ' + e.message);
  }
})();
