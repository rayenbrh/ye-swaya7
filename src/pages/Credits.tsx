import { navigate } from '../core/router'
import { expo, memoryRooms } from '../content/rooms'
import { Button } from '../kit'

export function Credits() {
  return (
    <main className="page">
      <h1>Crédits et sources</h1>
      <p>Dernier Croissant, réalisé pendant la vingtième Nuit de l’Info, du 3 au 4 décembre 2026. Aucun fichier sonore du commerce : la musique et les bruits sont générés.</p>
      <h2>Sources des archives</h2>
      <p>Chaque cartel marqué « Archives » s’appuie sur une source publique. Les dates et les chiffres ont été vérifiés pendant la nuit.</p>
      <ul>
        {memoryRooms().filter((r) => r.sources.length).map((r) => (
          <li key={r.id}>
            <strong>{r.title}</strong> :{' '}
            {r.sources.map((s, i) => <span key={s.url}>{i > 0 && ' · '}<a href={s.url} target="_blank" rel="noreferrer">{s.title}</a></span>)}
          </li>
        ))}
        {expo.filter((c) => c.source).map((c) => <li key={c.id}><strong>{c.title}</strong> : <a href={c.source!.url} target="_blank" rel="noreferrer">{c.source!.title}</a></li>)}
      </ul>
      <h2>Ce qui est inventé</h2>
      <p>Tout ce qui se passe après 2026 est une fiction, marquée « Souvenir de 2046 ». Le guide, l’inspecteur Turing-46 et le musée lui-même sont inventés. Aucune citation n’est attribuée à une personne réelle.</p>
      <h2>Les voix</h2>
      <p>Voix générées par une machine. Mots écrits par des humains.</p>
      <h2>L’équipe</h2>
      <p>ya_swaya7.</p>
      <h2>Les défis de l’équipe</h2>
      <ul>
        <li><strong>All in</strong>, la roulette et son année cachée.</li>
        <li><strong>To IA or not to BE</strong>, l’inspecteur Turing-46.</li>
        <li><strong>Casse-site</strong>, l’atelier où l’on casse tout.</li>
      </ul>
      <p>La roulette et l’atelier utilisent three.js, sous licence MIT.</p>
      <h2>Intelligence artificielle</h2>
      <p>La roulette et l’inspecteur peuvent utiliser Gemini (Google) ou Claude (Anthropic). Ce que vous y écrivez est envoyé à ce service pour la réponse du personnage, et n’est pas conservé. N’y écrivez pas d’informations personnelles. Sans service, une version écrite à l’avance prend le relais (« mode hors ligne »). La lettre à 2046, elle, n’est jamais envoyée : elle reste sur votre appareil.</p>
      <h2>Images</h2>
      <p>Images des salles générées avec Gemini, retouchées par l’équipe.</p>
      <h2>Polices</h2>
      <p>Young Serif (Bastien Sozeau) et Atkinson Hyperlegible (Braille Institute), sous licence SIL Open Font.</p>
      <Button onClick={() => navigate('/')}>Retour au musée</Button>
    </main>
  )
}
