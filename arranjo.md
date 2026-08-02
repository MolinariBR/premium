# Sistema Fintech — Arranjos e Conformidade Regulatória

**Documento de referência consolidado**
Versão: 2.0 (reorganização estrutural) · Data: 30/07/2026 · Status: documento interno de referência

---

## Sumário

**Material introdutório**
- [Sobre Este Documento](#sobre-este-documento)
- [Visão Geral do Ecossistema](#visão-geral-do-ecossistema)
- [Glossário de Termos e Siglas](#glossário-de-termos-e-siglas)

**Parte I — Arranjos Regulatórios**
1. [Arranjo Financeiro](#1-arranjo-financeiro)
2. [Arranjo Fiscal](#2-arranjo-fiscal)
3. [Arranjo Legal](#3-arranjo-legal)
4. [Arranjo LGPD](#4-arranjo-lgpd)
5. [Arranjo PLD/FT](#5-arranjo-pldft)
6. [Arranjo de Compliance](#6-arranjo-de-compliance)
7. [Arranjo de Segurança da Informação](#7-arranjo-de-segurança-da-informação)
8. [Arranjo de Governança](#8-arranjo-de-governança)
9. [Open Finance](#9-open-finance)

**Parte II — Arquitetura Operacional**
10. [Componentes Operacionais](#10-componentes-operacionais)
11. [Produtos Financeiros](#11-produtos-financeiros)
12. [Benefícios](#12-benefícios)

**Parte III — Consolidação**
13. [Matriz Consolidada de Conformidade](#13-matriz-consolidada-de-conformidade)
14. [Referências](#14-referências)

---

## Sobre Este Documento

**Objetivo.** Consolidar, em uma única referência, os oito arranjos regulatórios que sustentam a operação da fintech (financeiro, fiscal, legal, LGPD, PLD/FT, compliance, segurança da informação e governança), mais o capítulo de Open Finance, a arquitetura operacional de contas e produtos, e a base legal aplicável a cada um.

**Como o documento está organizado.** O conteúdo segue três blocos:

- **Parte I** trata dos arranjos regulatórios propriamente ditos — o "o quê" e o "com base em que lei". Cada seção segue o mesmo roteiro: *Descrição* (o que é e por que existe), *Descrição legal* (normas aplicáveis) e, por fim, os componentes, obrigações ou pontos de atenção práticos decorrentes.
- **Parte II** desce ao nível operacional — como as contas são segmentadas, quais produtos existem e quais benefícios são oferecidos ao usuário final. É aqui que os arranjos da Parte I "encontram" o produto real.
- **Parte III** consolida tudo em uma matriz de leitura rápida e lista as referências normativas e bibliográficas completas.

**Convenção de numeração.** As seções 1 a 14 mantêm a numeração original do documento-base, o que preserva todas as remissões internas (ex.: "ver Seção 7") já usadas ao longo do texto. As Partes I, II e III são um agrupamento visual sobre essa numeração, não uma renumeração.

**Convenções de escrita.** Nomes de leis, resoluções e circulares aparecem em **negrito** na primeira menção de cada seção. Tabelas são usadas para comparações e obrigações; texto corrido, para explicações conceituais.

---

## Visão Geral do Ecossistema

Antes de entrar nos arranjos regulatórios, vale situar dois componentes que aparecem repetidamente ao longo do documento — inclusive antes de sua descrição formal, na Seção 10:

- **Conta Simples** — ferramenta de uso **interno**, para pagamento de salários e gestão de despesas da própria operação (cartões corporativos, centros de custo). Não atende clientes finais.
- **Asaas** — instituição de pagamento autorizada pelo Banco Central que sustenta a **conta digital do cliente final** (PF, PJ, parceiros e lojistas da rede), com suporte a subcontas e split de pagamento. É o parceiro que, tecnicamente, exerce o papel de **BaaS/IP** dentro do arranjo financeiro.

Essa distinção — uma conta interna (folha e despesas) e uma conta voltada ao cliente (produtos financeiros) — é o que permite entender, desde a Seção 1, por que expressões como "BaaS (Asaas)" e "Correspondente Bancário" aparecem lado a lado como trilhas paralelas e não concorrentes. A descrição completa de ambas as contas, incluindo a lógica de subcontas, está na **Seção 10**.

---

## Glossário de Termos e Siglas

| Sigla / Termo | Significado |
|---|---|
| **BaaS** | Banking as a Service — modelo em que uma empresa não financeira (tomadora) oferece serviços financeiros por meio da infraestrutura de uma instituição autorizada (prestadora) |
| **IP** | Instituição de Pagamento — entidade autorizada pelo BCB a gerir contas de pagamento e emitir instrumentos de pagamento, sem realizar atividades privativas de instituição financeira |
| **SCD** | Sociedade de Crédito Direto — instituição financeira que opera exclusivamente por plataforma eletrônica, com recursos próprios |
| **FIDC** | Fundo de Investimento em Direitos Creditórios — veículo para securitização de recebíveis, destinado a investidores qualificados |
| **KYC** | Know Your Customer — identificação e verificação de clientes pessoa física |
| **KYB** | Know Your Business — identificação e verificação de clientes pessoa jurídica e parceiros |
| **PEP** | Pessoa Exposta Politicamente — cliente sujeito a diligência reforçada em PLD/FT |
| **PLD/FT** | Prevenção à Lavagem de Dinheiro e ao Financiamento do Terrorismo |
| **COAF** | Conselho de Controle de Atividades Financeiras — recebe comunicações de operações suspeitas |
| **LGPD** | Lei Geral de Proteção de Dados (Lei nº 13.709/2018) |
| **ANPD** | Autoridade Nacional de Proteção de Dados — fiscaliza e sanciona no âmbito da LGPD |
| **DPO / Encarregado** | Pessoa indicada pelo controlador/operador como canal entre titular, empresa e ANPD |
| **CET** | Custo Efetivo Total — indicador obrigatório de transparência em operações de crédito (CDC) |
| **IOF** | Imposto sobre Operações Financeiras (crédito, câmbio, seguro) |
| **ISS** | Imposto sobre Serviços, de competência municipal |
| **PIS/COFINS** | Contribuições federais sobre a receita; regime cumulativo (bancos) vs. não cumulativo (instituições de pagamento) |
| **IBS/CBS** | Imposto sobre Bens e Serviços / Contribuição sobre Bens e Serviços — novo IVA dual da Reforma Tributária (LC 214/2025) |
| **CMN** | Conselho Monetário Nacional |
| **BCB** | Banco Central do Brasil |
| **CVM** | Comissão de Valores Mobiliários |
| **MFA** | Autenticação multifator |
| **SGSI** | Sistema de Gestão de Segurança da Informação (ISO 27001) |
| **PIMS** | Sistema de Gestão de Privacidade da Informação (ISO 27701) |
| **ASVS** | Application Security Verification Standard (OWASP) |
| **RACI** | Matriz de responsabilidades (Responsável, Aprovador, Consultado, Informado) |
| **KPI** | Indicador-chave de desempenho |
| **CDC** | Código de Defesa do Consumidor (Lei nº 8.078/1990) |
| **SCR** | Sistema de Informações de Crédito do Banco Central |
| **CDD / EDD** | Customer Due Diligence / Enhanced Due Diligence |
| **BCP / DRP** | Plano de Continuidade de Negócios / Plano de Recuperação de Desastres |

---

# Parte I — Arranjos Regulatórios

Os nove capítulos a seguir cobrem os arranjos que, juntos, sustentam a operação: financeiro, fiscal, legal, LGPD, PLD/FT, compliance, segurança da informação, governança e Open Finance. Cada seção segue o roteiro descrito em "Sobre Este Documento": descrição, base legal e, por fim, obrigações ou componentes práticos.

## 1. Arranjo Financeiro

### Descrição
Conjunto de regras, contratos e integrações técnicas que conectam a plataforma às instituições autorizadas (BaaS, correspondente bancário, emissor de cartões, funding). É o arranjo que executa, de fato, a movimentação de dinheiro — contas, Pix, cartões, crédito — sempre por meio de parceiros regulados, nunca diretamente pela fintech não licenciada.

**Importante para este ecossistema específico:** BaaS e Correspondente Bancário não são alternativas mutuamente exclusivas — a regulamentação do Banco Central os trata como figuras distintas, mas nada impede que coexistam na mesma arquitetura, o que é aliás comum em operações que combinam conta digital com oferta de crédito. Nesta plataforma, cada um cobre uma trilha diferente:

```
Conta Digital
      │
      ▼
BaaS (Asaas)

Crédito
      │
      ▼
Correspondente Bancário

Funding
      │
      ▼
Instituição Financeira
```

O correspondente bancário aqui não é apenas uma opção regulatória alternativa ao BaaS — é um componente estrutural sempre que houver originação de crédito (consignado, antecipação salarial, crediário), pois é ele quem tipicamente executa a coleta documental, a identificação do cliente, parte do onboarding, o encaminhamento de propostas à instituição financeira parceira, e exige pessoas certificadas conforme as regras do parceiro. Nem todos os produtos financeiros da plataforma exigem correspondente bancário, porém todos os produtos de crédito ofertados deverão observar as regras aplicáveis a essa figura quando estruturados dessa forma.

### Descrição legal
- **Lei nº 4.595/1964** — Lei da Reforma do Sistema Financeiro Nacional, que cria o CMN e o Banco Central e reserva a captação e intermediação de recursos de terceiros a instituições autorizadas.
- **Lei nº 12.865/2013** — define os arranjos de pagamento como o conjunto de regras e procedimentos que disciplinam a prestação de determinado serviço de pagamento ao público, aceito por mais de um recebedor, e cria a figura da instituição de pagamento (IP), que pode gerir contas de pagamento, emitir instrumentos de pagamento e converter moeda física em eletrônica, sendo vedada às instituições de pagamento a realização de atividades privativas de instituições financeiras.
- **Resolução Conjunta CMN/BCB nº 16/2025** (publicada em 28/11/2025) — regulamenta especificamente o modelo de **Banking as a Service (BaaS)**. O Banco Central esclarece que o BaaS permite que empresas de diversos segmentos (tomadoras) disponibilizem serviços financeiros e de pagamento a clientes por meio da integração com a infraestrutura de instituições autorizadas a funcionar pelo BCB, com o objetivo principal de mitigar riscos aos clientes e partes envolvidas, incorporando segurança jurídica aos negócios e preservando a higidez do mercado financeiro. A norma estabelece que a instituição prestadora (sempre financeira ou de pagamento, autorizada pelo BCB) assume responsabilidade integral por confiabilidade, integridade, disponibilidade, segurança e sigilo dos serviços, sendo expressamente vedado compartilhar ou diluir essa responsabilidade com a tomadora — a prestadora responde perante o BCB mesmo quando a operação é executada materialmente por outro agente. A norma também **veda contas-bolsão**, proíbe que a tomadora utilize em seu nome termos como "Banco" ou "Banking" sem autorização do BCB, e exige políticas de segurança, controles internos e compliance, inclusive de PLD/FT. Confederações de serviço de cooperativas centrais de crédito e administradoras de consórcio não podem atuar como prestadoras ou tomadoras de BaaS. Instituições com contratos vigentes devem se adequar até **31/12/2026**, com prazo de 90 dias para autoavaliação e comunicação de conformidade ao supervisor.
- **Resolução CMN nº 4.935/2021** — disciplina a contratação de **correspondentes bancários**, definindo que o correspondente atua por conta e sob as diretrizes da instituição contratante, sendo que esta assume inteira responsabilidade pelo atendimento prestado aos clientes e usuários por meio do correspondente contratado. Cabe à instituição contratante (o parceiro financeiro, não a fintech) garantir a integridade, a confiabilidade, a segurança e o sigilo das transações realizadas por meio do contratado.
- **Resolução CMN nº 4.656/2018** — regula a **Sociedade de Crédito Direto (SCD)**, definida como instituição financeira que tem por objeto a realização de operações de empréstimo, financiamento e aquisição de direitos creditórios exclusivamente por meio de plataforma eletrônica, com utilização de recursos financeiros que tenham como única origem capital próprio, o que a torna a estrutura de destino natural na fase de internalização do funding (Fase 4 do roadmap).
- **FIDC e Securitizadora** — a SCD pode vender ou cessionar seus créditos apenas para fundos de investimento em direitos creditórios cujas cotas sejam destinadas exclusivamente a investidores qualificados, ou companhias securitizadoras que distribuam os ativos securitizados exclusivamente a investidores qualificados, conforme regulamentação da CVM. A regulação de FIDCs está hoje consolidada na **Resolução CVM nº 175/2022**, e a securitização, na **Lei nº 14.430/2022**.

### Obrigações decorrentes
| Fase do Roadmap | Estrutura | Exigência regulatória principal |
|---|---|---|
| Fase 1 | BaaS + Correspondente + Emissor White Label | Contrato formal (RC 16/2025), política de contratação (Res. CMN 4.935/2021) |
| Fase 2–3 | Motor de Crédito + Funding compartilhado | Análise de risco de crédito, CDC (Lei 8.078/1990) |
| Fase 4 | SCD própria | Autorização de funcionamento pelo BCB (Res. CMN 4.656/2018) |
| Fase 5–6 | FIDC / Securitizadora | Registro CVM, distribuição a investidores qualificados |

---

## 2. Arranjo Fiscal

### Descrição
Conjunto de regras tributárias aplicáveis a cada operação e a cada personagem jurídico do arranjo (a fintech orquestradora, os parceiros BaaS/IP, o correspondente, a SCD, o FIDC). Como a plataforma delega a execução regulada a terceiros, o arranjo fiscal deve mapear **quem é o contribuinte de cada tributo em cada operação** — o que muda conforme o parceiro escolhido e conforme a fase evolutiva do negócio.

### Descrição legal
- **Regime geral**: o enquadramento tributário de uma instituição de pagamento não decorre apenas da Lei nº 12.865/2013, mas também do Código Tributário Nacional, cujo art. 4º determina que a natureza jurídica específica do tributo é definida pelo fato gerador da obrigação — sendo necessário identificar se a operação configura prestação de serviço, operação de crédito ou circulação de valores, para fins de ISS, IOF ou PIS/Cofins.
- **PIS/COFINS**: até a Reforma Tributária, havia assimetria relevante entre bancos e fintechs — bancos comerciais e seguradoras estão obrigatoriamente submetidos ao regime cumulativo de PIS/Cofins, enquanto instituições de pagamento e gestoras de recursos operam sob o regime não cumulativo, o que historicamente beneficiava as fintechs.
- **Reforma Tributária — Lei Complementar nº 214/2025**: com o novo IVA dual (**IBS/CBS**), essa assimetria é reduzida. A norma determina, em rol taxativo, que os arranjos de pagamento — incluídas as operações dos instituidores, das instituições de pagamento e a liquidação antecipada de recebíveis — estarão sujeitos a um regime específico de tributação. Para a fintech, isso significa que **antecipação de salário e antecipação de recebíveis** (cashback/crédito) passam a ter tratamento tributário próprio a monitorar a partir da vigência plena da reforma.
- **FIDC**: a mesma LC 214/2025 prevê, nos arts. 193 e 219, hipóteses de incidência do IBS e da CBS sobre operações realizadas por FIDCs que antecipem recebíveis comerciais ou recebíveis de arranjos de pagamento — tributação que antes não existia sobre essas estruturas, relevante para a fase de funding via FIDC.
- **IOF**: continua sendo tributo federal aplicável a operações de crédito, câmbio e seguro; a principal alteração no IOF decorrente da reforma está prevista para 1º de janeiro de 2027, quando o art. 153, V, da Constituição Federal terá sua redação alterada — ponto de atenção para o roadmap de crédito e antecipação salarial da fintech.
- **Sigilo fiscal e cruzamento com o Fisco**: a **Lei Complementar nº 105/2001**, além de regular sigilo bancário, também disciplina o fornecimento de dados de movimentação financeira à Receita Federal, relevante para a apuração de tributos sobre as operações da conta digital.

### Pontos de atenção fiscal por arranjo
- **BaaS/Correspondente**: a receita da fintech (taxa de intermediação, comissão) tem natureza de prestação de serviço — sujeita a ISS municipal e PIS/COFINS não cumulativo, distinta da receita financeira do parceiro regulado.
- **Emissor de cartões**: o *interchange* e as tarifas de emissão têm regime específico dentro do arcabouço de arranjos de pagamento previsto na LC 214/2025.
- **Crédito consignado / antecipação salarial**: além do IOF sobre operações de crédito, há necessidade de escrituração específica junto ao empregador (ver Arranjo Legal, Seção 3, item Lei 10.820/2003).
- **Cashback e descontos**: devem ser tratados fiscalmente conforme a natureza — benefício comercial (sem incidência tributária direta ao usuário) versus receita de intermediação da fintech (tributável).

---

## 3. Arranjo Legal

### Descrição
Conjunto de contratos, autorizações e obrigações jurídicas que sustentam a relação entre a fintech, os parceiros regulados e o usuário final (CPF/CNPJ, funcionário, cliente, parceiro comercial). Cobre desde o contrato de adesão do usuário até os contratos de parceria BaaS, consignado e emissão de cartões.

### Descrição legal
- **Lei nº 12.865/2013** — já citada no Arranjo Financeiro, é também a base legal que classifica juridicamente a fintech como **tomadora de serviços de BaaS** ou, se obtiver autorização própria, como **instituição de pagamento**. Estabelece ainda princípios cogentes que qualquer arranjo deve observar, como interoperabilidade, solidez, acesso não discriminatório e, em especial, atendimento às necessidades dos usuários finais — liberdade de escolha, segurança, proteção de seus interesses econômicos, tratamento não discriminatório, privacidade e proteção de dados pessoais, transparência e acesso a informações claras e completas sobre as condições de prestação de serviços.
- **Lei Complementar nº 105/2001 (Sigilo Bancário)** — aplica-se a toda instituição financeira e, por extensão contratual, à fintech que trata dados bancários de clientes via parceiros. O art. 1º estabelece que as instituições financeiras conservarão sigilo em suas operações ativas e passivas e nos serviços prestados, com exceções específicas como a troca de informações entre instituições financeiras para fins cadastrais, observadas as normas do CMN e do BCB. Essa lei se aplica às operações realizadas em instituições financeiras, fintechs e outras sociedades do mercado financeiro, o que torna o sigilo uma obrigação contratual repassada da fintech aos seus parceiros BaaS/IP.
- **Lei nº 10.820/2003 (Crédito Consignado)** — base legal do produto "Empréstimo Consignado" e "Antecipação Salarial" descritos no escopo. Estabelece que é obrigação do empregador prestar informações ao empregado e à instituição consignatária, efetuar os descontos autorizados na folha de pagamento e repassar o valor à instituição consignatária no prazo previsto em regulamento, sendo vedado impor qualquer condição não prevista na lei. Foi atualizada pela **Lei nº 15.179/2025 (Crédito do Trabalhador)**, que trouxe mudanças significativas nas regras do crédito consignado para trabalhadores do setor privado, com a operacionalização passando a ocorrer por meio da integração entre os sistemas Portal Emprega Brasil, eSocial e FGTS Digital, com apoio do Domicílio Eletrônico Trabalhista. Este é o marco legal central para o produto de consignado privado da fintech, já que ela **não é o empregador**, mas depende do convênio com a empresa empregadora e da instituição consignatária parceira.
- **Código de Defesa do Consumidor (Lei nº 8.078/1990)** — aplica-se a todos os contratos com clientes CPF/CNPJ (conta, cartões, crédito, benefícios), exigindo transparência, informação clara sobre custos (CET), vedação a cláusulas abusivas e direito de arrependimento em contratações a distância.
- **Lei do Cadastro Positivo (Lei nº 12.414/2011)** e regras de **Sistema de Informações de Crédito (SCR)** — relevantes para a concessão de crédito/crediário, especialmente quanto ao compartilhamento de dados de adimplência entre instituições, desde que obtida autorização específica do cliente para essa finalidade, conforme a Resolução CMN nº 3.658/2008.
- **Marco Civil da Internet (Lei nº 12.965/2014)** — aplicável ao aplicativo único da fintech (canal digital de contratação e atendimento).

### Estrutura contratual recomendada
1. **Contrato de Adesão do Usuário** (conta, cartão, crédito) — com CET, tarifas e condições claras (CDC).
2. **Contrato de Parceria BaaS** — com cláusulas de responsabilidade, SLA, sigilo e portabilidade de dados em caso de troca de parceiro (art. 4º dos princípios arquiteturais do documento base).
3. **Convênio de Consignado** — entre a fintech (ou parceiro consignatário) e o empregador, nos termos da Lei 10.820/2003.
4. **Contrato de Correspondente Bancário** — regulado pela Res. CMN nº 4.935/2021, com política de qualidade e remuneração formalizada.
5. **Contrato/Regulamento de Cessão de Créditos** — para as fases de FIDC/Securitizadora.

---

## 4. Arranjo LGPD

### Descrição
Conjunto de políticas, controles técnicos e bases legais que regem o tratamento de dados pessoais de clientes PF/PJ, funcionários e parceiros ao longo de todo o ciclo — cadastro, análise de crédito, movimentação financeira, cashback e comunicação. Este arranjo é transversal aos demais, pois toda operação financeira da fintech envolve dado pessoal (CPF, dados bancários, histórico de crédito, geolocalização de uso do cartão etc.).

### Descrição legal
- **Lei nº 13.709/2018 (LGPD)** — dispõe sobre o tratamento de dados pessoais, inclusive nos meios digitais, por pessoa natural ou pessoa jurídica de direito público ou privado, com o objetivo de proteger os direitos fundamentais de liberdade e de privacidade e o livre desenvolvimento da personalidade da pessoa natural.

- **Dados financeiros não são dados pessoais sensíveis (correção técnica relevante):** o art. 5º, II, da LGPD define dado pessoal sensível por meio de um **rol taxativo** — origem racial ou étnica, convicção religiosa, opinião política, filiação sindical ou a organização de caráter religioso/filosófico/político, dado referente à saúde ou à vida sexual, dado genético ou biométrico vinculado a pessoa natural. Dados financeiros e bancários não integram essa lista fechada, e a doutrina majoritária confirma que não é possível subsumi-los à categoria de dado sensível por analogia. A redação juridicamente correta é:

  > Dados financeiros constituem dados pessoais de elevada criticidade, protegidos simultaneamente pela LGPD, pela Lei Complementar nº 105/2001 (sigilo bancário) e pela regulamentação do Banco Central. Embora não sejam classificados como dados pessoais sensíveis pela LGPD, exigem elevado nível de proteção técnica, organizacional e contratual.

  Essa distinção importa na prática: dados sensíveis exigem consentimento específico e destacado (art. 11) e têm bases legais mais restritas; dados financeiros, por serem dados pessoais comuns de alta criticidade, seguem o regime do art. 7º, mas sua proteção reforçada vem de normas setoriais (sigilo bancário, regulação do BCB), não do regime de dado sensível da LGPD.

- **Bases legais predominantes no setor financeiro:** o documento não deve valorizar excessivamente o consentimento como base legal central. Na prática, uma fintech opera predominantemente sobre:
  - **execução de contrato** (art. 7º, V) — para a prestação dos serviços de conta, cartão e crédito contratados pelo próprio titular;
  - **cumprimento de obrigação legal ou regulatória** (art. 7º, II) — para KYC, PLD/FT, reporte ao BCB e ao COAF;
  - **proteção ao crédito** (art. 7º, X) — para consulta e alimentação de birôs de crédito e cadastro positivo;
  - **legítimo interesse** (art. 7º, IX), quando juridicamente cabível e devidamente documentado em teste de balanceamento — por exemplo, para prevenção a fraudes.

  O **consentimento** (art. 7º, I) deve ser reservado para as finalidades em que realmente é a base apropriada: marketing e campanhas, compartilhamento de dados com parceiros comerciais para fins de oferta, uso de geolocalização para ofertas, e adesão a programas de fidelidade opcionais.

- **Corresponsabilidade controlador–operador**: como a fintech opera com múltiplos parceiros (BaaS, correspondente, emissor de cartões), aplica-se o princípio de que controladores também podem ser corresponsabilizados por atos cometidos pelos operadores contratados, como a falta de implementação de medidas de segurança da informação e boas práticas de governança em privacidade. Isso exige que os contratos de parceria (Arranjo Legal, Seção 3) tragam cláusulas específicas de proteção de dados e auditoria.
- **Interseção com o sigilo bancário**: a regulação de instituições de pagamento e a LGPD compartilham aspectos em comum, como a confidencialidade assegurada por ambas as normas, de modo que o encarregado de dados (DPO) da fintech deve tratar sigilo bancário e LGPD como camadas complementares, não substitutas.
- **ANPD** — Autoridade Nacional de Proteção de Dados, responsável pela fiscalização e aplicação de sanções (art. 52 da LGPD), tendo o encarregado pelo tratamento de dados pessoais definido no art. 5º, VIII, como a pessoa indicada pelo controlador e operador para atuar como canal de comunicação entre o controlador, os titulares dos dados e a ANPD. A ANPD e o Banco Central mantêm Acordo de Cooperação Técnica para harmonizar a fiscalização de temas que envolvem dados financeiros, relevante especialmente para o Arranjo de Open Finance (Seção 9).

### Subcomponentes obrigatórios do Arranjo LGPD

#### 4.1 Privacidade
Aviso/Política de Privacidade acessível no app único, descrevendo dados coletados, finalidade, base legal, prazo de retenção e direitos do titular (acesso, correção, portabilidade, eliminação, revogação de consentimento — arts. 9º e 18 da LGPD).

#### 4.2 Contrato
Cláusulas de proteção de dados inseridas em todos os contratos de adesão (usuário) e de parceria (BaaS, correspondente, emissor), definindo papéis de controlador/operador, obrigações de segurança e responsabilidade em caso de incidente (art. 48 da LGPD — comunicação à ANPD e ao titular).

#### 4.3 Termos de Uso
Documento distinto da Política de Privacidade, regendo as regras de uso do aplicativo, cartões e demais produtos, com cláusulas de aceite eletrônico válidas conforme o Marco Civil da Internet.

#### 4.4 Políticas
Políticas internas de governança de dados: Política de Segurança da Informação, Política de Retenção e Descarte, Política de Resposta a Incidentes, e Política de Relacionamento com Parceiros (obrigações de LGPD repassadas contratualmente aos operadores BaaS/correspondente/emissor).

#### 4.5 Segurança
Controles técnicos e organizacionais exigidos tanto pela LGPD (art. 46) quanto pela regulação do BaaS — a Resolução Conjunta nº 16/2025 já exige, do parceiro prestador, requisitos de segurança e transparência dos serviços prestados no modelo de BaaS aos clientes. Ver detalhamento completo no Arranjo de Segurança da Informação (Seção 7).

---

## 5. Arranjo PLD/FT

### Descrição
Conjunto de políticas, controles e processos de **Prevenção à Lavagem de Dinheiro e ao Financiamento do Terrorismo**, aplicáveis à plataforma e replicados contratualmente aos parceiros (BaaS, correspondente, emissor). Embora a execução regulada seja delegada aos parceiros autorizados pelo BCB, a fintech, como orquestradora da experiência e detentora da relação com o cliente, deve manter seus próprios controles de onboarding e monitoramento, sob pena de corresponsabilização.

### Descrição legal
- **Lei nº 9.613/1998** — marco legal que tipifica os crimes de lavagem ou ocultação de bens, direitos e valores, cria o COAF (Conselho de Controle de Atividades Financeiras) e estabelece a obrigação de instituições financeiras, instituições de pagamento e demais entidades reguladas manterem programas internos de prevenção. Desde a reforma promovida pela **Lei nº 12.683/2012**, o rol de crimes antecedentes à lavagem deixou de ser taxativo, passando a admitir qualquer infração penal como possível origem dos recursos ilícitos — o que amplia significativamente o alcance da norma sobre as operações da plataforma.
- **Lei nº 13.260/2016** — disciplina o financiamento do terrorismo, complementando o marco da Lei 9.613/1998 (o "FT" da sigla PLD/FT).
- **Lei nº 13.810/2019** — dispõe sobre o cumprimento de sanções impostas por resoluções do Conselho de Segurança das Nações Unidas, base legal para a triagem de listas restritivas (sanctions screening).
- **Circular BCB nº 3.978/2020** — dispõe sobre a política, os procedimentos e os controles internos a serem adotados pelas instituições autorizadas a funcionar pelo Banco Central visando à prevenção da lavagem de dinheiro e do financiamento do terrorismo. É a norma técnica que, na prática, detalha KYC, KYB, identificação de beneficiário final e PEP (Pessoa Exposta Politicamente), e deve ser observada tanto pelo parceiro prestador (BaaS/IP) quanto refletida nos processos internos da fintech tomadora.
- **Resolução COAF nº 29/2017** — dispõe sobre os procedimentos a serem observados pelas pessoas reguladas pelo COAF, incluindo comunicação de operações suspeitas.

### Componentes obrigatórios do Arranjo PLD/FT
- **KYC (Know Your Customer)** — identificação e verificação de clientes PF, com validação documental e biométrica no onboarding.
- **KYB (Know Your Business)** — identificação e verificação de clientes PJ, parceiros comerciais e lojistas da rede.
- **Beneficiário Final** — identificação da pessoa natural que, em última instância, controla ou se beneficia de uma pessoa jurídica cliente.
- **PEP (Pessoa Exposta Politicamente)** — triagem de clientes e beneficiários finais contra listas de pessoas politicamente expostas, com diligência reforçada quando aplicável.
- **Sanções** — triagem contra listas restritivas nacionais e internacionais (OFAC, ONU, listas nacionais), nos termos da Lei 13.810/2019.
- **Monitoramento de Transações** — sistemas automatizados para identificação de padrões atípicos de movimentação, especialmente relevantes dado o volume de operações de crédito, cashback e split de pagamento previstos no escopo.
- **Comunicação ao COAF** — fluxo de reporte de operações suspeitas, observando os prazos e critérios da Resolução COAF nº 29/2017.
- **Due Diligence** — de clientes (CDD/EDD) e de parceiros comerciais/fornecedores incorporados à rede.
- **Matriz de Risco** — classificação de clientes e operações por nível de risco de lavagem de dinheiro/financiamento do terrorismo, orientando a intensidade dos controles aplicáveis.
- **Política PLD/FT** — documento formal, aprovado pela governança da fintech, consolidando todos os controles acima e servindo de referência para auditorias e para os contratos com parceiros.

---

## 6. Arranjo de Compliance

### Descrição
Conjunto de estruturas, processos e controles que asseguram que a operação da fintech e de seus parceiros observa continuamente a legislação, a regulação setorial e os contratos vigentes — funcionando como camada de verificação e correção que atravessa todos os demais arranjos deste documento. Por essa natureza transversal, o Arranjo de Compliance não se apoia em uma única base legal específica: sua "descrição legal" é, na prática, o conjunto de normas já citadas nos demais arranjos (CMN, BCB, CVM, COAF), verificadas de forma contínua.

### Componentes
- **Compliance regulatório** — acompanhamento das normas do CMN, BCB, CVM e COAF aplicáveis à operação, com atualização contínua diante de mudanças normativas (como demonstrado pela própria Resolução Conjunta nº 16/2025, publicada durante a elaboração deste documento).
- **Compliance bancário** — verificação de que os parceiros BaaS, correspondente e emissor mantêm suas autorizações de funcionamento válidas e cumprem as obrigações que assumiram contratualmente.
- **Compliance contratual** — gestão do ciclo de vida de todos os contratos listados no Arranjo Legal (Seção 3), incluindo vigência, renovação e cláusulas de saída/portabilidade.
- **Compliance tributário** — verificação periódica de que o tratamento fiscal aplicado a cada operação (Seção 2) permanece correto diante de mudanças legislativas, com destaque para a transição da Reforma Tributária (LC 214/2025).
- **Auditorias** — internas e, quando exigido contratualmente pelos parceiros financeiros, auditorias externas independentes sobre os controles de PLD/FT, segurança da informação e proteção de dados.
- **Due diligence de parceiros** — processo formal de avaliação de novos parceiros (BaaS, correspondente, emissor, lojistas) antes da integração, e reavaliação periódica dos parceiros já ativos.
- **Gestão documental** — repositório centralizado de contratos, políticas, evidências de auditoria e comunicações regulatórias, com trilha de auditoria própria.

---

## 7. Arranjo de Segurança da Informação

### Descrição
Conjunto de controles técnicos e organizacionais que protegem a confidencialidade, integridade e disponibilidade dos dados tratados pela plataforma — hoje um capítulo que, dado o volume de dados financeiros e pessoais envolvidos, merece tratamento próprio e detalhado, além de ser expressamente exigido pela regulamentação do BaaS e pela LGPD.

### Referenciais e controles recomendados
- **ISO 27001** — sistema de gestão de segurança da informação (SGSI), referência internacional para a estruturação do programa de segurança da fintech.
- **ISO 27701** — extensão da ISO 27001 voltada à gestão de privacidade da informação (PIMS), alinhando os controles de segurança aos requisitos de proteção de dados da LGPD.
- **OWASP ASVS (Application Security Verification Standard)** — padrão de verificação de segurança para as aplicações web e mobile do app único da fintech.
- **MFA (autenticação multifator)** — obrigatória para acesso a funcionalidades sensíveis (transferências, alteração de limite de crédito, dados cadastrais).
- **Criptografia** — de dados em repouso e em trânsito, para todo dado financeiro e pessoal tratado pela plataforma e pelos parceiros.
- **Segregação lógica de ambientes** — separação entre ambientes de desenvolvimento, homologação e produção, e entre dados de diferentes parceiros/produtos.
- **Backups e continuidade de negócio** — políticas de backup, plano de continuidade de negócios (BCP) e plano de recuperação de desastres (DRP).
- **Gestão de vulnerabilidades** — testes periódicos de penetração e varredura de vulnerabilidades, com SLA de correção conforme criticidade.
- **Resposta a incidentes** — plano formal de resposta a incidentes de segurança, articulado com a obrigação de comunicação à ANPD e aos titulares prevista no art. 48 da LGPD.
- **Trilhas de auditoria** — registro imutável de acessos e operações sobre dados sensíveis e financeiros, sustentando tanto investigações internas de compliance quanto solicitações de órgãos reguladores.

> Este arranjo deve ser lido em conjunto com o item 4.5 (Segurança) do Arranjo LGPD e com as exigências de segurança já impostas aos prestadores de BaaS pela Resolução Conjunta nº 16/2025.

---

## 8. Arranjo de Governança

### Descrição
Estrutura de papéis, responsabilidades, comitês e indicadores que sustentam a tomada de decisão sobre os demais arranjos deste documento — o diferencial que permite à plataforma escalar de uma operação inicial baseada em parceiros para uma estrutura financeira mais complexa (SCD, FIDC, securitizadora) sem perder controle sobre risco e conformidade.

### Componentes
- **Papéis e responsabilidades** — definição clara de quem responde por cada arranjo (financeiro, jurídico, fiscal, LGPD, PLD/FT, segurança) dentro da organização.
- **Matriz RACI** — para os principais processos que atravessam múltiplas áreas e parceiros (onboarding, concessão de crédito, resposta a incidentes, troca de parceiro BaaS).
- **Governança de terceiros** — processo formal de acompanhamento contínuo dos parceiros (BaaS, correspondente, emissor, funding), com indicadores de desempenho e conformidade.
- **Gestão de contratos** — ver também Compliance contratual (Seção 6); aqui sob a ótica de governança, isto é, quem aprova, revisa e monitora cada contrato.
- **Indicadores** — KPIs de risco, conformidade e desempenho operacional reportados periodicamente à liderança.
- **Comitê de risco** — instância colegiada responsável por avaliar riscos financeiro, de crédito, operacional e de mercado.
- **Comitê de compliance** — instância colegiada responsável por acompanhar PLD/FT, compliance regulatório e auditorias.
- **Comitê de privacidade** — instância colegiada responsável pela governança de dados pessoais, com participação do encarregado de dados (DPO).
- **Política de mudanças** — processo formal para avaliar o impacto regulatório, contratual e de segurança antes de qualquer alteração relevante na arquitetura (troca de parceiro, novo produto, nova integração).

---

## 9. Open Finance

### Descrição
Sistema regulado pelo Banco Central que permite o compartilhamento padronizado de dados e serviços financeiros entre instituições autorizadas, mediante consentimento expresso do cliente — premissa central de que os dados financeiros pertencem ao cliente, não à instituição. Ainda que a plataforma não utilize o Open Finance em sua fase inicial, recomenda-se que a arquitetura já nasça preparada para essa evolução, dado o tamanho do ecossistema (mais de 46 milhões de consentimentos ativos registrados no sistema brasileiro).

### Descrição legal
- **Resolução Conjunta nº 1/2020** — dispõe sobre a implementação do Open Finance por instituições financeiras, instituições de pagamento e demais instituições autorizadas a funcionar pelo BCB; é o ato normativo central do sistema.
- **Resolução BCB nº 32/2020** e **Circular nº 4.015/2020** — estabelecem, respectivamente, os requisitos técnicos/operacionais e o escopo de dados e serviços objeto de compartilhamento.
- **Resolução BCB nº 295/2023** — dispensa da participação obrigatória as instituições que não possuem contas de livre movimentação por canais eletrônicos ou que não atendem pessoa natural, MEI, microempresa ou empresa de pequeno porte — dispensa que pode ser relevante para a fintech em sua fase inicial, a depender do enquadramento de seus parceiros.
- **Resolução Conjunta nº 7/2023** — simplificou o processo de renovação de consentimentos, estendendo o prazo de validade e introduzindo a figura da "concordância" como autorização específica e ativa do cliente, compatível com o regime de consentimento da LGPD.
- **Resolução Conjunta nº 10/2024** e normas correlatas (Res. BCB nº 398 a 400/2024) — ampliam os critérios de participação obrigatória e criam a jornada de iniciação de pagamento sem redirecionamento.
- **Base legal LGPD aplicável**: o consentimento (art. 7º, I) é a base predominante no Open Finance, por depender de manifestação ativa do cliente, mas convivem com ele o cumprimento de obrigação regulatória (art. 7º, II) para dados que as instituições são obrigadas a disponibilizar, e o legítimo interesse (art. 7º, IX) para tratamentos acessórios como prevenção à fraude.

### Componentes a considerar na arquitetura (mesmo antes da adesão)
- **Compartilhamento de dados** — estrutura de consentimento e API compatível com os padrões do ecossistema, para uma eventual adesão futura.
- **Enriquecimento cadastral** — uso de dados recebidos via Open Finance para completar o cadastro de clientes, reduzindo fricção no onboarding.
- **Score e análise financeira** — incorporação de dados de outras instituições na análise de crédito da plataforma.
- **Iniciação de pagamentos** — funcionalidade que pode reduzir a dependência de determinados fluxos hoje concentrados no parceiro BaaS.

---

# Parte II — Arquitetura Operacional

Enquanto a Parte I descreveu os arranjos regulatórios em abstrato, esta parte desce ao nível de implementação: como as contas são segmentadas, quais produtos existem e quais benefícios chegam ao usuário final.

## 10. Componentes Operacionais

### 10.1 Segmentação das Contas Financeiras

O ecossistema opera com dois grupos de contas completamente distintos, que não devem ser confundidos na arquitetura:

**Grupo 1 — Conta Simples (operação interna)**

```
Conta Simples
      ↓
Operação interna
      ↓
Funcionários
      ↓
Empresas da Rede
```

**Descrição**: plataforma de conta PJ para pagamento de salários dos funcionários e gestão de despesas diretas e indiretas da operação (cartões corporativos, centros de custo, aprovações). É uma plataforma financeira digital voltada a empresas com CNPJ que buscam centralizar a gestão de despesas, cartões corporativos e serviços bancários em um único ambiente, permitindo pagamentos, transferências, envio e recebimento de TEDs, pagamento de boletos em lote e gestão de múltiplos cartões corporativos divididos por centro de custo. **Não atende clientes finais** — seus usuários são as empresas da rede, seus departamentos e seus funcionários.

**Descrição legal**: a Conta Simples é uma empresa registrada no CNPJ 32.273.196/0001-84, seguindo as exigências do Banco Central por meio das Circulares nº 3.680/2013, nº 3.682/2013 e nº 3.885/2018 — normativos que tratam, respectivamente, de contas de pagamento, arranjos de pagamento e instituições de pagamento. Na arquitetura da fintech, a Conta Simples atua como **ferramenta interna de gestão financeira e folha**, o que a conecta diretamente ao Arranjo Legal (Lei 10.820/2003, quando aplicável a descontos) e ao Arranjo Fiscal (despesas dedutíveis, centro de custo).

**Grupo 2 — Asaas (conta digital do cliente final)**

```
Asaas
   ↓
Clientes PF
   ↓
Clientes PJ
   ↓
Parceiros
   ↓
Conta Digital
```

**Descrição**: conta para movimentações financeiras dos clientes PF e PJ da rede, parceiros e estabelecimentos/lojistas, com suporte a **subcontas** e **split de pagamento** (divisão automática de valores recebidos entre a conta principal e as subcontas). É a conta digital voltada ao cliente final da plataforma.

**Descrição legal**: o Asaas é a 31ª instituição de pagamentos autorizada pelo Banco Central, código 461, com licença para atuar também como sociedade de crédito direto, o que o qualifica tecnicamente como parceiro **BaaS/IP** dentro do arranjo financeiro descrito na Seção 1.

### 10.2 Subcontas — nota de correção

A versão anterior deste documento afirmava categoricamente que "clientes PF não podem possuir subconta". Essa afirmação deve ser matizada: a regulamentação do BCB (Resoluções Conjuntas nº 16 e nº 17/2025) disciplina titularidade e responsabilidades no modelo BaaS de forma geral, mas a restrição específica de subcontas apenas a CNPJ, comunicada pelo Asaas como ajuste operacional em resposta à nova regulamentação, deve ser tratada como uma característica de implementação do fornecedor contratado — não como uma regra regulatória universal e imutável que deva ser incorporada como premissa arquitetural definitiva.

A redação recomendada para o documento de arquitetura é:

> A estrutura de contas e subcontas deverá observar simultaneamente a regulamentação do Banco Central e as limitações técnicas do parceiro BaaS contratado.

Essa formulação permanece válida mesmo que, no futuro, o parceiro BaaS seja substituído — em linha com o princípio de agnosticismo de fornecedor (DA-001) do Documento de Arquitetura base.

### 10.3 Emissor de Cartões e Correspondente Bancário
Ver descrição funcional e legal completa nas Seções 1 (Arranjo Financeiro) e 11 (Produtos Financeiros — Cartões).

### 10.4 Funding, SCD, FIDC, Securitizadora
Ver Seção 1 (Arranjo Financeiro) e roadmap evolutivo do Documento de Arquitetura base.

---

## 11. Produtos Financeiros

### 11.1 Cartão de Débito
**Descrição**: cartão vinculado à conta corrente/conta de pagamento, usado para controle de despesas ligadas ao fluxo financeiro da rede (fornecedores, operação interna).

**Descrição legal**: enquadra-se como **instrumento de pagamento** nos termos do art. 6º, V, da Lei nº 12.865/2013, que define instrumento de pagamento como o dispositivo ou conjunto de procedimentos acordado entre o usuário final e seu prestador de serviço de pagamento, utilizado para iniciar uma transação de pagamento. É emitido pelo parceiro **Emissor de Cartões** citado no Documento de Arquitetura base, sob autorização e processamento vinculados à bandeira (instituidora de arranjo) e à instituição de pagamento/financeira que sustenta a conta.

### 11.2 Cartão de Crediário
**Descrição**: cartão de uso por clientes CPF/CNPJ da rede e por funcionários (mediante requisitos legais e de concessão de crédito), permitindo compras a prazo dentro do ecossistema de parceiros.

**Descrição legal**: diferente do cartão de débito, o crediário envolve **concessão de crédito**, sujeitando a operação a: (i) **CDC (Lei 8.078/1990)** quanto à informação de CET, prazos e encargos; (ii) **Lei nº 12.865/2013**, quanto à natureza de instrumento de pagamento pós-pago dentro de um arranjo (aberto ou fechado, conforme a rede aceitante); e (iii), quando a concessão do limite envolver análise e originação de crédito, ao **correspondente bancário** (Res. CMN nº 4.935/2021) ou à **SCD** (Res. CMN nº 4.656/2018), conforme a fase evolutiva do roadmap. A possibilidade de funcionários usarem tanto o débito quanto o crediário está condicionada a **requisitos legais e operacionais de concessão de crédito** — ou seja, mesmo sendo funcionário, a concessão de crediário exige análise de crédito própria, não decorre automaticamente do vínculo empregatício.

### 11.3 Empréstimo Consignado
Ver base legal completa na Seção 3 (Lei nº 10.820/2003 e Lei nº 15.179/2025 — Crédito do Trabalhador). Adicionalmente, aplica-se o limite legal de desconto: a Lei nº 10.820/2003, alterada pela Lei nº 13.097/2015, elevou para 35% o limite máximo de desconto sobre as verbas rescisórias do empregado a título de empréstimo consignado, financiamento, cartão de crédito ou arrendamento mercantil.

### 11.4 Antecipação de Salário
Modalidade de adiantamento de valores já devidos pelo empregador, distinta do consignado tradicional por não constituir necessariamente operação de crédito com juros compostos tradicionais — ainda assim, deve observar transparência de custos (CDC) e, dependendo da estrutura escolhida, os mesmos trâmites de convênio com o empregador previstos na Lei 10.820/2003 e no fluxo do **Portal Emprega Brasil / eSocial / FGTS Digital**.

---

## 12. Benefícios

| Benefício | Descrição | Base legal aplicável |
|---|---|---|
| Desconto em lojas/serviços da rede | Programa comercial de fidelidade da própria rede | Direito do consumidor (CDC) — clareza de regras do benefício; não é operação financeira regulada pelo BCB |
| Desconto em lojas/serviços parceiros | Convênios comerciais com terceiros | Contratos de parceria comercial; CDC quanto à publicidade do benefício |
| Cashback em lojas/serviços da rede | Devolução de percentual em crédito/saldo na conta do usuário | Deve ser segregado, no Arranjo Fiscal, entre "desconto comercial" (sem tributação direta) e possível natureza de "prêmio"/receita, conforme estrutura adotada; impacta o split de pagamento (Asaas) quando o cashback é creditado via conta digital |
| Pagamento de boletos e faturas | Funcionalidade de conta de pagamento | Lei 12.865/2013 (arranjo de pagamento); execução via parceiro BaaS |
| Recarga de celular | Serviço de conveniência via conta digital | Regulação setorial de telecomunicações (Anatel) combinada à execução financeira via arranjo de pagamento |

**Observação transversal de LGPD**: todos os benefícios listados dependem de **dados de consumo e localização** do usuário (onde comprou, quanto gastou, em qual loja parceira) para funcionar. Esses dados são dados pessoais comuns de alta criticidade para o perfil financeiro do titular (ver correção sobre dados sensíveis na Seção 4) e devem ser tratados sob a mesma base legal e política de retenção definidas no Arranjo LGPD, com atenção especial ao compartilhamento desses dados com lojas/parceiros comerciais — que exige, em regra, **consentimento específico e destacado** do titular, distinto do consentimento geral de uso do app.

---

# Parte III — Consolidação

## 13. Matriz Consolidada de Conformidade

| Componente do Ecossistema | Arranjo Financeiro | Arranjo Fiscal | Arranjo Legal | Arranjo LGPD | PLD/FT |
|---|---|---|---|---|---|
| Conta Digital (BaaS) | RC nº 16/2025 | ISS/PIS-COFINS sobre serviço de intermediação | Lei 12.865/2013; LC 105/2001 | LGPD art. 7º; corresponsabilidade controlador-operador | Circular BCB 3.978/2020 (KYC no onboarding) |
| Conta Simples (folha) | Circulares 3.680, 3.682, 3.885/2013-2018 | Despesas de folha/benefícios | CLT; Lei 10.820/2003 (se houver desconto) | Dados de funcionários — base legal "execução de contrato" | N/A (operação interna, sem cliente final) |
| Asaas (clientes/subcontas) | Res. BCB 150/2021; RC 16 e 17/2025 | Regime específico de arranjos de pagamento (LC 214/2025) | Lei 12.865/2013 | Segregação de dados por subconta; split rastreável | KYC/KYB via parceiro IP |
| Correspondente Bancário | Res. CMN 4.935/2021 (coexiste com BaaS) | — | Contrato de correspondente | Dados de originação de crédito | Due diligence na originação |
| Cartão Débito | Instituidor de arranjo + Emissor | Interchange — regime específico | Lei 12.865/2013 | Dados de transação — base legal contratual | Monitoramento de transações |
| Cartão Crediário | Correspondente/SCD | IOF sobre crédito | CDC; Res. CMN 4.656/2018 (fase SCD) | Dados de análise de crédito — cadastro positivo (Lei 12.414/2011) | Matriz de risco de crédito |
| Consignado / Antecipação Salarial | Correspondente bancário | IOF; regime específico pós-reforma | Lei 10.820/2003; Lei 15.179/2025 | Dados trabalhistas e financeiros — eSocial/FGTS Digital | KYC do empregador (KYB) |
| Cashback / Benefícios | Split via Asaas | Natureza fiscal a definir (desconto x receita) | Contratos comerciais; CDC | Consentimento específico para dados de consumo | Monitoramento de padrões atípicos |
| Funding (SCD/FIDC/Securitizadora) | Res. CMN 4.656/2018; Res. CVM 175/2022; Lei 14.430/2022 | IBS/CBS sobre FIDC (LC 214/2025, arts. 193 e 219) | Regulamento do fundo; investidores qualificados (CVM) | Dados de titulares de crédito cedidos ao fundo | Due diligence de investidores qualificados |

**Nota de leitura.** A matriz cobre os cinco arranjos com incidência direta e diferenciada por componente do ecossistema. Compliance (Seção 6), Segurança da Informação (Seção 7) e Governança (Seção 8) não aparecem como colunas porque funcionam como **camadas transversais**: aplicam-se, com a mesma intensidade, a todas as linhas acima, em vez de variarem por componente. Open Finance (Seção 9) também não é tratado como coluna, por não estar em operação ativa nesta fase da arquitetura; quando a adesão ocorrer, recomenda-se incluí-lo como **linha própria** na matriz, dado seu impacto potencial sobre Asaas, Correspondente Bancário e Funding.

---

## 14. Referências

**Legislação e normas oficiais**
- Lei nº 4.595/1964 — Reforma do Sistema Financeiro Nacional
- Lei nº 9.613/1998 — Lavagem de dinheiro e criação do COAF
- Lei nº 12.865/2013 — Arranjos e instituições de pagamento
- Lei Complementar nº 105/2001 — Sigilo bancário
- Lei nº 10.820/2003 — Crédito consignado
- Lei nº 15.179/2025 — Crédito do Trabalhador (atualização do consignado)
- Lei nº 13.709/2018 — LGPD
- Lei nº 8.078/1990 — Código de Defesa do Consumidor
- Lei nº 12.414/2011 — Cadastro Positivo
- Lei nº 13.260/2016 — Financiamento do terrorismo
- Lei nº 13.810/2019 — Cumprimento de sanções do Conselho de Segurança da ONU
- Lei Complementar nº 214/2025 — Reforma Tributária, regime de serviços financeiros
- Lei nº 14.430/2022 — Marco legal da securitização
- Resolução Conjunta CMN/BCB nº 16/2025 — Banking as a Service (BaaS)
- Resolução CMN nº 4.935/2021 — Correspondentes bancários
- Resolução CMN nº 4.656/2018 — SCD e SEP
- Resolução CVM nº 175/2022 — Fundos de investimento (inclui FIDC)
- Resolução BCB nº 150/2021 — Instituições de pagamento
- Circulares BCB nº 3.680/2013, 3.682/2013 e 3.885/2018 — Arranjos e contas de pagamento
- Circular BCB nº 3.978/2020 — Controles internos de PLD/FT
- Resolução COAF nº 29/2017 — Procedimentos de comunicação ao COAF
- Resolução Conjunta nº 1/2020, Resolução BCB nº 32/2020, Circular nº 4.015/2020 — Open Finance (marco inicial)
- Resolução BCB nº 295/2023 — Dispensa de participação obrigatória no Open Finance
- Resolução Conjunta nº 7/2023 — Simplificação de consentimentos no Open Finance
- Resolução Conjunta nº 10/2024 e Resoluções BCB nº 398–400/2024 — Ampliação e governança do Open Finance

**Fontes consultadas (nota oficial do BCB, imprensa especializada, documentação de produto e artigos jurídicos)**
- Banco Central do Brasil — Nota "Banco Central do Brasil regulamenta Banking as a Service (BaaS)"
- Demarest Advogados — BC e CMN regulamentam Banking as a Service
- Lima Feigelson Advogados — Novo marco regulatório para prestação de serviços do BaaS
- Capital Aberto — BC regulamenta BaaS e instituições terão um ano para adequação
- Blog Asaas — Regulamentação BaaS: o que muda; Mudanças nas operações de BaaS pelo BC e impacto no Asaas
- Migalhas — Dados pessoais bancários são considerados dados sensíveis para a LGPD?
- Conjur — Sobre a taxatividade do rol de dados pessoais sensíveis; Tributação das instituições de pagamento pós-reforma
- Barbieri Advogados — Dados Sensíveis na LGPD: conceito, exemplos e obrigações jurídicas
- Mercado Pago (blog) — Normas de PLD/FT: o que são e sua importância
- Dimensa — PLD Compliance: o que é, obrigações e como implementar
- Mattos Filho — Conselho Monetário Nacional e Banco Central publicam novas regras para o Open Finance
- Mayer Brown / Tauil & Chequer — Facilitando o Compartilhamento de Dados no Open Finance
- Open Finance Brasil — Atos normativos
- Documentação oficial Asaas (docs.asaas.com, central.ajuda.asaas.com, blog.asaas.com)
- Documentação e institucional Conta Simples (contasimples.com)
- Teixeira Fortes Advogados — FIDCs e a tributação pelo IBS/CBS