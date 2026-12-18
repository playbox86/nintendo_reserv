let gamesPromise=null, detailManifest=null, dlcIndex=null;
const chunkPromise = new Map();
async function getJSON(path){
  const response=await fetch(path,{cache:'no-cache'});
  if(!response.ok)throw Error(`Ошибка загрузки ${path}: HTTP ${response.status}`);
  return response.json();
}
export function loadGames(){return gamesPromise ||= getJSON('./data/games.json').then(data=>Array.isArray(data)?data:[]);}
export async function loadDlcIndex(){return dlcIndex ||= await getJSON('./data/dlc-index.json');}
export async function loadDetails(id){
  const manifest=detailManifest ||= await getJSON('./data/details-manifest.json');
  const chunk=manifest.chunks?.[id];if(!chunk)return {};
  if(!chunkPromise.has(chunk))chunkPromise.set(chunk,getJSON('./data/details/'+chunk));
  const data=await chunkPromise.get(chunk);
  return data[id]||{};
}
