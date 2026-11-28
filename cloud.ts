import {createClient} from '@supabase/supabase-js';
import type {SupabaseClient} from '@supabase/supabase-js';
import type {Progress} from './game';
import {normalizeProgress,reconcileAttendance} from './game';
import type {Recording} from './speaking';
import type {Duel,Group,Rank,Session} from './asc';
import type {Difficulty} from './data';
const url=process.env.NEXT_PUBLIC_SUPABASE_URL, key=process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
export const configured=Boolean(url&&key);
let instance:SupabaseClient|null=null;
export function client(){if(!configured)throw new Error('Mode demo');if(!instance)instance=createClient(url!,key!);return instance;}
export type Account={id:string;email:string;group:number|null;mentor:boolean;winner:boolean};
export type CloudRecording={id:string;user_id:string;group_id:number;scenario_id:string;created_at:string;seconds:number;path:string;comment:string|null;name?:string};
function check<T>(r:{data:T;error:{message:string}|null}):T{if(r.error)throw new Error(r.error.message);return r.data;}
function required<T>(data:T):NonNullable<T>{if(data==null)throw new Error('Data tidak tersedia');return data as NonNullable<T>;}
export async function rpc<T>(name:string,args:Record<string,unknown>={}):Promise<T>{return check(await client().rpc(name,args)) as T;}
export async function loadAccount(id:string,email:string):Promise<{account:Account;progress:unknown}>{const p=check(await client().from('profiles').select('progress').eq('id',id).single());const m=check(await client().from('group_members').select('group_id,role').eq('user_id',id).maybeSingle());const winner=await rpc<boolean>('asc_previous_winner');return {account:{id,email,group:m?.group_id??null,mentor:m?.role==='mentor',winner},progress:reconcileAttendance(normalizeProgress(p?.progress),await getAttendanceTotal())};}
export async function saveProgress(p:Progress){await rpc('asc_save_progress',{p_progress:p});}
export const joinGroup=(id:number)=>rpc('asc_join_group',{p_group:id});
export const getLeaderboard=()=>rpc<{groups:Group[];individuals:Rank[];week:string}>('asc_leaderboard');
export const getSessions=()=>rpc<Session[]>('asc_sessions');
export const getAttendanceTotal=()=>rpc<number>('asc_attendance_total');
export const attend=(id:string)=>rpc<boolean>('asc_attend',{p_session:id});
export const startDuel=(difficulty:Difficulty)=>rpc<Duel>('asc_duel_start',{p_difficulty:difficulty});
export const answerDuel=(d:Duel,choice:string)=>rpc<Duel>('asc_duel_answer',{p_id:d.id,p_index:d.index,p_choice:choice});
export async function saveCloudRecording(account:Account,r:Recording){if(!account.group)throw new Error('Pilih kelompok terlebih dahulu.');const ext=r.audio.type.includes('mp4')?'m4a':r.audio.type.includes('ogg')?'ogg':'webm';const path=`${account.id}/${r.id}.${ext}`;const bucket=client().storage.from('recordings');check(await bucket.upload(path,r.audio,{contentType:r.audio.type.split(';')[0]||'audio/webm',upsert:false}));try{check(await client().from('recordings').insert({id:r.id,user_id:account.id,group_id:account.group,scenario_id:r.scenarioId,seconds:r.seconds,path}));}catch(e){await bucket.remove([path]);throw e;}}
export async function getCloudRecordings(account:Account,mentor=false):Promise<CloudRecording[]>{let q=client().from('recordings').select('id,user_id,group_id,scenario_id,created_at,seconds,path,comment').order('created_at',{ascending:false}).limit(mentor?100:20);if(!mentor)q=q.eq('user_id',account.id);else q=q.eq('group_id',account.group!);const rows=check(await q) as CloudRecording[];if(!mentor)return rows;const names=await rpc<{id:string;name:string}[]>('asc_group_directory');return rows.map(r=>({...r,name:names.find(n=>n.id===r.user_id)?.name}));}
export async function recordingURL(path:string){return required(check(await client().storage.from('recordings').createSignedUrl(path,600))).signedUrl;}
export async function listCloudRecordings(account:Account):Promise<Recording[]>{const rows=await getCloudRecordings(account);return Promise.all(rows.map(async r=>{const audio=required(check(await client().storage.from('recordings').download(r.path)));return {id:r.id,scenarioId:r.scenario_id,createdAt:r.created_at,seconds:r.seconds,audio,comment:r.comment??undefined};}));}
export async function removeCloudRecording(account:Account,id:string){const r=required(check(await client().from('recordings').select('path').eq('id',id).eq('user_id',account.id).single()));check(await client().storage.from('recordings').remove([r.path]));check(await client().from('recordings').delete().eq('id',id).eq('user_id',account.id));}
export const commentRecording=(id:string,comment:string)=>rpc('asc_comment_recording',{p_id:id,p_comment:comment});
