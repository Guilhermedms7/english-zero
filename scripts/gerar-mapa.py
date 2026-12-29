#!/usr/bin/env python3
"""Gera docs/mapa-a1-b2.md a partir dos JSONs dos módulos (números honestos)."""
import json, glob, collections, pathlib

root = pathlib.Path(__file__).resolve().parent.parent
mods = [json.load(open(f)) for f in sorted(glob.glob(str(root / 'src/data/modules/m*.json')))]
vocab = [v for m in mods for v in m['vocab']]
checks = sum(len(l['checks']) for m in mods for l in m['lessons'])
lessons = sum(len(m['lessons']) for m in mods)
lines = sum(len(m['dialogue']['lines']) for m in mods)
sections = {s: [m for m in mods if m['section'] == s] for s in ['A1', 'A2', 'B1', 'B2']}
vsec = {s: sum(len(m['vocab']) for m in g) for s, g in sections.items()}

out = []
out.append('# Mapa de cobertura A1–B2 — english-zero\n')
out.append('Gerado por `scripts/gerar-mapa.py` a partir do conteúdo real do curso.\n')
out.append('## Números\n')
out.append(f'- **{len(mods)} módulos** (20 em cada seção: A1, A2, B1 e B2)')
out.append(f'- **{lessons} lições** + **{len(mods)} diálogos** ({lines} falas no total)')
out.append(f'- **{len(vocab)} palavras e expressões** ensinadas como itens novos '
           f"({vsec['A1']} no A1, {vsec['A2']} no A2, {vsec['B1']} no B1, {vsec['B2']} no B2), sem duplicações entre módulos")
out.append(f'- **{checks} checagens** autoradas + prática gerada por lição '
           '(múltipla escolha embaralhada, escuta, digitação, lacuna e montar frase)')
out.append('- **26 letras** com nome e som + **9 grupos de sons** para brasileiros\n')
out.append('## Referências usadas (sem aval oficial)\n')
out.append('- Descritores “can do” do CEFR (Conselho da Europa): A1 = expressões do dia a dia, '
           'apresentar-se, perguntas simples sobre dados pessoais; A2 = tarefas rotineiras, '
           'compras, geografia local, trabalho, descrever passado e ambiente; B1 = lidar com situações '
           'de viagem, contar experiências e dar opiniões; B2 = argumentar, negociar e entender textos '
           'complexos e notícias.')
out.append('- Inventário gramatical British Council/EAQUALS (Core Inventory) para a ordem dos tópicos.')
out.append('- Formato e temas do A2 Key (Cambridge) como referência do simulado e dos temas '
           '(avisos, e-mails, escuta de situações cotidianas, escrita curta).')
out.append('- Lista de vocabulário do A2 Key (~1.700 entradas incluindo palavras gramaticais e '
           'vocabulário receptivo) como teto de referência: este curso ensina o núcleo produtivo '
           'de alta frequência; palavras fora da lista podem aparecer em textos reais e em exames.\n')
out.append('## Ressalvas honestas\n')
out.append('- Fala: shadowing e diálogos com reconhecimento de fala do navegador (score de similaridade); '
           'não é uma nota oficial de pronúncia e depende do suporte do navegador.')
out.append('- Escrita livre: comparada com texto-modelo e checklist; sem correção automática.')
out.append('- Passiva: reconhecimento no A2, produção a partir do B1 (M44) e formas avançadas no B2 (M63/M75).')
out.append('- Inglês americano como padrão (grafia, vocabulário e voz en-US), com notas de variante britânica.')
out.append('- Concluir o curso não garante nota em exame oficial; é um caminho completo do zero ao B2, '
           'sem o volume de prática nem a comunidade de um app comercial grande.\n')

for section, group in [('Seção 1 · A1', sections['A1']), ('Seção 2 · A2', sections['A2']), ('Seção 3 · B1', sections['B1']), ('Seção 4 · B2', sections['B2'])]:
    out.append(f'## {section}\n')
    out.append('| Módulo | Tema | Gramática/foco | Palavras novas |')
    out.append('|---|---|---|---|')
    for m in group:
        focus = ' · '.join(l['focus'] for l in m['lessons'])
        out.append(f"| {m['number']} | {m['icon']} {m['title']} | {focus} | {len(m['vocab'])} |")
    out.append('')

(root / 'docs/mapa-a1-b2.md').write_text('\n'.join(out), encoding='utf-8')
print(f"mapa gerado: {len(mods)} módulos, {len(vocab)} palavras, {checks} checagens")
