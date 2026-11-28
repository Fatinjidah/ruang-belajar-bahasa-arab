import { awardBadges, normalizeBadges } from './badges.ts';
import type { BadgeId } from './badges.ts';
import { emptyDaily, normalizeDaily } from './daily.ts';
import type { Daily } from './daily.ts';
import { words } from './data.ts';
import type { Difficulty, Word } from './data.ts';
export const SAVE_KEY = 'rba-hud-v1';
export const SETTINGS = { mudah:{seconds:25,xp:10,label:'Mudah'}, sedang:{seconds:18,xp:15,label:'Sedang'}, sulit:{seconds:12,xp:20,label:'Sulit'} } as const;
export type Progress={xp:number; completed:number[]; best:Record<number,number>; name:string; reducedMotion:boolean; daily:Daily;sound:boolean;vibration:boolean;recordingCount:number;badges:BadgeId[];attendanceXP:number};
export const initialProgress:Progress={xp:0,completed:[],best:{},name:'Penjelajah',reducedMotion:false,daily:emptyDaily,sound:true,vibration:true,recordingCount:0,badges:[],attendanceXP:0};
export function normalizeProgress(raw:unknown):Progress {
 if (!raw || typeof raw!=='object') return {...initialProgress};
 const r=raw as Partial<Progress>; const completed=Array.isArray(r.completed)?Array.from(new Set(r.completed.filter(n=>Number.isInteger(n)&&n>=1&&n<=20))).sort((a,b)=>a-b):[];
 const chain=completed.filter((n,i)=>n===i+1&&completed.slice(0,i).every((v,j)=>v===j+1));
 const best:Record<number,number>={}; if(r.best&&typeof r.best==='object') for(const [k,v] of Object.entries(r.best)) if(Number.isInteger(+k)&&+k>=1&&+k<=20&&typeof v==='number'&&Number.isFinite(v)) best[+k]=Math.min(6,Math.max(0,Math.floor(v)));
 return awardBadges({xp:typeof r.xp==='number'&&Number.isFinite(r.xp)?Math.min(Number.MAX_SAFE_INTEGER-1000,Math.max(0,Math.floor(r.xp))):0,completed:chain,best,name:typeof r.name==='string'&&r.name.trim()?r.name.trim().slice(0,32):'Penjelajah',reducedMotion:r.reducedMotion===true,daily:normalizeDaily(r.daily),sound:r.sound!==false,vibration:r.vibration!==false,recordingCount:typeof r.recordingCount==='number'&&Number.isFinite(r.recordingCount)?Math.max(0,Math.floor(r.recordingCount)):0,badges:normalizeBadges(r.badges),attendanceXP:typeof r.attendanceXP==='number'&&Number.isFinite(r.attendanceXP)?Math.max(0,Math.floor(r.attendanceXP)):0});
}
export const playerLevel=(xp:number)=>Math.floor(xp/100)+1;
export const titleFor=(xp:number)=>playerLevel(xp)>=15?'Maestro':playerLevel(xp)>=8?'Pendekar Kata':playerLevel(xp)>=3?'Penjelajah':'Pemula';
export const unlocked=(p:Progress,n:number)=>n>=1&&n<=20&&(n===1||p.completed.includes(n-1));
export const nextLevel=(p:Progress)=>Math.min(20,p.completed.length+1);
export function shuffle<T>(items:readonly T[],rng=Math.random):T[]{const out=[...items];for(let i=out.length-1;i>0;i--){const j=Math.floor(rng()*(i+1));[out[i],out[j]]=[out[j],out[i]];}return out;}
export type Question={word:Word;choices:string[]};
export function makeQuestions(level:number,difficulty:Difficulty,rng=Math.random):Question[]{
 const region=['kampus','keluarga','pasar','perjalanan'][Math.floor((level-1)/5)];
 const pool=words.filter(w=>w.region===region);
 const local=(level-1)%5;
 // Jumlah soal mudah, sedang, sulit bertambah sesuai lokasi di peta dan mode pemain.
 const mix:Record<Difficulty,number[][]>={mudah:[[6,0,0],[4,2,0],[3,3,0],[2,3,1],[2,2,2]],sedang:[[2,4,0],[1,4,1],[1,3,2],[0,4,2],[0,3,3]],sulit:[[0,3,3],[0,2,4],[0,2,4],[0,2,4],[0,2,4]]};
 const selected=shuffle((['mudah','sedang','sulit'] as const).flatMap((d,i)=>shuffle(pool.filter(w=>w.difficulty===d),rng).slice(0,mix[difficulty][local][i])),rng);
 return selected.map(word=>{const distractors=(difficulty==='mudah'?words:pool).filter(w=>w.meaning!==word.meaning);return {word,choices:shuffle([word.meaning,...Array.from(new Set(shuffle(distractors,rng).map(w=>w.meaning))).slice(0,3)],rng)};});
}
export type Round={level:number;difficulty:Difficulty;questions:Question[];index:number;hearts:number;correct:number;combo:number;earned:number;remaining:number;answer:string|null;phase:'question'|'feedback'|'result';lastXP:number;lastCorrect:boolean};
export function newRound(level:number,difficulty:Difficulty):Round{return {level,difficulty,questions:makeQuestions(level,difficulty),index:0,hearts:5,correct:0,combo:0,earned:0,remaining:SETTINGS[difficulty].seconds,answer:null,phase:'question',lastXP:0,lastCorrect:false};}
export function answerRound(r:Round,answer:string|null):Round{if(r.phase!=='question')return r;const right=answer===r.questions[r.index].word.meaning;const combo=right?r.combo+1:0;const lastXP=right?SETTINGS[r.difficulty].xp*Math.min(3,1+Math.floor((combo-1)/2)):0;return {...r,answer,phase:'feedback',lastCorrect:right,lastXP,combo,earned:r.earned+lastXP,correct:r.correct+Number(right),hearts:r.hearts-Number(!right)};}
export function advance(r:Round):Round{if(r.phase!=='feedback')return r;if(r.hearts===0||r.index===r.questions.length-1)return {...r,phase:'result'};return {...r,index:r.index+1,phase:'question',answer:null,lastXP:0,lastCorrect:false,remaining:SETTINGS[r.difficulty].seconds};}
export function passed(r:Round){return r.phase==='result'&&r.hearts>0&&r.correct>=4&&r.index===r.questions.length-1;}
export function finish(p:Progress,r:Round):Progress{if(r.phase!=='result')return p;return {...p,completed:passed(r)&&unlocked(p,r.level)?Array.from(new Set([...p.completed,r.level])).sort((a,b)=>a-b):p.completed,best:{...p.best,[r.level]:Math.max(p.best[r.level]??0,r.correct)}};}

export function reconcileAttendance(p:Progress,total:number):Progress{const next=Math.max(p.attendanceXP,Math.max(0,Math.floor(Number.isFinite(total)?total:0)));return awardBadges({...p,xp:p.xp+next-p.attendanceXP,attendanceXP:next});}
