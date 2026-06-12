/**
 * Seed do catálogo REAL da SM Unitur (a partir do briefing + tabelas de medida).
 *
 * Estrutura de tamanho:
 *   - Camisetas → 3 modelos (Básica, Baby Look, Infantil), cada um com sua faixa
 *     própria de tamanhos (vinda das tabelas de medida).
 *   - Jalecos, Moletons, Scrubs → 1 modelo, tamanhos adultos PP–G4.
 *
 * Uso:  npm run db:seed:real
 *
 * Idempotente (upsert por nome/slug). NÃO apaga dados — para trocar os dados de
 * teste/demo pelo catálogo real, rode antes:  ./scripts/reset-test-data.sh
 *
 * Fotos, tabelas de medida (imagem) e cartela de cores entram depois pelo admin.
 */
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

function slug(s: string): string {
  return s
    .toLowerCase()
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

const LINHAS = [
  { nome: 'Camisetas', cor: '#005ED5', icone: 'Shirt' },
  { nome: 'Jalecos', cor: '#10B981', icone: 'FlaskConical' },
  { nome: 'Moletons', cor: '#0EA5E9', icone: 'Wind' },
  { nome: 'Scrubs', cor: '#7C3AED', icone: 'Stethoscope' },
];

// Faixas de tamanho reutilizadas
const TAM_BASICA = ['PP', 'P', 'M', 'G', 'GG', 'EG', 'G1', 'G2', 'G3'];
const TAM_BABYLOOK = ['PP', 'P', 'M', 'G', 'GG', 'XG', 'G1'];
const TAM_INFANTIL = ['T0', 'T1', 'T2', 'T4', 'T6', 'T8', 'T10', 'T12', 'T14'];
const TAM_ADULTO = ['PP', 'P', 'M', 'G', 'GG', 'EG', 'G1', 'G2', 'G3', 'G4'];

const ESPECIFICACOES = [
  { nome: 'Tecido', ordem: 1, variacoes: ['Dry Fit', 'Viscolycra', 'Malha Fria', 'Malha Piquê', 'Two Way', 'Gabardine'] },
  { nome: 'Gola', ordem: 2, variacoes: ['Gola V', 'Gola Polo', 'Gola Redonda'] },
  { nome: 'Opções de Moletom', ordem: 3, variacoes: ['Aberto com zíper', 'Com capuz', 'Sem capuz', 'Modelo Canguru'] },
  { nome: 'Personalização', ordem: 4, variacoes: ['Silk Screen', 'DTF', 'Sublimação Total', 'Bordado'] },
  // Todos os tamanhos do catálogo. Cada modelo habilita só os seus (subset).
  { nome: 'Tamanho', ordem: 5, variacoes: ['PP', 'P', 'M', 'G', 'GG', 'XG', 'EG', 'G1', 'G2', 'G3', 'G4', 'T0', 'T1', 'T2', 'T4', 'T6', 'T8', 'T10', 'T12', 'T14'] },
];

const TECIDOS_CAMISETA = ['Dry Fit', 'Viscolycra', 'Malha Fria', 'Malha Piquê'];

// Em cada especificação do modelo, `variacoes` opcional:
//   - presente → habilita só essas variações
//   - ausente  → habilita TODAS as variações da especificação
type SpecRef = { nome: string; obrigatorio?: boolean; variacoes?: string[] };
const MODELOS: { linha: string; nome: string; descricao: string; especificacoes: SpecRef[] }[] = [
  // ── Camisetas: 3 modelagens, cada uma com sua faixa de tamanho ──
  {
    linha: 'Camisetas',
    nome: 'Camiseta Básica',
    descricao: 'Camiseta de corte reto (tradicional), em diversos tecidos e golas.',
    especificacoes: [
      { nome: 'Tecido', obrigatorio: true, variacoes: TECIDOS_CAMISETA },
      { nome: 'Gola', obrigatorio: true },
      { nome: 'Personalização' },
      { nome: 'Tamanho', obrigatorio: true, variacoes: TAM_BASICA },
    ],
  },
  {
    linha: 'Camisetas',
    nome: 'Camiseta Baby Look',
    descricao: 'Camiseta baby look (corte acinturado, feminino), em diversos tecidos e golas.',
    especificacoes: [
      { nome: 'Tecido', obrigatorio: true, variacoes: TECIDOS_CAMISETA },
      { nome: 'Gola', obrigatorio: true },
      { nome: 'Personalização' },
      { nome: 'Tamanho', obrigatorio: true, variacoes: TAM_BABYLOOK },
    ],
  },
  {
    linha: 'Camisetas',
    nome: 'Camiseta Infantil',
    descricao: 'Camiseta infantil, em diversos tecidos e golas.',
    especificacoes: [
      { nome: 'Tecido', obrigatorio: true, variacoes: TECIDOS_CAMISETA },
      { nome: 'Gola', obrigatorio: true },
      { nome: 'Personalização' },
      { nome: 'Tamanho', obrigatorio: true, variacoes: TAM_INFANTIL },
    ],
  },
  // ── Demais linhas: tamanho adulto PP–G4 ──
  {
    linha: 'Jalecos',
    nome: 'Jaleco Personalizado',
    descricao: 'Jalecos personalizados com bordado, silk e demais técnicas.',
    especificacoes: [
      { nome: 'Personalização' },
      { nome: 'Tamanho', obrigatorio: true, variacoes: TAM_ADULTO },
    ],
  },
  {
    linha: 'Moletons',
    nome: 'Moletom Personalizado',
    descricao: 'Moletons personalizados: com ou sem capuz, canguru ou aberto com zíper.',
    especificacoes: [
      { nome: 'Opções de Moletom', obrigatorio: true },
      { nome: 'Personalização' },
      { nome: 'Tamanho', obrigatorio: true, variacoes: TAM_ADULTO },
    ],
  },
  {
    linha: 'Scrubs',
    nome: 'Scrub (Pijama Cirúrgico)',
    descricao: 'Pijamas cirúrgicos (scrubs) em Two Way e Gabardine, personalizados.',
    especificacoes: [
      { nome: 'Tecido', obrigatorio: true, variacoes: ['Two Way', 'Gabardine'] },
      { nome: 'Personalização' },
      { nome: 'Tamanho', obrigatorio: true, variacoes: TAM_ADULTO },
    ],
  },
];

async function main() {
  console.log('[seed-real] Iniciando seed do catálogo real…');

  // 1. Linhas
  const linhaMap = new Map<string, number>();
  for (const l of LINHAS) {
    const linha = await prisma.linha.upsert({
      where: { nome: l.nome },
      create: { nome: l.nome, slug: slug(l.nome), cor: l.cor, icone: l.icone },
      update: { cor: l.cor, icone: l.icone, ativo: true },
    });
    linhaMap.set(l.nome, linha.id);
  }
  console.log(`[seed-real] ${linhaMap.size} linhas.`);

  // 2. Especificações + variações
  const especMap = new Map<string, number>();
  const variacaoMap = new Map<number, Map<string, number>>(); // especId → (valor → variacaoId)
  for (const e of ESPECIFICACOES) {
    const espec = await prisma.especificacao.upsert({
      where: { nome: e.nome },
      create: { nome: e.nome, ordem: e.ordem },
      update: { ordem: e.ordem, ativo: true },
    });
    especMap.set(e.nome, espec.id);
    const vmap = new Map<string, number>();
    for (let i = 0; i < e.variacoes.length; i++) {
      const v = await prisma.modeloVariacao.upsert({
        where: { especificacaoId_valor: { especificacaoId: espec.id, valor: e.variacoes[i] } },
        create: { especificacaoId: espec.id, valor: e.variacoes[i], ordem: i },
        update: { ordem: i },
      });
      vmap.set(e.variacoes[i], v.id);
    }
    variacaoMap.set(espec.id, vmap);
  }
  console.log(`[seed-real] ${especMap.size} especificações.`);

  // 3. Modelos + associações
  for (const m of MODELOS) {
    const linhaId = linhaMap.get(m.linha);
    if (!linhaId) continue;

    const modelo = await prisma.modelo.upsert({
      where: { linhaId_nome: { linhaId, nome: m.nome } },
      create: { linhaId, nome: m.nome, descricao: m.descricao },
      update: { descricao: m.descricao, ativo: true },
    });

    for (let i = 0; i < m.especificacoes.length; i++) {
      const ref = m.especificacoes[i];
      const especificacaoId = especMap.get(ref.nome);
      if (!especificacaoId) continue;

      const me = await prisma.modeloEspecificacao.upsert({
        where: { modeloId_especificacaoId: { modeloId: modelo.id, especificacaoId } },
        create: { modeloId: modelo.id, especificacaoId, obrigatorio: ref.obrigatorio ?? false, ordem: i },
        update: { obrigatorio: ref.obrigatorio ?? false, ordem: i },
      });

      const vmap = variacaoMap.get(especificacaoId)!;
      const valores = ref.variacoes ?? Array.from(vmap.keys());
      for (const valor of valores) {
        const variacaoId = vmap.get(valor);
        if (!variacaoId) continue;
        await prisma.modeloEspecificacaoVariacao.upsert({
          where: { modeloEspecificacaoId_variacaoId: { modeloEspecificacaoId: me.id, variacaoId } },
          create: { modeloEspecificacaoId: me.id, variacaoId },
          update: {},
        });
      }
    }
  }
  console.log(`[seed-real] ${MODELOS.length} modelos criados com especificações associadas.`);
  console.log('[seed-real] Concluído. Suba fotos, tabelas de medida e a cartela de cores pelo admin.');
}

main()
  .catch((e) => { console.error('[seed-real] ERRO:', e); process.exit(1); })
  .finally(() => prisma.$disconnect());
