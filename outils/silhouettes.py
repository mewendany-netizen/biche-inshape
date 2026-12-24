"""Silhouettes « Mon corps » : reprend les dessins des maquettes (maquettes/Corps.dc.html), cheveux passés en
blond (#EDC66B, contour #C99A3E, comme les dessins d'exercices), et remplace la couleur de chaque muscle par
une variable. Écrit app/src/ui/silhouettes.ts.

Usage : python3 outils/silhouettes.py
"""
import os, re
racine = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
s = open(os.path.join(racine, 'maquettes', 'Corps.dc.html')).read()
svgs = re.findall(r'<svg role="img"[\s\S]*?</svg>', s)
assert len(svgs) == 2

# Début du tracé -> muscle (la couleur devient une variable). Les autres gardent leur couleur fixe
# (avant-bras, lombaires, tibias : non suivis).
FACE = {'M61 51': 'dos', 'M47 57.1': 'epaules', 'M69.1 59.2': 'pecs', 'M36.5 81.4': 'biceps',
        'M48.7 85.9': 'abdos', 'M42.4 140': 'quadriceps', 'M58 148': 'quadriceps', 'M45.7 141': 'quadriceps',
        'M53.3 224.1': 'mollets'}
DOS = {'M47 57.1': 'epaules', 'M46.9 60.9': 'arriereEpaule', 'M48 78.5': 'dos', 'M48 82.9': 'dos',
       'M36.5 80': 'triceps', 'M48 108': 'abdos', 'M42.1 130.3': 'moyenFessier', 'M42.3 136': 'fessiers',
       'M45.7 170': 'ischios', 'M70 45.1': 'dos', 'M46.1 224.1': 'mollets'}

def convertir(svg, table):
    svg = re.sub(r'^<svg[^>]*>', '', svg).replace('</svg>', '')
    def tag(m):
        t = m.group(0)
        d = re.search(r' d="([^"]*)"', t)
        if d:
            for debut, muscle in table.items():
                if d.group(1).startswith(debut + 'Q') or d.group(1).startswith(debut + 'L') or d.group(1).startswith(debut + ' '):
                    if 'fill="none"' in t: return t
                    return re.sub(r'fill="#[0-9A-Fa-f]{6}"', 'fill="${c.' + muscle + '}"', t)
        if t.startswith('<rect') and 'fill="#' in t:  # abdos (grand droit)
            return re.sub(r'fill="#[0-9A-Fa-f]{6}"', 'fill="${c.abdos}"', t)
        return t
    svg = re.sub(r'<(path|rect)[^>]*>', tag, svg)
    svg = svg.replace('#E2B48C', '#EDC66B').replace('#CFA07A', '#C99A3E')
    svg = re.sub(r'\n\s*', '', svg)
    return svg

face = convertir(svgs[0], FACE)
dos = convertir(svgs[1], DOS)
for nom, t in (('face', face), ('dos', dos)):
    vars_ = set(re.findall(r'\$\{c\.(\w+)\}', t))
    print(nom, sorted(vars_), t.count('${c.'))
sortie = os.path.join(racine, 'app', 'src', 'ui', 'silhouettes.ts')
with open(sortie, 'w') as f:
    f.write('// Fichier produit par outils/silhouettes.py (dessins des maquettes, cheveux blonds). Ne pas modifier à la main.\n')
    f.write('export interface CouleursSilhouette {\n')
    for m in ['fessiers', 'moyenFessier', 'quadriceps', 'ischios', 'biceps', 'triceps', 'dos', 'arriereEpaule', 'epaules', 'pecs', 'abdos', 'mollets']:
        f.write(f'  {m}: string;\n')
    f.write('}\n\n')
    f.write('export const VIEWBOX_SILHOUETTE = \'0 0 140 300\';\n\n')
    f.write('export function silhouetteFace(c: CouleursSilhouette): string {\n  return `' + face + '`;\n}\n\n')
    f.write('export function silhouetteDos(c: CouleursSilhouette): string {\n  return `' + dos + '`;\n}\n')
print('écrit', sortie)
