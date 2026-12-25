(function () {
  var app = document.getElementById('app'), cap = document.getElementById('cap');
  var data = null, supplier = {}, KUNCI = 'owner-hijab';
  var TAHAP = [['hijab', 'Grosir dan produsen hijab'], ['kain', 'Toko kain'], ['jahit', 'Konveksi dan jasa jahit'], ['printing', 'Printing dan laser cut'], ['label', 'Label merek'], ['kemasan', 'Kemasan'], ['alat', 'Alat jahit dan benang']];
  var KANAL = [['shopee_ongkir', 'Shopee, ikut Gratis Ongkir XTRA'], ['shopee_dasar', 'Shopee, tanpa program ongkir'], ['tiktok', 'TikTok Shop / Tokopedia'], ['wa', 'WhatsApp atau langsung']];
  var PESAN = {
    tidak_terdaftar: 'Email ini belum terdaftar. Pastikan sama dengan email saat membeli di Lynk. Kalau baru membayar, tunggu 1–2 menit lalu coba lagi.',
    nonaktif: 'Akses email ini sedang tidak aktif. Hubungi kami lewat halaman pembelian di Lynk.',
    perangkat_berlebih: 'Email ini sudah dipakai di terlalu banyak perangkat bulan ini. Masuk dari perangkat yang biasa kamu pakai, atau hubungi kami lewat halaman pembelian di Lynk.',
    terlalu_sering: 'Terlalu banyak percobaan. Tunggu 1 menit lalu coba lagi.',
    data_tidak_lengkap: 'Tulis alamat email yang lengkap, misalnya nama@gmail.com.',
    jatah_habis: 'Kamu sudah membuka 40 daftar supplier hari ini. Buka lagi besok.',
    sesi_habis: 'Kamu keluar karena akun ini dipakai di perangkat lain. Masuk lagi untuk melanjutkan.',
    sibuk: 'Server sedang ramai. Coba lagi sebentar.',
    jaringan: 'Belum tersambung. Periksa internet kamu, lalu coba lagi.'
  };

  function baca() { try { return JSON.parse(localStorage.getItem(KUNCI)) || {}; } catch (e) { return {}; } }
  function simpan(o) { var s = Object.assign(baca(), o); try { localStorage.setItem(KUNCI, JSON.stringify(s)); } catch (e) {} return s; }
  function aman(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return '&#' + c.charCodeAt(0) + ';'; }); }
  function rp(n) { return (n < 0 ? '-Rp' : 'Rp') + Math.abs(n).toLocaleString('id-ID'); }
  function pesan(a) { return PESAN[a] || 'Ada gangguan di server. Coba lagi sebentar.'; }
  function acak() { return Array.from(crypto.getRandomValues(new Uint8Array(16)), function (x) { return ('0' + x.toString(16)).slice(-2); }).join(''); }

  var jalur = 0;
  function kirim(b, coba) {
    var n = (jalur + coba) % window.ALAMAT_API.length, batal = new AbortController(), t = setTimeout(function () { batal.abort(); }, 20000);
    return fetch(window.ALAMAT_API[n], { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: b, signal: batal.signal })
      .then(function (r) { return r.json(); })
      .then(function (r) { clearTimeout(t); jalur = n; return r; }, function (e) {
        clearTimeout(t);
        if (coba + 1 < window.ALAMAT_API.length) return kirim(b, coba + 1);
        throw e;
      });
  }

  function minta(aksi, isi) {
    var s = baca();
    if (!s.perangkat) s = simpan({ perangkat: acak() });
    var b = Object.assign({ aksi: aksi, email: s.email, token: s.token, perangkat: s.perangkat }, isi);
    return kirim(JSON.stringify(b), 0)
      .catch(function () { return { ok: false, alasan: 'jaringan' }; })
      .then(function (r) { if (r.alasan === 'sesi_habis' && aksi !== 'keluar') keluar(pesan('sesi_habis')); return r; });
  }

  function keluar(teks) {
    data = null; supplier = {}; cap.style.backgroundImage = '';
    simpan({ token: null });
    layarMasuk(teks);
  }

  function terima(r) {
    data = r; supplier = {};
    var t = '<svg xmlns="http://www.w3.org/2000/svg" width="340" height="210"><text x="12" y="150" transform="rotate(-24 12 150)" font-family="sans-serif" font-size="15" fill="#2a2126">' + aman(r.email) + '</text></svg>';
    cap.style.backgroundImage = 'url("data:image/svg+xml,' + encodeURIComponent(t) + '")';
    gambar();
  }

  function layarMasuk(teks) {
    document.title = 'Masuk · Owner Hijab';
    app.innerHTML = '<div class="masuk"><div><h1>Owner Hijab</h1><p>Panduan usaha hijab, kalkulator untung, dan kontak supplier dari kain sampai kemasan.</p>' +
      '<form novalidate><div class="galat" role="alert">' + aman(teks) + '</div><label for="email">Email saat membeli</label>' +
      '<input id="email" type="email" autocomplete="email" inputmode="email" maxlength="120" value="' + aman(baca().email) + '">' +
      '<button class="tombol">Masuk</button><small>Tanpa kata sandi. Satu email bisa dipakai di 3 perangkat milikmu.</small></form></div></div>';
    var f = app.querySelector('form'), g = f.querySelector('.galat'), t = f.querySelector('button');
    f.onsubmit = function (e) {
      e.preventDefault();
      var email = f.email.value.trim().toLowerCase();
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) { g.textContent = PESAN.data_tidak_lengkap; f.email.focus(); return; }
      g.textContent = ''; t.disabled = true; t.textContent = 'Memeriksa email…';
      minta('masuk', { email: email }).then(function (r) {
        if (r.ok) { simpan({ email: r.email, token: r.token }); return terima(r); }
        t.disabled = false; t.textContent = 'Masuk'; g.textContent = pesan(r.alasan);
      });
    };
  }

  function bingkai(menu, judul, isi, sebelum) {
    var m = [['', 'Panduan'], ['supplier', 'Supplier'], ['kalkulator', 'Kalkulator'], ['unduh', 'Unduh']];
    document.title = judul + ' · Owner Hijab';
    app.innerHTML = '<nav aria-label="Menu utama"><b>Owner Hijab</b>' + m.map(function (x) {
      return '<a href="#/' + x[0] + '"' + (x[0] === menu ? ' aria-current="page"' : '') + '>' + x[1] + '</a>';
    }).join('') + '</nav>' + (sebelum || '') + '<main tabindex="-1">' + isi + '</main>';
    window.scrollTo(0, 0);
    return app.querySelector('main');
  }

  function beranda() {
    var s = baca(), selesai = s.selesai || [], n = Math.min(s.bab || 0, data.bab.length - 1), b = data.bab[n];
    var m = bingkai('', 'Panduan', '<h1>' + (data.nama ? 'Halo, ' + aman(data.nama.split(' ')[0]) : 'Panduan') + '</h1><p class="ket">' + selesai.length + ' dari ' + data.bab.length + ' bab selesai dibaca.</p>' +
      '<a class="lanjut" style="--w:' + b.warna + '" href="#/bab/' + (n + 1) + '"><span>' + (s.bab == null ? 'Mulai dari sini' : 'Lanjutkan membaca') + '</span><span class="judul">' + b.judul + '</span></a>' +
      '<ol class="daftar">' + data.bab.map(function (x, i) {
        return '<li><a href="#/bab/' + (i + 1) + '"><span class="gbr" aria-hidden="true">' + x.gambar + '</span><span><strong>' + (i + 1) + '. ' + x.judul + '</strong><small>' + x.ket + '</small></span>' + (selesai.indexOf(i) >= 0 ? '<i>Selesai</i>' : '') + '</a></li>';
      }).join('') + '</ol><div class="kaki">Masuk sebagai ' + aman(data.email) + '<button type="button">Keluar</button></div>');
    m.querySelector('.kaki button').onclick = function () { minta('keluar'); keluar(''); };
  }

  function bab(i) {
    var b = data.bab[i];
    if (!b) return beranda();
    simpan({ bab: i });
    var lanjut = data.bab[i + 1];
    var m = bingkai('', b.judul, '<div class="isi" style="--w:' + b.warna + '">' + b.isi + '<div class="arah"><a class="tombol dua" href="#/">Semua bab</a>' +
      '<a class="tombol selesai" href="#/' + (lanjut ? 'bab/' + (i + 2) : '') + '">' + (lanjut ? 'Selesai, lanjut' : 'Selesai') + '</a></div></div>',
      '<header class="buka" style="--w:' + b.warna + '">' + b.gambar + '<div>Bab ' + (i + 1) + '<h1>' + b.judul + '</h1><p>' + b.ket + '</p></div></header>');
    m.querySelectorAll('table').forEach(function (t) {
      var d = document.createElement('div');
      d.className = 'geser' + (t.rows[0].cells.length > 3 ? ' lebar' : '');
      if (t.rows[0].cells.length > 3) { d.tabIndex = 0; d.setAttribute('role', 'region'); d.setAttribute('aria-label', 'Tabel, geser ke samping'); }
      t.replaceWith(d); d.appendChild(t);
    });
    m.querySelectorAll('.pesan').forEach(function (d) {
      var t = document.createElement('button');
      t.type = 'button'; t.textContent = 'Salin pesan';
      t.onclick = function () {
        navigator.clipboard.writeText(d.querySelector('p').innerText).then(function () { t.textContent = 'Tersalin'; }, function () { t.textContent = 'Tekan lama teksnya untuk menyalin'; });
      };
      d.appendChild(t);
    });
    m.querySelector('.selesai').onclick = function () {
      var s = baca().selesai || [];
      if (s.indexOf(i) < 0) simpan({ selesai: s.concat(i) });
    };
  }

  function layarSupplier() {
    var pilih = baca().pilih || {};
    var total = data.pilihan.reduce(function (a, x) { return a + x[3]; }, 0);
    var m = bingkai('supplier', 'Supplier', '<h1>Supplier</h1><p class="ket">' + total.toLocaleString('id-ID') + ' kontak. Pilih kebutuhan, lalu kotanya. Data dari Google Maps, jadi cek dulu dengan Tujuh uji di Bab 8 sebelum membayar.</p>' +
      '<div class="bidang pilih"><label>Cari apa?<select id="tahap">' + TAHAP.map(function (x) { return '<option value="' + x[0] + '">' + x[1] + '</option>'; }).join('') + '</select></label>' +
      '<label>Di kota mana?<select id="kota"></select></label></div><div id="hasil" aria-live="polite"></div>');
    var tahap = m.querySelector('#tahap'), kota = m.querySelector('#kota'), hasil = m.querySelector('#hasil');
    if (pilih.tahap) tahap.value = pilih.tahap;
    function isiKota(terpilih) {
      var grup = {};
      data.pilihan.forEach(function (x) { if (x[0] === tahap.value) (grup[x[1]] = grup[x[1]] || []).push(x); });
      kota.innerHTML = '<option value="">Pilih kota</option>' + Object.keys(grup).sort().map(function (p) {
        return '<optgroup label="' + aman(p) + '">' + grup[p].map(function (x) { return '<option value="' + aman(x[2]) + '">' + aman(x[2]) + ' (' + x[3] + ')</option>'; }).join('') + '</optgroup>';
      }).join('');
      kota.value = terpilih || '';
      if (kota.selectedIndex < 0) kota.value = '';
    }
    function muat() {
      var k = tahap.value + '|' + kota.value;
      simpan({ pilih: { tahap: tahap.value, kota: kota.value } });
      if (!kota.value) { hasil.innerHTML = '<p class="tunggu">Pilih kota untuk melihat kontaknya.</p>'; return; }
      if (supplier[k]) return tampil(supplier[k]);
      hasil.innerHTML = '<p class="tunggu">Memuat kontak…</p>';
      minta('supplier', { tahap: tahap.value, kota: kota.value }).then(function (r) {
        if (!hasil.isConnected || k !== tahap.value + '|' + kota.value) { if (r.ok) supplier[k] = r.data; return; }
        if (r.ok) return tampil(supplier[k] = r.data);
        hasil.innerHTML = '<p class="galat">' + pesan(r.alasan) + '</p><button class="tombol dua" type="button">Coba lagi</button>';
        hasil.querySelector('button').onclick = muat;
      });
    }
    function tampil(d) {
      hasil.innerHTML = '<ul class="toko">' + d.map(function (x) {
        var nilai = x.ulasan ? 'Rating ' + String(x.rating).replace('.', ',') + ' dari ' + x.ulasan.toLocaleString('id-ID') + ' ulasan' : 'Belum ada ulasan';
        return '<li><strong>' + aman(x.nama) + '</strong><small>' + [x.kec && aman(x.kec), nilai, aman(x.telp)].filter(Boolean).join(' · ') + '</small><div class="aksi">' +
          (/^https:\/\/wa\.me\//.test(x.wa) ? '<a href="' + aman(x.wa) + '" target="_blank" rel="noopener noreferrer">Chat WhatsApp</a>' : '') +
          (/^https:\/\//.test(x.maps) ? '<a class="peta" href="' + aman(x.maps) + '" target="_blank" rel="noopener noreferrer">Lihat di Maps</a>' : '') + '</div></li>';
      }).join('') + '</ul>';
    }
    tahap.onchange = function () { isiKota(kota.value); muat(); };
    kota.onchange = muat;
    isiKota(pilih.kota); muat();
  }

  function layarHitung() {
    var a = Object.assign({ hpp: 16000, kemasan: 1500, harga: 39000, promosi: 5, cadangan: 2, kanal: 'shopee_ongkir' }, baca().hitung);
    function isian(id, nama) { return '<label>' + nama + '<input id="' + id + '" inputmode="numeric" autocomplete="off" value="' + Number(a[id]).toLocaleString('id-ID') + '"></label>'; }
    var m = bingkai('kalkulator', 'Kalkulator', '<h1>Kalkulator untung</h1><p class="ket">Angka awal adalah contoh reseller di Bab 3. Ganti dengan angkamu.</p><div id="keluar" aria-live="polite"></div>' +
      '<div class="bidang">' + isian('hpp', 'Harga kulakan per pcs (Rp)') + isian('kemasan', 'Kemasan per pesanan (Rp)') + isian('harga', 'Harga jual (Rp)') +
      '<label>Jualan di<select id="kanal">' + KANAL.map(function (x) { return '<option value="' + x[0] + '">' + x[1] + '</option>'; }).join('') + '</select></label>' +
      isian('promosi', 'Promosi (% dari harga jual)') + isian('cadangan', 'Cadangan retur dan cacat (%)') + '</div><dl class="rinci"></dl><p class="kecil" style="margin-top:18px">Tarif marketplace bisa berubah. Cocokkan dengan Seller Centre sebelum menetapkan harga.</p>');
    m.querySelector('#kanal').value = a.kanal;
    function hitung() {
      var n = { kanal: m.querySelector('#kanal').value };
      ['hpp', 'kemasan', 'harga', 'promosi', 'cadangan'].forEach(function (k) {
        var t = m.querySelector('#' + k).value, persen = k === 'promosi' || k === 'cadangan';
        n[k] = persen ? Math.min(100, parseFloat(t.replace(/[^\d,.]/g, '').replace(',', '.')) || 0) : Math.min(1e9, Number(t.replace(/\D/g, '')) || 0);
      });
      simpan({ hitung: n });
      var o = window.hitungLaba(window.TARIF[n.kanal], Object.assign({}, n, { promosi: n.promosi / 100, cadangan: n.cadangan / 100 }));
      m.querySelector('#keluar').innerHTML = '<div class="hasil' + (o.laba < 0 ? ' rugi' : '') + '">' + (o.laba < 0 ? 'Rugi per pesanan' : 'Laba bersih per pesanan') + '<div class="judul">' + rp(o.laba) + '</div>' +
        (n.harga ? (o.laba / n.harga * 100).toLocaleString('id-ID', { maximumFractionDigits: 1 }) + '% dari harga jual' : 'Isi harga jual') + '</div>';
      m.querySelector('.rinci').innerHTML = [['Harga jual', n.harga], ['Harga kulakan', -n.hpp], ['Kemasan', -n.kemasan], ['Potongan marketplace', -o.potongan], ['Promosi', -o.promosi], ['Cadangan retur dan cacat', -o.cadangan], ['Harga jual terendah agar tidak rugi', o.impas]]
        .map(function (x) { return '<div><dt>' + x[0] + '</dt><dd>' + (x[1] == null ? 'Tidak tercapai' : rp(x[1] || 0)) + '</dd></div>'; }).join('');
    }
    m.querySelectorAll('input').forEach(function (i) {
      i.oninput = hitung;
      i.onblur = function () { if (i.id !== 'promosi' && i.id !== 'cadangan') i.value = (Number(i.value.replace(/\D/g, '')) || 0).toLocaleString('id-ID'); };
    });
    m.querySelector('#kanal').onchange = hitung;
    hitung();
  }

  function layarUnduh() {
    var m = bingkai('unduh', 'Unduh', '<h1>Unduh</h1><p class="ket">Untuk dibuka tanpa internet. Kontak supplier hanya ada di menu Supplier supaya datanya bisa terus diperbarui.</p><div class="galat" role="alert"></div>' +
      '<div class="berkas"><strong>Panduan lengkap (PDF)</strong><p>Dua belas bab, contoh hitungan, dan lembar kerja.</p><button class="tombol" type="button" data-b="panduan">Unduh PDF</button></div>' +
      '<div class="berkas"><strong>Kalkulator (Excel)</strong><p>Harga jual, modal produksi, simulasi 6 bulan, dan catatan penjualan.</p><button class="tombol" type="button" data-b="kalkulator">Unduh Excel</button></div>');
    m.querySelectorAll('[data-b]').forEach(function (t) {
      var asal = t.textContent;
      t.onclick = function () {
        t.disabled = true; t.textContent = 'Menyiapkan…'; m.querySelector('.galat').textContent = '';
        minta('unduh', { berkas: t.dataset.b }).then(function (r) {
          t.disabled = false; t.textContent = asal;
          if (!r.ok) { m.querySelector('.galat').textContent = pesan(r.alasan); return; }
          var url = URL.createObjectURL(new Blob([Uint8Array.from(atob(r.isi), function (c) { return c.charCodeAt(0); })], { type: r.tipe }));
          var a = document.createElement('a');
          a.href = url; a.download = r.nama; document.body.appendChild(a); a.click(); a.remove();
          setTimeout(function () { URL.revokeObjectURL(url); }, 60000);
        });
      };
    });
  }

  function gambar() {
    if (!data) return;
    var p = location.hash.replace(/^#\/?/, '').split('/');
    if (p[0] === 'bab') bab(Number(p[1]) - 1);
    else ({ supplier: layarSupplier, kalkulator: layarHitung, unduh: layarUnduh }[p[0]] || beranda)();
  }

  function mulai() {
    if (!baca().token) return layarMasuk('');
    app.innerHTML = '<div class="penuh-tunggu">Membuka panduanmu…</div>';
    minta('buka').then(function (r) {
      if (r.ok) return terima(r);
      if (r.alasan === 'sesi_habis') return;
      app.innerHTML = '<div class="penuh-tunggu"><p>' + pesan(r.alasan) + '</p><button class="tombol" type="button">Coba lagi</button></div>';
      app.querySelector('button').onclick = mulai;
    });
  }

  window.addEventListener('hashchange', gambar);
  mulai();
})();
