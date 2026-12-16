// Página-objeto: parede de galeria verde-petróleo, molduras douradas
// penduradas por uma corrente de elos. Sem CDN, sem fonte externa.
export const PAGINA_HTML = `<!doctype html>
<html lang="pt-BR"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>ARA 945 — Proveniência de Conteúdo</title>
<style>
*{box-sizing:border-box}body{margin:0;background:#17352e;color:#f3e5c3;font-family:Georgia,'Times New Roman',serif}
.parede{max-width:1180px;margin:0 auto;padding:34px 22px 60px;background:repeating-linear-gradient(90deg,#17352e 0 58px,#1a3a32 58px 60px)}
.placa{border:3px double #c9a227;padding:18px 24px;text-align:center;background:#122b25}
h1{margin:0;font-size:38px;letter-spacing:.04em}.sub{font-style:italic;color:#cdb87f;margin:6px 0 0}
.aviso{font-family:ui-monospace,monospace;font-size:13px;color:#e8d9a8;text-align:center;margin:14px 0}
.corrente{display:flex;align-items:flex-start;gap:0;margin-top:26px;overflow-x:auto;padding:26px 4px 8px}
.elo-grupo{display:flex;align-items:flex-start;flex:1;min-width:210px}
.moldura{flex:1;background:linear-gradient(145deg,#8a6d1f,#d4af37 40%,#8a6d1f);padding:12px;box-shadow:0 14px 24px rgba(0,0,0,.45)}
.foto{height:150px;border:2px solid #5d4a12;position:relative;overflow:hidden}
.f0{background:linear-gradient(#f2a65a 0 55%,#274156 55%)}.f1{background:linear-gradient(#f7c873 0 50%,#31597a 50%)}
.f2{background:linear-gradient(#ff9e57 0 55%,#1d3a52 55%)}.f3{background:linear-gradient(#ffd29d 0 45%,#274156 45%)}
.sol{position:absolute;width:52px;height:52px;border-radius:50%;background:#fff3c4;left:58%;top:26%}
.barco{position:absolute;left:18%;bottom:22%;width:0;height:0;border-left:26px solid transparent;border-right:26px solid transparent;border-bottom:20px solid #10222e}
.plaquinha{background:#f7ecd0;color:#3a2f14;padding:10px 12px;margin-top:10px;font-size:14px;min-height:118px}
.plaquinha b{display:block;font-size:16px}.hash{font-family:ui-monospace,monospace;font-size:11px;word-break:break-all;color:#6b5a22}
.elo{width:44px;height:24px;border:6px solid #d4af37;border-radius:50%;margin:64px -8px 0;flex:none;transform:rotate(24deg);z-index:2;background:transparent}
.elo.quebrado{border-color:#c0392b;transform:rotate(58deg) translateY(10px)}
.moldura.quebrada{outline:4px solid #c0392b}
.botoes{text-align:center;margin:26px 0}button{font-family:inherit;font-size:17px;padding:11px 22px;margin:0 6px;cursor:pointer;background:#f7ecd0;color:#3a2f14;border:3px double #8a6d1f}
button:hover{background:#fff8e2}
#veredito{max-width:760px;margin:0 auto;background:#122b25;border:1px solid #c9a227;padding:16px 20px;font-family:ui-monospace,monospace;font-size:14px;white-space:pre-wrap}
.rodape{text-align:center;color:#cdb87f;font-style:italic;margin-top:28px}
</style></head><body><main class="parede">
<div class="placa"><h1>Corrente de Custódia</h1>
<p class="sub">ARA 945 · Proveniência de Conteúdo — cada moldura é um elo selado com o hash da anterior</p></div>
<p class="aviso">SIMULAÇÃO ROTULADA · mídia, autores e datas fictícios · hashes SHA-256 reais · não é C2PA</p>
<div class="corrente" id="corrente"></div>
<div class="botoes">
<button id="adulterar">Adulterar o elo 2 (trocar o céu)</button>
<button id="restaurar">Restaurar a corrente</button>
</div>
<div id="veredito">Carregando a cadeia da demo…</div>
<p class="rodape">Hash encadeado mostra que algo mudou depois do selo — não prova autoria nem que a cena era real. Tudo roda só em 127.0.0.1:9450.</p>
</main>
<script>
let original=null;
function desenhar(cadeia,verificacao){
  const c=document.getElementById('corrente');c.innerHTML='';
  cadeia.elos.forEach((e,i)=>{
    const g=document.createElement('div');g.className='elo-grupo';
    const quebrado=verificacao.primeiroEloQuebrado!==null&&i>=verificacao.primeiroEloQuebrado;
    g.innerHTML='<div class="moldura'+(quebrado?' quebrada':'')+'"><div class="foto f'+i+'"><div class="sol"></div><div class="barco"></div></div>'+
      '<div class="plaquinha"><b>elo '+i+' · '+e.tipo+'</b>'+e.data.replace('T',' ')+'<br>'+e.autor+'<br><i>'+e.descricao+'</i>'+
      '<div class="hash">hash '+e.hash.slice(0,20)+'…</div></div></div>'+
      (i<cadeia.elos.length-1?'<div class="elo'+(verificacao.primeiroEloQuebrado===i+1?' quebrado':'')+'"></div>':'');
    c.appendChild(g);
  });
  document.getElementById('veredito').textContent=
    (verificacao.integra?'✓ CADEIA ÍNTEGRA':'✗ CADEIA QUEBRADA no elo '+verificacao.primeiroEloQuebrado)+
    ' · '+verificacao.elosValidos+'/'+verificacao.totalElos+' elos válidos'+
    (verificacao.problemas.length?'\\n'+verificacao.problemas.map(p=>'- '+p).join('\\n'):'');
}
async function verificar(cadeia){
  const r=await fetch('/api/verificar',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(cadeia)});
  return r.json();
}
fetch('/api/demo').then(r=>r.json()).then(async d=>{
  original=d.cadeia; desenhar(original, await verificar(original));
});
document.getElementById('adulterar').onclick=async()=>{
  const copia=JSON.parse(JSON.stringify(original));
  copia.elos[2].descricao='troca do ceu por outro (nao declarado)';
  desenhar(copia, await verificar(copia));
};
document.getElementById('restaurar').onclick=async()=>desenhar(original, await verificar(original));
</script></body></html>
`;
