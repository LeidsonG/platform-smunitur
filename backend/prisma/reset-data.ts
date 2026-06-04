/**
 * Apaga TODOS os dados de negócio (linhas, modelos, especificações, variações,
 * orçamentos e histórico), **preservando os usuários admin** (você não perde o login).
 *
 * Uso:  npm run db:reset-data
 *
 * Pensado para limpar dados de teste/demo sem deixar resíduo no banco.
 * NÃO remove as imagens enviadas — para limpeza completa (banco + uploads),
 * use o wrapper: scripts/reset-test-data.sh
 *
 * Para um reset TOTAL (zera até os IDs auto-incrementais e recria o admin a
 * partir do .env), prefira:  npx prisma migrate reset --force
 */
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  // Ordem segura: filhos antes dos pais (respeita as foreign keys).
  await prisma.orcamentoStatusHistorico.deleteMany();
  await prisma.orcamentoEspecificacao.deleteMany();
  await prisma.orcamento.deleteMany();
  await prisma.modeloEspecificacaoVariacao.deleteMany();
  await prisma.modeloEspecificacao.deleteMany();
  await prisma.modeloVariacao.deleteMany();
  await prisma.modelo.deleteMany();
  await prisma.especificacao.deleteMany();
  await prisma.linha.deleteMany();

  const admins = await prisma.usuarioAdmin.count();
  console.log(`[reset-data] Dados de negócio apagados. ${admins} usuário(s) admin preservado(s).`);
}

main()
  .catch((e) => { console.error('[reset-data] ERRO:', e); process.exit(1); })
  .finally(() => prisma.$disconnect());
