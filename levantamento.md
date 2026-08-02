# Checklist de Coleta de Dados — Diagnóstico para Reestruturação (Financeiro + Tecnológico)

**Legenda de aplicação:** `Grupo` = as 3 empresas · `PL` = Premium Lub · `FR` = Frota de Caminhões · `PC` = Postos de Combustível

Baseado em prática de due diligence financeira/contábil/fiscal e em frameworks de assessment técnico de modernização de sistemas (5 pilares: infraestrutura, código, dados, DevOps, equipe). Marque `[ ]` conforme for coletando. Itens sem dado disponível: marque como **"não mensurado"**, nunca deixe em branco.

---

## 1. Societário e Jurídico

| ☐ | Dado a coletar | Aplica-se a | Fonte | Formato esperado |
|---|---|---|---|---|
| [ ] | Contrato social / estatuto atualizado e última alteração | Grupo | Junta Comercial / contador | Cópia registrada |
| [ ] | Quadro societário atual (sócios e % de participação) | Grupo | Contrato social | Lista nome + % |
| [ ] | Certidão de regularidade na Junta Comercial | Grupo | Junta Comercial do estado | Certidão |
| [ ] | Certidão de falência e recuperação judicial | Grupo | TJ do estado da matriz | Certidão negativa |
| [ ] | Processos judiciais em curso (cível, trabalhista, tributário) | Grupo | Jurídico interno / advogado / consulta processual | Lista: nº processo, valor da causa, risco (provável/possível/remoto) |
| [ ] | Contratos relevantes vigentes (fornecedores-chave, distribuidoras, franquias, arrendamento de posto) | Grupo | Jurídico / arquivo de contratos | Cópia + vigência + cláusulas de rescisão |
| [ ] | Licenças e autorizações de funcionamento (ANP para postos, ambientais, bombeiros, vigilância sanitária) | PC, PL | Órgão emissor (ANP, prefeitura, corpo de bombeiros) | Cópia + validade |
| [ ] | Registros de marca/patente (se houver) | Grupo | INPI | Certificado ou processo em andamento |

---

## 2. Contábil e Fiscal

| ☐ | Dado a coletar | Aplica-se a | Fonte | Formato esperado |
|---|---|---|---|---|
| [ ] | Balanço patrimonial dos últimos 3 anos | Grupo | Contabilidade | PDF/planilha, por ano |
| [ ] | DRE (Demonstração do Resultado) mensal dos últimos 12 meses | Grupo | Contabilidade | Planilha ou PDF, por mês |
| [ ] | ECD e ECF (Escrituração Contábil Digital e Fiscal) dos últimos exercícios | Grupo | Contador / SPED | Arquivo SPED |
| [ ] | Regime tributário atual (Lucro Real, Presumido, Simples) | Grupo | Contador | Documento de opção |
| [ ] | Certidões negativas de débito: Receita Federal, Estadual, Municipal, FGTS, Trabalhista | Grupo | Receita Federal, Sefaz, prefeitura, Caixa (FGTS), TST (CNDT) | Certidão por órgão |
| [ ] | Consulta a protestos e restrição de crédito (CENPROT, Serasa, SPC) | Grupo | CENPROT / Serasa Experian | Relatório de consulta |
| [ ] | Contingências tributárias conhecidas (autos de infração, parcelamentos) | Grupo | Contador / jurídico tributário | Lista com valor e status |
| [ ] | Obrigações acessórias em dia (EFD-ICMS/IPI, EFD-Contribuições, DCTFWeb) | PL, PC (venda de mercadoria) | Contador | Confirmação de entrega + eventuais pendências |

---

## 3. Financeiro, Pagamentos e Estrutura de Capital

| ☐ | Dado a coletar | Aplica-se a | Fonte | Formato esperado |
|---|---|---|---|---|
| [ ] | Faturamento bruto mensal (últimos 12 meses) | Grupo | Contabilidade | Valor em R$, por mês |
| [ ] | Capital de giro atual (ativo circulante − passivo circulante) | Grupo | Balanço patrimonial | Valor em R$ |
| [ ] | Prazo médio de recebimento (PMR) e prazo médio de pagamento (PMP) | Grupo | Financeiro | Dias |
| [ ] | Endividamento total: empréstimos, financiamentos, debêntures | Grupo | Contratos bancários / balanço | Valor, credor, taxa, vencimento |
| [ ] | Garantias dadas em contratos de dívida (avais, penhor, alienação fiduciária) | Grupo | Contratos de crédito | Descrição por contrato |
| [ ] | Taxas de gateways/adquirentes por bandeira (crédito, débito, Pix) | PL, PC | Contrato com adquirente / extrato da maquininha | % + valor fixo, por bandeira |
| [ ] | Valor total pago em taxas de adquirência no último ano | PL, PC | Extratos consolidados | Valor em R$/ano |
| [ ] | Custo de antecipação de recebíveis (taxa de desconto) | Grupo | Banco / adquirente | % ao mês |
| [ ] | Volume financeiro antecipado por mês | Grupo | Extrato bancário | Valor em R$/mês |
| [ ] | Inadimplência: valor perdido com calote no último ano | PL (atacado), FR (fretes) | Contabilidade / cobrança | Valor em R$/ano |
| [ ] | Custo com TED/DOC/Pix para pagamentos internos | Grupo | Extrato bancário | Valor em R$/mês + nº transações |
| [ ] | Custo bancário total (manutenção de conta, boletos, taxas diversas) | Grupo | Extrato / contrato com banco | Valor em R$/mês |

---

## 4. Recursos Humanos e Trabalhista

| ☐ | Dado a coletar | Aplica-se a | Fonte | Formato esperado |
|---|---|---|---|---|
| [ ] | Headcount total por área/função | Grupo | RH | Lista: área, cargo, quantidade |
| [ ] | Folha de pagamento total (salário + encargos + benefícios) | Grupo | RH / folha | Valor em R$/mês |
| [ ] | Folha específica do setor de conciliação/backoffice | Grupo | RH | Valor em R$/mês + nº de funcionários |
| [ ] | Passivos trabalhistas (processos, reclamatórias em curso) | Grupo | Jurídico trabalhista / CNDT | Lista com valor da causa e status |
| [ ] | Turnover (rotatividade) dos últimos 12 meses | Grupo | RH | Percentual |
| [ ] | Descrição das tarefas manuais repetitivas por setor | Grupo | Entrevista com gestores | Lista de tarefas |
| [ ] | Tempo médio gasto por tarefa manual (ex: conferir extrato, dar baixa) | Grupo | Entrevista / observação direta | Minutos/horas por tarefa |

---

## 5. Tecnologia — Infraestrutura

| ☐ | Dado a coletar | Aplica-se a | Fonte | Formato esperado |
|---|---|---|---|---|
| [ ] | Inventário de servidores/VPS/on-premise em uso | Grupo | TI interno / provedor | Especificação + custo/mês |
| [ ] | Gasto com nuvem (AWS, Azure, GCP etc.) | Grupo | Fatura do provedor | Valor em R$/mês |
| [ ] | Gasto com banco de dados gerenciado | Grupo | Fatura do provedor | Valor em R$/mês |
| [ ] | Capacidade de escalar a infraestrutura atual sob pico de demanda | Grupo | TI interno | Descrição / relato de incidentes |
| [ ] | Política de backup e recuperação de desastre existente | Grupo | TI interno | Descrição + última vez testada |
| [ ] | Incidentes de indisponibilidade (downtime) nos últimos 12 meses | Grupo | TI interno / logs | Nº de incidentes + duração total |

---

## 6. Tecnologia — Código, Dados e Sistemas

| ☐ | Dado a coletar | Aplica-se a | Fonte | Formato esperado |
|---|---|---|---|---|
| [ ] | Lista de todos os softwares pagos (ERP, PDV, CRM, apps) com valor mensal | Grupo | Financeiro / contratos | Nome, fornecedor, valor/mês, nº licenças |
| [ ] | Contratos de licenciamento vigentes (vigência, multa de rescisão) | Grupo | Jurídico / contratos | Cópia ou resumo |
| [ ] | Linguagens, frameworks e versões dos sistemas legados em uso | Grupo | TI interno / fornecedor do sistema | Nome + versão + ano de implantação |
| [ ] | Dependências obsoletas ou sem suporte (EOL) identificadas | Grupo | TI interno | Lista |
| [ ] | Sistemas que não se integram entre si (retrabalho manual) | Grupo | Entrevista com operacional | Lista de sistemas + o que é digitado manualmente |
| [ ] | Qualidade e formato dos dados armazenados (estruturados, dispersos, duplicados) | Grupo | TI interno / análise de banco de dados | Relato + amostra de dados |
| [ ] | Custo de manutenção de TI terceirizada / consultoria | Grupo | Contrato / notas fiscais | Valor em R$/mês |
| [ ] | Existência de testes automatizados, CI/CD, versionamento de código | Grupo (se houver dev interno) | TI interno | Sim/não + descrição das práticas |

---

## 7. Operacional Transversal (Intercompany)

| ☐ | Dado a coletar | Aplica-se a | Fonte | Formato esperado |
|---|---|---|---|---|
| [ ] | Volume mensal de operações intercompany (frota abastece no posto, compra em lubrificantes, etc.) | Grupo | Relatório de conciliação interna | Nº de operações/mês + valor total |
| [ ] | Como esses acertos são registrados hoje | Grupo | Entrevista com financeiro | Descrição do processo (planilha, papel, sistema) |
| [ ] | Tempo médio para fechar a conciliação intercompany mensal | Grupo | Entrevista com backoffice | Dias/horas |

---

## 8. Premium Lub (Atacado, Varejo e Serviços)

| ☐ | Dado a coletar | Fonte | Formato esperado |
|---|---|---|---|
| [ ] | Valor de estoque perdido (vencido, extraviado, avariado) no último ano | Controle de estoque / inventário físico | Valor em R$/ano |
| [ ] | Giro de estoque (curva ABC de produtos) | Sistema de estoque ou planilha de vendas | Lista de produtos com classificação A/B/C |
| [ ] | Margem por produto/linha (lubrificante, peças, serviço) | Sistema de vendas | Percentual por linha |
| [ ] | Tempo médio para gerar um orçamento no sistema atual | Observação direta com vendedor/mecânico | Minutos por orçamento |
| [ ] | Nº de orçamentos feitos por dia/mês | Sistema de vendas ou PDV | Quantidade |
| [ ] | Taxa de conversão orçamento → venda fechada | Sistema de vendas | Percentual |

---

## 9. Frota de Caminhões

| ☐ | Dado a coletar | Fonte | Formato esperado |
|-----|-----------------------------------------------------------------------|----------------------------------------|-----------------------|
| [ ] | Valor mensal liberado em adiantamentos (pedágio, alimentação, diária) | Financeiro / controle de caixa         | Valor em R$/mês       |
| [ ] | Processo atual de conciliação desses adiantamentos                    | Entrevista com financeiro              | Descrição do processo |
| [ ] | Tempo médio entre entrega da carga e emissão da fatura ao cliente     | Setor de faturamento                   | Dias                  |
| [ ] | Motivo do atraso na emissão (ex: espera de canhoto físico)            | Entrevista com faturamento             | Descrição             |
| [ ] | Nº de fretes realizados por mês                                       | Sistema de gestão de frota ou planilha | Quantidade/mês        |
| [ ] | Consumo médio de combustível por veículo (km/litro) | Controle de abastecimento | km/l, por veículo |
| [ ] | Custo de combustível por km rodado | Controle de abastecimento | R$/km |
| [ ] | Comparativo de consumo entre motoristas (ranking) | Controle de abastecimento | Ranking com litros/km por motorista |
| [ ] | Taxa de preenchimento do tanque (volume abastecido vs. capacidade) | Controle de abastecimento | Percentual |
| [ ] | Tempo de motor ocioso (parado ligado) | Telemetria, se houver, ou relato | Horas/mês ou % do tempo total |
| [ ] | Custo de manutenção por veículo (peças + mão de obra) | Controle de manutenção | Valor em R$/mês, por veículo |
| [ ] | Multas de trânsito associadas a rotas/motoristas | Controle interno / órgão de trânsito | Nº de multas + valor |
| [ ] | Rotas planejadas vs. realizadas | Sistema de roteirização, se houver | Percentual de aderência |

---

## 10. Rede de Postos de Combustível

| ☐ | Dado a coletar | Fonte | Formato esperado |
|---|---|---|---|
| [ ] | Volume de vendas por tipo de combustível (gasolina, etanol, diesel) | Sistema de bombas / ERP do posto | Litros/mês, por tipo |
| [ ] | Margem por produto (combustível, conveniência, serviços) | Sistema de vendas | Percentual por linha |
| [ ] | Percentual retido por programas de fidelidade/cashback de terceiros | Contrato com a plataforma | Percentual sobre vendas |
| [ ] | Valor total pago a esses programas no último ano | Extrato financeiro | Valor em R$/ano |
| [ ] | Tempo gasto por turno para fechamento de caixa de pista | Observação direta com gerente de turno | Minutos/horas por turno |
| [ ] | Divergências no fechamento de caixa (frequência e valor médio) | Relatório de fechamento | Ocorrências/mês + valor em R$ |
| [ ] | Nº de bombas e maquininhas por posto | Levantamento físico | Quantidade |
| [ ] | Controle de estoque de combustível (variação de tanque, possíveis vazamentos/desvios) | Sistema de medição de tanque | Litros de diferença/mês |
| [ ] | Certidão de regularidade junto à ANP por posto | ANP | Certidão por unidade |

---

## Notas de uso

- Documentos oficiais (certidões, balanços, contratos) devem ser pedidos como cópia original — não como resumo verbal do gestor.
- Itens jurídicos e fiscais (blocos 1 e 2) geralmente exigem apoio de contador e advogado da própria empresa para reunir; vale marcar responsável por item.
- Para os blocos técnicos (5 e 6), se não houver TI interno estruturado, essas respostas virão principalmente de entrevista com quem hoje "resolve" os problemas de sistema no dia a dia — geralmente o próprio backoffice.
- Uma cópia deste arquivo pode ser usada por empresa, aplicando os blocos 1–7 (transversais) mais o bloco específico (8, 9 ou 10).