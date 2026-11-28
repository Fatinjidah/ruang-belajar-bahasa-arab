import type { Difficulty, RegionId } from './data.ts';
export type Scenario={id:string;region:RegionId;difficulty:Difficulty;title:string;instruction:string;arabic:string;meaning:string};
const entries: [RegionId,Difficulty,string,string,string,string][]=[
['kampus','mudah','Berkenalan di kelas','Sebutkan nama dan asalmu.','اِسْمِي أَحْمَدُ، وَأَنَا مِنْ إِنْدُونِيسِيَا.','Nama saya Ahmad, dan saya dari Indonesia.'],
['kampus','sedang','Mencari perpustakaan','Tanyakan lokasi perpustakaan kepada teman.','عَفْوًا، أَيْنَ مَكْتَبَةُ الْجَامِعَةِ؟','Permisi, di mana perpustakaan universitas?'],
['kampus','sulit','Meminjam buku','Jelaskan buku yang ingin kamu pinjam dan alasannya.','أُرِيدُ أَنْ أَسْتَعِيرَ هَذَا الْكِتَابَ لِأَنَّنِي أَدْرُسُ اللُّغَةَ الْعَرَبِيَّةَ.','Saya ingin meminjam buku ini karena saya belajar bahasa Arab.'],
['keluarga','mudah','Kenalkan keluarga','Perkenalkan salah satu anggota keluargamu.','هَذَا أَبِي، وَهَذِهِ أُمِّي.','Ini ayah saya, dan ini ibu saya.'],
['keluarga','sedang','Kegiatan di rumah','Ceritakan kegiatan keluargamu pada pagi hari.','تُعِدُّ أُمِّي الْفَطُورَ، وَأُسَاعِدُهَا فِي الْمَطْبَخِ.','Ibu saya menyiapkan sarapan, dan saya membantunya di dapur.'],
['keluarga','sulit','Rencana akhir pekan','Ceritakan rencana keluarga dan alasan memilihnya.','سَنَذْهَبُ إِلَى بَيْتِ جَدِّي يَوْمَ الْأَحَدِ لِأَنَّنَا نُرِيدُ أَنْ نَزُورَهُ.','Kami akan pergi ke rumah kakek pada hari Minggu karena ingin mengunjunginya.'],
['pasar','mudah','Membeli apel','Tanyakan harga buah kepada penjual.','كَمْ ثَمَنُ هَذِهِ التُّفَّاحَةِ؟','Berapa harga apel ini?'],
['pasar','sedang','Berbelanja buah','Mintalah satu kilogram buah yang kamu inginkan.','أُرِيدُ كِيلُوغْرَامًا مِنَ الْمَوْزِ، مِنْ فَضْلِكَ.','Saya ingin satu kilogram pisang, tolong.'],
['pasar','sulit','Menawar harga','Mintalah potongan harga dengan sopan dan beri alasan.','هَلْ يُمْكِنُكَ أَنْ تُخَفِّضَ السِّعْرَ قَلِيلًا؟ سَأَشْتَرِي كَمِّيَّةً كَبِيرَةً.','Bisakah Anda menurunkan harga sedikit? Saya akan membeli dalam jumlah besar.'],
['perjalanan','mudah','Tanya arah','Tanyakan lokasi stasiun kereta.','أَيْنَ مَحَطَّةُ الْقِطَارِ؟','Di mana stasiun kereta?'],
['perjalanan','sedang','Membeli tiket','Mintalah tiket ke kota tujuan.','أُرِيدُ تَذْكِرَةً إِلَى الْمَدِينَةِ، مِنْ فَضْلِكَ.','Saya ingin tiket ke kota, tolong.'],
['perjalanan','sulit','Perjalanan tertunda','Jelaskan keterlambatan dan tanyakan keberangkatan berikutnya.','لَقَدْ تَأَخَّرَ الْقِطَارُ. مَتَى سَيَنْطَلِقُ الْقِطَارُ التَّالِي؟','Kereta telah terlambat. Kapan kereta berikutnya akan berangkat?']];
export const scenarios:Scenario[]=entries.map(([region,difficulty,title,instruction,arabic,meaning])=>({id:`${region}-${difficulty}`,region,difficulty,title,instruction,arabic,meaning}));
export const speakingSettings={mudah:{seconds:20,xp:20},sedang:{seconds:40,xp:30},sulit:{seconds:60,xp:40}} as const;
export const scenarioFor=(region:RegionId,difficulty:Difficulty)=>scenarios.find(s=>s.region===region&&s.difficulty===difficulty)!;
export type Recording={id:string;scenarioId:string;createdAt:string;seconds:number;audio:Blob;comment?:string};
const DB='rba-hud-recordings-v1';
function openDB():Promise<IDBDatabase>{return new Promise((resolve,reject)=>{const req=indexedDB.open(DB,1);req.onupgradeneeded=()=>req.result.createObjectStore('recordings',{keyPath:'id'});req.onsuccess=()=>resolve(req.result);req.onerror=()=>reject(req.error);req.onblocked=()=>reject(new Error('Penyimpanan terkunci'));});}
async function transaction<T>(mode:IDBTransactionMode,action:(s:IDBObjectStore)=>IDBRequest<T>):Promise<T>{const db=await openDB();try{return await new Promise<T>((resolve,reject)=>{const tx=db.transaction('recordings',mode);const req=action(tx.objectStore('recordings'));tx.oncomplete=()=>resolve(req.result);tx.onerror=()=>reject(tx.error);tx.onabort=()=>reject(tx.error);});}finally{db.close();}}
export const saveRecording=(r:Recording)=>transaction('readwrite',s=>s.add(r));
export const listRecordings=async()=> (await transaction<Recording[]>('readonly',s=>s.getAll())).sort((a,b)=>b.createdAt.localeCompare(a.createdAt));
export const deleteRecording=(id:string)=>transaction('readwrite',s=>s.delete(id));
