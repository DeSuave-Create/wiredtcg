(function(root){
const sides=[['A','A','A','hazard','B','B','hazard','gear','reward'],['C','C','C','hazard','D','D','D','skill','reward'],['E','E','E','hazard','F','F','F','gear','reward'],['G','G','G','hazard','H','H','hazard','skill','reward']];
const corners=['base','wired','rest','wired'];
const tiles=sides.flatMap((s,i)=>[corners[i],...s]);
function coord(i){return i<10?[10-i,10]:i<20?[0,20-i]:i<30?[i-20,0]:[10,i-30]}
function steps(pos,dice){return Array.from({length:Math.min(dice,40-pos)},(_,i)=>(pos+i+1)%40)}
function kind(i){return /^[A-H]$/.test(tiles[i])?'enemy':tiles[i]}
const model={tiles,coord,steps,kind}; if(typeof module!=='undefined')module.exports=model;else root.BoardModel=model;
})(globalThis);
