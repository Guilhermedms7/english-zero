#!/usr/bin/env python3
"""Gera docs/mapa-a1-a2.md a partir dos JSONs dos módulos (números honestos)."""
import json, glob, collections, pathlib

root = pathlib.Path(__file__).resolve().parent.parent
mods = [json.load(open(f)) for f in sorted(glob.glob(str(root / 'src/data/modules/m*.json')))]
vocab = [v for m in mods for v in m['vocab']]
checks = sum(len(l['checks']) for m in mods for l in m['lessons'])
lessons = sum(len(m['lessons']) for m in mods)
lines = sum(len(m['dialogue']['lines']) for m in mods)
a1 = [m for m in mods if m['section'] == 'A1']
a2 = [m for m in mods if m['section'] == 'A2']
va1 = sum(len(m['vocab']) for m in a1)
va2 = sum(len(m['vocab']) for m in a2)

out = []
out.append('# Mapa de cobertura A1 + A2 — english-zero\n')
out.append('Gerado por `scripts/gerar-mapa.py` a partir do conteúdo real do curso.\n')
out.append('## Números\n')
out.append(f'- **{len(mods)} módulos** ({len(a1)} na Seção 1 · A1, {len(a2)} na Seção 2 · A2)')
out.append(f'- **{lessons} lições** + **{len(mods)} diálogos** ({lines} falas no total)')
out.append(f'- **{len(vocab)} palavras e expressões** ensinadas como itens novos '
           f'({va1} no A1, {va2} no A2), sem duplicações entre módulos')
out.append(f'- **{checks} checagens** autoradas + prática gerada por lição '
           '(múltipla escolha embaralhada, escuta, digitação, lacuna e montar frase)')
out.append('- **26 letras** com nome e som + **9 grupos de sons** para brasileiros\n')
out.append('## Referências usadas (sem aval oficial)\n')
out.append('- Descritores “can do” do CEFR (Conselho da Europa): A1 = expressões do dia a dia, '
           'apresentar-se, perguntas simples sobre dados pessoais; A2 = tarefas rotineiras, '
           'compras, geografia local, trabalho, descrever passado e ambiente.')
out.append('- Inventário gramatical British Council/EAQUALS (Core Inventory) para a ordem dos tópicos.')
out.append('- Formato e temas do A2 Key (Cambridge) como referência do simulado e dos temas '
           '(avisos, e-mails, escuta de situações cotidianas, escrita curta).')
out.append('- Lista de vocabulário do A2 Key (~1.700 entradas incluindo palavras gramaticais e '
           'vocabulário receptivo) como teto de referência: este curso ensina o núcleo produtivo '
           'de alta frequência; palavras fora da lista podem aparecer em textos reais e em exames.\n')
out.append('## Ressalvas honestas\n')
out.append('- Fala: treino por imitação (shadowing) e diálogos guiados; sem correção automática de pronúncia.')
out.append('- Escrita livre: comparada com texto-modelo e checklist; sem correção automática.')
out.append('- Passiva aparece só em reconhecimento (placas/avisos), como no nível A2.')
out.append('- Inglês americano como padrão, com notas de variante britânica; a voz pode ser trocada nas configurações.')
out.append('- Concluir o curso não garante nota em exame oficial; é base completa de iniciante para seguir ao B1.\n')

for section, group in [('Seção 1 · A1', a1), ('Seção 2 · A2', a2)]:
    out.append(f'## {section}\n')
    out.append('| Módulo | Tema | Gramática/foco | Palavras novas |')
    out.append('|---|---|---|---|')
    for m in group:
        focus = ' · '.join(l['focus'] for l in m['lessons'])
        out.append(f"| {m['number']} | {m['icon']} {m['title']} | {focus} | {len(m['vocab'])} |")
    out.append('')

(root / 'docs/mapa-a1-a2.md').write_text('\n'.join(out), encoding='utf-8')
print(f"mapa gerado: {len(mods)} módulos, {len(vocab)} palavras, {checks} checagens")
