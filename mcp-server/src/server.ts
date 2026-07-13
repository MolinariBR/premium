// @ts-nocheck
import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js"
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js"
import { z } from "zod"

const server = new McpServer({
  name: "premium-lub-erp-mcp",
  version: "1.0.0",
})

server.registerTool(
  "consultar_receita",
  {
    description: "Retorna o faturamento e métricas de receita da empresa ou filiais.",
    inputSchema: z.object({
      unidade: z.enum(["grupo", "matriz", "pinheiros", "campinas", "distribuidora"]).optional().default("grupo"),
    }),
  },
  async ({ unidade }) => {
    const data = {
      grupo: { valor: 2847392, trend: 12.3, periodo: '30 dias' },
      matriz: { valor: 1234567, trend: 8.3, periodo: '30 dias' },
      pinheiros: { valor: 847230, trend: 18.2, periodo: '30 dias' },
      campinas: { valor: 512345, trend: -3.1, periodo: '30 dias' },
      distribuidora: { valor: 253250, trend: 5.7, periodo: '30 dias' },
    };
    return {
      content: [{ type: "text", text: JSON.stringify(data[unidade as keyof typeof data]) }],
    };
  }
)

server.registerTool(
  "consultar_estoque",
  {
    description: "Retorna status do estoque (abaixo do mínimo, sem giro, etc.)",
    inputSchema: z.object({}),
  },
  async () => {
    const data = {
      abaixoMinimo: 14,
      semGiro: 8,
      valorTotal: 3456789,
      produtos: [
        { nome: 'Óleo Premium 5W30', qtd: 12, minimo: 50, status: 'critico' },
        { nome: 'Graxa EP2 Multiuso', qtd: 28, minimo: 40, status: 'baixo' },
        { nome: 'Fluído Hidráulico 46', qtd: 8, minimo: 30, status: 'critico' },
      ]
    };
    return { content: [{ type: "text", text: JSON.stringify(data) }] };
  }
)

server.registerTool(
  "listar_alertas",
  {
    description: "Lista alertas operacionais ativos",
    inputSchema: z.object({}),
  },
  async () => {
    const data = [
      { tipo: 'critico', mensagem: 'Estoque de Óleo Premium 5W30 será insuficiente em 3 dias', acao: 'Compra urgente' },
      { tipo: 'critico', mensagem: 'Fornecedor Petrobras atrasou 2 entregas consecutivas', acao: 'Avaliar fornecedor' },
      { tipo: 'medio', mensagem: 'Caixa consolidado pode ficar negativo em 3 dias', acao: 'Ver fluxo de caixa' },
    ];
    return { content: [{ type: "text", text: JSON.stringify(data) }] };
  }
)

server.registerTool(
  "consultar_saude",
  {
    description: "Retorna % de saúde por departamento",
    inputSchema: z.object({}),
  },
  async () => {
    const data = [
      { area: 'Financeiro', percentual: 98 },
      { area: 'Estoque', percentual: 91 },
      { area: 'Compras', percentual: 76 },
      { area: 'Fiscal', percentual: 89 },
    ];
    return { content: [{ type: "text", text: JSON.stringify(data) }] };
  }
)

server.registerTool(
  "ranking_produtos",
  {
    description: "Top 5 produtos por faturamento",
    inputSchema: z.object({}),
  },
  async () => {
    const data = [
      { nome: 'Óleo Premium 5W30', valor: 342890 },
      { nome: 'Graxa EP2 Multiuso', valor: 287450 },
      { nome: 'Óleo Diesel 15W40', valor: 245120 },
    ];
    return { content: [{ type: "text", text: JSON.stringify(data) }] };
  }
)

server.registerTool(
  "ranking_clientes",
  {
    description: "Top 5 clientes por volume",
    inputSchema: z.object({}),
  },
  async () => {
    const data = [
      { nome: 'Translog Transportes', valor: 487230 },
      { nome: 'Metalúrgica São Paulo', valor: 345670 },
      { nome: 'Agropecuária Horizonte', valor: 298450 },
    ];
    return { content: [{ type: "text", text: JSON.stringify(data) }] };
  }
)

server.registerTool(
  "consultar_nfe",
  {
    description: "Status de NF-es (pendentes, rejeitadas)",
    inputSchema: z.object({}),
  },
  async () => {
    const data = { emitidas: 1247, pendentes: 7, rejeitadas: 2, eventosFiscais: 3 };
    return { content: [{ type: "text", text: JSON.stringify(data) }] };
  }
)

server.registerTool(
  "consultar_fluxo_caixa",
  {
    description: "Saldo, recebimentos e pagamentos do dia",
    inputSchema: z.object({}),
  },
  async () => {
    const data = {
      recebimentosDia: 89450,
      pagamentosDia: 67230,
      saldoPrevisto: 22220,
      contasReceberVencidas: 45230,
      contasPagarVencidas: 12340,
    };
    return { content: [{ type: "text", text: JSON.stringify(data) }] };
  }
)

async function main() {
  const transport = new StdioServerTransport()
  await server.connect(transport)
  console.error("MCP Server Premium Lub rodando...")
}

main().catch(console.error)
