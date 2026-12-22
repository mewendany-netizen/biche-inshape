"""Outils communs aux scénarios dans le navigateur : poser des données dans IndexedDB et les relire."""
import json, os

ICI = os.path.dirname(os.path.abspath(__file__))
URL = 'http://localhost:4173/'
ECRIRE = """async ([texte, essai]) => { localStorage.clear(); await new Promise((ok) => { const r = indexedDB.open('biche-inshape', 1);
 r.onupgradeneeded = () => r.result.createObjectStore('donnees'); r.onsuccess = () => { const t = r.result.transaction('donnees', 'readwrite');
 const o = t.objectStore('donnees'); o.clear(); o.put(texte, 'etat'); if (essai) o.put(essai, 'essai'); t.oncomplete = () => { r.result.close(); ok(); }; }; }); }"""
LIRE = """async (cle) => await new Promise((ok) => { const r = indexedDB.open('biche-inshape', 1); r.onsuccess = () => { const g = r.result.transaction('donnees').objectStore('donnees').get(cle); g.onsuccess = () => { r.result.close(); ok(g.result ?? null); }; }; })"""

def scenario(nom):
    return json.load(open(os.path.join(ICI, 'donnees', nom + '.json')))
