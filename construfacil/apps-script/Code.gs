/**
 * CONSTRUFÁCIL — "banco de dados" gratuito na Planilha Google
 * Cole este código num projeto do Apps Script (script.google.com) e implante como App da Web.
 * Passo a passo completo em LEIA-ME.md.
 */

// >>> Troque pela senha de 4 números do painel (a mesma digitada pelo vendedor)
var PIN = '2001';
// Planilha dos produtos (ID que aparece no endereço da planilha)
var PLANILHA_ID = '1_yOQWCjRHJXE5cFBNMn5hP0qSrMkeumva5KKfob-ATI';

var ABA = 'Produtos';
var COLS = ['id', 'nome', 'preco', 'unidade', 'cat', 'oferta', 'ativo', 'img'];
var PASTA_FOTOS = 'Construfácil - fotos dos produtos';

function aba_() {
  var ss = PLANILHA_ID ? SpreadsheetApp.openById(PLANILHA_ID) : SpreadsheetApp.getActiveSpreadsheet();
  var sh = ss.getSheetByName(ABA);
  if (!sh) {
    sh = ss.insertSheet(ABA);
    sh.appendRow(COLS);
    sh.setFrozenRows(1);
    sh.getRange(1, 1, 1, COLS.length).setFontWeight('bold').setBackground('#FFD21F');
  }
  return sh;
}

function ler_() {
  var v = aba_().getDataRange().getValues();
  var head = v.shift();
  return v.filter(function (r) { return r[0] !== ''; }).map(function (r) {
    var o = {};
    head.forEach(function (h, i) { o[h] = r[i]; });
    o.id = String(o.id);
    o.preco = (o.preco === '' || o.preco === null) ? null : Number(o.preco);
    o.oferta = o.oferta === true || String(o.oferta).toUpperCase() === 'TRUE' || o.oferta === 'sim';
    o.ativo = !(o.ativo === false || String(o.ativo).toUpperCase() === 'FALSE' || o.ativo === 'nao');
    return o;
  });
}

function json_(o) {
  return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON);
}

function doGet(e) {
  return json_({ ok: true, produtos: ler_() });
}

function doPost(e) {
  var lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try {
    var d = JSON.parse(e.postData.contents);
    if (String(d.pin) !== PIN) return json_({ ok: false, erro: 'Senha errada' });
    var sh = aba_();
    if (d.action === 'add') {
      var p = d.produto || {};
      var id = 'n' + new Date().getTime();
      var img = d.imgData ? salvarFoto_(d.imgData, id) : '';
      sh.appendRow([id, p.nome || '', p.preco === null ? '' : p.preco, p.unidade || 'unidade', p.cat || 'Outros', !!p.oferta, true, img]);
      return json_({ ok: true, id: id });
    }
    var linha = acharLinha_(sh, d.id);
    if (!linha) return json_({ ok: false, erro: 'Produto não encontrado' });
    if (d.action === 'update') {
      var c = d.campos || {};
      if (d.imgData) c.img = salvarFoto_(d.imgData, d.id);
      Object.keys(c).forEach(function (k) {
        var col = COLS.indexOf(k);
        if (col > 0) sh.getRange(linha, col + 1).setValue(c[k] === null ? '' : c[k]);
      });
      return json_({ ok: true });
    }
    if (d.action === 'delete') {
      sh.deleteRow(linha);
      return json_({ ok: true });
    }
    return json_({ ok: false, erro: 'Ação desconhecida' });
  } catch (err) {
    return json_({ ok: false, erro: String(err) });
  } finally {
    lock.releaseLock();
  }
}

function acharLinha_(sh, id) {
  var ids = sh.getRange(1, 1, sh.getLastRow(), 1).getValues();
  for (var i = 1; i < ids.length; i++) if (String(ids[i][0]) === String(id)) return i + 1;
  return 0;
}

function salvarFoto_(dataUrl, id) {
  var it = DriveApp.getFoldersByName(PASTA_FOTOS);
  var pasta = it.hasNext() ? it.next() : DriveApp.createFolder(PASTA_FOTOS);
  var bytes = Utilities.base64Decode(dataUrl.split(',')[1]);
  var f = pasta.createFile(Utilities.newBlob(bytes, 'image/jpeg', id + '.jpg'));
  f.setSharing(DriveApp.Access.ANYONE_WITH_LINK, DriveApp.Permission.VIEW);
  return 'https://lh3.googleusercontent.com/d/' + f.getId() + '=w700';
}
