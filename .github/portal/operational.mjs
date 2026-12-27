// Screen user-entered text on the server before returning or persisting it.
// Keep natural engineering units and transport terms such as "euro paleta".
const currency = /[\p{Sc}]|(?:^|[^a-z])(?:eur(?:o|a|i|ov|os)?|evr(?:o|a|i|ov)|kn|hrk|usd|chf|gbp|cad|aud|jpy|cny|rmb|pln|inr|dollars?|pounds?\s+sterling|kuna|kune)(?![a-z]|[\s-]+pal(?:et|let))|\d\s*(?:元|块钱|万元)/u;
const words = /\b(?:prices?|pricelists?|priced|pricing|cost(?:s|ing|ed)?|cogs|msrp|rrp|pdv|vat|margins?|mark\s*up|profits?|profitability|discount(?:s|ed)?|invoic\w*|billing|currency|unit\s*rate|net\s*amount|subtotal|quotes?|quotation\w*|cijen\w*|cjenik\w*|cenik\w*|cen[aeiou]|nabavn\w*|marz\w*|zarad[aeui]|trosk\w*|trosak|troskov\w*|strosek|strosk\w*|faktur\w*|popust\w*|rabat\w*|placanj\w*|placil\w*|naplat\w*|iznos\w*|znesek|ponud\w*|racun(?:a|i|e|ov|om|u)?|\w*preis\w*|\w*kosten|\w*marge\w*|rechnung\w*|lieferantenrechnung\w*|gewinn\w*|angebot\w*|prezz\w*|cost[oi]|margine|margini|fattur\w*|preventiv[oi]|scont[io]|prix|tarifs?|couts?|factur\w*|devis|remise|precio\w*|cost[eo]s?|margen\w*|presupuest\w*|descuento\w*|ceny|koszt\w*|zysk\w*|wycen\w*)\b|价格|单价|报价|利润|价目|折扣|成本|发票|金額|金额|售价|采购价|報價|價格|單價|利潤|發票/;
export const restrictedText=s=>{
 if(typeof s!=='string')return false;
 const t=s.normalize('NFKD').replace(/[\p{M}\p{Cf}]/gu,'').toLowerCase().replace(/[_-]/g,' ');
 // Match whole Serbian words without relying on ASCII-only word boundaries.
 return currency.test(t)||words.test(t)||
   /(?:^|[^\p{L}])(?:цен[аеуио]|ценовник\p{L}*|набавн\p{L}*|марж\p{L}*|трош(?:ак|к\p{L}*)|фактур\p{L}*|попуст\p{L}*|рабат\p{L}*|плаћањ\p{L}*|наплат\p{L}*|износ\p{L}*|понуд\p{L}*|рачун(?:а|и|е|ом|у)?|пдв|динар(?:а|и|е)?|рсд|евр(?:о|а|и|е)|rsd)(?!\p{L}|\s+палет)/u.test(t);
};
export function containsRestricted(x,depth=0){
 if(depth>20)return true;
 if(!x||typeof x!=='object')return restrictedText(x);
 return Object.values(x).some(v=>containsRestricted(v,depth+1));
}
export const technicalOnly='Use technical and delivery information only. Send other details by email.';
