import { useEffect, useRef, useState } from "react";
import { useHead } from "@unhead/react";
import { motion, useReducedMotion } from "framer-motion";
import { ArrowUpRight, Lock, Mail, MapPin, Phone, ShieldCheck } from "lucide-react";

interface Section {
  id: string;
  kicker: string;
  title: string;
  body: React.ReactNode;
}

const sections: Section[] = [
  {
    id: "apresentacao",
    kicker: "01",
    title: "Apresentação",
    body: (
      <p className="text-lg leading-relaxed text-white/72">
        A Premium Lub respeita a privacidade de seus clientes, colaboradores,
        fornecedores, parceiros comerciais e demais usuários de seus serviços
        digitais.
      </p>
    ),
  },
  {
    id: "abrangencia",
    kicker: "02",
    title: "Abrangência",
    body: (
      <p className="text-lg leading-relaxed text-white/72">
        Esta Política aplica-se a todos os serviços digitais disponibilizados
        pela Premium Lub, incluindo o website institucional, o portal do
        cliente, a loja virtual (e-commerce), o ERP Premium Lub, aplicativos
        móveis, sistemas internos, APIs e integrações, o atendimento via
        WhatsApp, e-mail e demais canais eletrônicos, bem como plataformas
        futuras desenvolvidas ou administradas pela Premium Lub.
      </p>
    ),
  },
  {
    id: "controlador",
    kicker: "03",
    title: "Controlador dos Dados",
    body: (
      <div className="grid gap-4 text-white/72">
        <div>
          <p className="text-sm uppercase tracking-[0.18em] text-white/55">Razão social</p>
          <p className="text-lg font-semibold text-white">
            Comércio de Lubrificantes Peças e Serviços Sousa Gomes Ltda
          </p>
        </div>
        <div>
          <p className="text-sm uppercase tracking-[0.18em] text-white/55">Nome fantasia</p>
          <p className="text-lg font-semibold text-white">Premium Lub</p>
        </div>
        <div className="grid gap-3 sm:grid-cols-2">
          <ContactLine icon={Mail} text="premium.ti@premiumlub.com.br" href="mailto:premium.ti@premiumlub.com.br" />
          <ContactLine icon={Phone} text="(99) 3524-7375" href="tel:9935247375" />
          <ContactLine
            icon={MapPin}
            text="BR-010, nº 23 — Jardim São Luís, Imperatriz – MA, CEP 65913-015"
          />
          <ContactLine icon={ArrowUpRight} text="premiumlub.com.br" href="https://premiumlub.com.br/" />
        </div>
      </div>
    ),
  },
  {
    id: "titulares",
    kicker: "04",
    title: "Quem pode ter seus dados tratados",
    body: (
      <p className="text-lg leading-relaxed text-white/72">
        Esta Política aplica-se ao tratamento de dados de clientes, potenciais
        clientes, usuários do site, do aplicativo e do ERP, fornecedores,
        prestadores de serviços, parceiros comerciais, representantes legais,
        candidatos a vagas de emprego, visitantes de nossas unidades e demais
        pessoas que mantenham relacionamento com a Premium Lub.
      </p>
    ),
  },
  {
    id: "coleta",
    kicker: "05",
    title: "Quais dados podem ser coletados",
    body: (
      <div className="grid gap-5 text-white/72">
        <div>
          <p className="mb-1 text-sm font-semibold uppercase tracking-[0.16em] text-white/55">
            Dados cadastrais
          </p>
          <p className="text-lg leading-relaxed">
            Nome, CPF ou CNPJ, RG (quando necessário), data de nascimento e
            estado civil (quando exigido legalmente).
          </p>
        </div>
        <div>
          <p className="mb-1 text-sm font-semibold uppercase tracking-[0.16em] text-white/55">
            Dados de contato
          </p>
          <p className="text-lg leading-relaxed">
            Telefone, WhatsApp, endereço, cidade, estado, CEP e e-mail.
          </p>
        </div>
        <div>
          <p className="mb-1 text-sm font-semibold uppercase tracking-[0.16em] text-white/55">
            Dados comerciais
          </p>
          <p className="text-lg leading-relaxed">
            Histórico de compras, solicitações de orçamento, produtos
            consultados, preferências comerciais, informações sobre garantias e
            ordens de serviço.
          </p>
        </div>
        <div>
          <p className="mb-1 text-sm font-semibold uppercase tracking-[0.16em] text-white/55">
            Dados financeiros
          </p>
          <p className="text-lg leading-relaxed">
            Dados de faturamento, informações fiscais, dados para emissão de
            documentos fiscais e histórico de pagamentos. A Premium Lub não
            armazena integralmente dados de cartões de crédito, quando o
            processamento é realizado por instituições financeiras ou
            intermediadores de pagamento.
          </p>
        </div>
        <div>
          <p className="mb-1 text-sm font-semibold uppercase tracking-[0.16em] text-white/55">
            Dados de navegação
          </p>
          <p className="text-lg leading-relaxed">
            Endereço IP, data e hora de acesso, navegador utilizado, sistema
            operacional, tipo de dispositivo, páginas acessadas, tempo de
            navegação, origem do acesso, cookies e identificadores online.
          </p>
        </div>
        <div>
          <p className="mb-1 text-sm font-semibold uppercase tracking-[0.16em] text-white/55">
            Outros dados
          </p>
          <p className="text-lg leading-relaxed">
            Dados de localização (quando autorizado), dados profissionais
            (processos seletivos) e dados de autenticação (usuário, IP, logs de
            segurança).
          </p>
        </div>
      </div>
    ),
  },
  {
    id: "coleta-meios",
    kicker: "06",
    title: "Como coletamos os dados",
    body: (
      <p className="text-lg leading-relaxed text-white/72">
        Os dados podem ser coletados diretamente pelo usuário, por formulários
        eletrônicos, durante compras e atendimentos, por integrações
        autorizadas, cookies, ferramentas analíticas, APIs, parceiros
        autorizados e sistemas internos.
      </p>
    ),
  },
  {
    id: "finalidades",
    kicker: "07",
    title: "Finalidades do tratamento",
    body: (
      <p className="text-lg leading-relaxed text-white/72">
        Os dados poderão ser utilizados para prestar serviços, vender produtos,
        emitir documentos fiscais, realizar entregas, responder solicitações,
        prestar suporte técnico, administrar contas de usuários, autenticar
        acessos, prevenir fraudes, proteger sistemas, cumprir obrigações
        legais e fiscais, executar contratos, melhorar nossos produtos,
        desenvolver novos serviços, gerar indicadores de desempenho, realizar
        análises estatísticas, personalizar a experiência do usuário, realizar
        comunicações institucionais, enviar comunicações solicitadas pelo titular
        e realizar campanhas de relacionamento e marketing quando permitido pela
        legislação.
      </p>
    ),
  },
  {
    id: "bases-legais",
    kicker: "08",
    title: "Bases legais utilizadas",
    body: (
      <p className="text-lg leading-relaxed text-white/72">
        O tratamento poderá ocorrer com fundamento em uma ou mais das seguintes
        bases legais previstas na LGPD: consentimento, cumprimento de
        obrigação legal ou regulatória, execução de contrato, exercício regular
        de direitos, proteção do crédito, legítimo interesse, proteção da vida
        e tutela da saúde quando aplicável.
      </p>
    ),
  },
  {
    id: "ia",
    kicker: "09",
    title: "Uso de Inteligência Artificial",
    body: (
      <div className="grid gap-4 text-white/72">
        <p className="text-lg leading-relaxed">
          A Premium Lub poderá utilizar tecnologias baseadas em Inteligência
          Artificial para apoiar suas atividades, incluindo atendimento
          automatizado, classificação de solicitações, organização de
          informações, análise de indicadores, previsão de demanda, prevenção
          de fraudes, apoio à gestão comercial, recomendações de produtos e
          serviços e automação de processos internos.
        </p>
        <p className="text-base leading-relaxed text-white/55">
          Sempre que aplicável, haverá supervisão humana sobre processos
          relevantes e serão observadas as disposições da legislação vigente.
        </p>
      </div>
    ),
  },
  {
    id: "decisoes",
    kicker: "10",
    title: "Decisões Automatizadas",
    body: (
      <p className="text-lg leading-relaxed text-white/72">
        Quando houver decisões baseadas exclusivamente em tratamento
        automatizado que produzam efeitos relevantes ao titular, este poderá
        solicitar informações adicionais e, quando cabível, revisão da decisão,
        nos termos da legislação aplicável.
      </p>
    ),
  },
  {
    id: "cookies",
    kicker: "11",
    title: "Cookies e Tecnologias Semelhantes",
    body: (
      <p className="text-lg leading-relaxed text-white/72">
        Utilizamos diferentes categorias de cookies: estritamente necessários,
        funcionais, de preferências, analíticos, estatísticos, de desempenho
        e de marketing. O usuário poderá gerenciar suas preferências por meio
        do banner de consentimento ou das configurações de seu navegador.
      </p>
    ),
  },
  {
    id: "compartilhamento",
    kicker: "12",
    title: "Compartilhamento de Dados",
    body: (
      <p className="text-lg leading-relaxed text-white/72">
        Os dados poderão ser compartilhados quando necessário com instituições
        financeiras, gateways de pagamento, transportadoras, fornecedores de
        hospedagem, provedores de infraestrutura em nuvem, provedores de
        autenticação, plataformas de comunicação, fornecedores de tecnologia,
        órgãos públicos, autoridades judiciais, autoridades fiscais e
        parceiros comerciais autorizados. A Premium Lub não comercializa dados
        pessoais.
      </p>
    ),
  },
  {
    id: "transferencia",
    kicker: "13",
    title: "Transferência Internacional",
    body: (
      <p className="text-lg leading-relaxed text-white/72">
        Alguns fornecedores tecnológicos poderão armazenar ou processar dados
        fora do Brasil. Nesses casos, a Premium Lub adotará medidas compatíveis
        com a LGPD para garantir proteção adequada aos dados pessoais.
      </p>
    ),
  },
  {
    id: "seguranca",
    kicker: "14",
    title: "Segurança da Informação",
    body: (
      <div className="grid gap-4 text-white/72">
        <p className="text-lg leading-relaxed">
          A Premium Lub adota medidas técnicas e administrativas compatíveis com
          as boas práticas de mercado, incluindo, quando aplicável, criptografia
          de dados, conexões seguras (TLS/HTTPS), controle de acesso,
          autenticação de usuários, segregação de permissões, registros de
          auditoria, monitoramento de segurança, backups, proteção contra acessos
          não autorizados, políticas internas de segurança e atualização
          contínua dos sistemas.
        </p>
        <p className="text-base leading-relaxed text-white/55">
          Embora adotemos medidas razoáveis de proteção, nenhum ambiente
          computacional pode ser considerado absolutamente seguro.
        </p>
      </div>
    ),
  },
  {
    id: "retencao",
    kicker: "15",
    title: "Retenção dos Dados",
    body: (
      <div className="grid gap-4 text-white/72">
        <p className="text-lg leading-relaxed">
          Os dados serão mantidos apenas pelo período necessário ao
          cumprimento das respectivas finalidades ou das obrigações legais.
        </p>
        <div className="overflow-hidden rounded-card border border-white/[0.08]">
          <div className="grid grid-cols-[1fr_auto] gap-4 border-b border-white/[0.08] bg-white/[0.04] px-5 py-3 text-sm font-semibold uppercase tracking-[0.12em] text-white/55">
            <span>Categoria</span>
            <span>Prazo estimado</span>
          </div>
          {[
            ["Registros de acesso", "Conforme legislação aplicável"],
            ["Dados fiscais", "Conforme legislação tributária"],
            ["Ordens de serviço", "Enquanto necessário à relação comercial e obrigações legais"],
            ["Cadastros de clientes", "Durante a relação comercial e pelos prazos legais aplicáveis"],
            ["Currículos", "Até 12 meses, salvo novo consentimento"],
            ["Cookies", "Conforme configuração de cada categoria"],
          ].map(([cat, prazo]) => (
            <div key={cat} className="grid grid-cols-[1fr_auto] gap-4 border-b border-white/[0.06] px-5 py-3 text-lg last:border-b-0">
              <span className="text-white/80">{cat}</span>
              <span className="text-right text-white/55">{prazo}</span>
            </div>
          ))}
        </div>
        <p className="text-base leading-relaxed text-white/55">
          Após encerradas as finalidades, os dados poderão ser eliminados,
          anonimizados ou mantidos quando houver obrigação legal ou
          regulatória.
        </p>
      </div>
    ),
  },
  {
    id: "direitos",
    kicker: "16",
    title: "Direitos do Titular",
    body: (
      <div className="grid gap-4 text-white/72">
        <p className="text-lg leading-relaxed">
          Nos termos da LGPD, o titular poderá solicitar confirmação do
          tratamento, acesso aos dados, correção de dados, anonimização,
          bloqueio, eliminação, portabilidade, revogação do consentimento,
          oposição ao tratamento quando cabível e informações sobre
          compartilhamento de dados.
        </p>
        <p className="text-base leading-relaxed text-white/55">
          A Premium Lub poderá solicitar informações adicionais para confirmar
          a identidade do solicitante antes de atender à requisição.
        </p>
      </div>
    ),
  },
  {
    id: "menores",
    kicker: "17",
    title: "Menores de Idade",
    body: (
      <p className="text-lg leading-relaxed text-white/72">
        Os serviços da Premium Lub não são direcionados intencionalmente a
        menores de 18 anos. Caso seja identificado tratamento de dados de
        menores em desacordo com a legislação, as medidas cabíveis serão
        adotadas para regularizar ou eliminar tais dados.
      </p>
    ),
  },
  {
    id: "comunicacoes",
    kicker: "18",
    title: "Comunicações",
    body: (
      <p className="text-lg leading-relaxed text-white/72">
        A Premium Lub poderá enviar comunicações relacionadas a pedidos,
        notas fiscais, entregas, garantias, suporte, manutenção de contas,
        avisos de segurança, comunicações institucionais e campanhas
        promocionais autorizadas. O usuário poderá cancelar comunicações
        promocionais quando houver essa opção.
      </p>
    ),
  },
  {
    id: "incidentes",
    kicker: "19",
    title: "Incidentes de Segurança",
    body: (
      <p className="text-lg leading-relaxed text-white/72">
        Caso ocorra incidente de segurança envolvendo dados pessoais, a
        Premium Lub adotará as medidas previstas na legislação, incluindo
        comunicação às autoridades competentes e aos titulares quando exigido.
      </p>
    ),
  },
  {
    id: "exercicio",
    kicker: "20",
    title: "Exercício de Direitos",
    body: (
      <p className="text-lg leading-relaxed text-white/72">
        As solicitações relacionadas aos direitos previstos nesta Política
        poderão ser encaminhadas ao Encarregado pelo Tratamento de Dados.
        Poderemos solicitar documentos que confirmem a identidade do
        requerente para evitar acessos indevidos.
      </p>
    ),
  },
  {
    id: "alteracoes",
    kicker: "21",
    title: "Alterações desta Política",
    body: (
      <p className="text-lg leading-relaxed text-white/72">
        Esta Política poderá ser atualizada periodicamente para refletir
        mudanças legais, regulatórias, tecnológicas ou operacionais. A versão
        vigente estará sempre disponível nos canais oficiais da Premium Lub.
      </p>
    ),
  },
  {
    id: "contato",
    kicker: "22",
    title: "Contato",
    body: (
      <div className="grid gap-4 text-white/72">
        <p className="text-lg font-semibold text-white">
          Encarregado pelo Tratamento de Dados (DPO)
        </p>
        <div className="grid gap-3 sm:grid-cols-2">
          <ContactLine icon={Mail} text="premium.ti@premiumlub.com.br" href="mailto:premium.ti@premiumlub.com.br" />
          <ContactLine icon={Phone} text="(99) 3524-7375" href="tel:9935247375" />
          <ContactLine
            icon={MapPin}
            text="BR-010, nº 23 — Jardim São Luís, Imperatriz – MA, CEP 65913-015"
          />
        </div>
      </div>
    ),
  },
  {
    id: "foro",
    kicker: "23",
    title: "Foro",
    body: (
      <p className="text-lg leading-relaxed text-white/72">
        Esta Política será interpretada conforme a legislação brasileira. Sem
        prejuízo das competências legais dos órgãos de proteção de dados e
        defesa do consumidor, fica eleito o foro da comarca de Imperatriz,
        Estado do Maranhão, para dirimir eventuais controvérsias decorrentes
        desta Política, quando legalmente cabível.
      </p>
    ),
  },
];

function ContactLine({
  icon: Icon,
  text,
  href,
}: {
  icon: typeof Mail;
  text: string;
  href?: string;
}) {
  const content = (
    <span className="flex items-center gap-3 text-lg leading-relaxed">
      <Icon className="h-5 w-5 shrink-0 text-[#f5c518]" />
      <span className="break-words">{text}</span>
    </span>
  );

  if (href) {
    return (
      <a
        href={href}
        className="rounded-icon outline-none transition-colors hover:text-white focus-visible:ring-2 focus-visible:ring-[#f5c518] focus-visible:ring-offset-2 focus-visible:ring-offset-[#0a0a0a]"
      >
        {content}
      </a>
    );
  }

  return <div className="rounded-icon">{content}</div>;
}

function Privacy() {
  const containerRef = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(0);
  const shouldReduceMotion = useReducedMotion();

  useHead({
    title: "Política de Privacidade | Premium Lub",
    meta: [
      {
        name: "description",
        content:
          "Política Corporativa de Privacidade da Premium Lub — tratamento de dados pessoais em conformidade com a LGPD.",
      },
    ],
  });

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const index = Number((entry.target as HTMLElement).dataset.index);
            if (!Number.isNaN(index)) setActive(index);
          }
        });
      },
      { root: container, threshold: 0.6 },
    );

    const children = Array.from(container.children) as HTMLElement[];
    children.forEach((child) => observer.observe(child));

    return () => observer.disconnect();
  }, []);

  const goTo = (index: number) => {
    const container = containerRef.current;
    if (!container) return;
    const target = container.children[index] as HTMLElement | undefined;
    target?.scrollIntoView({ behavior: shouldReduceMotion ? "auto" : "smooth" });
  };

  return (
    <div className="relative h-[100svh] bg-[#0a0a0a] text-white">
      <header className="pointer-events-none absolute inset-x-0 top-0 z-20 flex items-center justify-between px-5 py-5 lg:px-10">
        <a
          href="/"
          aria-label="Voltar para a página inicial da Premium Lub"
          className="pointer-events-auto flex items-center gap-2 text-white/70 outline-none transition-colors hover:text-white focus-visible:ring-2 focus-visible:ring-[#f5c518] focus-visible:ring-offset-2 focus-visible:ring-offset-[#0a0a0a]"
        >
          <ShieldCheck className="h-5 w-5 text-[#f5c518]" />
          <span className="text-sm font-semibold uppercase tracking-[0.18em]">
            Premium Lub
          </span>
        </a>
        <span className="rounded-full border border-white/[0.1] px-3 py-1 text-xs font-medium text-white/55">
          Política de Privacidade · v2.0
        </span>
      </header>

      <nav
        aria-label="Navegação das seções"
        className="absolute right-4 top-1/2 z-20 hidden -translate-y-1/2 flex-col gap-2 lg:right-8 lg:flex"
      >
        {sections.map((section, index) => (
          <button
            key={section.id}
            onClick={() => goTo(index)}
            aria-label={`Ir para: ${section.title}`}
            aria-current={active === index ? "true" : undefined}
            className="group flex items-center justify-end gap-3 outline-none"
          >
            <span
              className={`whitespace-nowrap text-xs font-medium transition-colors ${
                active === index ? "text-white" : "text-white/0 group-hover:text-white/50"
              }`}
            >
              {section.title}
            </span>
            <span
              className={`h-2.5 w-2.5 rounded-full border transition-all ${
                active === index
                  ? "scale-110 border-[#f5c518] bg-[#f5c518]"
                  : "border-white/30 group-hover:border-white/60"
              }`}
            />
          </button>
        ))}
      </nav>

      <div
        ref={containerRef}
        className="snap-scroll h-[100svh] snap-y snap-mandatory overflow-y-auto scroll-smooth"
      >
        {sections.map((section, index) => (
          <motion.section
            key={section.id}
            data-index={index}
            className="flex h-[100svh] snap-start items-center px-5 lg:px-10"
          >
            <div className="mx-auto w-full max-w-3xl">
              <motion.div
                initial={shouldReduceMotion ? false : { opacity: 0, y: 24 }}
                whileInView={shouldReduceMotion ? undefined : { opacity: 1, y: 0 }}
                viewport={{ once: false, amount: 0.6 }}
                transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
              >
                <div className="mb-4 flex items-center gap-3">
                  <span className="font-display text-sm font-bold tracking-[0.2em] text-[#f5c518]">
                    {section.kicker}
                  </span>
                  <span className="h-px w-10 bg-white/15" />
                </div>
                <h2 className="font-display text-4xl font-extrabold leading-tight text-white sm:text-5xl">
                  {section.title}
                </h2>
                <div className="mt-6">{section.body}</div>
              </motion.div>
            </div>
          </motion.section>
        ))}
      </div>

      <footer className="pointer-events-none absolute inset-x-0 bottom-0 z-20 flex items-center justify-between px-5 py-5 text-xs text-white/40 lg:px-10">
        <span>Última atualização: 12 de julho de 2026</span>
        <span className="flex items-center gap-1.5">
          <Lock className="h-3.5 w-3.5" />
          Conformidade LGPD
        </span>
      </footer>
    </div>
  );
}

export default Privacy;
