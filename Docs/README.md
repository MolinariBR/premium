# README

Entendido — sem julgar o escopo, só a sequência de dependências entre os 22 documentos. A mudança principal em relação à primeira resposta: **Domain, Stories, Flow e Data devem vir antes de Stack**, não depois — porque esses documentos são "requisitos" (o que o sistema precisa fazer) e a stack é uma decisão de "design" (como construir), que deveria ser informada pelos requisitos, não o contrário. É o que Kiro e AIUP realmente fazem na prática.

## Ordem de criação

**1. Fundamentos de negócio (não dependem de nada técnico)**
1. `Project.md` — visão, objetivo, escopo. Raiz de tudo.
2. `Domain.md` — conceitos de negócio, linguagem ubíqua. Depende só do Project.md.
3. `Stories.md` — user stories. Depende do Domain.md.
4. `FLow.md` — jornadas de uso. Depende das Stories.
5. `Data.md` — modelagem conceitual/lógica de dados. Depende do Domain + Flow.

**2. Decisões técnicas de base (agora informadas pelos requisitos)**
6. `Stack.md` — linguagens, frameworks, banco. Agora escolhido *sabendo* o que o sistema precisa fazer (Domain/Stories/Data), não antes.
7. `Credenciais.md` — contas e acessos. Depende do Stack (só agora se sabe quais serviços/cloud/APIs precisam de conta).
8. `Tools.md` — bibliotecas e dependências dentro da stack escolhida.
9. `Entities.md` — entidades concretas (classes, tabelas). Materialização de Domain + Data *na linguagem/ORM da Stack escolhida*.

**3. Arquitetura e design de produto**
10. `Architecture.md` — decisões arquiteturais (ADRs, camadas), agora informadas por domínio, dados e entidades.
11. `BLueprint.md` — planta técnica, elo entre arquitetura e código.
12. `Structure.md` — estrutura de diretórios/arquivos, decorrente do Blueprint.
13. `Tokens.md` — paleta/design tokens, base visual antes das telas.
14. `Pages.md` — páginas web, baseadas em Stories/Flow + Tokens.
15. `Screen.md` — telas mobile, mesma base.
16. `Prototype/` — prototipagem das páginas/telas acima.
17. `OpenAPI/` — contratos de API, agora que entidades, fluxos e telas existem para definir o que a API precisa expor.

**4. Execução**
18. `Plan.md` — plano macro, amarra tudo o que veio antes.
19. `Tasks.md` — tarefas atômicas, quebra do Plan.
20. `Tests.md` — testes previstos por task/feature.
21. `Comandos.md` — comandos de build/deploy/server.
22. `Features/` — backlog de features futuras (fora do MVP atual).

**Nota prática:** `Comandos.md` e `Credenciais.md` costumam precisar de um rascunho bem cedo (ex: criar repositório, obter acesso inicial ao cloud) mesmo estando "tarde" nessa ordem lógica — trate isso como esqueleto que evolui em paralelo, mas o conteúdo *definitivo* de cada um só fecha depois que Stack/Structure estão estáveis.

## A pasta **Docs** 

## Descrição
É a documentação oficial de implementação que extai da pasta ADR de forma fiel, porem respeitando a estrutura de cada documento, por exemplo:

1. 01-Project.md deve respeitar a estrutura interna de um arquivo de project. e assim por diante.