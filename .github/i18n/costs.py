"""Static inputs for the annualised cost comparison."""
from engineering import strings

UI = [
    'compare demo reset price life pause line days positions loss currency estimate year day diff lower equal error model',
    'Compare two options|Example values|Reset example|Unit price|Life in operating days|Downtime per change (h)|Operating conditions|Operating days per year|Identical positions|Hourly downtime cost per position|Currency (no conversion)|Annual cost estimate|Per year|Per day per position|Annual difference|Lower annual cost|Same annual cost|Check the highlighted values. Use whole numbers for days per year and positions, and up to two decimals elsewhere.|The estimate spreads the unit price and downtime cost over the service life, then scales by operating days and positions. If changes overlap, count shared downtime only once.',
    'Usporedite dvije opcije|Primjer izračuna|Vrati primjer|Jedinična cijena|Vijek u radnim danima|Zastoj po zamjeni (h)|Uvjeti rada|Radnih dana godišnje|Istovjetne pozicije valjaka|Trošak sata zastoja po poziciji|Valuta (bez konverzije)|Procjena godišnjeg troška|Godišnje|Dnevno po poziciji|Godišnja razlika|Niži godišnji trošak|Jednak godišnji trošak|Provjerite označene vrijednosti. Za broj dana godišnje i pozicija unesite cijele brojeve, a za ostalo najviše dvije decimale.|Cijena i trošak zastoja dijele se s vijekom trajanja pa se množe brojem radnih dana i pozicija. Zajednički zastoj kod istodobnih zamjena uračunajte samo jednom.',
    'Confronta due opzioni|Valori di esempio|Ripristina esempio|Prezzo unitario|Durata in giorni di lavoro|Fermo per cambio (h)|Condizioni operative|Giorni di lavoro annui|Posizioni identiche|Costo orario di fermo per posizione|Valuta (senza conversione)|Stima del costo annuo|All’anno|Al giorno per posizione|Differenza annua|Costo annuo inferiore|Stesso costo annuo|Controlla i valori evidenziati. Usa numeri interi per giorni annui e posizioni e fino a due decimali per le altre voci.|Il prezzo e il costo del fermo si dividono per la durata, poi si moltiplicano per giorni di lavoro e posizioni. Per cambi simultanei conta il fermo comune una sola volta.',
    'Zwei Varianten vergleichen|Beispielwerte|Beispiel laden|Stückpreis|Standzeit in Betriebstagen|Stillstand je Wechsel (h)|Betriebsbedingungen|Betriebstage im Jahr|Gleiche Einbaupositionen|Stillstandskosten je Stunde und Position|Währung (ohne Umrechnung)|Geschätzte Jahreskosten|Pro Jahr|Pro Tag und Position|Differenz pro Jahr|Geringere Jahreskosten|Gleiche Jahreskosten|Markierte Werte prüfen. Für Betriebstage im Jahr und Positionen ganze Zahlen eingeben, sonst maximal zwei Nachkommastellen.|Stückpreis und Stillstandskosten werden durch die Standzeit geteilt und mit den Betriebstagen und Positionen multipliziert. Gemeinsame Stillstandszeiten nur einmal berücksichtigen.',
    '比较两种方案|示例数值|恢复示例|单价|使用寿命（工作日）|每次更换停机时间（小时）|运行条件|每年运行天数|相同工位数|每个工位每小时停机成本|币种（不换算汇率）|预计年度成本|每年|每个工位每天|年度成本差额|年度成本较低|年度成本相同|请检查标出的数值。每年运行天数和工位数须为整数，其余最多保留两位小数。|将单价和停机成本之和除以使用寿命，再乘以每年运行天数和工位数。如果同时更换多个辊筒，共用的停机时间只计算一次。',
    'Comparer deux options|Valeurs d’exemple|Rétablir l’exemple|Prix unitaire|Durée de vie en jours de marche|Arrêt par changement (h)|Conditions de service|Jours de marche par an|Postes identiques|Coût horaire d’arrêt par poste|Devise (sans conversion)|Coût annuel estimé|Par an|Par jour et par poste|Écart annuel|Coût annuel le plus bas|Même coût annuel|Vérifiez les valeurs signalées. Entrez des nombres entiers pour les jours par an et les postes, et deux décimales au maximum ailleurs.|Le prix et le coût de l’arrêt sont répartis sur la durée de vie, puis multipliés par les jours de marche et les postes. Comptez une seule fois les arrêts communs.',
    'Comparar dos opciones|Valores de ejemplo|Restablecer ejemplo|Precio unitario|Vida útil en días de uso|Parada por cambio (h)|Condiciones de trabajo|Días de uso al año|Posiciones idénticas|Coste por hora de parada y posición|Moneda (sin conversión)|Coste anual estimado|Al año|Por día y posición|Diferencia anual|Menor coste anual|Mismo coste anual|Compruebe los valores marcados. Use enteros para los días al año y las posiciones, y hasta dos decimales para los demás valores.|El precio y el coste de parada se dividen por la vida útil y se multiplican por los días de uso y las posiciones. Cuente una sola vez el tiempo de parada compartido.',
    'Porównaj dwa warianty|Dane przykładowe|Przywróć przykład|Cena jednostkowa|Trwałość w dniach pracy|Przestój na wymianę (h)|Warunki pracy|Dni pracy w roku|Jednakowe stanowiska|Koszt godziny przestoju na stanowisko|Waluta (bez przeliczenia)|Szacowany koszt roczny|Rocznie|Dziennie na stanowisko|Różnica roczna|Niższy koszt roczny|Taki sam koszt roczny|Sprawdź zaznaczone wartości. Dni w roku i stanowiska podaj jako liczby całkowite, a pozostałe dane z dokładnością do dwóch miejsc po przecinku.|Cenę i koszt przestoju dzielimy przez trwałość, a wynik mnożymy przez liczbę dni pracy i stanowisk. Wspólny przestój przy równoczesnych wymianach uwzględnij tylko raz.',
]

def render(lang):
    t = strings(UI,lang)
    def number(key, default, lo, hi, option=''):
        mode = 'numeric' if key in ('days','positions') else 'decimal'
        return f'''<label><span>{t[key]}{(' · '+option) if option else ''}</span>
         <input id="rtc-{key}{option}" value="{default}" inputmode="{mode}" type="text"
          autocomplete="off" required data-min="{lo}" data-max="{hi}" aria-describedby="rtc-error">
         <small hidden>{lo} – {hi}</small></label>'''

    def variant(k,price,life):
        return f'''<div class="rtc-col"><h3>{k}</h3>
          {number('price',price,0,1000000,k)}{number('life',life,1,10000,k)}
          {number('pause',0,0,1000,k)}</div>'''

    def line(k):
        return f'''<div class="rtc-row"><div><b>{k}</b> <strong id="rtc-year{k}">—</strong></div>
          <div class="rtc-track" aria-hidden="true"><i id="rtc-bar{k}"></i></div>
          <div><span>{t['day']}</span> <span id="rtc-day{k}">—</span></div></div>'''

    currencies = ''.join(f'<option>{v}</option>' for v in 'EUR USD GBP CHF CNY PLN AUD CAD INR'.split())
    return f'''<section id="rt-cost" data-lower="{t['lower']}" data-equal="{t['equal']}" data-year="{t['year']}">
      <div class="et-panel rtc-pane">
        <div class="rtc-heading"><h2>{t['compare']}</h2>
         <button type="button" class="et-btn" id="rtc-reset">{t['reset']}</button></div>
        <div class="rtc-pair">{variant('A',400,15)}{variant('B',600,30)}</div>
        <h3>{t['line']}</h3>
        <div class="rtc-pair rtc-common">{number('days',365,1,366)}{number('positions',1,1,1000)}
         {number('loss',0,0,100000)}<label><span>{t['currency']}</span>
         <select id="rtc-currency">{currencies}</select></label></div>
        <p role="alert" id="rtc-error" hidden>{t['error']}</p>
      </div>
      <div class="et-panel rtc-pane">
        <div class="rtc-heading"><h2>{t['estimate']}</h2><small id="rtc-demo">{t['demo']}</small></div>
        <div id="rtc-results" aria-live="polite">
          <div class="rtc-summary"><span>{t['diff']}</span><output id="rtc-diff">—</output>
           <b id="rtc-winner"></b></div>
          {line('A')}{line('B')}
        </div>
        <p id="rtc-model">{t['model']}</p>
        <div data-rt-actions data-print-only></div>
      </div>
    </section>'''
