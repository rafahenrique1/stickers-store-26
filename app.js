// ── FIREBASE CONFIG ───────────────────────────────
const firebaseConfig = {
  apiKey: "AIzaSyAwaZeYX4ptyjhT25KgjkruTB6KlFPiwFc",
  authDomain: "stickers-app-gnr.firebaseapp.com",
  projectId: "stickers-app-gnr",
  storageBucket: "stickers-app-gnr.firebasestorage.app",
  messagingSenderId: "422589710594",
  appId: "1:422589710594:web:c649306f8f7b3f7c1f821b",
  databaseURL: "https://stickers-app-gnr-default-rtdb.firebaseio.com/"
};
firebase.initializeApp(firebaseConfig);
const dbRef = firebase.database().ref('appdata');

// ── STORAGE KEYS ──────────────────────────────────
const SK_LISTA = 'copa2026_minhalista_v1';
const SK_THEME = 'copa2026_theme_v1';

function setSaveStatus(state) {
  const el = document.getElementById('save-status');
  if (!el) return;
  if (state === 'saving')   { el.textContent = '💾 Salvando…';                            el.style.color = 'var(--copa-gold)'; }
  else if (state === 'ok')  { el.textContent = '✅ Salvo!';                                el.style.color = 'var(--green)'; setTimeout(()=>el.textContent='',3000); }
  else if (state === 'err') { el.textContent = '❌ Erro ao salvar — verifique a conexão.'; el.style.color = 'var(--copa-red)'; }
}

// ── GRUPOS ────────────────────────────────────────
const GROUPS = {
  A:['MEX','RSA','KOR','CZE'], B:['CAN','BIH','QAT','SUI'],
  C:['BRA','MAR','HAI','SCO'], D:['USA','PAR','AUS','TUR'],
  E:['GER','CUW','CIV','ECU'], F:['NED','JPN','SWE','TUN'],
  G:['BEL','EGY','IRN','NZL'], H:['ESP','CPV','KSA','URU'],
  I:['FRA','SEN','IRQ','NOR'], J:['ARG','ALG','AUT','JOR'],
  K:['POR','COD','UZB','COL'], L:['ENG','CRO','GHA','PAN'],
  FWC:['FWC']
};
const COUNTRY_GROUP = {};
for(const[g,cs] of Object.entries(GROUPS)) cs.forEach(c=>COUNTRY_GROUP[c]=g);

const ALL_COUNTRIES=['ARG','ALG','AUS','AUT','BEL','BIH','BRA','CAN','CIV','COD','COL','CPV','CRO','CUW','CZE','ECU','EGY','ENG','ESP','FRA','FWC','GER','GHA','HAI','IRN','IRQ','JOR','JPN','KOR','KSA','MAR','MEX','NED','NOR','NZL','PAN','PAR','POR','QAT','RSA','SCO','SEN','SUI','SWE','TUN','TUR','URU','USA','UZB'];
const FLAGS={ARG:'🇦🇷',ALG:'🇩🇿',AUS:'🇦🇺',AUT:'🇦🇹',BEL:'🇧🇪',BIH:'🇧🇦',BRA:'🇧🇷',CAN:'🇨🇦',CIV:'🇨🇮',COD:'🇨🇩',COL:'🇨🇴',CPV:'🇨🇻',CRO:'🇭🇷',CUW:'🇨🇼',CZE:'🇨🇿',ECU:'🇪🇨',EGY:'🇪🇬',ENG:'🏴󠁧󠁢󠁥󠁮󠁧󠁿',ESP:'🇪🇸',FRA:'🇫🇷',FWC:'🌟',GER:'🇩🇪',GHA:'🇬🇭',HAI:'🇭🇹',IRN:'🇮🇷',IRQ:'🇮🇶',JOR:'🇯🇴',JPN:'🇯🇵',KOR:'🇰🇷',KSA:'🇸🇦',MAR:'🇲🇦',MEX:'🇲🇽',NED:'🇳🇱',NOR:'🇳🇴',NZL:'🇳🇿',PAN:'🇵🇦',PAR:'🇵🇾',POR:'🇵🇹',QAT:'🇶🇦',RSA:'🇿🇦',SCO:'🏴󠁧󠁢󠁳󠁣󠁴󠁿',SEN:'🇸🇳',SUI:'🇨🇭',SWE:'🇸🇪',TUN:'🇹🇳',TUR:'🇹🇷',URU:'🇺🇾',USA:'🇺🇸',UZB:'🇺🇿'};

const PLAYERS = {"MEX2":"Luis Malagón","MEX3":"Johan Vásquez","MEX4":"Jorge Sánchez","MEX5":"César Montes","MEX6":"Jesús Gallardo","MEX7":"Israel Reyes","MEX8":"Diego Lainez","MEX9":"Carlos Rodríguez","MEX10":"Edson Álvarez","MEX11":"Orbelín Pineda","MEX12":"Marcel Ruiz","RSA2":"Ronwen Williams","RSA3":"Sipho Chaine","RSA4":"Aubrey Modiba","RSA5":"Samukele Kabini","RSA6":"Mbekezeli Mbokazi","RSA7":"Khulumani Ndamane","RSA8":"Siyabonga Ngezana","RSA9":"Khuliso Mudau","RSA10":"Nkosinathi Sibisi","RSA11":"Teboho Mokoena","RSA12":"Thalente Mbatha","KOR2":"Hyeon-woo Jo","KOR3":"Seung-Gyu Kim","KOR4":"Min-jae Kim","KOR5":"Yu-min Cho","KOR6":"Young-woo Seol","KOR7":"Han-beom Lee","KOR8":"Tae-seok Lee","KOR9":"Myung-jae Lee","KOR10":"Jae-sung Lee","KOR11":"In-beom Hwang","KOR12":"Kang-in Lee","CZE2":"Matěj Kovář","CZE3":"Jindřich Staněk","CZE4":"Ladislav Krejčí","CZE5":"Vladimír Coufal","CZE6":"Jaroslav Zelený","CZE7":"Tomáš Holeš","CZE8":"David Zima","CZE9":"Michal Sadílek","CZE10":"Lukáš Provod","CZE11":"Lukáš Červ","CZE12":"Tomáš Souček","CAN2":"Dayne St. Clair","CAN3":"Alphonso Davies","CAN4":"Alistair Johnston","CAN5":"Samuel Adekugbe","CAN6":"Richie Laryea","CAN7":"Derek Cornelius","CAN8":"Moïse Bombito","CAN9":"Kamal Miller","CAN10":"Stephen Eustáquio","CAN11":"Ismaël Koné","CAN12":"Jonathan Osorio","BIH2":"Nikola Vasilj","BIH3":"Amar Dedić","BIH4":"Sead Kolašinac","BIH5":"Tarik Muharemović","BIH6":"Nihad Mujakić","BIH7":"Nikola Katić","BIH8":"Amir Hadžiahmetović","BIH9":"Benjamin Tahirović","BIH10":"Armin Gigović","BIH11":"Ivan Šunjić","BIH12":"Ivan Bašić","QAT2":"Meshaal Barsham","QAT3":"Sultan Albrake","QAT4":"Lucas Mendes","QAT5":"Homam Ahmed","QAT6":"Boualem Khoukhi","QAT7":"Pedro Miguel","QAT8":"Tarek Salman","QAT9":"Mohamed Al-Mannai","QAT10":"Karim Boudiaf","QAT11":"Assim Madibo","QAT12":"Ahmed Fatehi","SUI2":"Gregor Kobel","SUI3":"Yvon Mvogo","SUI4":"Manuel Akanji","SUI5":"Ricardo Rodriguez","SUI6":"Nico Elvedi","SUI7":"Aurèle Amenda","SUI8":"Silvan Widmer","SUI9":"Granit Xhaka","SUI10":"Denis Zakaria","SUI11":"Remo Freuler","SUI12":"Fabian Rieder","BRA2":"Alisson","BRA3":"Bento","BRA4":"Marquinhos","BRA5":"Éder Militão","BRA6":"Gabriel Magalhães","BRA7":"Danilo","BRA8":"Wesley","BRA9":"Lucas Paquetá","BRA10":"Casemiro","BRA11":"Bruno Guimarães","BRA12":"Luiz Henrique","MAR2":"Yassine Bounou","MAR3":"Munir El Kajoui","MAR4":"Achraf Hakimi","MAR5":"Noussair Mazraoui","MAR6":"Nayef Aguerd","MAR7":"Romain Saïss","MAR8":"Jawad El Yamiq","MAR9":"Adam Masina","MAR10":"Sofyan Amrabat","MAR11":"Azzedine Ounahi","MAR12":"Eliesse Ben Seghir","HAI2":"Johny Placide","HAI3":"Carlens Arcus","HAI4":"Martin Expérience","HAI5":"Jean-Kevin Duverne","HAI6":"Ricardo Adé","HAI7":"Duke Lacroix","HAI8":"Garven Metusala","HAI9":"Hannes Delcroix","HAI10":"Leverton Pierre","HAI11":"Danley Jean Jacques","HAI12":"Jean-Ricner Bellegarde","SCO2":"Angus Gunn","SCO3":"Jack Hendry","SCO4":"Kieran Tierney","SCO5":"Aaron Hickey","SCO6":"Andrew Robertson","SCO7":"Scott McKenna","SCO8":"John Souttar","SCO9":"Anthony Ralston","SCO10":"Grant Hanley","SCO11":"Scott McTominay","SCO12":"Billy Gilmour","USA2":"Matt Freese","USA3":"Chris Richards","USA4":"Tim Ream","USA5":"Mark McKenzie","USA6":"Alex Freeman","USA7":"Antonee Robinson","USA8":"Tyler Adams","USA9":"Tanner Tessmann","USA10":"Weston McKennie","USA11":"Christian Roldan","USA12":"Timothy Weah","PAR2":"Roberto Fernández","PAR3":"Orlando Gill","PAR4":"Gustavo Gómez","PAR5":"Fabián Balbuena","PAR6":"Juan José Cáceres","PAR7":"Omar Alderete","PAR8":"Junior Alonso","PAR9":"Mathías Villasanti","PAR10":"Diego Gómez","PAR11":"Damián Bobadilla","PAR12":"Andrés Cubas","AUS2":"Mathew Ryan","AUS3":"Joe Gauci","AUS4":"Harry Souttar","AUS5":"Alessandro Circati","AUS6":"Jordan Bos","AUS7":"Aziz Behich","AUS8":"Cameron Burgess","AUS9":"Lewis Miller","AUS10":"Milos Degenek","AUS11":"Jackson Irvine","AUS12":"Riley McGree","TUR2":"Ugurcan Cakir","TUR3":"Mert Muldur","TUR4":"Zeki Celik","TUR5":"Abdulkerim Bardakci","TUR6":"Caglar Soyuncu","TUR7":"Merih Demiral","TUR8":"Ferdi Kadioglu","TUR9":"Kaan Ayhan","TUR10":"Ismail Yuksek","TUR11":"Hakan Calhanoglu","TUR12":"Orkun Kokcu","GER2":"Marc-André ter Stegen","GER3":"Jonathan Tah","GER4":"David Raum","GER5":"Nico Schlotterbeck","GER6":"Antonio Rüdiger","GER7":"Waldemar Anton","GER8":"Ridle Baku","GER9":"Maximilian Mittelstädt","GER10":"Joshua Kimmich","GER11":"Florian Wirtz","GER12":"Felix Nmecha","CUW2":"Eloy Room","CUW3":"Armando Obispo","CUW4":"Sherel Floranus","CUW5":"Jurien Gaari","CUW6":"Joshua Brenet","CUW7":"Roshon Van Eijma","CUW8":"Shurandy Sambo","CUW9":"Livano Comenencia","CUW10":"Godfried Roemeratoe","CUW11":"Juninho Bacuna","CUW12":"Leandro Bacuna","CIV2":"Yahia Fofana","CIV3":"Ghislain Konan","CIV4":"Wilfried Singo","CIV5":"Odilon Kossounou","CIV6":"Evan Ndicka","CIV7":"Willy Boly","CIV8":"Emmanuel Agbadou","CIV9":"Ousmane Diomande","CIV10":"Franck Kessié","CIV11":"Seko Fofana","CIV12":"Ibrahim Sangaré","ECU2":"Hernán Galíndez","ECU3":"Gonzalo Valle","ECU4":"Piero Hincapié","ECU5":"Pervis Estupiñán","ECU6":"Willian Pacho","ECU7":"Ángelo Preciado","ECU8":"Joel Ordóñez","ECU9":"Moisés Caicedo","ECU10":"Alan Franco","ECU11":"Kendry Páez","ECU12":"Pedro Vite","NED2":"Bart Verbruggen","NED3":"Virgil van Dijk","NED4":"Micky van de Ven","NED5":"Jurriën Timber","NED6":"Denzel Dumfries","NED7":"Nathan Aké","NED8":"Jeremie Frimpong","NED9":"Jan Paul van Hecke","NED10":"Tijjani Reijnders","NED11":"Ryan Gravenberch","NED12":"Teun Koopmeiners","JPN2":"Zion Suzuki","JPN3":"Henry Mochizuki","JPN4":"Ayumu Seko","JPN5":"Junnosuke Suzuki","JPN6":"Shogo Taniguchi","JPN7":"Tsuyoshi Watanabe","JPN8":"Kaishu Sano","JPN9":"Yuki Soma","JPN10":"Ao Tanaka","JPN11":"Daichi Kamada","JPN12":"Takefusa Kubo","SWE2":"Victor Johansson","SWE3":"Isak Hien","SWE4":"Gabriel Gudmundsson","SWE5":"Emil Holm","SWE6":"Victor Nilsson Lindelöf","SWE7":"Gustaf Lagerbielke","SWE8":"Lucas Bergvall","SWE9":"Hugo Larsson","SWE10":"Jesper Karlström","SWE11":"Yasin Ayari","SWE12":"Mattias Svanberg","TUN2":"Bechir Ben Said","TUN3":"Aymen Dahmen","TUN4":"Van Valery","TUN5":"Montassar Talbi","TUN6":"Yassine Meriah","TUN7":"Ali Abdi","TUN8":"Dylan Bronn","TUN9":"Ellyes Skhiri","TUN10":"Aissa Laidouni","TUN11":"Ferjani Sassi","TUN12":"M.A. Ben Romdhane","BEL2":"Thibaut Courtois","BEL3":"Arthur Theate","BEL4":"Timothy Castagne","BEL5":"Zeno Debast","BEL6":"Brandon Mechele","BEL7":"Maxim De Cuyper","BEL8":"Thomas Meunier","BEL9":"Youri Tielemans","BEL10":"Amadou Onana","BEL11":"Nicolas Raskin","BEL12":"Alexis Saelemaekers","EGY2":"Mohamed El Shenawy","EGY3":"Mohamed Hany","EGY4":"Mohamed Hamdy","EGY5":"Yasser Ibrahim","EGY6":"Khaled Sobhi","EGY7":"Ramy Rabia","EGY8":"Hossam Abdelmaguid","EGY9":"Ahmed Fatouh","EGY10":"Marwan Attia","EGY11":"Zizo","EGY12":"Hamdy Fathy","IRN2":"Alireza Beiranvand","IRN3":"Morteza Pouraliganji","IRN4":"Ehsan Hajsafi","IRN5":"Milad Mohammadi","IRN6":"Shoja Khalilzadeh","IRN7":"Ramin Rezaeian","IRN8":"Hossein Kanaani","IRN9":"Sadegh Moharrami","IRN10":"Saleh Hardani","IRN11":"Saeed Ezatolahi","IRN12":"Saman Ghoddos","NZL2":"Max Crocombe","NZL3":"Alex Paulsen","NZL4":"Michael Boxall","NZL5":"Liberato Cacace","NZL6":"Tim Payne","NZL7":"Tyler Bindon","NZL8":"Francis de Vries","NZL9":"Finn Surman","NZL10":"Joe Bell","NZL11":"Sarpreet Singh","NZL12":"Ryan Thomas","ESP2":"Unai Simón","ESP3":"Robin Le Normand","ESP4":"Aymeric Laporte","ESP5":"Dean Huijsen","ESP6":"Pedro Porro","ESP7":"Dani Carvajal","ESP8":"Marc Cucurella","ESP9":"Martín Zubimendi","ESP10":"Rodri","ESP11":"Pedri","ESP12":"Fabián Ruiz","CPV2":"Vozinha","CPV3":"Logan Costa","CPV4":"Pico","CPV5":"Diney","CPV6":"Steven Moreira","CPV7":"Wagner Pina","CPV8":"João Paulo","CPV9":"Yannick Semedo","CPV10":"Kevin Pina","CPV11":"Patrick Andrade","CPV12":"Jamiro Monteiro","KSA2":"Nawaf Alaqidi","KSA3":"Abdulrahman Al-Sanbi","KSA4":"Saud Abdulhamid","KSA5":"Nawaf Boushal","KSA6":"Jihad Thakri","KSA7":"Moteb Al-Harbi","KSA8":"Hassan Altambakti","KSA9":"Musab Aljuwayr","KSA10":"Ziyad Aljohani","KSA11":"Abdullah Alkhaibari","KSA12":"Nasser Aldawsari","URU2":"Sergio Rochet","URU3":"Santiago Mele","URU4":"Ronald Araujo","URU5":"José María Giménez","URU6":"Sebastian Caceres","URU7":"Mathias Olivera","URU8":"Guillermo Varela","URU9":"Nahitan Nandez","URU10":"Federico Valverde","URU11":"Giorgian De Arrascaeta","URU12":"Rodrigo Bentancur","FRA2":"Mike Maignan","FRA3":"Theo Hernández","FRA4":"William Saliba","FRA5":"Jules Koundé","FRA6":"Ibrahima Konaté","FRA7":"Dayot Upamecano","FRA8":"Lucas Digne","FRA9":"Aurélien Tchouaméni","FRA10":"Eduardo Camavinga","FRA11":"Manu Koné","FRA12":"Adrien Rabiot","SEN2":"Eduardo Mendy","SEN3":"Yehvann Diouf","SEN4":"Moussa Niakhaté","SEN5":"Abdoulaye Seck","SEN6":"Ismail Jakobs","SEN7":"El Hadji Malick Diouf","SEN8":"Kalidou Koulibaly","SEN9":"Idrissa Gana Gueye","SEN10":"Pape Matar Sarr","SEN11":"Pape Gueye","SEN12":"Habib Diarra","IRQ2":"Jalal Hassan","IRQ3":"Rebin Sulaka","IRQ4":"Hussein Ali","IRQ5":"Akam Hashem","IRQ6":"Merchas Doski","IRQ7":"Zaid Tahseen","IRQ8":"Manaf Younis","IRQ9":"Zidane Iqbal","IRQ10":"Amir Al-Ammari","IRQ11":"Ibrahim Bayesh","IRQ12":"Ali Jasim","NOR2":"Ørjan Nyland","NOR3":"Julian Ryerson","NOR4":"Leo Østigård","NOR5":"Kristoffer Ajer","NOR6":"Marcus Holmgren Pedersen","NOR7":"David Møller Wolfe","NOR8":"Torbjørn Heggem","NOR9":"Morten Thorsby","NOR10":"Martin Ødegaard","NOR11":"Sander Berge","NOR12":"Andreas Schjelderup","ARG2":"Emiliano Martínez","ARG3":"Nahuel Molina","ARG4":"Cristian Romero","ARG5":"Nicolás Otamendi","ARG6":"Nicolás Tagliafico","ARG7":"Leonardo Balerdi","ARG8":"Enzo Fernández","ARG9":"Alexis Mac Allister","ARG10":"Rodrigo De Paul","ARG11":"Exequiel Palacios","ARG12":"Leandro Paredes","ALG2":"Alexis Guendouz","ALG3":"Ramy Bensebaini","ALG4":"Youcef Atal","ALG5":"Rayan Aït-Nouri","ALG6":"Mohamed Amine Tougai","ALG7":"Aïssa Mandi","ALG8":"Ismael Bennacer","ALG9":"Houssem Aouar","ALG10":"Hicham Boudaoui","ALG11":"Ramiz Zerrouki","ALG12":"Nabil Bentalab","AUT2":"Alexander Schlager","AUT3":"Patrick Pentz","AUT4":"David Alaba","AUT5":"Kevin Danso","AUT6":"Philipp Lienhart","AUT7":"Stefan Posch","AUT8":"Phillipp Mwene","AUT9":"Alexander Prass","AUT10":"Xaver Schlager","AUT11":"Marcel Sabitzer","AUT12":"Konrad Laimer","JOR2":"Yazeed Abulaila","JOR3":"Ihsan Haddad","JOR4":"Mohammad Abu Hashish","JOR5":"Yazan Al-Arab","JOR6":"Abdallah Nasib","JOR7":"Saleem Obaid","JOR8":"Mohammad Abualnadi","JOR9":"Ibrahim Saadeh","JOR10":"Nizar Al-Rashdan","JOR11":"Noor Al-Rawabdeh","JOR12":"Mohannad Abu Taha","POR2":"Diogo Costa","POR3":"José Sá","POR4":"Rúben Dias","POR5":"João Cancelo","POR6":"Diogo Dalot","POR7":"Nuno Mendes","POR8":"Gonçalo Inácio","POR9":"Bernardo Silva","POR10":"Bruno Fernandes","POR11":"Rúben Neves","POR12":"Vitinha","COD2":"Lionel Mpasi","COD3":"Aaron Wan-Bissaka","COD4":"Axel Tuanzebe","COD5":"Arthur Masuaku","COD6":"Chancel Mbemba","COD7":"Joris Kayembe","COD8":"Charles Pickel","COD9":"Ngal'ayel Mukau","COD10":"Edo Kayembe","COD11":"Samuel Moutoussamy","COD12":"Noah Sadiki","UZB2":"Utkir Yusupov","UZB3":"Farrukh Savfiev","UZB4":"Sherzod Nasrullaev","UZB5":"Umar Eshmurodov","UZB6":"Husniddin Aliqulov","UZB7":"Rustamjon Ashurmatov","UZB8":"Khojiakbar Alijonov","UZB9":"Abdukodir Khusanov","UZB10":"Odiljon Hamrobekov","UZB11":"Otabek Shukurov","UZB12":"Jamshid Iskanderov","COL2":"Camilo Vargas","COL3":"David Ospina","COL4":"Dávinson Sánchez","COL5":"Yerry Mina","COL6":"Daniel Muñoz","COL7":"Johan Mojica","COL8":"Jhon Lucumí","COL9":"Santiago Arias","COL10":"Jefferson Lerma","COL11":"Kevin Castaño","COL12":"Richard Ríos","ENG2":"Jordan Pickford","ENG3":"John Stones","ENG4":"Marc Guéhi","ENG5":"Ezri Konsa","ENG6":"Trent Alexander-Arnold","ENG7":"Reece James","ENG8":"Dan Burn","ENG9":"Jordan Henderson","ENG10":"Declan Rice","ENG11":"Jude Bellingham","ENG12":"Cole Palmer","CRO2":"Dominik Livaković","CRO3":"Duje Caleta-Car","CRO4":"Joško Gvardiol","CRO5":"Josip Stanišić","CRO6":"Luka Vušković","CRO7":"Josip Šutalo","CRO8":"Kristijan Jakić","CRO9":"Luka Modrić","CRO10":"Mateo Kovačić","CRO11":"Martin Baturina","CRO12":"Lovro Majer","GHA2":"Lawrence Ati-Zigi","GHA3":"Tariq Lamptey","GHA4":"Mohammed Salisu","GHA5":"Alidu Seidu","GHA6":"Alexander Djiku","GHA7":"Gideon Mensah","GHA8":"Caleb Yirenkyi","GHA9":"Abdul Issahaku Fatawu","GHA10":"Thomas Partey","GHA11":"Salis Abdul Samed","GHA12":"Kamaldeen Sulemana","PAN2":"Orlando Mosquera","PAN3":"Luis Mejía","PAN4":"Fidel Escobar","PAN5":"Andrés Andrade","PAN6":"Michael Amir Murillo","PAN7":"Eric Davis","PAN8":"José Córdoba","PAN9":"César Blackman","PAN10":"Cristian Martínez","PAN11":"Aníbal Godoy","PAN12":"Adalberto Carrasquilla","MEX14":"Érick Sánchez","MEX15":"Hirving Lozano","MEX16":"Santiago Giménez","MEX17":"Raúl Jiménez","MEX18":"Alexis Vega","MEX19":"Roberto Alvarado","MEX20":"César Huerta","RSA14":"Bathuisi Aubaas","RSA15":"Yaya Sithole","RSA16":"Sipho Mbule","RSA17":"Lyle Foster","RSA18":"Ioraam Rayners","RSA19":"Mohau Nkota","RSA20":"Oswin Appolis","KOR14":"Seung-ho Paik","KOR15":"Jens Castrop","KOR16":"Dong-gyeong Lee","KOR17":"Gue-sung Cho","KOR18":"Heung-min Son","KOR19":"Hee-chan Hwang","KOR20":"Hyeon-Gyu Oh","CZE14":"Pavel Šulc","CZE15":"Matěj Vydra","CZE16":"Vasil Kušej","CZE17":"Tomáš Chorý","CZE18":"Václav Černý","CZE19":"Adam Hložek","CZE20":"Patrik Schick","CAN14":"Jacob Shaffelburg","CAN15":"Mathieu Choinière","CAN16":"Niko Sigur","CAN17":"Tajon Buchanan","CAN18":"Liam Millar","CAN19":"Cyle Larin","CAN20":"Jonathan David","BIH14":"Dženis Burnić","BIH15":"Esmir Bajraktarević","BIH16":"Amar Memić","BIH17":"Ermedin Demirović","BIH18":"Edin Džeko","BIH19":"Samed Baždar","BIH20":"Haris Tabaković","QAT14":"Mohammed Waad","QAT15":"Abdulaziz Hatem","QAT16":"Hassan Al-Haydos","QAT17":"Edmilson Junior","QAT18":"Akram Hassan Afif","QAT19":"Ahmed Al Ganehi","QAT20":"Almoez Ali","SUI14":"Ardon Jashari","SUI15":"Johan Manzambi","SUI16":"Michel Aebischer","SUI17":"Breel Embolo","SUI18":"Ruben Vargas","SUI19":"Dan Ndoye","SUI20":"Zeki Amdouni","BRA14":"Vinícius Júnior","BRA15":"Rodrygo","BRA16":"João Pedro","BRA17":"Matheus Cunha","BRA18":"Gabriel Martinelli","BRA19":"Raphinha","BRA20":"Estêvão","MAR14":"Bilal El Khannouss","MAR15":"Ismael Saibari","MAR16":"Youssef En-Nesyri","MAR17":"Abde Ezzalzouli","MAR18":"Soufiane Rahimi","MAR19":"Brahim Díaz","MAR20":"Ayoub El Kaabi","HAI14":"Christopher Attys","HAI15":"Derrick Etienne Jr.","HAI16":"Josué Casimir","HAI17":"Ruben Providence","HAI18":"Duckens Nazon","HAI19":"Louicius Deedson","HAI20":"Frantzdy Pierrot","SCO14":"Lewis Ferguson","SCO15":"Ryan Christie","SCO16":"Kenny McLean","SCO17":"John McGinn","SCO18":"Lyndon Dykes","SCO19":"Che Adams","SCO20":"Ben Doak","USA14":"Diego Luna","USA15":"Malik Tillman","USA16":"Christian Pulisic","USA17":"Brenden Aaronson","USA18":"Ricardo Pepi","USA19":"Haji Wright","USA20":"Folarin Balogun","PAR14":"Matías Galarza Fonda","PAR15":"Julio Enciso","AUS14":"Aiden O'Neill","AUS15":"Connor Metcalfe","AUS16":"Patrick Yazbek","AUS17":"Craig Goodwin","AUS18":"Kusini Yengi","AUS19":"Nestory Irankunda","AUS20":"Mohamed Touré","TUR14":"Arda Güler","TUR15":"Irfan Can Kahveci","TUR16":"Yunus Akgun","TUR17":"Can Uzun","TUR18":"Baris Alper Yilmaz","TUR19":"Kerem Akturkoglu","TUR20":"Kenan Yildiz","GER14":"Leon Goretzka","GER15":"Jamal Musiala","GER16":"Serge Gnabry","GER17":"Kai Havertz","GER18":"Leroy Sané","GER19":"Karim Adeyemi","GER20":"Nick Woltemade","CUW14":"Tahith Chong","CUW15":"Kenji Gorré","CUW16":"Jearl Margaritha","CUW17":"Jurgen Locadia","CUW18":"Jeremy Antonisse","CUW19":"Gervane Kastaneer","CUW20":"Sontje Hansen","CIV14":"Jean-Philippe Gbamin","CIV15":"Amad Diallo","CIV16":"Sébastien Haller","CIV17":"Simon Adingra","CIV18":"Yan Diomande","CIV19":"Evann Guessand","CIV20":"Oumar Diakité","ECU14":"John Yeboah","ECU15":"Leonardo Campana","ECU16":"Gonzalo Plata","ECU17":"Nilson Angulo","ECU18":"Alan Minda","ECU19":"Kevin Rodríguez","ECU20":"Enner Valencia","NED14":"Frenkie de Jong","NED15":"Xavi Simons","NED16":"Justin Kluivert","NED17":"Memphis Depay","NED18":"Donyell Malen","NED19":"Wout Weghorst","NED20":"Cody Gakpo","JPN14":"Ritsu Doan","JPN15":"Keito Nakamura","JPN16":"Takumi Minamino","JPN17":"Shuto Machino","JPN18":"Junya Ito","JPN19":"Koki Ogawa","JPN20":"Ayase Ueda","SWE14":"Daniel Svensson","SWE15":"Ken Sema","SWE16":"Roony Bardghji","SWE17":"Dejan Kulusevski","SWE18":"Anthony Elanga","SWE19":"Alexander Isak","SWE20":"Viktor Gyökeres","TUN14":"Hannibal Mejbri","TUN15":"Elias Achouri","TUN16":"Elias Saad","TUN17":"Hazem Mastouri","TUN18":"Ismael Gharbi","TUN19":"Sayfallah Ltaief","TUN20":"Naim Sliti","BEL14":"Hans Vanaken","BEL15":"Kevin De Bruyne","BEL16":"Jérémy Doku","BEL17":"Charles De Ketelaere","BEL18":"Leandro Trossard","BEL19":"Loïs Openda","BEL20":"Romelu Lukaku","EGY14":"Mohamed Lasheen","EGY15":"Emam Ashour","EGY16":"Osama Faisal","EGY17":"Mohamed Salah","EGY18":"Mostafa Mohamed","EGY19":"Trezeguet","EGY20":"Omar Marmoush","IRN14":"Omid Noorafkan","IRN15":"Roozbeh Cheshmi","IRN16":"Mohammad Mohebi","IRN17":"Sardar Azmoun","IRN18":"Mehdi Taremi","IRN19":"Alireza Jahanbakhsh","IRN20":"Ali Gholizadeh","NZL14":"Matthew Garbett","NZL15":"Marko Stamenić","NZL16":"Ben Old","NZL17":"Chris Wood","NZL18":"Elijah Just","NZL19":"Callum McCowatt","NZL20":"Kosta Barbarouses","ESP14":"Mikel Merino","ESP15":"Lamine Yamal","ESP16":"Dani Olmo","ESP17":"Nico Williams","ESP18":"Ferran Torres","ESP19":"Álvaro Morata","ESP20":"Mikel Oyarzabal","CPV14":"Deroy Duarte","CPV15":"Garry Rodrigues","CPV16":"Jovane Cabral","CPV17":"Ryan Mendes","CPV18":"Dailon Livramento","CPV19":"Willy Semedo","CPV20":"Bebé","KSA14":"Saleh Abu Alshamat","KSA15":"Marwan Alsahafi","KSA16":"Salem Aldawsari","KSA17":"Abdulrahman Al-Aboud","KSA18":"Feras Albrikan","KSA19":"Saleh Alshehri","KSA20":"Abdullah Al-Hamdan","URU14":"Manuel Ugarte","URU15":"Nicolás de la Cruz","URU16":"Maxi Araujo","URU17":"Darwin Núñez","URU18":"Federico Viñas","URU19":"Rodrigo Aguirre","URU20":"Facundo Pellistri","FRA14":"Michael Olise","FRA15":"Ousmane Dembélé","FRA16":"Bradley Barcola","FRA17":"Désiré Doué","FRA18":"Kingsley Coman","FRA19":"Hugo Ekitike","FRA20":"Kylian Mbappé","SEN14":"Lamine Camara","SEN15":"Sadio Mané","SEN16":"Ismaïla Sarr","SEN17":"Boulaye Dia","SEN18":"Iliman Ndiaye","SEN19":"Nicolas Jackson","SEN20":"Krepin Diatta","IRQ14":"Youssef Amyn","IRQ15":"Aimar Sher","IRQ16":"Marko Farji","IRQ17":"Osama Rashid","IRQ18":"Ali Al-Hamadi","IRQ19":"Aymen Hussein","IRQ20":"Mohanad Ali","NOR14":"Patrick Berg","NOR15":"Erling Haaland","NOR16":"Alexander Sørloth","NOR17":"Aron Dønnum","NOR18":"Jørgen Strand Larsen","NOR19":"Antonio Nusa","NOR20":"Oscar Bobb","ARG14":"Nico Paz","ARG15":"Franco Mastantuono","ARG16":"Nico González","ARG17":"Lionel Messi","ARG18":"Lautaro Martínez","ARG19":"Julián Álvarez","ARG20":"Giuliano Simeone","ALG14":"Farés Chaibi","ALG15":"Riyad Mahrez","ALG16":"Said Benrahma","ALG17":"Anis Hadj Moussa","ALG18":"Amine Gouiri","ALG19":"Baghdad Bounedjah","ALG20":"Mohammed Amoura","AUT14":"Florian Grillitsch","AUT15":"Nicolas Seiwald","AUT16":"Romano Schmid","AUT17":"Patrick Wimmer","AUT18":"Christoph Baumgartner","AUT19":"Michael Gregoritsch","AUT20":"Marko Arnautović","JOR14":"Amer Jamous","JOR15":"Musa Al-Taamari","JOR16":"Yazan Al-Naimat","JOR17":"Mahmoud Al-Mardi","JOR18":"Ali Olwan","JOR19":"Mohammad Abu Zrayq","JOR20":"Ibrahim Sabra","POR14":"João Neves","POR15":"Cristiano Ronaldo","POR16":"Francisco Trincão","POR17":"João Félix","POR18":"Gonçalo Ramos","POR19":"Pedro Neto","POR20":"Rafael Leão","COD14":"Théo Bongonda","COD15":"Meschak Elia","COD16":"Yoane Wissa","COD17":"Brian Cipenga","COD18":"Fiston Mayele","COD19":"Cédric Bakambu","COD20":"Nathanaël Mbuku","UZB14":"Azizbek Turgunboev","UZB15":"Khojimat Erkinov","UZB16":"Eldor Shomurodov","UZB17":"Oston Urunov","UZB18":"Jaloliddin Masharipov","UZB19":"Igor Sergeev","UZB20":"Abbosbek Fayzullaev","COL14":"James Rodríguez","COL15":"Juan Fernando Quintero","COL16":"Jorge Carrascal","COL17":"Jhon Arias","COL18":"Jhon Córdoba","COL19":"Luis Suárez","COL20":"Luis Díaz","ENG14":"Morgan Rogers","ENG15":"Anthony Gordon","ENG16":"Phil Foden","ENG17":"Bukayo Saka","ENG18":"Harry Kane","ENG19":"Marcus Rashford","ENG20":"Ollie Watkins","CRO14":"Mario Pašalić","CRO15":"Petar Sučić","CRO16":"Ivan Perišić","CRO17":"Marko Pašalić","CRO18":"Ante Budimir","CRO19":"Andrej Kramarić","CRO20":"Franjo Ivanović","GHA14":"Mohammed Kudus","GHA15":"Iñaki Williams","GHA16":"Jordan Ayew","GHA17":"André Ayew","GHA18":"Joseph Paintsil","GHA19":"Osman Bukari","GHA20":"Antoine Semenyo","PAN14":"Édgar Bárcenas","PAN15":"Carlos Harvey","PAN16":"Ismael Díaz","PAN17":"José Fajardo","PAN18":"Cecilio Waterman","PAN19":"José Luis Rodríguez","PAN20":"Alberto Quintero","PAR16":"Alejandro Romero Gamarra","PAR17":"Miguel Almirón","PAR18":"Ramón Sosa","PAR19":"Ángel Romero","PAR20":"Antonio Sanabria"};

const INITIAL={"BEL3":3,"MEX4":1,"BEL5":1,"ESP6":1,"ENG6":1,"CAN7":1,"NED7":1,"BEL7":2,"CAN8":3,"FRA8":2,"ENG8":1,"MEX9":1,"NED9":2,"BEL9":1,"ESP9":1,"FRA9":1,"ENG9":1,"MEX10":1,"BEL10":2,"MEX11":3,"CAN11":1,"NED11":2,"BEL11":2,"CAN12":1,"GER12":3,"ARG12":3,"MEX13":6,"CAN13":2,"GER13":4,"FRA13":3,"ARG13":1,"ENG14":1,"MEX15":3,"BEL15":2,"NED16":4,"ESP19":1,"ENG19":1,"ESP20":1,"JPN1":1,"RSA2":3,"SEN2":1,"CRO2":1,"RSA3":3,"CUW3":1,"CPV3":3,"RSA4":2,"RSA5":7,"SEN5":1,"CRO5":1,"CPV6":1,"SEN6":1,"CRO6":1,"CUW7":1,"JPN7":1,"CPV7":1,"SEN7":2,"CRO7":3,"BIH8":1,"JPN8":2,"SEN8":3,"CRO8":2,"CPV9":1,"SEN9":3,"MAR10":1,"CUW10":1,"JPN10":1,"BIH11":3,"JPN11":1,"EGY11":1,"CPV11":1,"RSA12":1,"JPN12":1,"SEN12":1,"CRO12":1,"RSA13":3,"MAR13":3,"BIH14":2,"SEN14":1,"BIH15":2,"MAR15":2,"CUW15":1,"JPN15":1,"CPV15":1,"SEN15":1,"JPN16":1,"EGY16":1,"SEN17":1,"COD17":1,"SEN19":2,"RSA20":1,"QAT1":1,"KSA2":1,"UZB2":1,"UZB3":2,"GHA4":1,"IRQ6":2,"KOR7":2,"QAT7":2,"UZB7":4,"GHA7":1,"KOR8":3,"QAT8":4,"HAI8":1,"AUS8":1,"KSA8":2,"GHA8":1,"KSA9":3,"CIV10":2,"KSA10":1,"AUT10":1,"KOR11":1,"QAT11":5,"GHA11":1,"KOR12":2,"QAT12":1,"HAI12":2,"CIV12":2,"GHA12":1,"QAT13":3,"AUS13":5,"IRN13":1,"KSA13":4,"AUT13":4,"UZB13":4,"QAT14":3,"CIV14":1,"UZB14":1,"GHA14":1,"KOR15":3,"QAT15":1,"AUS15":1,"IRQ15":1,"AUT15":1,"KOR16":1,"QAT16":1,"AUT16":1,"IRN17":2,"AUT17":1,"IRQ19":2,"AUT19":1,"UZB20":1,"URU1":1,"SCO2":1,"ECU2":4,"JOR2":1,"COL2":1,"SCO3":2,"ECU3":1,"SCO5":1,"ECU5":1,"SCO6":1,"ECU6":1,"CZE7":1,"NOR7":1,"JOR7":1,"COL7":1,"SUI8":2,"NOR8":2,"COL8":4,"PAN8":1,"TUN9":1,"URU9":1,"NOR9":1,"COL9":2,"SCO10":1,"TUR10":2,"TUN10":3,"URU10":2,"COL10":3,"CZE11":1,"SCO11":1,"TUN11":4,"NZL11":1,"COL11":3,"SUI12":3,"TUN12":3,"URU12":3,"NOR12":1,"PAN12":1,"SUI13":4,"NOR13":3,"PAN13":1,"TUN14":3,"URU14":1,"NOR14":2,"COL14":1,"TUN15":1,"URU15":1,"NOR15":1,"COL15":2,"URU16":1,"NZL17":2,"URU17":1,"TUR18":3,"TUN18":5,"URU18":1,"URU20":3};

let stock={}, history=[], sortBy='unique', detailSortBy='unique', activeGroup='all', activeDetailGroup='all';

// ── THEME ─────────────────────────────────────────
function toggleTheme(){
  const t=document.documentElement.getAttribute('data-theme')==='dark'?'light':'dark';
  document.documentElement.setAttribute('data-theme',t);
  document.getElementById('theme-btn').textContent=t==='dark'?'☀️ Light':'🌙 Dark';
  try{localStorage.setItem(SK_THEME,t);}catch(e){}
}
function loadTheme(){
  try{const t=localStorage.getItem(SK_THEME)||'light';document.documentElement.setAttribute('data-theme',t);document.getElementById('theme-btn').textContent=t==='dark'?'☀️ Light':'🌙 Dark';}catch(e){}
}

// ── LOAD / SAVE ───────────────────────────────────
let _initialized = false;

function initFirebase() {
  document.getElementById('last-update-date').textContent = 'Conectando…';
  dbRef.on('value', (snapshot) => {
    const data = snapshot.val() || {};
    stock   = data.stock   || JSON.parse(JSON.stringify(INITIAL));
    history = data.history || [];
    society = null;
    const saved = data.lastUpdate || '';
    document.getElementById('last-update-date').textContent = saved || 'Nunca';
    resetAndReplaySociety();
    if (!_initialized) { buildGroupBtns(); _initialized = true; }
    renderAll();
  }, (error) => {
    console.error('Firebase read error', error);
    setSaveStatus('err');
    document.getElementById('last-update-date').textContent = 'Erro de conexão';
  });
}

async function saveStock() {
  const now = new Date();
  const ds = now.toLocaleDateString('pt-BR') + ' ' + now.toLocaleTimeString('pt-BR', {hour:'2-digit', minute:'2-digit'});
  document.getElementById('last-update-date').textContent = ds;
  const societyToSave = society ? { startDate: society.startDate, rotation: society.rotation } : null;
  const payload = { stock, history: history.slice(0, 200), society: societyToSave, lastUpdate: ds };
  setSaveStatus('saving');
  try {
    await dbRef.set(payload);
    setSaveStatus('ok');
  } catch(e) {
    console.error('Firebase write error', e);
    setSaveStatus('err');
  }
}

async function saveHistory() {
  history = history.slice(0, 200);
}

// ── GROUP BUTTONS ─────────────────────────────────
function buildGroupBtns(){
  const grps=Object.keys(GROUPS);
  ['grp-btns','dgrp-btns'].forEach((id,di)=>{
    document.getElementById(id).innerHTML=grps.map(g=>
      `<button class="filter-btn group-btn" id="${di?'d':''}grp-${g}" onclick="${di?'setDetailGroup':'setGroup'}('${g}')">${g==='FWC'?'⭐ FWC':'Gr. '+g}</button>`
    ).join('');
  });
}
function setGroup(g){
  activeGroup=g;
  document.querySelectorAll('#grp-all,[id^=grp-]:not([id^=grp-btns])').forEach(b=>b.classList.remove('active'));
  document.getElementById(g==='all'?'grp-all':'grp-'+g).classList.add('active');
  renderRanking();
}
function setDetailGroup(g){
  activeDetailGroup=g;
  document.querySelectorAll('#dgrp-all,[id^=dgrp-]:not([id^=dgrp-btns])').forEach(b=>b.classList.remove('active'));
  document.getElementById(g==='all'?'dgrp-all':'dgrp-'+g).classList.add('active');
  renderDetail(computeStats());
}

// ── PARSE ─────────────────────────────────────────
const NAME_TO_CODE = {
  'MEXICO':'MEX','MÉXICO':'MEX','AFRICA DO SUL':'RSA','ÁFRICA DO SUL':'RSA',
  'COREIA DO SUL':'KOR','REPUBLICA TCHECA':'CZE','REPÚBLICA TCHECA':'CZE',
  'TCHEQUIA':'CZE','TCHÉQUIA':'CZE','REP. TCHECA':'CZE','CANADA':'CAN','CANADÁ':'CAN',
  'BOSNIA E HERZEGOVINA':'BIH','BÓSNIA E HERZEGOVINA':'BIH','BOSNIA':'BIH','BÓSNIA':'BIH',
  'CATAR':'QAT','QATAR':'QAT','SUICA':'SUI','SUÍÇA':'SUI','SUIÇA':'SUI',
  'BRASIL':'BRA','BRAZIL':'BRA','MARROCOS':'MAR','HAITI':'HAI','HAITÍ':'HAI',
  'ESCOCIA':'SCO','ESCÓCIA':'SCO','ESTADOS UNIDOS':'USA','EUA':'USA',
  'PARAGUAI':'PAR','PARAGUAY':'PAR','AUSTRALIA':'AUS','AUSTRÁLIA':'AUS',
  'TURQUIA':'TUR','ALEMANHA':'GER','GERMANY':'GER',
  'CURACAO':'CUW','CURAÇAO':'CUW','CURAÇÃO':'CUW',
  'COSTA DO MARFIM':'CIV','EQUADOR':'ECU','ECUADOR':'ECU',
  'HOLANDA':'NED','PAÍSES BAIXOS':'NED','PAISES BAIXOS':'NED','NETHERLANDS':'NED',
  'JAPAO':'JPN','JAPÃO':'JPN','JAPAN':'JPN','SUECIA':'SWE','SUÉCIA':'SWE','SWEDEN':'SWE',
  'TUNISIA':'TUN','TUNÍSIA':'TUN','BELGICA':'BEL','BÉLGICA':'BEL','BELGIUM':'BEL',
  'EGITO':'EGY','EGYPT':'EGY','IRA':'IRN','IRÃ':'IRN','IRAN':'IRN',
  'NOVA ZELANDIA':'NZL','NOVA ZELÂNDIA':'NZL','NEW ZEALAND':'NZL',
  'ESPANHA':'ESP','SPAIN':'ESP','CABO VERDE':'CPV','CAPE VERDE':'CPV',
  'ARABIA SAUDITA':'KSA','ARÁBIA SAUDITA':'KSA','SAUDI ARABIA':'KSA',
  'URUGUAI':'URU','URUGUAY':'URU','FRANCA':'FRA','FRANÇA':'FRA','FRANCE':'FRA',
  'SENEGAL':'SEN','IRAQUE':'IRQ','IRAQ':'IRQ','NORUEGA':'NOR','NORWAY':'NOR',
  'ARGENTINA':'ARG','ARGELIA':'ALG','ARGÉLIA':'ALG','ALGERIA':'ALG',
  'AUSTRIA':'AUT','ÁUSTRIA':'AUT','JORDANIA':'JOR','JORDÂNIA':'JOR','JORDAN':'JOR',
  'PORTUGAL':'POR','CONGO':'COD','RD CONGO':'COD','CONGO RD':'COD',
  'REP. DEM. CONGO':'COD','UZBEQUISTAO':'UZB','UZBEQUISTÃO':'UZB','UZBEKISTAN':'UZB',
  'COLOMBIA':'COL','COLÔMBIA':'COL','INGLATERRA':'ENG','ENGLAND':'ENG',
  'CROACIA':'CRO','CROÁCIA':'CRO','CROATIA':'CRO','GANA':'GHA','GHANA':'GHA',
  'PANAMA':'PAN','PANAMÁ':'PAN','FWC':'FWC',
};

function stripZero(n) {
  return String(parseInt(n, 10));
}

function parseCodes(txt) {
  const upper = txt.toUpperCase();
  const normalized = upper.replace(/\b([A-Z]{2,4})\s+(\d{1,2})\b/g, '$1$2');
  const hasColon = /[^:]+:\s*\d/.test(normalized);

  if (!hasColon) {
    const raw = normalized.match(/\b([A-Z]{2,4})(\d{1,2})\b/g) || [];
    return raw.map(c => c.replace(/([A-Z]{2,4})(\d{1,2})/, (_, l, n) => l + stripZero(n)));
  }

  const result = [];
  const lines = normalized.split('\n');

  for (const line of lines) {
    const colonIdx = line.indexOf(':');
    if (colonIdx === -1) continue;
    const namePart = line.slice(0, colonIdx).trim();
    const afterColon = line.slice(colonIdx + 1);
    const nums = afterColon.match(/\d{1,2}/g);
    if (!nums || !nums.length) continue;

    const codeMatch = namePart.match(/^\s*([A-Z]{2,4})\b/);
    if (codeMatch) {
      nums.forEach(n => result.push(codeMatch[1] + stripZero(n)));
      continue;
    }

    const nameKey = namePart.replace(/[^A-ZÁÀÂÃÉÈÊÍÌÎÓÒÔÕÚÙÛÇ\s]/g, '').trim();
    let code = NAME_TO_CODE[nameKey];
    if (!code) {
      for (const [k, v] of Object.entries(NAME_TO_CODE)) {
        if (nameKey.startsWith(k) || k.startsWith(nameKey)) { code = v; break; }
      }
    }
    if (code) nums.forEach(n => result.push(code + stripZero(n)));
  }
  return result;
}

// ── UPDATE ────────────────────────────────────────
function updateStickers(action,person,txType){
  const input=document.getElementById('sticker-input').value;
  const codes=parseCodes(input);
  const msg=document.getElementById('update-msg');
  if(!codes.length){msg.textContent='⚠️ Nenhum código reconhecido.';msg.className='msg err';return;}
  let done=[],notFound=[];
  codes.forEach(code=>{
    if(action==='add'){stock[code]=(stock[code]||0)+1;done.push(code);}
    else{
      if(!stock[code]||stock[code]<=0){notFound.push(code);return;}
      stock[code]--;if(stock[code]===0)delete stock[code];done.push(code);
    }
  });
  if(done.length){
    const entry={ts:new Date().toLocaleString('pt-BR',{day:'2-digit',month:'2-digit',year:'numeric',hour:'2-digit',minute:'2-digit'}),type:action,txType:txType||'—',person:person||'—',codes:done,count:done.length};
    history.unshift(entry);saveHistory();
  }
  saveStock();
  if(society) resetAndReplaySociety();
  renderAll();
  let t=action==='add'?`✅ ${done.length} adicionada(s): ${done.slice(0,6).join(', ')}${done.length>6?'…':''}`:`✅ ${done.length} removida(s)`;
  if(notFound.length)t+=` · ⚠️ Não encontradas: ${notFound.join(', ')}`;
  msg.textContent=t;msg.className='msg ok';
  document.getElementById('sticker-input').value='';
}

// ── STATS ─────────────────────────────────────────
function computeStats(){
  const by={};
  for(const[code,qty] of Object.entries(stock)){
    const m=code.match(/^([A-Z]+)(\d+)$/);if(!m)continue;
    const[,country,numStr]=m;const num=parseInt(numStr);
    if(!by[country])by[country]={total:0,unique:0,repeated:0,shields:0,codes:{}};
    by[country].total+=qty;by[country].unique++;by[country].repeated+=qty-1;
    if(num===1 && country!=="FWC")by[country].shields++;
    by[country].codes[code]=qty;
  }
  return by;
}

// ── RENDER ALL ────────────────────────────────────
function renderAll(){
  const by=computeStats();
  let total=0,unique=0,shields=0;
  for(const d of Object.values(by)){total+=d.total;unique+=d.unique;shields+=d.shields;}
  document.getElementById('bn-total').textContent=total.toLocaleString('pt-BR');
  document.getElementById('bn-unique').textContent=unique.toLocaleString('pt-BR');
  document.getElementById('bn-shields').textContent=shields.toLocaleString('pt-BR');
  const top=Object.entries(by).sort((a,b)=>b[1].unique-a[1].unique)[0];
  if(top){document.getElementById('bn-top').textContent=top[0];document.getElementById('bn-top-sub').textContent=`${top[1].unique} distintas  ${FLAGS[top[0]]||''}`;}
  renderRanking(by);renderZeroed(by);renderDetail(by);renderHistory();
  const fwcTotal=Object.entries(stock).filter(([k])=>k.startsWith('FWC')).reduce((s,[,v])=>s+v,0);
  document.getElementById('bn-fwc').textContent=fwcTotal;
  renderCoverage(by);renderHeatmap(by);renderEvolution();renderPessoas();
}

// ── CHART ─────────────────────────────────────────
function renderChart(by){
  const grpOrder=Object.keys(GROUPS);
  const maxVal=Math.max(...grpOrder.map(g=>{
    const cs=GROUPS[g];let t=0,u=0;
    cs.forEach(c=>{if(by[c]){t+=by[c].total;u+=by[c].unique;}});
    return t;
  }),1);
  const H=120;
  document.getElementById('chart-bars').innerHTML=grpOrder.map(g=>{
    const cs=GROUPS[g];let t=0,u=0;
    cs.forEach(c=>{if(by[c]){t+=by[c].total;u+=by[c].unique;}});
    const rep=t-u;
    const hU=Math.round((u/maxVal)*H);const hR=Math.round((rep/maxVal)*H);
    const label=g==='FWC'?'FWC':'Gr.'+g;
    return `<div class="chart-bar-wrap" title="Grupo ${g}: ${u} únicas, ${rep} repetidas">
      <div class="chart-bar-stack" style="height:${H}px">
        ${rep>0?`<div class="bar-seg-rep" style="height:${hR}px"></div>`:''}
        ${u>0?`<div class="bar-seg-unique" style="height:${hU}px"></div>`:''}
      </div>
      <div class="chart-label">${label}</div>
    </div>`;
  }).join('');
}

// ── RANKING ───────────────────────────────────────
function setSort(s){
  sortBy=s;
  document.querySelectorAll('#sort-unique,#sort-total,#sort-alpha,#sort-group').forEach(b=>b.classList.remove('active'));
  document.getElementById('sort-'+s).classList.add('active');
  renderRanking();
}
function rankingSorter(rows){
  if(sortBy==='unique') return rows.sort((a,b)=>b[1].unique-a[1].unique);
  if(sortBy==='total')  return rows.sort((a,b)=>b[1].total-a[1].total);
  if(sortBy==='alpha')  return rows.sort((a,b)=>a[0].localeCompare(b[0]));
  if(sortBy==='group')  return rows.sort((a,b)=>{
    const ga=COUNTRY_GROUP[a[0]]||'Z', gb=COUNTRY_GROUP[b[0]]||'Z';
    return ga===gb ? a[0].localeCompare(b[0]) : ga.localeCompare(gb);
  });
  return rows;
}
function renderRanking(by){
  if(!by)by=computeStats();
  const search=(document.getElementById('search')?.value||'').toUpperCase();
  let rows=Object.entries(by).filter(([c])=>!search||c.includes(search));
  if(activeGroup!=='all')rows=rows.filter(([c])=>COUNTRY_GROUP[c]===activeGroup);
  rows=rankingSorter(rows);
  const maxU=rows[0]?.[1]?.unique||1;
  const tbody=document.getElementById('ranking-body');
  if(!rows.length){tbody.innerHTML=`<tr><td colspan="7" style="text-align:center;padding:28px;color:var(--muted)">Nenhuma seleção encontrada.</td></tr>`;return;}
  tbody.innerHTML=rows.map(([c,d],i)=>{
    const medal=i===0?'🥇':i===1?'🥈':i===2?'🥉':'';
    const pct=Math.round((d.unique/maxU)*100);
    const grp=COUNTRY_GROUP[c]?`<span style="font-size:10px;color:var(--muted);margin-left:4px">Gr.${COUNTRY_GROUP[c]}</span>`:'';
    return `<tr>
      <td class="right" style="color:var(--muted);font-size:12px">${medal||i+1}</td>
      <td><span style="font-weight:600">${FLAGS[c]||'🏳️'} ${c}</span>${grp}</td>
      <td class="right val-blue">${d.unique}</td>
      <td class="right">${d.total}</td>
      <td class="right val-rep">${d.repeated}</td>
      <td class="right val-shield">${d.shields||'—'}</td>
      <td><div class="bar-bg"><div class="bar-fill" style="width:${pct}%"></div></div></td>
    </tr>`;
  }).join('');
}

// ── ZEROED ────────────────────────────────────────
function renderZeroed(by){
  const z=ALL_COUNTRIES.filter(c=>!by[c]||by[c].unique===0);
  document.getElementById('zeroed-list').innerHTML=z.map(c=>`<span class="zeroed-chip">${FLAGS[c]||'🏳️'} ${c}</span>`).join('');
}

// ── DETAIL ────────────────────────────────────────
function setDetailSort(s){
  detailSortBy=s;
  document.querySelectorAll('#dsort-unique,#dsort-alpha,#dsort-group').forEach(b=>b.classList.remove('active'));
  document.getElementById('dsort-'+s).classList.add('active');
  renderDetail(computeStats());
}
function detailSorter(entries){
  if(detailSortBy==='unique') return entries.sort((a,b)=>b[1].unique-a[1].unique);
  if(detailSortBy==='alpha')  return entries.sort((a,b)=>a[0].localeCompare(b[0]));
  if(detailSortBy==='group')  return entries.sort((a,b)=>{
    const ga=COUNTRY_GROUP[a[0]]||'Z', gb=COUNTRY_GROUP[b[0]]||'Z';
    return ga===gb ? a[0].localeCompare(b[0]) : ga.localeCompare(gb);
  });
  return entries;
}
function renderDetail(by){
  if(!by)by=computeStats();
  const search=(document.getElementById('player-search')?.value||'').trim().toLowerCase();
  let entries=Object.entries(by);
  if(activeDetailGroup!=='all')entries=entries.filter(([c])=>COUNTRY_GROUP[c]===activeDetailGroup);
  entries=detailSorter(entries);

  if(search){
    entries=entries.map(([c,d])=>{
      const filteredCodes={};
      for(const [code,qty] of Object.entries(d.codes)){
        const codeNum=parseInt(code.match(/\d+$/)?.[0]||'0');
        const codeCountry=code.match(/^[A-Z]+/)?.[0]||'';
        let searchLabel='';
        if(codeNum===1&&codeCountry!=='FWC') searchLabel='escudo';
        else if(codeNum===13)  searchLabel='perfilada';
        else                   searchLabel=(PLAYERS[code]||'').toLowerCase();
        if(code.toLowerCase().includes(search)||searchLabel.includes(search))filteredCodes[code]=qty;
      }
      if(Object.keys(filteredCodes).length===0)return null;
      return [c,{...d,codes:filteredCodes}];
    }).filter(Boolean);
  }

  document.getElementById('detail-grid').innerHTML=entries.map(([c,d])=>{
    const chips=Object.entries(d.codes)
      .sort((a,b)=>parseInt(a[0].match(/\d+/)[0])-parseInt(b[0].match(/\d+/)[0]))
      .map(([code,qty])=>{
        const cls=qty===1?'q1':qty===2?'q2':'qn';
        const codeNum=parseInt(code.match(/\d+$/)?.[0]||'0');
        const codeCountry=code.match(/^[A-Z]+/)?.[0]||'';
        let labelText='';
        if(codeNum===1&&codeCountry!=='FWC')      labelText='Escudo';
        else if(codeNum===13)                   labelText='Perfilada';
        else if(PLAYERS[code])                  labelText=PLAYERS[code];
        const player=labelText?`<span style="font-size:9px;display:block;opacity:.7;line-height:1.2;margin-top:1px">${labelText}</span>`:'';
        return `<span class="chip ${cls}" style="display:inline-flex;flex-direction:column;padding:4px 8px;">${code}${qty>1?`<sup>×${qty}</sup>`:''} ${player}</span>`;
      }).join('');
    const countryFlag=FLAGS[c]||'🏳️';
    return `<div class="country-card">
      <div class="country-card-header">
        <h4><span style="font-size:20px;margin-right:6px;line-height:1">${countryFlag}</span>${c}</h4>
        <span class="c-stats">${d.unique} dist. · ${d.total} total</span>
      </div>
      <div class="country-card-body">${chips}</div>
    </div>`;
  }).join('') || '<div style="grid-column:1/-1;text-align:center;padding:40px;color:var(--muted);font-size:14px">Nenhuma figurinha encontrada para \"'+search+'\"</div>';
}

// ── HISTORY ───────────────────────────────────────
function renderHistory(){
  const tbody=document.getElementById('hist-body');
  if(!history.length){tbody.innerHTML=`<tr><td colspan="7" class="hist-empty">Nenhuma transação registrada ainda.</td></tr>`;return;}
  const TIPO_LABEL={'Venda':'💰 Venda','Troca':'🔄 Troca','Compra':'🛒 Compra','Atualizacao':'🆙 Atualização','—':'—'};
  tbody.innerHTML=history.map((h,i)=>{
    const preview=h.codes.slice(0,5).join(', ')+(h.codes.length>5?` <span style="color:var(--muted)">+${h.codes.length-5} mais</span>`:'');
    const tipoLabel=TIPO_LABEL[h.txType]||h.txType||'—';
    return `<tr>
    <td style="color:var(--muted);white-space:nowrap;font-size:11px">${h.ts}</td>
    <td><span class="hist-badge ${h.type==='add'?'in':'out'}">${h.type==='add'?'+ Entrou':'− Saiu'}</span></td>
    <td style="font-size:12px;color:var(--muted)">${tipoLabel}</td>
    <td class="hist-person" title="${h.person}" style="overflow:hidden;text-overflow:ellipsis;max-width:100px">${h.person}</td>
    <td class="hist-codes" style="font-size:11px;color:var(--text);white-space:normal;word-break:break-word;">${preview}</td>
    <td style="text-align:right;font-weight:600">${h.count}</td>
    <td style="white-space:nowrap;overflow:visible;text-overflow:unset">
      <button class="edit-btn" onclick="abrirEditModal(${i})">✏️</button><button class="del-btn" onclick="pedirSenhaExcluir(${i})" title="Apagar e reverter transação">🗑️</button>
    </td>
  </tr>`;
  }).join('');
}

// ── DELETE HISTORY ─────────────────────────────────
let deleteIndex = null;

function pedirSenhaExcluir(idx) {
  deleteIndex = idx;
  pwdAction = 'deleteHist';
  pwdBuffer = '';
  atualizarDots();
  document.getElementById('pwd-overlay').classList.add('active');
}

function excluirTransacao() {
  if (deleteIndex === null) return;
  const h = history[deleteIndex];
  if (!h) { deleteIndex = null; return; }

  const codes = h.codes || [];
  if (h.type === 'add') {
    codes.forEach(code => {
      if (stock[code] > 0) { stock[code]--; if (stock[code] === 0) delete stock[code]; }
    });
  } else {
    codes.forEach(code => { stock[code] = (stock[code] || 0) + 1; });
  }

  history.splice(deleteIndex, 1);
  deleteIndex = null;

  if (society) resetAndReplaySociety();
  saveHistory();
  saveStock();
  renderAll();
}

// ── EDIT HISTORY ──────────────────────────────────
let editIndex = null;

function abrirEditModal(idx) {
  const h = history[idx];
  if (!h) return;
  editIndex = idx;
  document.getElementById('edit-meta').textContent =
    `${h.ts}  ·  ${h.type==='add'?'+ Entrou':'− Saiu'}  ·  ${h.count} figurinha(s)`;
  const tipoSel = document.getElementById('edit-tipo');
  tipoSel.value = h.txType || '—';
  if (!tipoSel.value) tipoSel.value = '—';
  document.getElementById('edit-pessoa').value = h.person || '';
  document.getElementById('edit-codes').value = (h.codes || []).join(', ');
  document.getElementById('edit-overlay').classList.add('active');
}

function fecharEditModal() {
  document.getElementById('edit-overlay').classList.remove('active');
  editIndex = null;
}

function pedirSenhaEdit() {
  pwdAction = 'editHist';
  pwdBuffer = '';
  atualizarDots();
  document.getElementById('pwd-overlay').classList.add('active');
}

function salvarEdicaoHistorico() {
  if (editIndex === null) return;
  const h = history[editIndex];

  const newCodes = parseCodes(document.getElementById('edit-codes').value);
  const oldCodes = h.codes || [];

  const oldSet = new Set(oldCodes);
  const newSet = new Set(newCodes);
  const removedFromTx = oldCodes.filter(c => !newSet.has(c));
  const addedToTx    = newCodes.filter(c => !oldSet.has(c));

  if (h.type === 'add') {
    removedFromTx.forEach(code => {
      if (stock[code] > 0) { stock[code]--; if (stock[code] === 0) delete stock[code]; }
    });
    addedToTx.forEach(code => { stock[code] = (stock[code] || 0) + 1; });
  } else {
    removedFromTx.forEach(code => { stock[code] = (stock[code] || 0) + 1; });
    addedToTx.forEach(code => {
      if (stock[code] > 0) { stock[code]--; if (stock[code] === 0) delete stock[code]; }
    });
  }

  history[editIndex].txType = document.getElementById('edit-tipo').value;
  history[editIndex].person = document.getElementById('edit-pessoa').value.trim() || '—';
  history[editIndex].codes  = newCodes;
  history[editIndex].count  = newCodes.length;

  fecharEditModal();
  if (society) resetAndReplaySociety();
  saveHistory();
  saveStock();
  renderAll();
}

// ── TROCA ─────────────────────────────────────────
let trocaHaveList=[];
function consultarTroca(){
  const codes=parseCodes(document.getElementById('troca-input').value);
  if(!codes.length)return;
  trocaHaveList=[];const have=[],nothave=[];
  codes.forEach(code=>{const qty=stock[code]||0;if(qty>0){have.push({code,qty});trocaHaveList.push(code);}else nothave.push(code);});
  document.getElementById('troca-count-have').textContent=`✅ ${have.length} disponíve${have.length!==1?'is':'l'}`;
  document.getElementById('troca-count-no').textContent=`❌ ${nothave.length} indisponíve${nothave.length!==1?'is':'l'}`;
  document.getElementById('troca-have').innerHTML=have.length?have.map(({code,qty})=>`<span class="troca-chip-have">${code}${qty>1?`<span class="qty">×${qty}</span>`:''}</span>`).join(''):`<span style="font-size:13px;color:var(--muted)">Nenhuma disponível</span>`;
  document.getElementById('troca-nothave').innerHTML=nothave.length?nothave.map(c=>`<span class="troca-chip-no">${c}</span>`).join(''):`<span style="font-size:13px;color:var(--muted)">Todas disponíveis 🎉</span>`;
  const res=document.getElementById('troca-result');res.style.display='block';res.scrollIntoView({behavior:'smooth',block:'nearest'});
  document.getElementById('btn-whatsapp-troca').style.display='flex';
}
function limparTroca(){document.getElementById('troca-input').value='';document.getElementById('troca-result').style.display='none';document.getElementById('btn-whatsapp-troca').style.display='none';trocaHaveList=[];}

// ── MINHA LISTA ───────────────────────────────────
function salvarMinhaLista(){
  const val=document.getElementById('troca-input').value.trim();
  if(!val){document.getElementById('minha-lista-info').textContent='⚠️ Campo vazio.';return;}
  try{localStorage.setItem(SK_LISTA,val);const n=parseCodes(val).length;document.getElementById('minha-lista-info').textContent=`✅ Lista salva com ${n} figurinhas!`;}
  catch{document.getElementById('minha-lista-info').textContent='❌ Erro ao salvar. Tente copiar a lista manualmente.';}
}
function carregarMinhaLista(){
  try{const v=localStorage.getItem(SK_LISTA);
    if(!v){document.getElementById('minha-lista-info').textContent='⚠️ Nenhuma lista salva.';return;}
    document.getElementById('troca-input').value=v;
    const n=parseCodes(v).length;
    document.getElementById('minha-lista-info').textContent=`📋 Lista carregada com ${n} figurinhas. Clique em Consultar!`;
  }catch{document.getElementById('minha-lista-info').textContent='❌ Erro ao carregar.';}
}
function limparMinhaLista(){
  try{localStorage.removeItem(SK_LISTA);document.getElementById('minha-lista-info').textContent='🗑 Lista apagada.';}catch{}
}

// ── PRICE CALCULATION ─────────────────────────────
function calcularPreco(fwc, escudos, tradicionais) {
  const total = (fwc.length + escudos.length) * 3.00 + tradicionais.length * 1.50;
  return total.toLocaleString('pt-BR', {style:'currency', currency:'BRL'});
}

function classificarCodigos(lista) {
  const fwc=[], escudos=[], tradicionais=[];
  lista.forEach(code=>{
    const m=code.match(/^([A-Z]+)(\d+)$/);
    if(!m){tradicionais.push(code);return;}
    const[,country,numStr]=m; const num=parseInt(numStr);
    if(country==='FWC') fwc.push(code);
    else if(num===1)    escudos.push(code);
    else                tradicionais.push(code);
  });
  return {fwc, escudos, tradicionais};
}

function montarMensagem(fwc, escudos, tradicionais) {
  const total = fwc.length + escudos.length + tradicionais.length;
  const valor = calcularPreco(fwc, escudos, tradicionais);
  const all   = [...fwc, ...escudos, ...tradicionais];
  return [
    'Lucas, segue a relação das figurinhas que você possui em seu estoque que é do meu interesse:',
    '',
    all.join(', '),
    '',
    '─────────────────────',
    'Resumo:',
    '',
    `🌟 Total de FWC:                 ${fwc.length}`,
    `🛡️  Total de Escudos:             ${escudos.length}`,
    `⚽ Total de Figuras Tradicionais: ${tradicionais.length}`,
    `📦 Total geral:                  ${total}`,
    '',
    `💰 Valor a pagar:                ${valor}`,
    `   (FWC e Escudos = R$ 3,00 · Tradicionais = R$ 1,50)`,
    '',
    'Bora negociar? 🤝',
    '',
    '─────────────────────',
    'Gerado por Lucas Nascimento | Controle de Figurinhas Copa 2026'
  ].join('\n');
}

function abrirWhatsapp(){
  if(!trocaHaveList.length)return;
  const {fwc, escudos, tradicionais} = classificarCodigos(trocaHaveList);
  const msg = montarMensagem(fwc, escudos, tradicionais);
  const url='https://wa.me/5511981503805?text='+encodeURIComponent(msg);
  window.open(url,'_blank');
}

function copiarResultado(){
  if(!trocaHaveList.length)return;
  const {fwc, escudos, tradicionais} = classificarCodigos(trocaHaveList);
  const txt = montarMensagem(fwc, escudos, tradicionais);
  navigator.clipboard.writeText(txt)
    .then(()=>{
      const b=document.querySelector('.copy-btn');
      const o=b.textContent;
      b.textContent='✅ Copiado!';
      setTimeout(()=>b.textContent=o,2000);
    })
    .catch(()=>prompt('Copie a mensagem:', txt));
}

// ── PASSWORD ──────────────────────────────────────
const PWD='6010';let pwdBuffer='',pwdAction=null;
function pedirSenha(action){pwdAction=action;pwdBuffer='';atualizarDots();document.getElementById('pwd-overlay').classList.add('active');}
function pedirSenhaHist(){pwdAction='clearHist';pwdBuffer='';atualizarDots();document.getElementById('pwd-overlay').classList.add('active');}
function fecharSenha(){document.getElementById('pwd-overlay').classList.remove('active');pwdBuffer='';pwdAction=null;atualizarDots();}
function pwdKey(k){
  if(k==='del')pwdBuffer=pwdBuffer.slice(0,-1);
  else if(k==='clr')pwdBuffer='';
  else if(pwdBuffer.length<4)pwdBuffer+=k;
  atualizarDots();if(pwdBuffer.length===4)setTimeout(verificarSenha,120);
}
function atualizarDots(state){
  for(let i=0;i<4;i++){const d=document.getElementById('d'+i);d.className='pwd-dot';if(state==='error')d.classList.add('error');else if(i<pwdBuffer.length)d.classList.add('filled');}
}
function verificarSenha(){
  if(pwdBuffer===PWD){
    const action=pwdAction;fecharSenha();
    if(action==='clearHist'){history=[];saveHistory();renderHistory();}
    else if(action==='editHist'){salvarEdicaoHistorico();}
    else if(action==='deleteHist'){excluirTransacao();}
    else if(action==='openSociety'){abrirSociedade();}
    else{const person=document.getElementById('hist-person').value.trim()||'—';const txType=document.getElementById('hist-type')?.value||'—';updateStickers(action,person,txType);}
  }else{
    atualizarDots('error');document.getElementById('pwd-modal').classList.add('pwd-shake');
    setTimeout(()=>{document.getElementById('pwd-modal').classList.remove('pwd-shake');pwdBuffer='';atualizarDots();document.getElementById('update-msg').textContent='⚠️ Senha incorreta.';document.getElementById('update-msg').className='msg err';fecharSenha();},400);
  }
}

// ── GESTÃO CHARTS ─────────────────────────────────
let chartEvol = null;

function renderCoverage(by){
  const el=document.getElementById('chart-coverage');if(!el)return;
  const grpOrder=Object.keys(GROUPS);
  const total_per_group=80;
  el.innerHTML=grpOrder.map(g=>{
    const cs=GROUPS[g];let u=0;
    cs.forEach(c=>{if(by[c])u+=by[c].unique;});
    const pct=Math.min(100,Math.round((u/total_per_group)*100));
    const color=pct>=70?'var(--green)':pct>=40?'var(--copa-gold)':'var(--copa-red)';
    return `<div style="display:flex;align-items:center;gap:8px;margin-bottom:10px;font-size:12px">
      <span style="width:52px;font-family:Barlow Condensed,sans-serif;font-weight:700;color:var(--muted)">${g==='FWC'?'FWC':'Gr. '+g}</span>
      <div style="flex:1;background:var(--surface3);border-radius:6px;height:18px;overflow:hidden">
        <div style="width:${pct}%;background:${color};height:18px;border-radius:6px;transition:width .4s;display:flex;align-items:center;padding:0 8px">
          <span style="font-size:10px;color:#fff;font-weight:700;white-space:nowrap">${pct>15?pct+'%':''}</span>
        </div>
      </div>
      <span style="width:60px;text-align:right;font-weight:600;color:var(--text)">${u}/${total_per_group}</span>
    </div>`;
  }).join('');
}

function renderHeatmap(by){
  const el=document.getElementById('chart-heatmap');if(!el)return;
  const max=Math.max(...Object.values(by).map(d=>d.unique),1);
  const grpOrder=Object.keys(GROUPS);
  el.innerHTML=grpOrder.map(g=>{
    const cs=GROUPS[g];
    const cards=cs.map(c=>{
      const d=by[c]||{total:0,unique:0};
      const pct=d.unique/max;
      const r=Math.round(200*(1-pct)+10), gr=Math.round(150*pct), b=30;
      const bg=`rgb(${r},${gr},${b})`;
      const textColor=pct>0.4?'#fff':'var(--text)';
      return `<div style="background:${bg};border-radius:8px;padding:8px 6px;text-align:center;color:${textColor};font-size:11px;font-weight:700">
        <div style="font-size:16px">${FLAGS[c]||'🏳️'}</div>
        <div>${c}</div>
        <div style="font-size:13px;margin-top:2px">${d.unique}</div>
      </div>`;
    }).join('');
    return `<div style="grid-column:1/-1">
      <div style="font-size:11px;color:var(--muted);font-weight:700;margin-bottom:6px;text-transform:uppercase;letter-spacing:1px">Grupo ${g}</div>
      <div class="heatmap-grid" style="gap:6px;margin-bottom:14px">${cards}</div>
    </div>`;
  }).join('');
}

function renderEvolution(){
  const canvas=document.getElementById('chart-evolution');
  if(!canvas)return;
  if(!window.Chart){
    const p=canvas.parentElement.querySelector('p');
    if(p)p.textContent='⚠️ Gráfico indisponível — recarregue a página.';
    return;
  }
  if(chartEvol){chartEvol.destroy();chartEvol=null;}
  if(!history.length){canvas.parentElement.querySelector('p').textContent='Nenhuma transação registrada ainda.';return;}
  const daily={};
  history.slice().reverse().forEach(h=>{
    const day=h.ts.split(' ')[0];
    if(!daily[day])daily[day]={in:0,out:0};
    if(h.type==='add')daily[day].in+=h.count;
    else daily[day].out+=h.count;
  });
  const labels=Object.keys(daily).sort();
  const ins=labels.map(d=>daily[d].in);
  const outs=labels.map(d=>daily[d].out);
  chartEvol=new Chart(canvas,{
    type:'bar',
    data:{labels,datasets:[
      {label:'Entradas',data:ins,backgroundColor:'rgba(10,124,78,.75)',borderRadius:4},
      {label:'Saídas',data:outs,backgroundColor:'rgba(200,16,46,.65)',borderRadius:4}
    ]},
    options:{responsive:true,plugins:{legend:{labels:{color:'var(--text)'},position:'top'}},
      scales:{x:{ticks:{color:'var(--muted)'},grid:{color:'rgba(128,128,128,.1)'}},y:{ticks:{color:'var(--muted)'},grid:{color:'rgba(128,128,128,.1)'}}}}
  });
}

function renderPessoas(){
  const el=document.getElementById('chart-pessoas');if(!el)return;
  if(!history.length){el.innerHTML='<p style="color:var(--muted);font-size:13px">Nenhuma transação registrada ainda.</p>';return;}
  const pessoaMap={};
  history.forEach(h=>{
    const p=h.person||'—';
    if(!pessoaMap[p])pessoaMap[p]={total:0,vendas:0,trocas:0,compras:0,ultima:h.ts};
    pessoaMap[p].total+=h.count;
    const t=(h.txType||'').toLowerCase();
    if(t==='venda')pessoaMap[p].vendas+=h.count;
    else if(t==='troca')pessoaMap[p].trocas+=h.count;
    else if(t==='compra')pessoaMap[p].compras+=h.count;
  });
  const sorted=Object.entries(pessoaMap).sort((a,b)=>b[1].total-a[1].total);
  const max=sorted[0]?.[1]?.total||1;
  el.innerHTML=`<table style="width:100%;border-collapse:collapse;font-size:13px">
    <thead><tr style="background:linear-gradient(90deg,var(--copa-blue),#001f6b)">
      <th style="padding:10px 12px;text-align:left;color:rgba(255,255,255,.75);font-family:Barlow Condensed,sans-serif;font-size:11px;text-transform:uppercase;letter-spacing:1px">#</th>
      <th style="padding:10px 12px;text-align:left;color:rgba(255,255,255,.75);font-family:Barlow Condensed,sans-serif;font-size:11px;text-transform:uppercase;letter-spacing:1px">Pessoa</th>
      <th style="padding:10px 12px;text-align:right;color:rgba(255,255,255,.75);font-family:Barlow Condensed,sans-serif;font-size:11px;text-transform:uppercase;letter-spacing:1px">Total</th>
      <th style="padding:10px 12px;text-align:right;color:rgba(255,255,255,.75);font-family:Barlow Condensed,sans-serif;font-size:11px;text-transform:uppercase;letter-spacing:1px">Vendas</th>
      <th style="padding:10px 12px;text-align:right;color:rgba(255,255,255,.75);font-family:Barlow Condensed,sans-serif;font-size:11px;text-transform:uppercase;letter-spacing:1px">Trocas</th>
      <th style="padding:10px 12px;text-align:right;color:rgba(255,255,255,.75);font-family:Barlow Condensed,sans-serif;font-size:11px;text-transform:uppercase;letter-spacing:1px">Última</th>
    </tr></thead>
    <tbody>
    ${sorted.map(([p,d],i)=>{
      const pct=Math.round((d.total/max)*100);
      const medal=i===0?'🥇':i===1?'🥈':i===2?'🥉':i+1;
      return `<tr style="border-top:1px solid var(--border)">
        <td style="padding:9px 12px;color:var(--muted)">${medal}</td>
        <td style="padding:9px 12px;font-weight:600">${p}</td>
        <td style="padding:9px 12px;text-align:right;font-weight:700;color:var(--copa-blue)">${d.total}</td>
        <td style="padding:9px 12px;text-align:right;color:var(--green)">${d.vendas||0}</td>
        <td style="padding:9px 12px;text-align:right;color:var(--copa-gold)">${d.trocas||0}</td>
        <td style="padding:9px 12px;text-align:right;color:var(--muted);font-size:11px">${d.ultima}</td>
      </tr>`;
    }).join('')}
    </tbody>
  </table>`;
}

// ── EXPORT XLSX ───────────────────────────────────
function exportarHistoricoXLSX(){
  if(!history.length){alert('Nenhuma transação para exportar.');return;}
  if(!window.XLSX){alert('Biblioteca XLSX não carregada ainda. Aguarde e tente novamente.');return;}
  const rows=history.map(h=>({
    'Data/Hora':h.ts,
    'Ação':h.type==='add'?'Entrou':'Saiu',
    'Tipo':h.txType||'—',
    'Pessoa':h.person||'—',
    'Figurinhas':h.codes.join(', '),
    'Quantidade':h.count
  }));
  const ws=XLSX.utils.json_to_sheet(rows);
  const wb=XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, ws, 'Histórico');
  const cols=[{wch:18},{wch:10},{wch:10},{wch:20},{wch:60},{wch:10}];
  ws['!cols']=cols;
  XLSX.writeFile(wb,'historico_figurinhas_copa2026.xlsx');
}

// ── WISH LIST — LISTA DE FALTANTES ────────────────
const CODE_TO_NAME_PT = {
  MEX:'México',RSA:'África do Sul',KOR:'Coreia do Sul',CZE:'República Tcheca',
  CAN:'Canadá',BIH:'Bósnia e Herzegovina',QAT:'Catar',SUI:'Suíça',
  BRA:'Brasil',MAR:'Marrocos',HAI:'Haiti',SCO:'Escócia',
  USA:'Estados Unidos',PAR:'Paraguai',AUS:'Austrália',TUR:'Turquia',
  GER:'Alemanha',CUW:'Curaçao',CIV:'Costa do Marfim',ECU:'Equador',
  NED:'Holanda',JPN:'Japão',SWE:'Suécia',TUN:'Tunísia',
  BEL:'Bélgica',EGY:'Egito',IRN:'Irã',NZL:'Nova Zelândia',
  ESP:'Espanha',CPV:'Cabo Verde',KSA:'Arábia Saudita',URU:'Uruguai',
  FRA:'França',SEN:'Senegal',IRQ:'Iraque',NOR:'Noruega',
  ARG:'Argentina',ALG:'Argélia',AUT:'Áustria',JOR:'Jordânia',
  POR:'Portugal',COD:'Congo RD',UZB:'Uzbequistão',COL:'Colômbia',
  ENG:'Inglaterra',CRO:'Croácia',GHA:'Gana',PAN:'Panamá',FWC:'FWC ⭐'
};

const TOTAL_PER_TEAM = 20;
let wishData = [];

function gerarListaFaltantes() {
  const qty = Math.max(1, parseInt(document.getElementById('wish-qty').value) || 50);
  const by = computeStats();
  const teams = ALL_COUNTRIES;

  const teamMissing = [];
  for (const code of teams) {
    const owned = by[code] ? by[code].unique : 0;
    const missing = [];
    const start = code === 'FWC' ? 0 : 1;
    const end   = code === 'FWC' ? 19 : TOTAL_PER_TEAM;
    for (let n = start; n <= end; n++) {
      const key = code + n;
      if (!stock[key] || stock[key] <= 0) missing.push(n);
    }
    if (missing.length > 0) {
      teamMissing.push({ code, name: CODE_TO_NAME_PT[code]||code, owned, missing });
    }
  }

  teamMissing.sort((a,b) => a.owned - b.owned || a.name.localeCompare(b.name));

  let remaining = qty;
  wishData = [];
  for (const team of teamMissing) {
    if (remaining <= 0) break;
    const slice = team.missing.slice(0, remaining);
    wishData.push({ ...team, slice });
    remaining -= slice.length;
  }

  const box = document.getElementById('wish-result');
  const total = wishData.reduce((s,t) => s+t.slice.length, 0);

  if (!wishData.length) {
    box.innerHTML = '<div class="wish-empty">🎉 Você tem todas as figurinhas!</div>';
  } else {
    box.innerHTML = wishData.map(t => {
      const badgeCls = t.owned <= 3 ? 'low' : '';
      const codes = t.slice.map(n => `<span class="wish-chip">${t.code}${n}</span>`).join('');
      return `<div class="wish-team-block">
        <div class="wish-team-header">
          <span class="wish-team-name">${FLAGS[t.code]||''} ${t.name}</span>
          <span class="wish-team-badge ${badgeCls}">${t.owned}/${TOTAL_PER_TEAM}</span>
        </div>
        <div class="wish-chips">${codes}</div>
      </div>`;
    }).join('<hr style="border:none;border-top:1px solid var(--border);margin:12px 0">');
  }

  document.getElementById('wish-summary').textContent =
    `${total} figurinhas faltantes · ${wishData.length} seleções · limite: ${qty}`;
  box.style.display = 'block';
  document.getElementById('btn-wish-copy').style.display = wishData.length ? 'flex' : 'none';
}

function limparListaFaltantes() {
  wishData = [];
  document.getElementById('wish-result').style.display = 'none';
  document.getElementById('btn-wish-copy').style.display = 'none';
  document.getElementById('wish-summary').textContent = '';
  document.getElementById('wish-qty').value = '50';
}

function copiarListaFaltantes() {
  if (!wishData.length) return;
  const lines = [];
  lines.push('Lista de figurinhas faltantes em meu acervo por ordem de prioridade das seleções com menos figurinhas distintas:');
  lines.push('');
  wishData.forEach(t => {
    lines.push(`${t.name} (${t.owned}/${TOTAL_PER_TEAM})`);
    lines.push(t.slice.map(n => t.code+n).join(', '));
    lines.push('');
  });
  lines.push('─────────────────────');
  lines.push('Gerado por Lucas Nascimento | Controle de Figurinhas Copa 2026');

  const txt = lines.join('\n');
  navigator.clipboard.writeText(txt)
    .then(() => {
      const b = document.getElementById('btn-wish-copy');
      const orig = b.textContent;
      b.textContent = '✅ Lista copiada!';
      setTimeout(() => b.textContent = orig, 2500);
    })
    .catch(() => prompt('Copie a lista:', txt));
}

// ── SOCIETY ───────────────────────────────────────
const PARTNERS     = ['Lucas','Rafa','Maylson'];
const ALL_ENTITIES = ['Lucas','Rafa','Maylson','Estoque'];
const SOCIETY_START_DATE = '05/06/2026';
let society = null;

function parseBRDate(ts) {
  const m = ts ? ts.match(/(\d{2})\/(\d{2})\/(\d{4})/) : null;
  if (!m) return new Date(0);
  return new Date(parseInt(m[3]), parseInt(m[2])-1, parseInt(m[1]));
}
const SOCIETY_CUTOFF = parseBRDate(SOCIETY_START_DATE);

function stickerPrice(code) {
  const m = code.match(/^([A-Z]+)(\d+)$/);
  if(!m) return 1.50;
  const [,country, numStr] = m;
  return (country==='FWC' || parseInt(numStr)===1) ? 3.00 : 1.50;
}

function initSociety() {
  society = { startDate: SOCIETY_START_DATE, rotation: 0,
    partnerStock: { Lucas:{}, Rafa:{}, Maylson:{}, Estoque:{} },
    partners: {
      Lucas:   { added:0, sold:0, traded:0, soldValue:0 },
      Rafa:    { added:0, sold:0, traded:0, soldValue:0 },
      Maylson: { added:0, sold:0, traded:0, soldValue:0 },
      Estoque: { added:0, sold:0, traded:0, soldValue:0 }
    }
  };
}

function resetAndReplaySociety() {
  if(!society) initSociety();

  let rot = society.rotation = 0;
  const ps     = { Lucas:{}, Rafa:{}, Maylson:{}, Estoque:{} };
  const added  = { Lucas:0,  Rafa:0,  Maylson:0,  Estoque:0 };
  const sold   = { Lucas:0,  Rafa:0,  Maylson:0,  Estoque:0 };
  const traded = { Lucas:0,  Rafa:0,  Maylson:0,  Estoque:0 };
  const sv     = { Lucas:0,  Rafa:0,  Maylson:0,  Estoque:0 };

  const relevant = history
    .filter(h => parseBRDate(h.ts||'') >= SOCIETY_CUTOFF)
    .slice().reverse();

  relevant.forEach(h => {
    const txType = h.txType || '—';

    if(h.type === 'add') {
      let target = 'Lucas';
      if(txType === 'Troca') {
        target = 'Estoque';
      } else if(h.person && h.person.toUpperCase().startsWith('S_')) {
        const raw = h.person.slice(2).trim();
        const match = ALL_ENTITIES.find(p => p.toLowerCase() === raw.toLowerCase());
        if(match) target = match;
      }
      (h.codes||[]).forEach(code => {
        ps[target][code] = (ps[target][code] || 0) + 1;
        added[target]++;
      });
    }

    else if(h.type === 'remove') {
      const isVenda  = (txType === 'Venda');
      const isTroca  = (txType === 'Troca');
      const isAjuste = (txType === 'Atualização' || txType === 'Atualizacao');

      (h.codes||[]).forEach(code => {
        const price = stickerPrice(code);

        let done = false;
        for(let i = 0; i < ALL_ENTITIES.length; i++) {
          const idx    = (rot + i) % ALL_ENTITIES.length;
          const entity = ALL_ENTITIES[idx];
          if((ps[entity][code] || 0) > 0) {
            ps[entity][code]--;
            if(ps[entity][code] === 0) delete ps[entity][code];

            if(isVenda) {
              sold[entity]++;
              sv[entity] += price;
              rot = (idx + 1) % ALL_ENTITIES.length;
            } else if(isTroca) {
              traded[entity]++;
            } else if(isAjuste) {
              if(added[entity] > 0) added[entity]--;
            } else {
              sold[entity]++;
              sv[entity] += price;
              rot = (idx + 1) % ALL_ENTITIES.length;
            }
            done = true; break;
          }
        }
        if(!done && isVenda)  { sold.Lucas++;  sv.Lucas += price; }
        else if(!done && isTroca)  { traded.Lucas++;  }
        else if(!done && isAjuste) { if(added.Lucas>0) added.Lucas--; }
      });
    }
  });

  const lucasCurrent = JSON.parse(JSON.stringify(stock));
  ['Rafa','Maylson','Estoque'].forEach(p => {
    Object.entries(ps[p]).forEach(([code,qty]) => {
      if(lucasCurrent[code]) { lucasCurrent[code] -= qty; if(lucasCurrent[code]<=0) delete lucasCurrent[code]; }
    });
  });
  Object.entries(ps.Lucas).forEach(([code,qty]) => {
    if(lucasCurrent[code]) { lucasCurrent[code] -= qty; if(lucasCurrent[code]<=0) delete lucasCurrent[code]; }
  });
  const lucasCurTotal = Object.values(lucasCurrent).reduce((s,v)=>s+v,0);
  const lucasFull = {...lucasCurrent};
  Object.entries(ps.Lucas).forEach(([code,qty]) => { lucasFull[code] = (lucasFull[code]||0)+qty; });
  const lucasAdded = lucasCurTotal + added.Lucas + sold.Lucas + traded.Lucas;

  society.rotation     = rot;
  society.partnerStock = { Lucas:lucasFull, Rafa:ps.Rafa, Maylson:ps.Maylson, Estoque:ps.Estoque };
  ALL_ENTITIES.forEach(p => {
    society.partners[p] = {
      added:   p==='Lucas' ? lucasAdded : added[p],
      sold:    sold[p],
      traded:  traded[p],
      soldValue: sv[p]
    };
  });
}

function processSocietyEntry() { /* no-op */ }

function renderSocietyModal() {
  if(!society) return;

  let totalRevenue=0, totalSold=0, totalTraded=0;
  ALL_ENTITIES.forEach(p => {
    totalRevenue += society.partners[p].soldValue;
    totalSold    += society.partners[p].sold;
    totalTraded  += society.partners[p].traded;
  });
  const parte = totalRevenue / 3;

  const rotPartner = ALL_ENTITIES[society.rotation % ALL_ENTITIES.length];
  const COLORS = {Lucas:'var(--copa-blue)', Rafa:'var(--copa-gold)', Maylson:'var(--green)', Estoque:'#9333ea'};
  const rotCircle = ALL_ENTITIES.map(p => {
    const active=p===rotPartner, col=COLORS[p];
    return `<span style="font-weight:${active?700:400};color:${active?col:'var(--muted)'};
      ${active?`background:${col}22;padding:2px 8px;border-radius:6px;border:1.5px solid ${col}`:''}">${p}</span>`;
  }).join(' <span style="color:var(--muted)">→</span> ');

  document.getElementById('soc-rotation-info').innerHTML =
    `<div style="margin-bottom:6px"><strong>Próxima venda:</strong> ${rotCircle}</div>
     <span style="font-size:11px;color:var(--muted)">Rodízio avança só em Vendas. Trocas e Ajustes não avançam.</span>`;

  document.getElementById('soc-tbody').innerHTML = ALL_ENTITIES.map(p => {
    const d = society.partners[p];
    const isEstoque = p==='Estoque';
    const emEstoque = Object.values(society.partnerStock[p]||{}).reduce((s,v)=>s+v, 0);
    const parteDisplay = isEstoque
      ? '<span style="color:var(--muted);font-size:11px">—</span>'
      : parte.toLocaleString('pt-BR',{style:'currency',currency:'BRL'});
    return `<tr${isEstoque?' style="border-top:2px dashed var(--border)"':''}>
      <td><span class="soc-partner-name" style="color:${COLORS[p]}">${isEstoque?'📦':'👤'} ${p}
        ${isEstoque?'<span style="font-size:10px;color:var(--muted)"> (trocas)</span>':''}</span></td>
      <td class="right soc-stat-added">${d.added}</td>
      <td class="right" style="color:#e07b39;font-weight:600">${d.traded}</td>
      <td class="right soc-stat-sold">${d.sold}</td>
      <td class="right soc-stat-stock">${emEstoque}</td>
      <td class="right soc-stat-value">${d.soldValue.toLocaleString('pt-BR',{style:'currency',currency:'BRL'})}</td>
      <td class="right soc-stat-parte">${parteDisplay}</td>
    </tr>`;
  }).join('');

  const totalStock = ALL_ENTITIES.reduce((s,p)=>
    s + Object.values(society.partnerStock[p]||{}).reduce((a,v)=>a+v,0), 0);
  document.getElementById('soc-summary').innerHTML = `
    <div class="soc-summary-row"><span>Total em estoque calculado</span><span style="font-weight:600;color:var(--copa-blue)">${totalStock}</span></div>
    <div class="soc-summary-row"><span>Total figurinhas trocadas</span><span style="font-weight:600;color:#e07b39">${totalTraded}</span></div>
    <div class="soc-summary-row"><span>Total figurinhas vendidas</span><span style="font-weight:600;color:var(--copa-red)">${totalSold}</span></div>
    <div class="soc-summary-row"><span>Receita total de vendas</span><span style="font-weight:600">${totalRevenue.toLocaleString('pt-BR',{style:'currency',currency:'BRL'})}</span></div>
    <div class="soc-summary-row"><span>💰 Parte de cada sócio (1/3)</span><span class="soc-stat-parte">${parte.toLocaleString('pt-BR',{style:'currency',currency:'BRL'})}</span></div>`;
}

function pedirSenhaSociedade() {
  pwdAction='openSociety'; pwdBuffer=''; atualizarDots();
  document.getElementById('pwd-overlay').classList.add('active');
}
function fecharSociedade() { document.getElementById('soc-overlay').classList.remove('active'); }
function abrirSociedade()  { renderSocietyModal(); document.getElementById('soc-overlay').classList.add('active'); }

function setPage(page) {
  document.querySelectorAll('.page').forEach(p => p.classList.remove('active'));
  document.querySelectorAll('.nav-tab').forEach(t => t.classList.remove('active'));
  document.getElementById('page-' + page).classList.add('active');
  document.getElementById('tab-' + page).classList.add('active');
  window.scrollTo({top: 0, behavior: 'smooth'});
  if(page==='gestao'){const by=computeStats();renderCoverage(by);renderHeatmap(by);renderEvolution();renderPessoas();}
}

loadTheme();initFirebase();
