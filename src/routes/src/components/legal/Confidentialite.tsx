const FONT = "https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:wght@800&family=Instrument+Sans:wght@400;700&family=Permanent+Marker&display=swap";
const CSS = `.legal{color-scheme:dark;--bg:#1b1c21;--fg:#f4f1e8;--mut:#b9b8b3;--y:#ffe53b;--red:#e93c2f;--k:#0d0d0f}.legal *{box-sizing:border-box}.legal{min-height:100vh;background:var(--bg) radial-gradient(#ffffff12 1px,transparent 1.5px) 0 0/10px 10px;color:var(--fg);font:16px/1.65 'Instrument Sans',system-ui,sans-serif}.legal .top{background:var(--y);color:var(--k);text-align:center;font-size:13px;padding:5px 12px}.legal .w{max-width:760px;margin:auto;padding:0 20px}.legal header,.legal .bar{border-bottom:2px solid var(--fg);background:var(--bg)}.legal header .w,.legal .bar .w{display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;padding-top:10px;padding-bottom:10px}.legal .logo{color:var(--fg);text-decoration:none;font:800 26px 'Bricolage Grotesque',sans-serif}.legal .logo b{color:var(--red)}.legal .btn{background:var(--y);color:var(--k);font-weight:700;text-decoration:none;padding:6px 14px;border:2px solid var(--k);border-radius:3px;box-shadow:3px 3px 0 var(--k)}.legal .bar .w{justify-content:flex-start}.legal .bar a{color:var(--fg);border:1.5px solid var(--fg);border-radius:99px;padding:5px 14px;font-size:13px;font-weight:700;text-decoration:none}.legal .bar a[aria-current]{background:var(--fg);color:var(--k)}.legal h1{font:800 clamp(38px,9vw,60px)/1.02 'Bricolage Grotesque',sans-serif;letter-spacing:-.02em;margin:44px 0 12px}.legal h1 span{background:linear-gradient(transparent 62%,var(--y) 62% 94%,transparent 94%);box-decoration-break:clone}.legal .date{color:var(--mut);font-size:13px}.legal section{position:relative;border-top:3px solid var(--fg);margin-top:52px;padding-top:4px}.legal section::before,.legal section::after{content:"";position:absolute;top:-8px;width:3px;height:13px;background:var(--fg)}.legal section::before{left:0}.legal section::after{right:0}.legal h2{display:inline-block;position:relative;background:var(--y);color:var(--k);font:20px/1.3 'Permanent Marker',cursive;margin:18px 0 10px;padding:6px 14px 6px 30px;border:2px solid var(--k);box-shadow:4px 4px 0 var(--k);transform:rotate(-2deg)}.legal h2::before{content:"";position:absolute;left:11px;top:50%;width:8px;height:8px;margin-top:-4px;border-radius:50%;background:var(--k)}.legal p{margin:0}.legal section p{color:var(--mut)}.legal footer{text-align:center;padding:56px 20px}.legal footer .btn{display:inline-block;background:var(--red);color:#fff;padding:12px 22px}.legal a:focus-visible{outline:3px solid var(--y);outline-offset:3px}`;

const SECTIONS: string[][] = [
  [
    "Qui sommes-nous",
    "bala est exploitée par [nom légal], [adresse], [e-mail], [téléphone], responsable du traitement de tes données."
  ],
  [
    "Ce qu’on collecte",
    "Ton nom, ton numéro de téléphone, ton adresse de livraison, tes commandes, tes messages et des données techniques (adresse IP, type d’appareil)."
  ],
  [
    "Pourquoi",
    "Pour t’appeler, préparer et livrer ta commande, gérer les retours, éviter les abus et respecter nos obligations légales."
  ],
  [
    "Qui les reçoit",
    "Notre livreur [nom], nos hébergeurs [Vercel et autres prestataires] et les autorités quand la loi l’exige. On ne vend pas tes données."
  ],
  [
    "Hors de Tunisie",
    "Certains prestataires stockent des données à l’étranger : [pays]. [Préciser l’autorisation de l’INPDP ou autre base.]"
  ],
  [
    "Durée de conservation",
    "Commandes et comptabilité : [durée]. Messages : [durée]."
  ],
  [
    "Tes droits",
    "Tu peux consulter, corriger ou faire supprimer tes données, ou t’opposer à leur utilisation, en écrivant à [e-mail]. Tu peux aussi saisir l’INPDP."
  ],
  [
    "Déclaration",
    "Référence de la déclaration à l’INPDP : [numéro]."
  ]
];

export default function Confidentialite() {
  return (
    <div className="legal">
      <link rel="stylesheet" href={FONT} />
      <style>{CSS}</style>
      <div className="top">Nouvelle bala chaque <strong>vendredi à 18h</strong></div>
      <header><div className="w"><a className="logo" href="/">bala<b>.</b></a><a className="btn" href="/">Les rails</a></div></header>
      <nav className="bar"><div className="w">
        <a href="/confidentialite" aria-current="page">Confidentialité</a>
        <a href="/cookies">Cookies</a>
        <a href="/conditions">Conditions</a>
      </div></nav>
      <main className="w">
        <h1><span>Politique de confidentialité</span></h1>
        <p className="date">Dernière mise à jour : [date]</p>
        {SECTIONS.map(([h, text]) => (
          <section key={h}><h2>{h}</h2><p>{text}</p></section>
        ))}
      </main>
      <footer><a className="btn" href="/">Retour à la bala, fouille !</a></footer>
    </div>
  );
}

