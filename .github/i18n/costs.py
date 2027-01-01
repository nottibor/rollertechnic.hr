"""Localized inputs for comparing service life and annual changeover time."""
from engineering import strings

UI = [
    'compare demo reset life pause line days positions estimate year changes diff lower equal error model',
    'Compare two options|Example values|Reset example|Service life in operating days|Downtime per change (h)|Operating conditions|Operating days per year|Number of identical positions|Annual downtime|Downtime per year|Replacements per year|Annual difference|Less downtime|Same downtime|Check the highlighted values. Use whole numbers for days per year and positions and up to two decimal places elsewhere.|We divide the number of operating days per year by the service life in days, then multiply by the number of positions. This gives the average number of changes per year. Each change stops the line separately in this estimate. If you change several rollers together, count the group as one position.',
    'Usporedite dvije opcije|Ogledne vrijednosti|Vrati primjer|Vijek trajanja u radnim danima|Zastoj po zamjeni (h)|Uvjeti rada|Radnih dana godišnje|Broj istovjetnih položaja valjaka|Godišnji zastoj|Trajanje zastoja godišnje|Broj zamjena godišnje|Godišnja razlika|Kraći zastoj|Jednako trajanje zastoja|Provjerite označene vrijednosti. Za broj radnih dana godišnje i broj položaja unesite cijele brojeve, a za ostalo najviše dvije decimale.|Broj radnih dana godišnje dijelimo s vijekom trajanja i množimo brojem položaja. Tako dobivamo prosječan broj zamjena godišnje. Računamo da se linija zaustavlja pri svakoj zamjeni. Ako više valjaka mijenjate istodobno, računajte ih kao jedan položaj.',
    'Confronta due opzioni|Valori di esempio|Ripristina esempio|Durata in giorni di esercizio|Fermo per cambio (h)|Condizioni operative|Giorni di lavoro annui|Numero di posizioni identiche|Fermo annuo|Tempo di fermo annuo|Cambi all’anno|Differenza annua|Fermo più breve|Stesso tempo di fermo|Controlla i valori evidenziati. Usa numeri interi per giorni annui e posizioni e fino a due decimali per le altre voci.|Dividiamo i giorni di lavoro annui per la durata e moltiplichiamo per il numero di posizioni. Otteniamo così il numero medio di cambi all’anno. La stima prevede un fermo per ogni cambio. Se sostituisci più rulli insieme, contali come una sola posizione.',
    'Zwei Varianten vergleichen|Beispielwerte|Beispiel laden|Standzeit in Betriebstagen|Stillstand je Wechsel (h)|Betriebsbedingungen|Betriebstage im Jahr|Anzahl gleicher Einbaupositionen|Jährliche Stillstandszeit|Stillstand pro Jahr|Wechsel pro Jahr|Differenz pro Jahr|Kürzerer Stillstand|Gleiche Stillstandszeit|Markierte Werte prüfen. Für Betriebstage im Jahr und Positionen ganze Zahlen eingeben, sonst maximal zwei Nachkommastellen.|Wir teilen die jährlichen Betriebstage durch die Standzeit und multiplizieren mit der Anzahl der Positionen. Das ergibt die durchschnittliche Zahl der Wechsel pro Jahr. Jeder Wechsel zählt als eigener Stillstand. Zählen Sie gemeinsam gewechselte Walzen als eine Position.',
    '比较两种方案|示例数值|恢复示例|使用寿命（运行天数）|每次更换停机时间（小时）|运行条件|每年运行天数|相同工位数|年度停机时间|每年停机时间|每年更换次数|年度差值|停机时间较短|停机时间相同|请检查标出的数值。每年运行天数和工位数须为整数，其余最多保留两位小数。|每年运行天数除以使用寿命，再乘以工位数，即为年均更换次数。计算时假设每次更换都需单独停机。若同时更换多根辊筒，请将这组辊筒作为一个工位计算。',
    'Comparer deux options|Valeurs d’exemple|Rétablir l’exemple|Durée de vie en jours de fonctionnement|Arrêt par changement (h)|Conditions de service|Jours de fonctionnement par an|Nombre de postes identiques|Arrêt annuel|Temps d’arrêt annuel|Changements par an|Écart annuel|Arrêt plus court|Même temps d’arrêt|Vérifiez les valeurs signalées. Entrez des nombres entiers pour les jours par an et les postes, et deux décimales au maximum ailleurs.|Nous divisons les jours de fonctionnement annuels par la durée de vie et multiplions par le nombre de postes pour obtenir le nombre moyen de changements par an. Chaque changement suppose un arrêt distinct. Si vous changez plusieurs rouleaux ensemble, comptez-les comme un seul poste.',
    'Comparar dos opciones|Valores de ejemplo|Restablecer ejemplo|Vida útil en días de uso|Parada por cambio (h)|Condiciones de trabajo|Días de uso al año|Número de posiciones idénticas|Parada anual|Tiempo de parada anual|Cambios al año|Diferencia anual|Menor tiempo de parada|Mismo tiempo de parada|Compruebe los valores marcados. Use enteros para los días al año y las posiciones, y hasta dos decimales para los demás valores.|Dividimos los días de uso al año por la vida útil y multiplicamos por el número de posiciones para obtener el promedio de cambios al año. El cálculo supone una parada por cambio. Si cambia varios rodillos a la vez, cuéntelos como una sola posición.',
    'Porównaj dwa warianty|Dane przykładowe|Przywróć przykład|Trwałość w dniach pracy|Przestój na wymianę (h)|Warunki pracy|Dni pracy w roku|Liczba jednakowych stanowisk|Roczny przestój|Czas przestoju w roku|Liczba wymian w roku|Różnica roczna|Krótszy przestój|Taki sam czas przestoju|Sprawdź zaznaczone wartości. Liczbę dni pracy w roku i liczbę stanowisk podaj w liczbach całkowitych, a pozostałe dane z dokładnością do dwóch miejsc po przecinku.|Dzielimy liczbę dni pracy w roku przez trwałość i mnożymy przez liczbę stanowisk. Otrzymujemy średnią liczbę wymian w roku. Każda wymiana oznacza osobny przestój. Jeśli wymieniasz kilka wałków jednocześnie, licz je jako jedno stanowisko.',
"Упоредите две опције|Пример вредности|Врати пример|Век трајања у радним данима|Застој по замени (h)|Услови рада|Радних дана годишње|Број истоветних положаја ваљака|Годишњи застој|Трајање застоја годишње|Број замена годишње|Годишња разлика|Краћи застој|Једнако трајање застоја|Проверите означене вредности. За број радних дана годишње и број положаја унесите целе бројеве, а за остало највише две децимале.|Број радних дана годишње делимо веком трајања и множимо бројем положаја. Тако добијамо просечан број замена годишње. Рачунамо да се линија зауставља при свакој замени. Ако више ваљака мењате истовремено, рачунајте их као један положај.",
]


def render(lang):
    t = strings(UI,lang)
    def number(key, default, lo, hi, option=''):
        mode = 'numeric' if key in ('days','positions') else 'decimal'
        return f'''<label><span>{t[key]}{(' · '+option) if option else ''}</span>
         <input id="rtc-{key}{option}" value="{default}" inputmode="{mode}" type="text"
          autocomplete="off" required data-min="{lo}" data-max="{hi}" aria-describedby="rtc-error">
         <small hidden>{lo} – {hi}</small></label>'''

    def variant(k,life):
        return f'''<div class="rtc-col"><h3>{k}</h3>
          {number('life',life,1,10000,k)}
          {number('pause',1,0,1000,k)}</div>'''

    def line(k):
        return f'''<div class="rtc-row"><div><b>{k}</b> <strong id="rtc-year{k}">—</strong></div>
          <div class="rtc-track" aria-hidden="true"><i id="rtc-bar{k}"></i></div>
          <div><span>{t['changes']}</span> <span id="rtc-changes{k}">—</span></div></div>'''

    return f'''<section id="rt-downtime" data-lower="{t['lower']}" data-equal="{t['equal']}" data-year="{t['year']}">
      <div class="et-panel rtc-pane">
        <div class="rtc-heading"><h2>{t['compare']}</h2>
         <button type="button" class="et-btn" id="rtc-reset">{t['reset']}</button></div>
        <div class="rtc-pair">{variant('A',20)}{variant('B',30)}</div>
        <h3>{t['line']}</h3>
        <div class="rtc-pair rtc-common">{number('days',300,1,366)}{number('positions',1,1,1000)}</div>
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
