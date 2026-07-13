import {
  BadgeCheck,
  Boxes,
  Building2,
  Car,
  CircleDot,
  CircleSlash,
  ClipboardCheck,
  Cog,
  Settings2,
  Droplet,
  Filter,
  FlaskConical,
  Gauge,
  MapPinned,
  PackageOpen,
  ShieldCheck,
  Sparkles,
  Store,
  Truck,
  Users,
  Wrench,
} from 'lucide-react';
import type { LucideIcon } from "lucide-react";

export interface Produto {
  icon: LucideIcon;
  title: string;
  desc: string;
}

export const produtos: Produto[] = [
  {
    icon: Droplet,
    title: "Lubrificantes e Fluidos",
    desc: "Para motores, transmissões e sistemas hidráulicos, garantindo desempenho e proteção.",
  },
  {
    icon: Filter,
    title: "Filtros",
    desc: "Filtros de óleo, ar, combustível e cabine das principais montadoras, garantindo durabilidade e eficiência.",
  },
  {
    icon: CircleDot,
    title: "Pneus e Rodas",
    desc: "Pneus de passeio, carga e agrícolas, além de rodas e acessórios que garantem segurança, durabilidade e conforto.",
  },
  {
    icon: FlaskConical,
    title: "Aditivos e Químicos",
    desc: "Alto desempenho para tratamento de sistemas de injeção, arrefecimento e combustível, incluindo antipoluentes.",
  },
  {
    icon: Wrench,
    title: "Equipamentos e Ferramentas",
    desc: "Soluções profissionais para manutenção automotiva, com opções que facilitam o dia a dia e aumentam a produtividade.",
  },
  {
    icon: PackageOpen,
    title: "Graxas",
    desc: "Variedade de graxas para aplicações automotivas e industriais, reduz o desgaste e prolonga a vida útil das peças.",
  },
];

export const valores: string[] = [
  "Ética, respeito e cortesia",
  "Profissionalismo em cada atendimento",
  "Trabalho em equipe e colaboração",
  "Espírito empreendedor",
  "Excelência com simplicidade",
];

export interface Stat {
  value: string;
  label: string;
  detail: string;
}

export const stats: Stat[] = [
  { value: "18+", label: "anos", detail: "história no mercado automotivo" },
  { value: "10", label: "unidades", detail: "rede no Maranhão e Pará" },
  { value: "9+", label: "marcas", detail: "parceiros reconhecidos no setor" },
  { value: "360°", label: "operação", detail: "produtos, serviços e atendimento" },
];

export interface OperationPillar {
  icon: LucideIcon;
  title: string;
  desc: string;
  metric: string;
}

export const operationPillars: OperationPillar[] = [
  {
    icon: Truck,
    title: "Distribuição regional",
    desc: "Estrutura para atender varejo, oficinas, frotas e revendas com agilidade.",
    metric: "MA + PA",
  },
  {
    icon: Boxes,
    title: "Portfólio completo",
    desc: "Lubrificantes, pneus, filtros, aditivos, graxas, ferramentas e serviços técnicos.",
    metric: "6 linhas",
  },
  {
    icon: ShieldCheck,
    title: "Confiança técnica",
    desc: "Atendimento consultivo para indicar o produto correto e preservar desempenho.",
    metric: "18+ anos",
  },
  {
    icon: Store,
    title: "Rede de unidades",
    desc: "Presença física em cidades estratégicas para estar perto de clientes e parceiros.",
    metric: "10 unidades",
  },
];

export interface TimelineItem {
  year: string;
  title: string;
  desc: string;
}

export const timeline: TimelineItem[] = [
  {
    year: "2006",
    title: "Origem comercial",
    desc: "Início de uma operação focada em atendimento, confiança e produto certo.",
  },
  {
    year: "Expansão",
    title: "Rede regional",
    desc: "Crescimento para cidades estratégicas no Maranhão e Pará, aproximando estoque e atendimento.",
  },
  {
    year: "Hoje",
    title: "Ecossistema automotivo",
    desc: "Produtos, serviços, marcas parceiras e suporte comercial em uma operação integrada.",
  },
];

export interface ContactFlow {
  icon: LucideIcon;
  title: string;
  desc: string;
  action: string;
  slug: string;
}

export const contactFlows: ContactFlow[] = [
  {
    icon: Building2,
    title: "Quero ser revenda",
    desc: "Converse com o time comercial para avaliar mix, região e condições de fornecimento.",
    action: "Solicitar atendimento comercial",
    slug: "revenda",
  },
  {
    icon: Wrench,
    title: "Preciso de serviço",
    desc: "Fale com a unidade mais próxima para manutenção, revisão ou orientação técnica.",
    action: "Falar com atendimento",
    slug: "servico",
  },
  {
    icon: Gauge,
    title: "Tenho frota ou oficina",
    desc: "Monte uma solução recorrente para abastecimento, manutenção e produtividade.",
    action: "Planejar fornecimento",
    slug: "frota",
  },
];

export const heroSignals = [
  { icon: MapPinned, label: "MA + PA", value: "presença regional" },
  { icon: BadgeCheck, label: "Marcas líderes", value: "catálogo selecionado" },
  { icon: Sparkles, label: "Atendimento", value: "consultivo e técnico" },
  { icon: Users, label: "Clientes", value: "varejo, oficinas e revendas" },
];

export interface Marca {
  name: string;
  color: string;
}

export const marcas: Marca[] = [
  { name: "MOTUL", color: "#e30613" },
  { name: "Beta", color: "#f7941d" },
  { name: "HEXLUB", color: "#8cc63f" },
  { name: "Hengst", color: "#1d3a8a" },
  { name: "PDV", color: "#0072bc" },
  { name: "autoimpact", color: "#222222" },
  { name: "SEINECA", color: "#c8102e" },
  { name: "Lubrioil", color: "#f5c518" },
  { name: "Japanparts", color: "#0a8a3a" },
];

export interface Servico {
  categoria: string;
  icon: LucideIcon;
  itens: string[];
}

export const servicos: Servico[] = [
  {
    categoria: "Motor",
    icon: Settings2,
    itens: [
      "Troca de óleo e filtros",
      "Sistema de arrefecimento",
      "Limpeza de motor",
      "Diagnóstico via scanner",
    ],
  },
  {
    categoria: "Câmbio e Transmissão",
    icon: Cog,
    itens: ["Troca de fluido de câmbio", "Manutenção de embreagem", "Revisão de transmissão"],
  },
  {
    categoria: "Revisão e Inspeção",
    icon: ClipboardCheck,
    itens: ["Check-up completo", "Revisão preventiva", "Inspeção pré-viagem"],
  },
  {
    categoria: "Freios",
    icon: CircleSlash,
    itens: ["Troca de pastilhas e discos", "Sangria do sistema", "Verificação de fluido"],
  },
  {
    categoria: "Suspensão",
    icon: Car,
    itens: ["Troca de amortecedores", "Alinhamento e balanceamento", "Geometria"],
  },
];

export interface Loja {
  nome: string;
  nomeFantasia: string;
  razaoSocial: string;
  cnpj: string;
  tipo: "Matriz" | "Filial";
  cidade: string;
  estado: "MA" | "PA";
  endereco: string;
  cep: string;
  telefone: string;
  whatsapp: string;
  abertura: string;
  coords: [number, number];
}

export const lojas: Loja[] = [
  {
    nome: "Imperatriz",
    nomeFantasia: "Premium Lubrificantes",
    razaoSocial: "Comércio de Lubrificantes Peças e Serviços Sousa Gomes LTDA",
    cnpj: "25.526.515/0001-50",
    tipo: "Matriz",
    cidade: "Imperatriz",
    estado: "MA",
    endereco: "Rodovia BR-010, 23, Jardim São Luís",
    cep: "65913-015",
    telefone: "(99) 98855-7318",
    whatsapp: "5599988557318",
    abertura: "11/08/2016",
    coords: [-5.5267, -47.4712],
  },
  {
    nome: "Premium Pneus (Imperatriz)",
    nomeFantasia: "Premium Lub Pneus",
    razaoSocial: "Premium Lub Pneus LTDA",
    cnpj: "57.005.898/0001-08",
    tipo: "Matriz",
    cidade: "Imperatriz",
    estado: "MA",
    endereco: "Rodovia BR-010, 25, Km 05, Entroncamento",
    cep: "65913-460",
    telefone: "(99) 98275-0024",
    whatsapp: "5599982750024",
    abertura: "26/08/2024",
    coords: [-5.5245, -47.4698],
  },
  {
    nome: "Ananindeua",
    nomeFantasia: "Premium Lub",
    razaoSocial: "Premium Lub Ananindeua LTDA",
    cnpj: "61.372.905/0001-87",
    tipo: "Matriz",
    cidade: "Ananindeua",
    estado: "PA",
    endereco: "Rodovia BR-316, 571, Km 07, Centro",
    cep: "67030-000",
    telefone: "(91) 98301-0035",
    whatsapp: "5591983010035",
    abertura: "18/06/2025",
    coords: [-1.3656, -48.3722],
  },
  {
    nome: "Bacabal",
    nomeFantasia: "Premium Lub",
    razaoSocial: "Premium Comércio de Lubrificantes Peças e Serviços LTDA",
    cnpj: "42.711.809/0001-71",
    tipo: "Matriz",
    cidade: "Bacabal",
    estado: "MA",
    endereco: "Rodovia BR-316, 100, Letra B, Ponto 2, Centro",
    cep: "65700-000",
    telefone: "(99) 99188-8215",
    whatsapp: "5599991888215",
    abertura: "14/07/2021",
    coords: [-4.2326, -44.7803],
  },
  {
    nome: "Balsas I",
    nomeFantasia: "Premium Lub",
    razaoSocial: "Comércio de Lubrificantes Peças e Serviços Sousa Gomes Balsas LTDA",
    cnpj: "25.526.449/0001-19",
    tipo: "Matriz",
    cidade: "Balsas",
    estado: "MA",
    endereco: "Av. Governador Luiz Rocha, 37, Potosí",
    cep: "65800-000",
    telefone: "(99) 98816-1087",
    whatsapp: "5599988161087",
    abertura: "11/08/2016",
    coords: [-7.5325, -46.0392],
  },
  {
    nome: "Balsas II",
    nomeFantasia: "Premium Lubrificantes",
    razaoSocial: "Comércio de Lubrificantes Peças e Serviços Sousa Gomes LTDA",
    cnpj: "25.526.515/0002-31",
    tipo: "Filial",
    cidade: "Balsas",
    estado: "MA",
    endereco: "Av. Governador Luiz Rocha, 84, São Félix",
    cep: "65800-000",
    telefone: "(99) 98148-9822",
    whatsapp: "5599981489822",
    abertura: "25/03/2025",
    coords: [-7.5318, -46.0381],
  },
  {
    nome: "Pinheiro",
    nomeFantasia: "Premium Lub",
    razaoSocial: "Premium Lubrificantes Peças e Serviços Pinheiro LTDA",
    cnpj: "52.222.925/0001-80",
    tipo: "Matriz",
    cidade: "Pinheiro",
    estado: "MA",
    endereco: "Av. Jonas Martins Soares, 1085, Centro",
    cep: "65200-000",
    telefone: "(98) 98595-6199",
    whatsapp: "5598985956199",
    abertura: "18/09/2023",
    coords: [-2.6211, -45.0792],
  },
  {
    nome: "Santa Inês",
    nomeFantasia: "Premium Lub",
    razaoSocial: "Premium Lubrificantes Peças e Serviços Santa Inês LTDA",
    cnpj: "41.895.051/0001-06",
    tipo: "Matriz",
    cidade: "Santa Inês",
    estado: "MA",
    endereco: "Av. Castelo Branco, 4474, São Cristóvão",
    cep: "65300-000",
    telefone: "(99) 98148-8730",
    whatsapp: "5599981488730",
    abertura: "06/05/2021",
    coords: [-3.6847, -45.3825],
  },
  {
    nome: "São Luís",
    nomeFantasia: "Premium Lub",
    razaoSocial: "Center Lub Comércio de Veículos LTDA",
    cnpj: "15.009.015/0001-98",
    tipo: "Matriz",
    cidade: "São Luís",
    estado: "MA",
    endereco: "Av. Guajajaras, 230, São Cristóvão",
    cep: "65055-285",
    telefone: "(98) 98284-7012",
    whatsapp: "5598982847012",
    abertura: "06/02/2012",
    coords: [-2.5052, -44.3015],
  },
  {
    nome: "Trevo Lub (Açailândia)",
    nomeFantasia: "Trevo Lub",
    razaoSocial: "Trevo Lub Comércio de Lubrificantes LTDA",
    cnpj: "12.160.123/0001-79",
    tipo: "Matriz",
    cidade: "Açailândia",
    estado: "MA",
    endereco: "Av. Santa Luzia, 284, Centro",
    cep: "65930-000",
    telefone: "(99) 98855-7404",
    whatsapp: "5599988557404",
    abertura: "06/07/2010",
    coords: [-4.9547, -47.5006],
  },
];

export const navLinks = [
  { label: "Sobre", href: "#sobre" },
  { label: "Produtos", href: "#produtos" },
  { label: "Parceiros", href: "#parceiros" },
  { label: "Serviços", href: "#servicos" },
  { label: "Unidades", href: "#lojas" },
  { label: "Contato", href: "#contato" },
];
