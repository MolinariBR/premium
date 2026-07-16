import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js"
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js"
import { z } from "zod"
import {
  alertas,
  analyticsIntelligence,
  compararMetricasAnalytics,
  clientesRfm,
  consultarContextoWidget,
  consultarDashboardContext,
  consultarMetricaAnalytics,
  departamentos,
  empresa,
  estoqueResumo,
  explicarAnomaliasAnalytics,
  financeiro,
  fiscal,
  frotaClientes,
  fornecedores,
  funcionarios,
  geografico,
  listarMetricasAnalytics,
  logistica,
  marketing,
  orcamentos,
  preverMetricaAnalytics,
  previsoes,
  produtos,
  recomendacoes,
  regulatorioTributario,
  receitaPorUnidade,
  saudeDepartamentos,
  servicos,
  estrategia,
  unidades,
  vendas,
} from "./premium-lub-data.js"

const server = new McpServer({
  name: "premium-lub-erp-mcp",
  version: "1.0.0",
})

const text = data => ({
  content: [{ type: "text", text: JSON.stringify(data) }],
})

const analyticsModuleSchema = z.enum([
  "todos",
  "commercial",
  "stock",
  "products",
  "services",
  "customer",
  "fleet",
  "finance",
  "purchases",
  "employees",
  "logistics",
  "geographic",
  "marketing",
  "predictive",
  "prescriptive",
  "regulatory",
  "strategic",
])

server.registerTool(
  "consultar_perfil_empresa",
  {
    description: "Retorna perfil institucional, missão, visão, valores, atuação, produtos, serviços e unidades da Premium Lub.",
    inputSchema: z.object({}),
  },
  async () => text({ empresa, unidades, categoriasProdutos: [...new Set(produtos.map(p => p.categoria))], servicos }),
)

server.registerTool(
  "consultar_analytics_intelligence",
  {
    description: "Retorna os módulos de Decision Intelligence do Analytics, incluindo níveis operacional, analítico, preditivo e prescritivo.",
    inputSchema: z.object({
      modulo: analyticsModuleSchema.optional().default("todos"),
      periodo: z.string().optional().default("30 dias"),
      unidade: z.string().optional().default("grupo"),
    }),
  },
  async ({ modulo, periodo, unidade }) => text({ contexto: { periodo, unidade }, ...analyticsIntelligence(modulo) }),
)

server.registerTool(
  "listar_metricas_analytics",
  {
    description: "Lista métricas disponíveis para dashboards e widgets do Analytics Engine, com módulo, tipo, insight, recomendação e previsão.",
    inputSchema: z.object({
      filtros: z.record(z.any()).optional().default({}),
    }),
  },
  async ({ filtros }) => text(listarMetricasAnalytics(filtros)),
)

server.registerTool(
  "consultar_metrica_analytics",
  {
    description: "Retorna dados, insight, recomendação e previsão de uma métrica específica do Analytics Engine.",
    inputSchema: z.object({
      metricId: z.string(),
      filtros: z.record(z.any()).optional().default({}),
    }),
  },
  async ({ metricId, filtros }) => text(consultarMetricaAnalytics(metricId, filtros)),
)

server.registerTool(
  "consultar_contexto_widget",
  {
    description: "Retorna contexto de um widget do Analytics a partir do widgetId, metricId e filtros atuais da tela.",
    inputSchema: z.object({
      widgetId: z.string().optional(),
      metricId: z.string(),
      filtros: z.record(z.any()).optional().default({}),
    }),
  },
  async ({ widgetId, metricId, filtros }) => text(consultarContextoWidget({ widgetId, metricId, filtros })),
)

server.registerTool(
  "comparar_metricas",
  {
    description: "Compara duas ou mais métricas/widgets selecionados no Analytics Engine.",
    inputSchema: z.object({
      metricIds: z.array(z.string()).optional().default([]),
      filtros: z.record(z.any()).optional().default({}),
    }),
  },
  async ({ metricIds, filtros }) => text(compararMetricasAnalytics(metricIds, filtros)),
)

server.registerTool(
  "prever_metrica",
  {
    description: "Gera previsão simulada para uma métrica/widget do Analytics Engine.",
    inputSchema: z.object({
      metricId: z.string(),
      horizonte: z.string().optional().default("30 dias"),
      filtros: z.record(z.any()).optional().default({}),
    }),
  },
  async ({ metricId, horizonte, filtros }) => text(preverMetricaAnalytics(metricId, filtros, horizonte)),
)

server.registerTool(
  "explicar_anomalias",
  {
    description: "Explica anomalias, correlações e sazonalidade de uma métrica/widget do Analytics Engine.",
    inputSchema: z.object({
      metricId: z.string(),
      filtros: z.record(z.any()).optional().default({}),
    }),
  },
  async ({ metricId, filtros }) => text(explicarAnomaliasAnalytics(metricId, filtros)),
)

server.registerTool(
  "consultar_dashboard_context",
  {
    description: "Retorna contexto consolidado de dashboard, widgets, métricas e filtros para o Copiloto Analytics.",
    inputSchema: z.object({
      dashboardId: z.string().optional().default("premium-lub-executive"),
      widgetIds: z.array(z.string()).optional().default([]),
      metricIds: z.array(z.string()).optional().default([]),
      filtros: z.record(z.any()).optional().default({}),
    }),
  },
  async ({ dashboardId, widgetIds, metricIds, filtros }) => text(consultarDashboardContext({ dashboardId, widgetIds, metricIds, filtros })),
)

server.registerTool(
  "consultar_unidades",
  {
    description: "Lista unidades, cidades, contatos, gerentes, funcionários e status operacional.",
    inputSchema: z.object({
      cidade: z.string().optional(),
      uf: z.string().optional(),
    }),
  },
  async ({ cidade, uf }) => {
    const data = unidades.filter(unidade => {
      if (cidade && !unidade.cidade.toLowerCase().includes(cidade.toLowerCase())) return false
      if (uf && unidade.uf.toLowerCase() !== uf.toLowerCase()) return false
      return true
    })
    return text(data)
  },
)

server.registerTool(
  "consultar_receita",
  {
    description: "Retorna o faturamento, receita líquida e tendência por unidade.",
    inputSchema: z.object({
      unidade: z.string().optional().default("grupo"),
    }),
  },
  async ({ unidade }) => text(receitaPorUnidade(unidade)),
)

server.registerTool(
  "consultar_financeiro",
  {
    description: "Retorna indicadores financeiros, contas a receber, contas a pagar, pagamentos, despesas e fluxo de caixa.",
    inputSchema: z.object({}),
  },
  async () => text(financeiro),
)

server.registerTool(
  "consultar_despesas",
  {
    description: "Detalha despesas por categoria e pagamentos relevantes.",
    inputSchema: z.object({}),
  },
  async () => text({ periodo: financeiro.periodo, despesas: financeiro.despesas, pagamentos: financeiro.pagamentos }),
)

server.registerTool(
  "consultar_fluxo_caixa",
  {
    description: "Saldo, recebimentos, pagamentos, contas vencidas e saldo previsto.",
    inputSchema: z.object({}),
  },
  async () =>
    text({
      recebimentosDia: financeiro.recebimentosDia,
      pagamentosDia: financeiro.pagamentosDia,
      saldoPrevisto: financeiro.saldoPrevisto,
      contasReceber: financeiro.contasReceber,
      contasReceberVencidas: financeiro.contasReceberVencidas,
      contasPagar: financeiro.contasPagar,
      contasPagarVencidas: financeiro.contasPagarVencidas,
    }),
)

server.registerTool(
  "consultar_estoque",
  {
    description: "Retorna status do estoque, produtos críticos, valor total, estoque mínimo e sugestão de compra.",
    inputSchema: z.object({}),
  },
  async () => text(estoqueResumo()),
)

server.registerTool(
  "consultar_produtos",
  {
    description: "Lista produtos, categorias, preços, margens, estoque, mínimo e vendas dos últimos 30 dias.",
    inputSchema: z.object({
      categoria: z.string().optional(),
      criticos: z.boolean().optional().default(false),
    }),
  },
  async ({ categoria, criticos }) => {
    const data = produtos.filter(produto => {
      if (categoria && !produto.categoria.toLowerCase().includes(categoria.toLowerCase())) return false
      if (criticos && produto.estoque >= produto.minimo) return false
      return true
    })
    return text(data)
  },
)

server.registerTool(
  "ranking_produtos",
  {
    description: "Top produtos por faturamento estimado nos últimos 30 dias.",
    inputSchema: z.object({
      limite: z.number().optional().default(5),
    }),
  },
  async ({ limite }) => {
    const data = produtos
      .map(produto => ({ nome: produto.nome, categoria: produto.categoria, valor: Math.round(produto.precoMedio * produto.vendas30d), margem: produto.margem }))
      .sort((a, b) => b.valor - a.valor)
      .slice(0, limite)
    return text(data)
  },
)

server.registerTool(
  "consultar_servicos",
  {
    description: "Lista serviços automotivos, categorias, preço médio, tempo médio, ordens e margem.",
    inputSchema: z.object({
      categoria: z.string().optional(),
    }),
  },
  async ({ categoria }) => {
    const data = servicos.filter(servico => !categoria || servico.categoria.toLowerCase().includes(categoria.toLowerCase()))
    return text(data)
  },
)

server.registerTool(
  "consultar_departamentos",
  {
    description: "Lista departamentos, gestores, orçamento, despesas, resultado e saúde operacional.",
    inputSchema: z.object({}),
  },
  async () => text(departamentos),
)

server.registerTool(
  "consultar_saude",
  {
    description: "Retorna percentual de saúde operacional por departamento.",
    inputSchema: z.object({}),
  },
  async () => text(saudeDepartamentos()),
)

server.registerTool(
  "ranking_clientes",
  {
    description: "Top clientes por receita, segmento, recorrência e status de atraso.",
    inputSchema: z.object({
      limite: z.number().optional().default(5),
    }),
  },
  async ({ limite }) => text(vendas.clientes.slice(0, limite)),
)

server.registerTool(
  "consultar_clientes_rfm",
  {
    description: "Retorna segmentação RFM, LTV, clientes VIP, fiéis, em risco e perdidos.",
    inputSchema: z.object({}),
  },
  async () => text(clientesRfm),
)

server.registerTool(
  "consultar_frota_cliente",
  {
    description: "Retorna histórico e previsão de manutenção/troca por veículo de clientes de frota.",
    inputSchema: z.object({}),
  },
  async () => text(frotaClientes),
)

server.registerTool(
  "consultar_vendas",
  {
    description: "Retorna vendas por canal, vendedores, clientes, pedidos e ticket médio.",
    inputSchema: z.object({}),
  },
  async () => text(vendas),
)

server.registerTool(
  "consultar_orcamentos",
  {
    description: "Lista orçamentos, clientes, valores, status, probabilidade e vencimento.",
    inputSchema: z.object({
      status: z.string().optional(),
    }),
  },
  async ({ status }) => text(orcamentos.filter(orcamento => !status || orcamento.status.toLowerCase().includes(status.toLowerCase()))),
)

server.registerTool(
  "consultar_funcionarios",
  {
    description: "Retorna produtividade, absenteísmo, metas e performance por função.",
    inputSchema: z.object({}),
  },
  async () => text(funcionarios),
)

server.registerTool(
  "consultar_logistica",
  {
    description: "Retorna atrasos, rotas, custo por entrega, expedição e recebimento.",
    inputSchema: z.object({}),
  },
  async () => text(logistica),
)

server.registerTool(
  "consultar_geografia",
  {
    description: "Retorna mapas de calor simulados de vendas/clientes por região e potencial local.",
    inputSchema: z.object({}),
  },
  async () => text(geografico),
)

server.registerTool(
  "consultar_marketing",
  {
    description: "Retorna CAC, ROI, ROAS, origem de clientes e campanhas.",
    inputSchema: z.object({}),
  },
  async () => text(marketing),
)

server.registerTool(
  "consultar_previsoes",
  {
    description: "Retorna previsões cross-módulo de ruptura, recompra, meta, atraso e churn.",
    inputSchema: z.object({}),
  },
  async () => text(previsoes),
)

server.registerTool(
  "consultar_recomendacoes",
  {
    description: "Retorna recomendações prescritivas com prioridade, dono, prazo e impacto estimado.",
    inputSchema: z.object({}),
  },
  async () => text(recomendacoes),
)

server.registerTool(
  "consultar_regulatorio_tributario",
  {
    description: "Retorna radar legal/fiscal, eventos, impactos, calendário e compliance score.",
    inputSchema: z.object({}),
  },
  async () => text(regulatorioTributario),
)

server.registerTool(
  "consultar_estrategia",
  {
    description: "Retorna camada estratégica cruzando módulos para expansão, capital de giro e rentabilidade.",
    inputSchema: z.object({}),
  },
  async () => text(estrategia),
)

server.registerTool(
  "consultar_nfe",
  {
    description: "Status de NF-es, rejeições, eventos fiscais e impostos.",
    inputSchema: z.object({}),
  },
  async () => text(fiscal),
)

server.registerTool(
  "consultar_fornecedores",
  {
    description: "Lista fornecedores, categoria, compras, entregas atrasadas, lead time e risco.",
    inputSchema: z.object({}),
  },
  async () => text(fornecedores),
)

server.registerTool(
  "listar_alertas",
  {
    description: "Lista alertas operacionais ativos por área, severidade, unidade e ação recomendada.",
    inputSchema: z.object({
      severidade: z.string().optional(),
      area: z.string().optional(),
    }),
  },
  async ({ severidade, area }) => {
    const data = alertas.filter(alerta => {
      if (severidade && alerta.tipo.toLowerCase() !== severidade.toLowerCase()) return false
      if (area && alerta.area.toLowerCase() !== area.toLowerCase()) return false
      return true
    })
    return text(data)
  },
)

async function main() {
  const transport = new StdioServerTransport()
  await server.connect(transport)
  console.error("MCP Server Premium Lub rodando...")
}

main().catch(console.error)
