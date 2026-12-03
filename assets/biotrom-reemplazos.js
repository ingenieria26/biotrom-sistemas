/* BIOTROM · reemplazos de código (producto recodificado).
   Cuando un producto cambia de código, las VENTAS históricas están guardadas con el código viejo y el nuevo no tiene historia:
   el producto desaparece de la Proyección de ventas, del Stock y MP y del MAESTRO. Acá se declara "código viejo → código nuevo"
   y las herramientas suman la historia del viejo al nuevo AL LEER las ventas (no se modifica nada en la nube).
   Para agregar otro: poner  "VIEJO":"NUEVO"  en R. Lo usan MAESTRO, Proyección por ventas y Stock y MP. */
(function () {
  var R = {};
  /* Implantes cigomáticos 55º: 6GT120xx → 6GT130xx ; emergencia 6GT121xx → 6GT131xx (mismas medidas) */
  ['30', '35', '40', '45', '47', '50', '52'].forEach(function (m) {
    R['6GT120' + m] = '6GT130' + m;
    R['6GT121' + m] = '6GT131' + m;
  });
  /* códigos que existen en Codificación / PI pero todavía no están en el Plan del MAESTRO (aparecen en 🆕 códigos nuevos) */
  var F = [['6GT13045', 'CIGOMATICO 55º X 45 (T)'], ['6GT13145', 'CIGOMATICO EMERGENCIA 55º X 45 (T)'], ['6GT13152', 'CIGOMATICO EMERGENCIA 55º X 52,5 (T)']];
  function nombre(c) {
    var l = c.slice(-2), e = c.charAt(5) === '1';
    return 'CIGOMATICO ' + (e ? 'EMERGENCIA ' : '') + '55º X ' + (l === '47' || l === '52' ? l + ',5' : l) + ' (T)';
  }
  function obj(m) {
    var o = {};
    if (!m) return o;
    if (Array.isArray(m)) { m.forEach(function (v, i) { if (v) o[i] = v; }); return o; }
    Object.keys(m).forEach(function (k) { if (m[k]) o[k] = m[k]; });
    return o;
  }
  /* V = {m:{codigo:{indiceMes:cantidad}|[..]}, desc:{codigo:texto}, ...}  →  copia con las ventas del viejo sumadas al nuevo */
  function fold(V) {
    if (!V || !V.m) return V;
    var m = Object.assign({}, V.m), d = Object.assign({}, V.desc || {}), hay = false;
    Object.keys(R).forEach(function (o) {
      if (!m[o]) return;
      var n = R[o], a = obj(m[o]), b = obj(m[n]);
      Object.keys(a).forEach(function (k) { b[k] = (b[k] || 0) + a[k]; });
      m[n] = b; delete m[o]; hay = true;
      d[n] = nombre(n);
      delete d[o];
    });
    return hay ? Object.assign({}, V, { m: m, desc: d }) : V;
  }
  window.BiotromReemplazos = { map: R, faltantes: F, fold: fold };
})();
