import test from 'node:test';
import assert from 'node:assert/strict';
import {restrictedText} from '../operational.mjs';
test('Common commercial language is blocked without treating technical values or pallets as money',()=>{
  for(const s of ['25 EUR','USD 200','90.00€','30€/kom','250eur','net price','Margin 10%','pretax cost','Unit price','Cijena valjka','marža','iznos','popusta','nabavna vrednost','nabavni stroški','ponudba','proizvodna cena','Verkaufspreis','Einkaufspreis','Angebot','preventivo','margine','prix','facture','precio','coste','marża','faktura','报价','单价','成本','发票','260元','£ 250','€','Ｐｒｉｃｅ'])assert.equal(restrictedText(s),true,s);
  for(const s of ['80 Shore A','Ø 80 × 1500 mm','2× transport · 1 euro paleta','EUR-pallet','procijena isporuke','Datum preuzimanja','Pregled zahtjeva','Valjci čekaju transport','10% compression','PV-146','Measurement report.pdf','Rok probijen','1,25 mm · 1500 rpm'])assert.equal(restrictedText(s),false,s);
});
