import {words} from './data.ts';
import type {Difficulty} from './data.ts';
import {shuffle} from './game.ts';
export type Group={id:number;name:string;points:number;members:number};
export type Rank={id:string;name:string;group_id:number;points:number};
export type Session={id:string;title:string;group_id:number|null;starts_at:string;ends_at:string;location:string;material:string;attended:boolean};
export type DuelQuestion={wordId:string;arabic:string;choices:string[]};
export type Duel={id:string;week:string;difficulty:Difficulty;index:number;hearts:number;points:number;done:boolean;questions:DuelQuestion[];lastCorrect?:boolean;lastMeaning?:string;ranked?:boolean};
export type DemoDuel=Duel&{answers:string[]};
export const ASC_KEY='rba-hud-asc-v1';
export const groupName=(id:number)=>`Kelompok ${id}`;
export const weekKey=(now=new Date())=>{const parts=new Intl.DateTimeFormat('en-CA',{timeZone:'Asia/Jakarta',year:'numeric',month:'2-digit',day:'2-digit'}).formatToParts(now);const part=(n:string)=>Number(parts.find(p=>p.type===n)?.value);const d=new Date(Date.UTC(part('year'),part('month')-1,part('day')));d.setUTCDate(d.getUTCDate()-(d.getUTCDay()+6)%7);return d.toISOString().slice(0,10);};
export function makeDemoDuel(difficulty:Difficulty,now=new Date()):DemoDuel{const chosen=shuffle(words.filter(w=>w.difficulty===difficulty)).slice(0,10);return {id:crypto.randomUUID?.()??String(Date.now()),week:weekKey(now),difficulty,index:0,hearts:5,points:0,done:false,ranked:false,answers:chosen.map(w=>w.meaning),questions:chosen.map(w=>({wordId:w.id,arabic:w.arabic,choices:shuffle([w.meaning,...shuffle(words.filter(x=>x.meaning!==w.meaning)).slice(0,3).map(x=>x.meaning)])}))};}
export function answerDemo(d:DemoDuel,choice:string):DemoDuel{if(d.done||!d.questions[d.index]?.choices.includes(choice))return d;const right=choice===d.answers[d.index];const hearts=d.hearts-Number(!right),index=d.index+1;return {...d,index,hearts,points:d.points+(right?10:0),done:hearts===0||index===10,lastCorrect:right,lastMeaning:d.answers[d.index]};}
export type DemoASC={group:number;week:string;points:number;attendance:string[];duel:DemoDuel|null};
export function demoState(raw:unknown,now=new Date()):DemoASC{const r=raw&&typeof raw==='object'?raw as Partial<DemoASC>:{};const group=Number.isInteger(r.group)&&r.group!>=1&&r.group!<=7?r.group!:1;const week=weekKey(now);return {group,week,points:r.week===week&&Number.isFinite(r.points)?Math.min(100,Math.max(0,r.points!)):0,attendance:Array.isArray(r.attendance)?r.attendance.filter(v=>typeof v==='string').slice(-100):[],duel:r.week===week&&r.duel?.week===week&&r.duel.questions?.length===10&&r.duel.answers?.length===10?r.duel:null};}
export const demoGroups=(d:DemoASC):Group[]=>Array.from({length:7},(_,i)=>({id:i+1,name:groupName(i+1),points:d.group===i+1?d.points:0,members:d.group===i+1?1:0})).sort((a,b)=>b.points-a.points||a.id-b.id);
export function demoSessions(d:DemoASC,now=new Date()):Session[]{const day=new Intl.DateTimeFormat('sv-SE',{timeZone:'Asia/Jakarta'}).format(now);return [{id:`demo-${day}`,title:'Latihan kosakata bersama Hud-hud (contoh)',group_id:d.group,starts_at:new Date(`${day}T00:00:00+07:00`).toISOString(),ends_at:new Date(`${day}T23:59:59+07:00`).toISOString(),location:'Ruang latihan demo',material:'Tebak Kata dan percakapan',attended:d.attendance.includes(`demo-${day}`)}];}
export const canAttend=(s:Session,now=Date.now())=>!s.attended&&now>=Date.parse(s.starts_at)&&now<=Date.parse(s.ends_at);
