const FONT = "https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:wght@800&family=Instrument+Sans:wght@400;700&family=Permanent+Marker&display=swap";
const CSS = `.legal{color-scheme:dark;--bg:#1b1c21;--fg:#f4f1e8;--mut:#b9b8b3;--y:#ffe53b;--red:#e93c2f;--k:#0d0d0f}.legal *{box-sizing:border-box}.legal{min-height:100vh;background:var(--bg) radial-gradient(#ffffff12 1px,transparent 1.5px) 0 0/10px 10px;color:var(--fg);font:16px/1.65 'Instrument Sans',system-ui,sans-serif}.legal .top{background:var(--y);color:var(--k);text-align:center;font-size:13px;padding:5px 12px}.legal .w{max-width:760px;margin:auto;padding:0 20px}.legal header,.legal .bar{border-bottom:2px solid var(--fg);background:var(--bg)}.legal header .w,.legal .bar .w{display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;padding-top:10px;padding-bottom:10px}.legal .logo{color:var(--fg);text-decoration:none;font:800 26px 'Bricolage Grotesque',sans-serif}.legal .logo b{color:var(--red)}.legal .btn{background:var(--y);color:var(--k);font-weight:700;text-decoration:none;padding:6px 14px;border:2px solid var(--k);border-radius:3px;box-shadow:3px 3px 0 var(--k)}.legal .bar .w{justify-content:flex-start}.legal .bar a{color:var(--fg);border:1.5px solid var(--fg);border-radius:99px;padding:5px 14px;font-size:13px;font-weight:700;text-decoration:none}.legal .bar a[aria-current]{background:var(--fg);color:var(--k)}.legal h1{font:800 clamp(38px,9vw,60px)/1.02 'Bricolage Grotesque',sans-serif;letter-spacing:-.02em;margin:44px 0 12px}.legal h1 span{background:linear-gradient(transparent 62%,var(--y) 62% 94%,transparent 94%);box-decoration-break:clone}.legal .date{color:var(--mut);font-size:13px}.legal section{position:relative;border-top:3px solid var(--fg);margin-top:52px;padding-top:4px}.legal section::before,.legal section::after{content:"";position:absolute;top:-8px;width:3px;height:13px;background:var(--fg)}.legal section::before{left:0}.legal section::after{right:0}.legal h2{display:inline-block;position:relative;background:var(--y);color:var(--k);font:20px/1.3 'Permanent Marker',cursive;margin:18px 0 10px;padding:6px 14px 6px 30px;border:2px solid var(--k);box-shadow:4px 4px 0 var(--k);transform:rotate(-2deg)}.legal h2::before{content:"";position:absolute;left:11px;top:50%;width:8px;height:8px;margin-top:-4px;border-radius:50%;background:var(--k)}.legal p{margin:0}.legal section p{color:var(--mut)}.legal footer{text-align:center;padding:56px 20px}.legal footer .btn{display:inline-block;background:var(--red);color:#fff;padding:12px 22px}.legal a:focus-visible{outline:3px solid var(--y);outline-offset:3px}`;

const SECTIONS: string[][] = [
  [
    "C’est quoi",
    "Les cookies et le stockage du navigateur sont de petites données enregistrées sur ton appareil."
  ],
  [
    "Ce qui est nécessaire",
    "Ils peuvent servir à garder ton sac et à faire fonctionner le site en sécurité."
  ],
  [
    "Mesure d’audience et publicité",
    "[Lister les outils utilisés et demander l’accord avant de les activer, ou écrire : bala n’en utilise aucun.]"
  ],
  [
    "Ton choix",
    "Tu peux effacer ou bloquer ces données dans les réglages du navigateur. Ton sac risque alors de se vider."
  ]
];

export default function Cookies() {
  return (
    <div className="legal">
      <link rel="stylesheet" href={FONT} />
      <style>{CSS}</style>
      <div className="top">Nouvelle bala chaque <strong>vendredi à 18h</strong></div>
      <header><div className="w"><a className="logo" href="/">bala<b>.</b></a><a className="btn" href="/">Les rails</a></div></header>
      <nav className="bar"><div className="w">
        <a href="/confidentialite">Confidentialité</a>
        <a href="/cookies" aria-current="page">Cookies</a>
        <a href="/conditions">Conditions</a>
      </div></nav>
      <main className="w">
        <h1><span>Politique de cookies</span></h1>
        <p className="date">Dernière mise à jour : [date]</p>
        {SECTIONS.map(([h, text]) => (
          <section key={h}><h2>{h}</h2><p>{text}</p></section>
        ))}
      </main>
      <footer><a className="btn" href="/">Retour à la bala, fouille !</a></footer>
    </div>
  );
}

