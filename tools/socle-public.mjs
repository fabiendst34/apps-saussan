// Fichiers navigateur de kafe-socle publiés sous /socle/, SANS aucun commentaire (règle des fichiers publics) :
// la copie brute de kafe-socle-copier (bin/copier.mjs) ajoute un en-tête « Copié de kafe-socle… » et garde
// tous les commentaires, elle ne doit jamais servir de build.command.
// Usage : node tools/socle-public.mjs <dossier> <fichier>…   (échoue si un commentaire reste)
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { transformSync } from 'esbuild';

const [dossier, ...fichiers] = process.argv.slice(2);
if (!dossier || !fichiers.length) {
  console.error('Usage : node tools/socle-public.mjs <dossier> <fichier>…');
  process.exit(2);
}

mkdirSync(dossier, { recursive: true });
for (const nom of fichiers) {
  const loader = nom.endsWith('.css') ? 'css' : nom.endsWith('.js') ? 'js' : null;
  if (!loader) throw new Error(`Type de fichier inattendu : ${nom}`);
  const source = readFileSync(join('node_modules', 'kafe-socle', 'navigateur', nom), 'utf8');
  const code = transformSync(source, { loader, legalComments: 'none', charset: 'utf8', minifyWhitespace: true })
    .code.replace(/\/\* @__(PURE|NO_SIDE_EFFECTS)__ \*\/ ?/g, '');
  if (/\/\*|^\s*\/\//m.test(code.replace(/(["'`])(?:\\.|(?!\1)[^\\])*\1/g, ''))) throw new Error(`Commentaire resté dans ${dossier}/${nom}`);
  writeFileSync(join(dossier, nom), code);
}
console.log(`kafe-socle : ${fichiers.join(', ')} publiés sans commentaires dans ${dossier}/`);
