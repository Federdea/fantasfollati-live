const DATA_URL = "live.json";
const POLL_MS = 5 * 60 * 1000;
let hasData = false;
const esc = s => String(s ?? "—").replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const n = v => Number.isFinite(Number(v)) ? Number(v).toLocaleString("it-IT", {maximumFractionDigits: 1}) : "—";
async function refresh(){
  const status=document.querySelector("#status"), error=document.querySelector("#error");
  try {
    const response=await fetch(`${DATA_URL}?v=${Date.now()}`, {cache:"no-store"});
    if(!response.ok) throw new Error(`HTTP ${response.status}`);
    const data=await response.json();
    if(!Array.isArray(data.matches)) throw new Error("Formato dati non valido");
    document.querySelector("#matches").innerHTML=data.matches.length ? data.matches.map(m=>`
      <article class="match"><div class="match-head"><span>${esc(m.round ?? "Giornata")}</span><span>${esc(m.status_label ?? m.status ?? "Provvisorio")}</span></div>
      <div class="teams"><div class="team"><strong>${esc(m.home)}</strong><small>${n(m.home_score)} pt</small></div><div class="score">${esc(m.home_goals ?? "—")} – ${esc(m.away_goals ?? "—")}</div><div class="team"><strong>${esc(m.away)}</strong><small>${n(m.away_score)} pt</small></div></div>
      ${m.modifiers ? `<div class="goals">Modificatori: ${esc(m.modifiers)}</div>` : ""}</article>`).join("") : '<div class="empty">Nessuna partita disponibile.</div>';
    document.querySelector("#standings").innerHTML=Array.isArray(data.standings)&&data.standings.length ? data.standings.map(t=>`<tr><td>${esc(t.position)}</td><td class="pos-change ${t.position_change || 'same'}">${esc(t.position_arrow || '—')}</td><td>${esc(t.team)}</td><td>${esc(t.points)}</td><td>${esc(t.played)}</td><td>${esc(t.wins)}</td><td>${esc(t.draws)}</td><td>${esc(t.losses)}</td><td>${esc(t.goals_for)}</td><td>${esc(t.goals_against)}</td><td>${esc(t.goal_difference)}</td></tr>`).join("") : '<tr><td colspan="11" class="empty">Classifica non ancora disponibile.</td></tr>';
    document.querySelector("#updated").textContent=`Ultimo aggiornamento ${new Date(data.updated_at).toLocaleString("it-IT")}`;
    status.textContent="Dati aggiornati"; hasData=true; error.textContent=data.warning ? `Avviso: ${esc(data.warning)}` : "";
  } catch(e) { status.textContent=hasData ? "Visualizzati gli ultimi dati validi" : "In attesa di dati validi"; error.textContent=`Aggiornamento non disponibile (${e.message})`; }
}
refresh(); setInterval(refresh,POLL_MS);
