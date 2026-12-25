(function (g) {
  function bulat(x) { var b = Math.floor(x), s = x - b; return s > .5 || (s === .5 && b % 2) ? b + 1 : b; }
  g.hitungLaba = function (tarif, n) {
    var persen = tarif[0], tetap = tarif[1], o = {};
    o.potongan = bulat(n.harga * persen) + tetap;
    o.promosi = bulat(n.harga * n.promosi);
    o.cadangan = bulat(n.harga * n.cadangan);
    o.laba = n.harga - o.potongan - o.promosi - o.cadangan - n.hpp - n.kemasan;
    var sisa = 1 - persen - n.promosi - n.cadangan;
    o.impas = sisa > 0 ? Math.ceil((n.hpp + n.kemasan + tetap) / sisa / 500 - 1e-9) * 500 : null;
    return o;
  };
})(typeof window === 'undefined' ? module.exports : window);
