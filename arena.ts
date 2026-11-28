import { sentences, words } from './data.ts';
import type { Difficulty, RegionId, Word } from './data.ts';
import { shuffle } from './game.ts';
export type ArenaKind='sentence'|'memory'|'flash';
export const arenas={sentence:{name:'Susun Kalimat',icon:'🧩',desc:'Rangkai kata dari kanan ke kiri.'},memory:{name:'Cocokkan Kartu',icon:'🃏',desc:'Ingat posisi dan temukan pasangan.'},flash:{name:'Kilat Kata',icon:'⚡',desc:'Benar atau salah dalam 60 detik.'}} as const;
export const arenaSettings={mudah:{sentence:35,pairs:4,memory:90,xp:10},sedang:{sentence:25,pairs:6,memory:75,xp:15},sulit:{sentence:18,pairs:8,memory:60,xp:20}} as const;
export type Token={id:number;text:string};
export function sentenceTokens(arabic:string,d:Difficulty):Token[]{const parts=arabic.replace(/[.؟]$/,'').split(' ');const grouped=d==='mudah'&&parts.length>=4?[...parts.slice(0,-2),parts.slice(-2).join(' ')]:parts;return grouped.map((text,id)=>({id,text}));}
export function sentenceSet(region:RegionId,d:Difficulty){return shuffle(sentences.filter(s=>s.region===region)).map(s=>({ ...s,tokens:sentenceTokens(s.arabic,d)}));}
export function scrambleTokens(tokens:Token[]){const mixed=shuffle(tokens);return mixed.every((t,i)=>t.id===i)&&mixed.length>1?[...mixed.slice(1),mixed[0]]:mixed;}
export type MemoryCard={id:string;word:Word;side:'arabic'|'meaning'};
export function memoryDeck(region:RegionId,d:Difficulty):MemoryCard[]{const pool=words.filter(w=>w.region===region);const allowed=d==='mudah'?pool.filter(w=>w.difficulty==='mudah'):d==='sedang'?pool.filter(w=>w.difficulty!=='sulit'):pool;return shuffle(shuffle(allowed).slice(0,arenaSettings[d].pairs).flatMap(word=>(['arabic','meaning'] as const).map(side=>({id:`${word.id}-${side}`,word,side}))));}
export type FlashQuestion={word:Word;meaning:string;truth:boolean};
export function flashQuestion(region:RegionId,d:Difficulty,previous?:string):FlashQuestion{const all=words.filter(w=>w.region===region);const pool=all.filter(w=>w.id!==previous&&(d==='mudah'?w.difficulty==='mudah':d==='sedang'?w.difficulty!=='sulit':true));const word=shuffle(pool)[0];const truth=Math.random()<.5;const wrong=shuffle((d==='mudah'?words:all).filter(w=>w.meaning!==word.meaning))[0];return {word,meaning:truth?word.meaning:wrong.meaning,truth};}
