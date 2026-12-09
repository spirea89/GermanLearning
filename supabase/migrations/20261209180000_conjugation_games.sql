create table public.conjugation_verbs (
  verb text primary key,
  level text not null,
  present_forms text[] not null,
  preterite_forms text[] not null,
  perfect_forms text[] not null,
  impersonal boolean not null
);

insert into public.conjugation_verbs values
('befehlen','B1',array['befehle','befiehlst','befiehlt','befehlen','befehlt','befehlen'],array['befahl','befahlst','befahl','befahlen','befahlt','befahlen'],array['habe befohlen','hast befohlen','hat befohlen','haben befohlen','habt befohlen','haben befohlen'],false),
('beginnen','B1',array['beginne','beginnst','beginnt','beginnen','beginnt','beginnen'],array['begann','begannst','begann','begannen','begannt','begannen'],array['habe begonnen','hast begonnen','hat begonnen','haben begonnen','habt begonnen','haben begonnen'],false),
('bekommen','B1',array['bekomme','bekommst','bekommt','bekommen','bekommt','bekommen'],array['bekam','bekamst','bekam','bekamen','bekamt','bekamen'],array['habe bekommen','hast bekommen','hat bekommen','haben bekommen','habt bekommen','haben bekommen'],false),
('sich benehmen','B1',array['benehme mich','benimmst dich','benimmt sich','benehmen uns','benehmt euch','benehmen sich'],array['benahm mich','benahmst dich','benahm sich','benahmen uns','benahmt euch','benahmen sich'],array['habe mich benommen','hast dich benommen','hat sich benommen','haben uns benommen','habt euch benommen','haben sich benommen'],false),
('biegen','B1',array['biege','biegst','biegt','biegen','biegt','biegen'],array['bog','bogst','bog','bogen','bogt','bogen'],array['habe gebogen','hast gebogen','hat gebogen','haben gebogen','habt gebogen','haben gebogen'],false),
('binden','B1',array['binde','bindest','bindet','binden','bindet','binden'],array['band','bandest','band','banden','bandet','banden'],array['habe gebunden','hast gebunden','hat gebunden','haben gebunden','habt gebunden','haben gebunden'],false),
('bitten','B1',array['bitte','bittest','bittet','bitten','bittet','bitten'],array['bat','batest','bat','baten','batet','baten'],array['habe gebeten','hast gebeten','hat gebeten','haben gebeten','habt gebeten','haben gebeten'],false),
('blasen','B1',array['blase','bläst','bläst','blasen','blast','blasen'],array['blies','bliest','blies','bliesen','bliest','bliesen'],array['habe geblasen','hast geblasen','hat geblasen','haben geblasen','habt geblasen','haben geblasen'],false),
('bleiben','B1',array['bleibe','bleibst','bleibt','bleiben','bleibt','bleiben'],array['blieb','bliebst','blieb','blieben','bliebt','blieben'],array['bin geblieben','bist geblieben','ist geblieben','sind geblieben','seid geblieben','sind geblieben'],false),
('braten','B1',array['brate','brätst','brät','braten','bratet','braten'],array['briet','brietest','briet','brieten','brietet','brieten'],array['habe gebraten','hast gebraten','hat gebraten','haben gebraten','habt gebraten','haben gebraten'],false),
('brechen','B1',array['breche','brichst','bricht','brechen','brecht','brechen'],array['brach','brachst','brach','brachen','bracht','brachen'],array['habe gebrochen','hast gebrochen','hat gebrochen','haben gebrochen','habt gebrochen','haben gebrochen'],false),
('brennen','B1',array['brenne','brennst','brennt','brennen','brennt','brennen'],array['brannte','branntest','brannte','brannten','branntet','brannten'],array['habe gebrannt','hast gebrannt','hat gebrannt','haben gebrannt','habt gebrannt','haben gebrannt'],false),
('bringen','B1',array['bringe','bringst','bringt','bringen','bringt','bringen'],array['brachte','brachtest','brachte','brachten','brachtet','brachten'],array['habe gebracht','hast gebracht','hat gebracht','haben gebracht','habt gebracht','haben gebracht'],false),
('denken','B1',array['denke','denkst','denkt','denken','denkt','denken'],array['dachte','dachtest','dachte','dachten','dachtet','dachten'],array['habe gedacht','hast gedacht','hat gedacht','haben gedacht','habt gedacht','haben gedacht'],false),
('dürfen','B1',array['darf','darfst','darf','dürfen','dürft','dürfen'],array['durfte','durftest','durfte','durften','durftet','durften'],array['habe gedurft','hast gedurft','hat gedurft','haben gedurft','habt gedurft','haben gedurft'],false),
('empfehlen','B1',array['empfehle','empfiehlst','empfiehlt','empfehlen','empfehlt','empfehlen'],array['empfahl','empfahlst','empfahl','empfahlen','empfahlt','empfahlen'],array['habe empfohlen','hast empfohlen','hat empfohlen','haben empfohlen','habt empfohlen','haben empfohlen'],false),
('empfinden','B1',array['empfinde','empfindest','empfindet','empfinden','empfindet','empfinden'],array['empfand','empfandest','empfand','empfanden','empfandet','empfanden'],array['habe empfunden','hast empfunden','hat empfunden','haben empfunden','habt empfunden','haben empfunden'],false),
('entscheiden','B1',array['entscheide','entscheidest','entscheidet','entscheiden','entscheidet','entscheiden'],array['entschied','entschiedest','entschied','entschieden','entschiedet','entschieden'],array['habe entschieden','hast entschieden','hat entschieden','haben entschieden','habt entschieden','haben entschieden'],false),
('sich entschließen','B1',array['entschließe mich','entschließt dich','entschließt sich','entschließen uns','entschließt euch','entschließen sich'],array['entschloss mich','entschlosst dich','entschloss sich','entschlossen uns','entschlosst euch','entschlossen sich'],array['habe mich entschlossen','hast dich entschlossen','hat sich entschlossen','haben uns entschlossen','habt euch entschlossen','haben sich entschlossen'],false),
('entwerfen','B1',array['entwerfe','entwirfst','entwirft','entwerfen','entwerft','entwerfen'],array['entwarf','entwarfst','entwarf','entwarfen','entwarft','entwarfen'],array['habe entworfen','hast entworfen','hat entworfen','haben entworfen','habt entworfen','haben entworfen'],false),
('erfahren','B1',array['erfahre','erfährst','erfährt','erfahren','erfahrt','erfahren'],array['erfuhr','erfuhrst','erfuhr','erfuhren','erfuhrt','erfuhren'],array['habe erfahren','hast erfahren','hat erfahren','haben erfahren','habt erfahren','haben erfahren'],false),
('erfinden','B1',array['erfinde','erfindest','erfindet','erfinden','erfindet','erfinden'],array['erfand','erfandest','erfand','erfanden','erfandet','erfanden'],array['habe erfunden','hast erfunden','hat erfunden','haben erfunden','habt erfunden','haben erfunden'],false),
('erschrecken','B1',array['erschrecke','erschrickst','erschrickt','erschrecken','erschreckt','erschrecken'],array['erschrak','erschrakst','erschrak','erschraken','erschrakt','erschraken'],array['bin erschrocken','bist erschrocken','ist erschrocken','sind erschrocken','seid erschrocken','sind erschrocken'],false),
('essen','B1',array['esse','isst','isst','essen','esst','essen'],array['aß','aßt','aß','aßen','aßt','aßen'],array['habe gegessen','hast gegessen','hat gegessen','haben gegessen','habt gegessen','haben gegessen'],false),
('fahren','B1',array['fahre','fährst','fährt','fahren','fahrt','fahren'],array['fuhr','fuhrst','fuhr','fuhren','fuhrt','fuhren'],array['bin gefahren','bist gefahren','ist gefahren','sind gefahren','seid gefahren','sind gefahren'],false),
('fallen','B1',array['falle','fällst','fällt','fallen','fallt','fallen'],array['fiel','fielst','fiel','fielen','fielt','fielen'],array['bin gefallen','bist gefallen','ist gefallen','sind gefallen','seid gefallen','sind gefallen'],false),
('fangen','B1',array['fange','fängst','fängt','fangen','fangt','fangen'],array['fing','fingst','fing','fingen','fingt','fingen'],array['habe gefangen','hast gefangen','hat gefangen','haben gefangen','habt gefangen','haben gefangen'],false),
('finden','B1',array['finde','findest','findet','finden','findet','finden'],array['fand','fandest','fand','fanden','fandet','fanden'],array['habe gefunden','hast gefunden','hat gefunden','haben gefunden','habt gefunden','haben gefunden'],false),
('fliegen','B1',array['fliege','fliegst','fliegt','fliegen','fliegt','fliegen'],array['flog','flogst','flog','flogen','flogt','flogen'],array['bin geflogen','bist geflogen','ist geflogen','sind geflogen','seid geflogen','sind geflogen'],false),
('fließen','B1',array['fließe','fließt','fließt','fließen','fließt','fließen'],array['floss','flosst','floss','flossen','flosst','flossen'],array['bin geflossen','bist geflossen','ist geflossen','sind geflossen','seid geflossen','sind geflossen'],true),
('fressen','B1',array['fresse','frisst','frisst','fressen','fresst','fressen'],array['fraß','fraßt','fraß','fraßen','fraßt','fraßen'],array['habe gefressen','hast gefressen','hat gefressen','haben gefressen','habt gefressen','haben gefressen'],false),
('frieren','B1',array['friere','frierst','friert','frieren','friert','frieren'],array['fror','frorst','fror','froren','frort','froren'],array['habe gefroren','hast gefroren','hat gefroren','haben gefroren','habt gefroren','haben gefroren'],false),
('geben','B1',array['gebe','gibst','gibt','geben','gebt','geben'],array['gab','gabst','gab','gaben','gabt','gaben'],array['habe gegeben','hast gegeben','hat gegeben','haben gegeben','habt gegeben','haben gegeben'],false),
('gehen','B1',array['gehe','gehst','geht','gehen','geht','gehen'],array['ging','gingst','ging','gingen','gingt','gingen'],array['bin gegangen','bist gegangen','ist gegangen','sind gegangen','seid gegangen','sind gegangen'],false),
('gelingen','B1',array['gelinge','gelingst','gelingt','gelingen','gelingt','gelingen'],array['gelang','gelangst','gelang','gelangen','gelangt','gelangen'],array['bin gelungen','bist gelungen','ist gelungen','sind gelungen','seid gelungen','sind gelungen'],true),
('gelten','B1',array['gelte','giltst','gilt','gelten','geltet','gelten'],array['galt','galtest','galt','galten','galtet','galten'],array['habe gegolten','hast gegolten','hat gegolten','haben gegolten','habt gegolten','haben gegolten'],true),
('genießen','B1',array['genieße','genießt','genießt','genießen','genießt','genießen'],array['genoss','genosst','genoss','genossen','genosst','genossen'],array['habe genossen','hast genossen','hat genossen','haben genossen','habt genossen','haben genossen'],false),
('geschehen','B1',array['geschehe','geschiehst','geschieht','geschehen','gescheht','geschehen'],array['geschah','geschahst','geschah','geschahen','geschaht','geschahen'],array['bin geschehen','bist geschehen','ist geschehen','sind geschehen','seid geschehen','sind geschehen'],true),
('gewinnen','B1',array['gewinne','gewinnst','gewinnt','gewinnen','gewinnt','gewinnen'],array['gewann','gewannst','gewann','gewannen','gewannt','gewannen'],array['habe gewonnen','hast gewonnen','hat gewonnen','haben gewonnen','habt gewonnen','haben gewonnen'],false),
('gießen','B1',array['gieße','gießt','gießt','gießen','gießt','gießen'],array['goss','gosst','goss','gossen','gosst','gossen'],array['habe gegossen','hast gegossen','hat gegossen','haben gegossen','habt gegossen','haben gegossen'],false),
('graben','B1',array['grabe','gräbst','gräbt','graben','grabt','graben'],array['grub','grubst','grub','gruben','grubt','gruben'],array['habe gegraben','hast gegraben','hat gegraben','haben gegraben','habt gegraben','haben gegraben'],false),
('greifen','B1',array['greife','greifst','greift','greifen','greift','greifen'],array['griff','griffst','griff','griffen','grifft','griffen'],array['habe gegriffen','hast gegriffen','hat gegriffen','haben gegriffen','habt gegriffen','haben gegriffen'],false),
('halten','B1',array['halte','hältst','hält','halten','haltet','halten'],array['hielt','hieltest','hielt','hielten','hieltet','hielten'],array['habe gehalten','hast gehalten','hat gehalten','haben gehalten','habt gehalten','haben gehalten'],false),
('hängen','B1',array['hänge','hängst','hängt','hängen','hängt','hängen'],array['hing','hingst','hing','hingen','hingt','hingen'],array['bin gehangen','bist gehangen','ist gehangen','sind gehangen','seid gehangen','sind gehangen'],false),
('heben','B1',array['hebe','hebst','hebt','heben','hebt','heben'],array['hob','hobst','hob','hoben','hobt','hoben'],array['habe gehoben','hast gehoben','hat gehoben','haben gehoben','habt gehoben','haben gehoben'],false),
('heißen','B1',array['heiße','heißt','heißt','heißen','heißt','heißen'],array['hieß','hießt','hieß','hießen','hießt','hießen'],array['habe geheißen','hast geheißen','hat geheißen','haben geheißen','habt geheißen','haben geheißen'],false),
('helfen','B1',array['helfe','hilfst','hilft','helfen','helft','helfen'],array['half','halfst','half','halfen','halft','halfen'],array['habe geholfen','hast geholfen','hat geholfen','haben geholfen','habt geholfen','haben geholfen'],false),
('kennen','B1',array['kenne','kennst','kennt','kennen','kennt','kennen'],array['kannte','kanntest','kannte','kannten','kanntet','kannten'],array['habe gekannt','hast gekannt','hat gekannt','haben gekannt','habt gekannt','haben gekannt'],false),
('klingen','B1',array['klinge','klingst','klingt','klingen','klingt','klingen'],array['klang','klangst','klang','klangen','klangt','klangen'],array['habe geklungen','hast geklungen','hat geklungen','haben geklungen','habt geklungen','haben geklungen'],false),
('kommen','B1',array['komme','kommst','kommt','kommen','kommt','kommen'],array['kam','kamst','kam','kamen','kamt','kamen'],array['bin gekommen','bist gekommen','ist gekommen','sind gekommen','seid gekommen','sind gekommen'],false),
('können','B1',array['kann','kannst','kann','können','könnt','können'],array['konnte','konntest','konnte','konnten','konntet','konnten'],array['habe gekonnt','hast gekonnt','hat gekonnt','haben gekonnt','habt gekonnt','haben gekonnt'],false),
('kriechen','B1',array['krieche','kriechst','kriecht','kriechen','kriecht','kriechen'],array['kroch','krochst','kroch','krochen','krocht','krochen'],array['bin gekrochen','bist gekrochen','ist gekrochen','sind gekrochen','seid gekrochen','sind gekrochen'],false),
('laden','B1',array['lade','lädst','lädt','laden','ladet','laden'],array['lud','ludest','lud','luden','ludet','luden'],array['habe geladen','hast geladen','hat geladen','haben geladen','habt geladen','haben geladen'],false),
('lassen','B1',array['lasse','lässt','lässt','lassen','lasst','lassen'],array['ließ','ließt','ließ','ließen','ließt','ließen'],array['habe gelassen','hast gelassen','hat gelassen','haben gelassen','habt gelassen','haben gelassen'],false),
('laufen','B1',array['laufe','läufst','läuft','laufen','lauft','laufen'],array['lief','liefst','lief','liefen','lieft','liefen'],array['bin gelaufen','bist gelaufen','ist gelaufen','sind gelaufen','seid gelaufen','sind gelaufen'],false),
('leiden','B1',array['leide','leidest','leidet','leiden','leidet','leiden'],array['litt','littest','litt','litten','littet','litten'],array['habe gelitten','hast gelitten','hat gelitten','haben gelitten','habt gelitten','haben gelitten'],false),
('leihen','B1',array['leihe','leihst','leiht','leihen','leiht','leihen'],array['lieh','liehst','lieh','liehen','lieht','liehen'],array['habe geliehen','hast geliehen','hat geliehen','haben geliehen','habt geliehen','haben geliehen'],false),
('lesen','B1',array['lese','liest','liest','lesen','lest','lesen'],array['las','last','las','lasen','last','lasen'],array['habe gelesen','hast gelesen','hat gelesen','haben gelesen','habt gelesen','haben gelesen'],false),
('liegen','B1',array['liege','liegst','liegt','liegen','liegt','liegen'],array['lag','lagst','lag','lagen','lagt','lagen'],array['bin gelegen','bist gelegen','ist gelegen','sind gelegen','seid gelegen','sind gelegen'],false),
('lügen','B1',array['lüge','lügst','lügt','lügen','lügt','lügen'],array['log','logst','log','logen','logt','logen'],array['habe gelogen','hast gelogen','hat gelogen','haben gelogen','habt gelogen','haben gelogen'],false),
('messen','B1',array['messe','misst','misst','messen','messt','messen'],array['maß','maßt','maß','maßen','maßt','maßen'],array['habe gemessen','hast gemessen','hat gemessen','haben gemessen','habt gemessen','haben gemessen'],false),
('misslingen','B1',array['misslinge','misslingst','misslingt','misslingen','misslingt','misslingen'],array['misslang','misslangst','misslang','misslangen','misslangt','misslangen'],array['bin misslungen','bist misslungen','ist misslungen','sind misslungen','seid misslungen','sind misslungen'],true),
('mögen','B1',array['mag','magst','mag','mögen','mögt','mögen'],array['mochte','mochtest','mochte','mochten','mochtet','mochten'],array['habe gemocht','hast gemocht','hat gemocht','haben gemocht','habt gemocht','haben gemocht'],false),
('müssen','B1',array['muss','musst','muss','müssen','müsst','müssen'],array['musste','musstest','musste','mussten','musstet','mussten'],array['habe gemusst','hast gemusst','hat gemusst','haben gemusst','habt gemusst','haben gemusst'],false),
('nehmen','B1',array['nehme','nimmst','nimmt','nehmen','nehmt','nehmen'],array['nahm','nahmst','nahm','nahmen','nahmt','nahmen'],array['habe genommen','hast genommen','hat genommen','haben genommen','habt genommen','haben genommen'],false),
('nennen','B1',array['nenne','nennst','nennt','nennen','nennt','nennen'],array['nannte','nanntest','nannte','nannten','nanntet','nannten'],array['habe genannt','hast genannt','hat genannt','haben genannt','habt genannt','haben genannt'],false),
('pfeifen','B1',array['pfeife','pfeifst','pfeift','pfeifen','pfeift','pfeifen'],array['pfiff','pfiffst','pfiff','pfiffen','pfifft','pfiffen'],array['habe gepfiffen','hast gepfiffen','hat gepfiffen','haben gepfiffen','habt gepfiffen','haben gepfiffen'],false),
('raten','B1',array['rate','rätst','rät','raten','ratet','raten'],array['riet','rietest','riet','rieten','rietet','rieten'],array['habe geraten','hast geraten','hat geraten','haben geraten','habt geraten','haben geraten'],false),
('reiben','B1',array['reibe','reibst','reibt','reiben','reibt','reiben'],array['rieb','riebst','rieb','rieben','riebt','rieben'],array['habe gerieben','hast gerieben','hat gerieben','haben gerieben','habt gerieben','haben gerieben'],false),
('reißen','B1',array['reiße','reißt','reißt','reißen','reißt','reißen'],array['riss','risst','riss','rissen','risst','rissen'],array['habe gerissen','hast gerissen','hat gerissen','haben gerissen','habt gerissen','haben gerissen'],false),
('reiten','B1',array['reite','reitest','reitet','reiten','reitet','reiten'],array['ritt','rittest','ritt','ritten','rittet','ritten'],array['bin geritten','bist geritten','ist geritten','sind geritten','seid geritten','sind geritten'],false),
('rennen','B1',array['renne','rennst','rennt','rennen','rennt','rennen'],array['rannte','ranntest','rannte','rannten','ranntet','rannten'],array['bin gerannt','bist gerannt','ist gerannt','sind gerannt','seid gerannt','sind gerannt'],false),
('riechen','B1',array['rieche','riechst','riecht','riechen','riecht','riechen'],array['roch','rochst','roch','rochen','rocht','rochen'],array['habe gerochen','hast gerochen','hat gerochen','haben gerochen','habt gerochen','haben gerochen'],false),
('rinnen','B1',array['rinne','rinnst','rinnt','rinnen','rinnt','rinnen'],array['rann','rannst','rann','rannen','rannt','rannen'],array['bin geronnen','bist geronnen','ist geronnen','sind geronnen','seid geronnen','sind geronnen'],true),
('rufen','B1',array['rufe','rufst','ruft','rufen','ruft','rufen'],array['rief','riefst','rief','riefen','rieft','riefen'],array['habe gerufen','hast gerufen','hat gerufen','haben gerufen','habt gerufen','haben gerufen'],false),
('scheinen','B1',array['scheine','scheinst','scheint','scheinen','scheint','scheinen'],array['schien','schienst','schien','schienen','schient','schienen'],array['habe geschienen','hast geschienen','hat geschienen','haben geschienen','habt geschienen','haben geschienen'],false),
('schieben','B1',array['schiebe','schiebst','schiebt','schieben','schiebt','schieben'],array['schob','schobst','schob','schoben','schobt','schoben'],array['habe geschoben','hast geschoben','hat geschoben','haben geschoben','habt geschoben','haben geschoben'],false),
('schießen','B1',array['schieße','schießt','schießt','schießen','schießt','schießen'],array['schoss','schosst','schoss','schossen','schosst','schossen'],array['habe geschossen','hast geschossen','hat geschossen','haben geschossen','habt geschossen','haben geschossen'],false),
('schlafen','B1',array['schlafe','schläfst','schläft','schlafen','schlaft','schlafen'],array['schlief','schliefst','schlief','schliefen','schlieft','schliefen'],array['habe geschlafen','hast geschlafen','hat geschlafen','haben geschlafen','habt geschlafen','haben geschlafen'],false),
('schlagen','B1',array['schlage','schlägst','schlägt','schlagen','schlagt','schlagen'],array['schlug','schlugst','schlug','schlugen','schlugt','schlugen'],array['habe geschlagen','hast geschlagen','hat geschlagen','haben geschlagen','habt geschlagen','haben geschlagen'],false),
('schleichen','B1',array['schleiche','schleichst','schleicht','schleichen','schleicht','schleichen'],array['schlich','schlichst','schlich','schlichen','schlicht','schlichen'],array['bin geschlichen','bist geschlichen','ist geschlichen','sind geschlichen','seid geschlichen','sind geschlichen'],false),
('schließen','B1',array['schließe','schließt','schließt','schließen','schließt','schließen'],array['schloss','schlosst','schloss','schlossen','schlosst','schlossen'],array['habe geschlossen','hast geschlossen','hat geschlossen','haben geschlossen','habt geschlossen','haben geschlossen'],false),
('schmeißen','B1',array['schmeiße','schmeißt','schmeißt','schmeißen','schmeißt','schmeißen'],array['schmiss','schmisst','schmiss','schmissen','schmisst','schmissen'],array['habe geschmissen','hast geschmissen','hat geschmissen','haben geschmissen','habt geschmissen','haben geschmissen'],false),
('schmelzen','B1',array['schmelze','schmilzt','schmilzt','schmelzen','schmelzt','schmelzen'],array['schmolz','schmolzt','schmolz','schmolzen','schmolzt','schmolzen'],array['bin geschmolzen','bist geschmolzen','ist geschmolzen','sind geschmolzen','seid geschmolzen','sind geschmolzen'],true),
('schneiden','B1',array['schneide','schneidest','schneidet','schneiden','schneidet','schneiden'],array['schnitt','schnittest','schnitt','schnitten','schnittet','schnitten'],array['habe geschnitten','hast geschnitten','hat geschnitten','haben geschnitten','habt geschnitten','haben geschnitten'],false),
('schreiben','B1',array['schreibe','schreibst','schreibt','schreiben','schreibt','schreiben'],array['schrieb','schriebst','schrieb','schrieben','schriebt','schrieben'],array['habe geschrieben','hast geschrieben','hat geschrieben','haben geschrieben','habt geschrieben','haben geschrieben'],false),
('schreien','B1',array['schreie','schreist','schreit','schreien','schreit','schreien'],array['schrie','schriest','schrie','schrien','schriet','schrien'],array['habe geschrien','hast geschrien','hat geschrien','haben geschrien','habt geschrien','haben geschrien'],false),
('schweigen','B1',array['schweige','schweigst','schweigt','schweigen','schweigt','schweigen'],array['schwieg','schwiegst','schwieg','schwiegen','schwiegt','schwiegen'],array['habe geschwiegen','hast geschwiegen','hat geschwiegen','haben geschwiegen','habt geschwiegen','haben geschwiegen'],false),
('schwimmen','B1',array['schwimme','schwimmst','schwimmt','schwimmen','schwimmt','schwimmen'],array['schwamm','schwammst','schwamm','schwammen','schwammt','schwammen'],array['bin geschwommen','bist geschwommen','ist geschwommen','sind geschwommen','seid geschwommen','sind geschwommen'],false),
('sehen','B1',array['sehe','siehst','sieht','sehen','seht','sehen'],array['sah','sahst','sah','sahen','saht','sahen'],array['habe gesehen','hast gesehen','hat gesehen','haben gesehen','habt gesehen','haben gesehen'],false),
('singen','B1',array['singe','singst','singt','singen','singt','singen'],array['sang','sangst','sang','sangen','sangt','sangen'],array['habe gesungen','hast gesungen','hat gesungen','haben gesungen','habt gesungen','haben gesungen'],false),
('sinken','B1',array['sinke','sinkst','sinkt','sinken','sinkt','sinken'],array['sank','sankst','sank','sanken','sankt','sanken'],array['bin gesunken','bist gesunken','ist gesunken','sind gesunken','seid gesunken','sind gesunken'],false),
('sitzen','B1',array['sitze','sitzt','sitzt','sitzen','sitzt','sitzen'],array['saß','saßt','saß','saßen','saßt','saßen'],array['bin gesessen','bist gesessen','ist gesessen','sind gesessen','seid gesessen','sind gesessen'],false),
('spinnen','B1',array['spinne','spinnst','spinnt','spinnen','spinnt','spinnen'],array['spann','spannst','spann','spannen','spannt','spannen'],array['habe gesponnen','hast gesponnen','hat gesponnen','haben gesponnen','habt gesponnen','haben gesponnen'],false),
('sprechen','B1',array['spreche','sprichst','spricht','sprechen','sprecht','sprechen'],array['sprach','sprachst','sprach','sprachen','spracht','sprachen'],array['habe gesprochen','hast gesprochen','hat gesprochen','haben gesprochen','habt gesprochen','haben gesprochen'],false),
('springen','B1',array['springe','springst','springt','springen','springt','springen'],array['sprang','sprangst','sprang','sprangen','sprangt','sprangen'],array['bin gesprungen','bist gesprungen','ist gesprungen','sind gesprungen','seid gesprungen','sind gesprungen'],false),
('stechen','B1',array['steche','stichst','sticht','stechen','stecht','stechen'],array['stach','stachst','stach','stachen','stacht','stachen'],array['habe gestochen','hast gestochen','hat gestochen','haben gestochen','habt gestochen','haben gestochen'],false),
('stehen','B1',array['stehe','stehst','steht','stehen','steht','stehen'],array['stand','standest','stand','standen','standet','standen'],array['bin gestanden','bist gestanden','ist gestanden','sind gestanden','seid gestanden','sind gestanden'],false),
('stehlen','B1',array['stehle','stiehlst','stiehlt','stehlen','stehlt','stehlen'],array['stahl','stahlst','stahl','stahlen','stahlt','stahlen'],array['habe gestohlen','hast gestohlen','hat gestohlen','haben gestohlen','habt gestohlen','haben gestohlen'],false),
('steigen','B1',array['steige','steigst','steigt','steigen','steigt','steigen'],array['stieg','stiegst','stieg','stiegen','stiegt','stiegen'],array['bin gestiegen','bist gestiegen','ist gestiegen','sind gestiegen','seid gestiegen','sind gestiegen'],false),
('sterben','B1',array['sterbe','stirbst','stirbt','sterben','sterbt','sterben'],array['starb','starbst','starb','starben','starbt','starben'],array['bin gestorben','bist gestorben','ist gestorben','sind gestorben','seid gestorben','sind gestorben'],false),
('stoßen','B1',array['stoße','stößt','stößt','stoßen','stoßt','stoßen'],array['stieß','stießt','stieß','stießen','stießt','stießen'],array['habe gestoßen','hast gestoßen','hat gestoßen','haben gestoßen','habt gestoßen','haben gestoßen'],false),
('streichen','B1',array['streiche','streichst','streicht','streichen','streicht','streichen'],array['strich','strichst','strich','strichen','stricht','strichen'],array['habe gestrichen','hast gestrichen','hat gestrichen','haben gestrichen','habt gestrichen','haben gestrichen'],false),
('streifen','B1',array['streife','streifst','streift','streifen','streift','streifen'],array['striff','striffst','striff','striffen','strifft','striffen'],array['habe gestriffen','hast gestriffen','hat gestriffen','haben gestriffen','habt gestriffen','haben gestriffen'],false),
('tragen','B1',array['trage','trägst','trägt','tragen','tragt','tragen'],array['trug','trugst','trug','trugen','trugt','trugen'],array['habe getragen','hast getragen','hat getragen','haben getragen','habt getragen','haben getragen'],false),
('treffen','B1',array['treffe','triffst','trifft','treffen','trefft','treffen'],array['traf','trafst','traf','trafen','traft','trafen'],array['habe getroffen','hast getroffen','hat getroffen','haben getroffen','habt getroffen','haben getroffen'],false),
('treten','B1',array['trete','trittst','tritt','treten','tretet','treten'],array['trat','tratest','trat','traten','tratet','traten'],array['habe getreten','hast getreten','hat getreten','haben getreten','habt getreten','haben getreten'],false),
('tun','B1',array['tue','tust','tut','tun','tut','tun'],array['tat','tatest','tat','taten','tatet','taten'],array['habe getan','hast getan','hat getan','haben getan','habt getan','haben getan'],false),
('umziehen','B1',array['ziehe um','ziehst um','zieht um','ziehen um','zieht um','ziehen um'],array['zog um','zogst um','zog um','zogen um','zogt um','zogen um'],array['bin umgezogen','bist umgezogen','ist umgezogen','sind umgezogen','seid umgezogen','sind umgezogen'],false),
('verbieten','B1',array['verbiete','verbietest','verbietet','verbieten','verbietet','verbieten'],array['verbot','verbotest','verbot','verboten','verbotet','verboten'],array['habe verboten','hast verboten','hat verboten','haben verboten','habt verboten','haben verboten'],false),
('vergessen','B1',array['vergesse','vergisst','vergisst','vergessen','vergesst','vergessen'],array['vergaß','vergaßt','vergaß','vergaßen','vergaßt','vergaßen'],array['habe vergessen','hast vergessen','hat vergessen','haben vergessen','habt vergessen','haben vergessen'],false),
('verlassen','B1',array['verlasse','verlässt','verlässt','verlassen','verlasst','verlassen'],array['verließ','verließt','verließ','verließen','verließt','verließen'],array['habe verlassen','hast verlassen','hat verlassen','haben verlassen','habt verlassen','haben verlassen'],false),
('verlieren','B1',array['verliere','verlierst','verliert','verlieren','verliert','verlieren'],array['verlor','verlorst','verlor','verloren','verlort','verloren'],array['habe verloren','hast verloren','hat verloren','haben verloren','habt verloren','haben verloren'],false),
('verraten','B1',array['verrate','verrätst','verrät','verraten','verratet','verraten'],array['verriet','verrietest','verriet','verrieten','verrietet','verrieten'],array['habe verraten','hast verraten','hat verraten','haben verraten','habt verraten','haben verraten'],false),
('verschwinden','B1',array['verschwinde','verschwindest','verschwindet','verschwinden','verschwindet','verschwinden'],array['verschwand','verschwandest','verschwand','verschwanden','verschwandet','verschwanden'],array['bin verschwunden','bist verschwunden','ist verschwunden','sind verschwunden','seid verschwunden','sind verschwunden'],false),
('verstehen','B1',array['verstehe','verstehst','versteht','verstehen','versteht','verstehen'],array['verstand','verstandest','verstand','verstanden','verstandet','verstanden'],array['habe verstanden','hast verstanden','hat verstanden','haben verstanden','habt verstanden','haben verstanden'],false),
('verzeihen','B1',array['verzeihe','verzeihst','verzeiht','verzeihen','verzeiht','verzeihen'],array['verzieh','verziehst','verzieh','verziehen','verzieht','verziehen'],array['habe verziehen','hast verziehen','hat verziehen','haben verziehen','habt verziehen','haben verziehen'],false),
('wachsen','B1',array['wachse','wächst','wächst','wachsen','wachst','wachsen'],array['wuchs','wuchst','wuchs','wuchsen','wuchst','wuchsen'],array['bin gewachsen','bist gewachsen','ist gewachsen','sind gewachsen','seid gewachsen','sind gewachsen'],false),
('waschen','B1',array['wasche','wäschst','wäscht','waschen','wascht','waschen'],array['wusch','wuschst','wusch','wuschen','wuscht','wuschen'],array['habe gewaschen','hast gewaschen','hat gewaschen','haben gewaschen','habt gewaschen','haben gewaschen'],false),
('werden','B1',array['werde','wirst','wird','werden','werdet','werden'],array['wurde','wurdest','wurde','wurden','wurdet','wurden'],array['bin geworden','bist geworden','ist geworden','sind geworden','seid geworden','sind geworden'],false),
('werfen','B1',array['werfe','wirfst','wirft','werfen','werft','werfen'],array['warf','warfst','warf','warfen','warft','warfen'],array['habe geworfen','hast geworfen','hat geworfen','haben geworfen','habt geworfen','haben geworfen'],false),
('wiegen','B1',array['wiege','wiegst','wiegt','wiegen','wiegt','wiegen'],array['wog','wogst','wog','wogen','wogt','wogen'],array['habe gewogen','hast gewogen','hat gewogen','haben gewogen','habt gewogen','haben gewogen'],false),
('wissen','B1',array['weiß','weißt','weiß','wissen','wisst','wissen'],array['wusste','wusstest','wusste','wussten','wusstet','wussten'],array['habe gewusst','hast gewusst','hat gewusst','haben gewusst','habt gewusst','haben gewusst'],false),
('ziehen','B1',array['ziehe','ziehst','zieht','ziehen','zieht','ziehen'],array['zog','zogst','zog','zogen','zogt','zogen'],array['habe gezogen','hast gezogen','hat gezogen','haben gezogen','habt gezogen','haben gezogen'],false);

alter table public.conjugation_verbs enable row level security;
create policy "Read conjugation verbs" on public.conjugation_verbs for select to anon, authenticated using (true);
grant select on public.conjugation_verbs to anon, authenticated;

create view public.conjugation_questions with (security_invoker = true) as
select v.verb, v.level, t.game_key, t.tense,
  case when v.impersonal then 'es' else (array['ich','du','er/sie/es','wir','ihr','sie/Sie'])[p.n] end as pronoun,
  t.forms[p.n] as answer,
  array[t.forms[p.n]] || array(
    select form
    from (
      select form, min(priority) as priority
      from (
        select form, 0 as priority from unnest(t.forms) form
        union all
        select form, 1 from unnest(array['lerne','lernte','habe gelernt']) form
      ) candidates
      where form <> t.forms[p.n]
      group by form
    ) ranked
    order by priority, form limit 3
  ) as choices
from public.conjugation_verbs v
cross join lateral (values
  ('conjugation_present','Gegenwart (Präsens)',v.present_forms),
  ('conjugation_past','Mitvergangenheit (Präteritum)',v.preterite_forms),
  ('conjugation_past','Vergangenheit (Perfekt)',v.perfect_forms)
) t(game_key, tense, forms)
cross join generate_series(1,6) p(n)
where not v.impersonal or p.n=3;

grant select on public.conjugation_questions to anon, authenticated;

insert into public.practice_games(game_key,title,category,levels,active,sort_order) values
('conjugation_present','Verben konjugieren · Gegenwart','Grammar',array['B1'],true,60),
('conjugation_past','Verben konjugieren · Vergangenheit','Grammar',array['B1'],true,70);

create or replace function public.create_contest(p_level text,p_question_count integer,p_display_name text,p_response_time_seconds integer,p_scheduled_for timestamptz,p_game_keys text[],p_map_type text) returns jsonb language plpgsql security definer set search_path=public as $$
declare v_id uuid; v_code text; v_available integer; v_valid_count integer; v_required integer;
begin
 if auth.uid() is null then raise exception 'Sign in required'; end if;
 if p_map_type not in ('germany','vienna') then raise exception 'Choose Germany or Vienna'; end if;
 v_required:=case when p_map_type='vienna' then 23 else 16 end;
 if p_level not in ('A1','A2','B1','B2','C1','C2') or p_question_count<>v_required or p_response_time_seconds not between 10 and 120 then raise exception '% battles must contain exactly % questions',initcap(p_map_type),v_required; end if;
 if p_scheduled_for is null or p_scheduled_for<now()-interval '5 minutes' then raise exception 'Choose a future battle time'; end if;
 if char_length(trim(p_display_name)) not between 1 and 30 then raise exception 'Enter a display name'; end if;
 select count(*) into v_valid_count from unnest(coalesce(p_game_keys,'{}')) selected(game_key)
 where selected.game_key in ('opposites','prepositions','verb_past_forms','verb_past_sentences','room_objects','noun_cases','conjugation_present','conjugation_past')
 and exists(select 1 from practice_games g where g.active and p_level=any(g.levels) and g.game_key=case when selected.game_key like 'verb_past_%' then 'verb_past' else selected.game_key end)
 and case selected.game_key
   when 'opposites' then exists(select 1 from game_content where level=p_level and game_key='opposites' and active)
   when 'prepositions' then exists(select 1 from preposition_game_content where level=p_level and active)
   when 'verb_past_forms' then exists(select 1 from verb_game_content where level=p_level and active)
   when 'verb_past_sentences' then exists(select 1 from verb_game_content where level=p_level and active and cardinality(present_sentences)=6)
   when 'room_objects' then exists(select 1 from room_object_content where level=p_level and active)
   when 'conjugation_present' then exists(select 1 from conjugation_questions where level=p_level and game_key=selected.game_key)
   when 'conjugation_past' then exists(select 1 from conjugation_questions where level=p_level and game_key=selected.game_key)
   when 'noun_cases' then exists(select 1 from noun_case_content where level=p_level and active)
 end;
 if coalesce(cardinality(p_game_keys),0)=0 or v_valid_count<>cardinality(p_game_keys) then raise exception 'Select at least one game with active content for %',p_level; end if;
 loop v_code:=upper(substr(md5(random()::text||clock_timestamp()::text||auth.uid()::text),1,6)); exit when not exists(select 1 from contests where join_code=v_code); end loop;
 insert into contests(join_code,organizer_id,level,question_count,response_time_seconds,scheduled_for,selected_game_keys,map_type) values(v_code,auth.uid(),p_level,v_required,p_response_time_seconds,p_scheduled_for,p_game_keys,p_map_type) returning id into v_id;
 insert into contest_players(contest_id,user_id,display_name) values(v_id,auth.uid(),trim(p_display_name));
 with pool as (
   select jsonb_build_object('game','opposites','title','Find the opposite','prompt',phrase_before||target_word||phrase_after,'focus',target_word,'translation',coalesce(hint,''),'answer_labels',jsonb_build_array('Opposite')) question,jsonb_build_array(opposite_word) answers from game_content where level=p_level and game_key='opposites' and active and 'opposites'=any(p_game_keys)
   union all select jsonb_build_object('game','prepositions','title','Prepositional object','prompt',replace(prompt,'___','…'),'focus',construction||' + '||grammatical_case,'translation',english_translation,'answer_labels',jsonb_build_array('Correct form')),jsonb_build_array(correct_answer) from preposition_game_content where level=p_level and active and 'prepositions'=any(p_game_keys)
   union all select jsonb_build_object('game','verb_forms','title','Verb forms · Präteritum & Perfekt','prompt',(array['ich','du','er/sie/es','wir','ihr','sie/Sie'])[n]||' '||present_forms[n],'focus',infinitive||' · '||english_translation,'translation','Perfekt uses '||perfect_auxiliary,'answer_labels',jsonb_build_array('Präteritum','Perfekt')),jsonb_build_array(preterite_forms[n],(case when perfect_auxiliary='sein' then (array['bin','bist','ist','sind','seid','sind'])[n] else (array['habe','hast','hat','haben','habt','haben'])[n] end)||' '||participle) from verb_game_content cross join generate_series(1,6)n where level=p_level and active and 'verb_past_forms'=any(p_game_keys)
   union all select jsonb_build_object('game','verb_context','title','Sentence transformation · Präteritum & Perfekt','prompt',present_sentences[n],'focus',infinitive,'translation',sentence_translations[n],'answer_labels',jsonb_build_array('Präteritum sentence','Perfekt sentence')),jsonb_build_array(preterite_sentences[n],perfect_sentences[n]) from verb_game_content cross join generate_series(1,6)n where level=p_level and active and cardinality(present_sentences)=6 and 'verb_past_sentences'=any(p_game_keys)
   union all select jsonb_build_object('game','room_objects','title','Was ist das?','prompt','Name the object','focus',room_title,'translation','Type the German article and noun.','answer_labels',jsonb_build_array('Article + noun'),'image_url',battle_image_url,'crop',jsonb_build_object('x',battle_crop_x,'y',battle_crop_y,'width',battle_crop_width,'height',battle_crop_height)),jsonb_build_array(article||' '||noun) from room_object_content where level=p_level and active and 'room_objects'=any(p_game_keys)
   union all select jsonb_build_object('game','noun_cases','title','Artikel & Kasus','prompt',replace(prompt,'___','…')||case when p_level in ('A1','A2') then ' ('||base_article||' '||noun||')' else '' end,'focus',grammatical_case||' · '||determiner_type,'translation',english_translation,'answer_labels',jsonb_build_array('Correct form')),jsonb_build_array(correct_answer) from noun_case_content where level=p_level and active and 'noun_cases'=any(p_game_keys)
   union all select jsonb_build_object('game',q.game_key,'title',q.tense,'prompt',q.pronoun||' … ('||q.verb||')','focus','','translation','','answer_labels',jsonb_build_array('Verbform'),'choices', (select jsonb_agg(choice order by random()) from unnest(q.choices) choice)),jsonb_build_array(q.answer) from conjugation_questions q where q.level=p_level and q.game_key=any(p_game_keys) and cardinality(q.choices)=4
 ),chosen as (select * from pool order by random() limit v_required),numbered as (select row_number() over() position,* from chosen)
 insert into contest_questions(contest_id,position,question,correct_answers) select v_id,position,question,answers from numbered;
 get diagnostics v_available=row_count;
 if v_available<v_required then raise exception 'At least % questions are required for the selected games at %',v_required,p_level; end if;
 perform schedule_battle_block(v_id,auth.uid());
 return jsonb_build_object('id',v_id,'join_code',v_code);
end $$;
