export type Difficulty = 'mudah' | 'sedang' | 'sulit';
export const regions = [
  { id:'kampus', name:'Kampus', icon:'🎓', subtitle:'Gerbang ilmu', color:'#087f70', tint:'#e4f6eb', badge:'Penakluk Kampus', levels:['Gerbang kampus','Di dalam kelas','Peralatan belajar','Jelajah perpustakaan','Ujian sang penjelajah'] },
  { id:'keluarga', name:'Keluarga', icon:'🏡', subtitle:'Hangatnya rumah', color:'#b86a32', tint:'#fff0d9', badge:'Penakluk Keluarga', levels:['Salam di rumah','Kenali keluarga','Ruangan rumah','Kegiatan keluarga','Pesta keluarga'] },
  { id:'pasar', name:'Pasar', icon:'🧺', subtitle:'Ramai dan berwarna', color:'#bb633e', tint:'#ffeae1', badge:'Penakluk Pasar', levels:['Pintu pasar','Buah dan makanan','Belanja bersama','Tawar-menawar','Raja pasar'] },
  { id:'perjalanan', name:'Perjalanan', icon:'🧭', subtitle:'Dunia menantimu', color:'#427bad', tint:'#e7f0fa', badge:'Penakluk Perjalanan', levels:['Siap berangkat','Kendaraan','Tanya arah','Di perjalanan','Puncak petualangan'] },
] as const;
export type RegionId = typeof regions[number]['id'];
export type Word = {id:string; region:RegionId; arabic:string; meaning:string; difficulty:Difficulty; icon:string};
type Entry = [string,string,Difficulty,string];
const entries: Record<RegionId,Entry[]> = {
 kampus:[['كِتَابٌ','Buku','mudah','📘'],['قَلَمٌ','Pena','mudah','✏️'],['فَصْلٌ','Ruang kelas','mudah','🏫'],['طَالِبٌ','Mahasiswa laki-laki','mudah','🧑‍🎓'],['مُعَلِّمٌ','Guru laki-laki','mudah','🧑‍🏫'],['كُرْسِيٌّ','Kursi','mudah','🪑'],['مَكْتَبَةٌ','Perpustakaan','sedang','📚'],['سَبُّورَةٌ','Papan tulis','sedang','📝'],['حَقِيبَةٌ','Tas','sedang','🎒'],['جَامِعَةٌ','Universitas','sedang','🏛️'],['مُحَاضَرَةٌ','Perkuliahan','sedang','🎓'],['وَاجِبٌ','Tugas','sedang','📄'],['اِمْتِحَانٌ','Ujian','sulit','📋'],['مُعْجَمٌ','Kamus','sulit','📖'],['بَحْثٌ','Penelitian','sulit','🔎'],['تَخَصُّصٌ','Bidang studi','sulit','🎯']],
 keluarga:[['أَبٌ','Ayah','mudah','👨'],['أُمٌّ','Ibu','mudah','👩'],['أَخٌ','Saudara laki-laki','mudah','👦'],['أُخْتٌ','Saudara perempuan','mudah','👧'],['بَيْتٌ','Rumah','mudah','🏠'],['بَابٌ','Pintu','mudah','🚪'],['جَدٌّ','Kakek','sedang','👴'],['جَدَّةٌ','Nenek','sedang','👵'],['مَطْبَخٌ','Dapur','sedang','🍳'],['غُرْفَةٌ','Kamar','sedang','🛏️'],['نَافِذَةٌ','Jendela','sedang','🪟'],['حَدِيقَةٌ','Kebun','sedang','🌱'],['عَمٌّ','Paman dari pihak ayah','sulit','👨'],['خَالٌ','Paman dari pihak ibu','sulit','👨'],['قَرِيبٌ','Kerabat','sulit','🤝'],['مَسْؤُولِيَّةٌ','Tanggung jawab','sulit','🤲']],
 pasar:[['سُوقٌ','Pasar','mudah','🧺'],['خُبْزٌ','Roti','mudah','🍞'],['مَاءٌ','Air','mudah','💧'],['تُفَّاحَةٌ','Apel','mudah','🍎'],['مَوْزٌ','Pisang','mudah','🍌'],['أَرُزٌّ','Beras','mudah','🍚'],['ثَمَنٌ','Harga','sedang','🏷️'],['بَائِعٌ','Penjual laki-laki','sedang','🧑‍🌾'],['زَبُونٌ','Pelanggan','sedang','🛒'],['خُضْرَوَاتٌ','Sayuran','sedang','🥬'],['فَوَاكِهُ','Buah-buahan','sedang','🍇'],['مِيزَانٌ','Timbangan','sedang','⚖️'],['فَاتُورَةٌ','Tagihan','sulit','🧾'],['تَخْفِيضٌ','Potongan harga','sulit','🏷️'],['بِضَاعَةٌ','Barang dagangan','sulit','📦'],['مُسَاوَمَةٌ','Tawar-menawar','sulit','🤝']],
 perjalanan:[['سَيَّارَةٌ','Mobil','mudah','🚗'],['حَافِلَةٌ','Bus','mudah','🚌'],['قِطَارٌ','Kereta','mudah','🚆'],['طَائِرَةٌ','Pesawat','mudah','✈️'],['طَرِيقٌ','Jalan','mudah','🛣️'],['خَرِيطَةٌ','Peta','mudah','🗺️'],['مَحَطَّةٌ','Stasiun','sedang','🚉'],['مَطَارٌ','Bandara','sedang','🛫'],['تَذْكِرَةٌ','Tiket','sedang','🎫'],['فُنْدُقٌ','Hotel','sedang','🏨'],['يَمِينٌ','Kanan','sedang','➡️'],['يَسَارٌ','Kiri','sedang','⬅️'],['وِجْهَةٌ','Tujuan perjalanan','sulit','📍'],['جَوَازُ السَّفَرِ','Paspor','sulit','📕'],['مَغَادَرَةٌ','Keberangkatan','sulit','🛫'],['اِسْتِكْشَافٌ','Penjelajahan','sulit','🧭']]
};
export const words:Word[] = regions.flatMap(r => entries[r.id].map(([arabic,meaning,difficulty,icon],i)=>({id:`${r.id}-${i+1}`,region:r.id,arabic,meaning,difficulty,icon})));
export const sentences = [
 {region:'kampus',arabic:'أَنَا طَالِبٌ فِي الْجَامِعَةِ.',meaning:'Saya mahasiswa di universitas.',grammar:'أَنَا adalah mubtada, طَالِبٌ adalah khabar.'},
 {region:'kampus',arabic:'أَقْرَأُ كِتَابًا فِي الْمَكْتَبَةِ.',meaning:'Saya membaca buku di perpustakaan.',grammar:'كِتَابًا adalah maf‘ul bih yang manshub.'},
 {region:'kampus',arabic:'الْقَلَمُ عَلَى الْمَكْتَبِ.',meaning:'Pena ada di atas meja.',grammar:'عَلَى adalah huruf jar.'},
 {region:'kampus',arabic:'يَكْتُبُ الْمُعَلِّمُ عَلَى السَّبُّورَةِ.',meaning:'Guru menulis di papan tulis.',grammar:'الْمُعَلِّمُ adalah fa‘il yang marfu‘.'},
 {region:'keluarga',arabic:'هَذَا بَيْتُ أُسْرَتِي.',meaning:'Ini rumah keluarga saya.',grammar:'بَيْتُ أُسْرَتِي adalah susunan idhafah.'},
 {region:'keluarga',arabic:'أُمِّي فِي الْمَطْبَخِ.',meaning:'Ibu saya berada di dapur.',grammar:'الْمَطْبَخِ majrur setelah فِي.'},
 {region:'keluarga',arabic:'أُحِبُّ أَبِي وَأُمِّي.',meaning:'Saya menyayangi ayah dan ibu saya.',grammar:'وَ menghubungkan dua kata yang setara.'},
 {region:'keluarga',arabic:'يَلْعَبُ أَخِي فِي الْحَدِيقَةِ.',meaning:'Saudara laki-laki saya bermain di kebun.',grammar:'يَلْعَبُ adalah fi‘il mudhari‘.'},
 {region:'pasar',arabic:'أَشْتَرِي خُبْزًا مِنَ السُّوقِ.',meaning:'Saya membeli roti dari pasar.',grammar:'خُبْزًا adalah maf‘ul bih.'},
 {region:'pasar',arabic:'كَمْ ثَمَنُ التُّفَّاحَةِ؟',meaning:'Berapa harga apel ini?',grammar:'كَمْ adalah kata tanya jumlah.'},
 {region:'pasar',arabic:'يَبِيعُ الْبَائِعُ الْخُضْرَوَاتِ.',meaning:'Penjual menjual sayuran.',grammar:'الْخُضْرَوَاتِ manshub dengan kasrah karena jamak muannats salim.'},
 {region:'pasar',arabic:'أُرِيدُ كِيلُوغْرَامًا مِنَ الْمَوْزِ.',meaning:'Saya ingin satu kilogram pisang.',grammar:'مِنَ الْمَوْزِ merupakan susunan jar dan majrur.'},
 {region:'perjalanan',arabic:'أَذْهَبُ إِلَى الْمَطَارِ.',meaning:'Saya pergi ke bandara.',grammar:'إِلَى adalah huruf jar yang menunjukkan tujuan.'},
 {region:'perjalanan',arabic:'أَيْنَ مَحَطَّةُ الْقِطَارِ؟',meaning:'Di mana stasiun kereta?',grammar:'أَيْنَ adalah kata tanya tempat.'},
 {region:'perjalanan',arabic:'أَسْتَقِلُّ الْحَافِلَةَ إِلَى الْمَدِينَةِ.',meaning:'Saya naik bus ke kota.',grammar:'الْحَافِلَةَ adalah maf‘ul bih manshub.'},
 {region:'perjalanan',arabic:'الْفُنْدُقُ عَلَى الْيَمِينِ.',meaning:'Hotel berada di sebelah kanan.',grammar:'عَلَى الْيَمِينِ adalah jar dan majrur.'},
] as const;
