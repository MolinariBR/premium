export interface Product {
  id: string
  name: string
  brand: string
  category: string
  categorySlug: string
  price: number
  oldPrice?: number
  image: string
  rating: number
  reviews: number
  badge?: string
  specs: { label: string; value: string }[]
  description: string
  inStock: boolean
}

export interface Category {
  slug: string
  name: string
  description: string
  icon: string
  image: string
}

export const categories: Category[] = [
  {
    slug: 'lubrificantes',
    name: 'Lubrificantes e Fluidos',
    description: 'Para motores, transmissões e sistemas hidráulicos.',
    icon: 'Droplet',
    image: 'https://static.lumi.new/1b/1bfa3177f934ff4fb75ae06ebe79e2dc.png',
  },
  {
    slug: 'pneus',
    name: 'Pneus',
    description: 'Alta performance e durabilidade para todos os veículos.',
    icon: 'CircleDot',
    image: 'https://static.lumi.new/33/336eba1d286e705b3421497ef3311354.png',
  },
  {
    slug: 'filtros',
    name: 'Filtros',
    description: 'Óleo, ar e combustível para máxima proteção.',
    icon: 'Filter',
    image: 'https://static.lumi.new/45/455ba3b5fc715126fc981bde6ccdaa0d.png',
  },
  {
    slug: 'aditivos',
    name: 'Aditivos',
    description: 'Desempenho e proteção extra para o seu motor.',
    icon: 'FlaskConical',
    image: 'https://static.lumi.new/33/3336a56f73c3aac5b4258adfb6c9b7fd.png',
  },
  {
    slug: 'ferramentas',
    name: 'Ferramentas',
    description: 'Equipamentos profissionais para oficinas.',
    icon: 'Wrench',
    image: 'https://static.lumi.new/c4/c454affc45809a47fc22564e5e56669d.png',
  },
]

export const products: Product[] = [
  {
    id: 'lub-001',
    name: 'Óleo Sintético 5W-30 API SP',
    brand: 'Premium Lub',
    category: 'Lubrificantes e Fluidos',
    categorySlug: 'lubrificantes',
    price: 68.9,
    oldPrice: 89.9,
    image: 'https://static.lumi.new/1b/1bfa3177f934ff4fb75ae06ebe79e2dc.png',
    rating: 4.9,
    reviews: 312,
    badge: 'Mais Vendido',
    specs: [
      { label: 'Viscosidade', value: '5W-30' },
      { label: 'Volume', value: '1 Litro' },
      { label: 'Norma', value: 'API SP' },
    ],
    description: 'Óleo lubrificante 100% sintético para motores modernos a gasolina e flex. Oferece proteção superior contra desgaste e economia de combustível.',
    inStock: true,
  },
  {
    id: 'lub-002',
    name: 'Óleo Semissintético 15W-40 Diesel',
    brand: 'Premium Lub',
    category: 'Lubrificantes e Fluidos',
    categorySlug: 'lubrificantes',
    price: 54.9,
    image: 'https://static.lumi.new/c4/c4549381bb1172dd4f30178ef50233a6.png',
    rating: 4.7,
    reviews: 198,
    specs: [
      { label: 'Viscosidade', value: '15W-40' },
      { label: 'Volume', value: '1 Litro' },
      { label: 'Aplicação', value: 'Motores Diesel' },
    ],
    description: 'Lubrificante semissintético de alto desempenho para motores diesel de veículos leves e pesados.',
    inStock: true,
  },
  {
    id: 'lub-003',
    name: 'Fluido Hidráulico ISO 68',
    brand: 'Premium Lub',
    category: 'Lubrificantes e Fluidos',
    categorySlug: 'lubrificantes',
    price: 42.5,
    image: 'https://static.lumi.new/c4/c4549381bb1172dd4f30178ef50233a6.png',
    rating: 4.6,
    reviews: 87,
    specs: [
      { label: 'Grau', value: 'ISO 68' },
      { label: 'Volume', value: '1 Litro' },
      { label: 'Uso', value: 'Sistemas Hidráulicos' },
    ],
    description: 'Fluido hidráulico para sistemas industriais e equipamentos pesados, com proteção antidesgaste.',
    inStock: true,
  },
  {
    id: 'pne-001',
    name: 'Pneu Aro 15 195/65 R15',
    brand: 'Premium Pneus',
    category: 'Pneus',
    categorySlug: 'pneus',
    price: 289.9,
    oldPrice: 349.9,
    image: 'https://static.lumi.new/33/336eba1d286e705b3421497ef3311354.png',
    rating: 4.8,
    reviews: 156,
    badge: 'Oferta',
    specs: [
      { label: 'Aro', value: '15' },
      { label: 'Medida', value: '195/65 R15' },
      { label: 'Índice', value: '91H' },
    ],
    description: 'Pneu de alta durabilidade e excelente aderência para veículos de passeio. Garantia de fábrica.',
    inStock: true,
  },
  {
    id: 'pne-002',
    name: 'Pneu Aro 14 175/70 R14',
    brand: 'Premium Pneus',
    category: 'Pneus',
    categorySlug: 'pneus',
    price: 239.9,
    image: 'https://static.lumi.new/33/336eba1d286e705b3421497ef3311354.png',
    rating: 4.6,
    reviews: 112,
    specs: [
      { label: 'Aro', value: '14' },
      { label: 'Medida', value: '175/70 R14' },
      { label: 'Índice', value: '88T' },
    ],
    description: 'Pneu econômico e resistente, ideal para carros compactos com ótimo custo-benefício.',
    inStock: true,
  },
  {
    id: 'fil-001',
    name: 'Filtro de Óleo Blindado',
    brand: 'Premium Lub',
    category: 'Filtros',
    categorySlug: 'filtros',
    price: 24.9,
    image: 'https://static.lumi.new/45/455ba3b5fc715126fc981bde6ccdaa0d.png',
    rating: 4.7,
    reviews: 203,
    badge: 'Mais Vendido',
    specs: [
      { label: 'Tipo', value: 'Blindado' },
      { label: 'Rosca', value: '3/4-16 UNF' },
      { label: 'Filtragem', value: '20 mícrons' },
    ],
    description: 'Filtro de óleo com elemento filtrante de alta eficiência, garantindo proteção máxima ao motor.',
    inStock: true,
  },
  {
    id: 'fil-002',
    name: 'Filtro de Ar Esportivo',
    brand: 'Premium Lub',
    category: 'Filtros',
    categorySlug: 'filtros',
    price: 39.9,
    image: 'https://static.lumi.new/45/455ba3b5fc715126fc981bde6ccdaa0d.png',
    rating: 4.5,
    reviews: 74,
    specs: [
      { label: 'Tipo', value: 'Ar / Esportivo' },
      { label: 'Material', value: 'Algodão lavável' },
      { label: 'Fluxo', value: 'Alto' },
    ],
    description: 'Filtro de ar esportivo lavável que melhora o fluxo de ar e o desempenho do motor.',
    inStock: false,
  },
  {
    id: 'adt-001',
    name: 'Aditivo Radiador Concentrado',
    brand: 'Premium Lub',
    category: 'Aditivos',
    categorySlug: 'aditivos',
    price: 32.9,
    image: 'https://static.lumi.new/33/3336a56f73c3aac5b4258adfb6c9b7fd.png',
    rating: 4.8,
    reviews: 145,
    specs: [
      { label: 'Volume', value: '1 Litro' },
      { label: 'Cor', value: 'Orgânico' },
      { label: 'Proteção', value: 'Anticorrosivo' },
    ],
    description: 'Aditivo concentrado para radiador que protege contra corrosão e superaquecimento.',
    inStock: true,
  },
  {
    id: 'adt-002',
    name: 'Aditivo Limpa Bicos Combustível',
    brand: 'Premium Lub',
    category: 'Aditivos',
    categorySlug: 'aditivos',
    price: 27.5,
    oldPrice: 34.9,
    image: 'https://static.lumi.new/33/3336a56f73c3aac5b4258adfb6c9b7fd.png',
    rating: 4.6,
    reviews: 98,
    badge: 'Oferta',
    specs: [
      { label: 'Volume', value: '200ml' },
      { label: 'Aplicação', value: 'Gasolina / Flex' },
      { label: 'Rendimento', value: '60L combustível' },
    ],
    description: 'Aditivo para tanque que limpa o sistema de injeção e melhora a queima do combustível.',
    inStock: true,
  },
  {
    id: 'fer-001',
    name: 'Jogo de Chaves Combinadas 12pçs',
    brand: 'Premium Lub',
    category: 'Ferramentas',
    categorySlug: 'ferramentas',
    price: 149.9,
    oldPrice: 189.9,
    image: 'https://static.lumi.new/c4/c454affc45809a47fc22564e5e56669d.png',
    rating: 4.9,
    reviews: 67,
    badge: 'Oferta',
    specs: [
      { label: 'Peças', value: '12 unidades' },
      { label: 'Medidas', value: '8mm a 22mm' },
      { label: 'Material', value: 'Aço cromo vanádio' },
    ],
    description: 'Jogo de chaves combinadas profissionais em aço cromo vanádio, alta resistência e durabilidade.',
    inStock: true,
  },
  {
    id: 'fer-002',
    name: 'Kit Soquetes com Catraca 40pçs',
    brand: 'Premium Lub',
    category: 'Ferramentas',
    categorySlug: 'ferramentas',
    price: 219.9,
    image: 'https://static.lumi.new/c4/c454affc45809a47fc22564e5e56669d.png',
    rating: 4.8,
    reviews: 54,
    specs: [
      { label: 'Peças', value: '40 unidades' },
      { label: 'Encaixe', value: '1/2 pol.' },
      { label: 'Estojo', value: 'Maleta rígida' },
    ],
    description: 'Kit completo de soquetes com catraca reversível para trabalhos profissionais em oficina.',
    inStock: true,
  },
  {
    id: 'lub-004',
    name: 'Óleo Câmbio Automático ATF',
    brand: 'Premium Lub',
    category: 'Lubrificantes e Fluidos',
    categorySlug: 'lubrificantes',
    price: 59.9,
    image: 'https://static.lumi.new/1b/1bfa3177f934ff4fb75ae06ebe79e2dc.png',
    rating: 4.7,
    reviews: 121,
    specs: [
      { label: 'Tipo', value: 'ATF Dexron VI' },
      { label: 'Volume', value: '1 Litro' },
      { label: 'Uso', value: 'Câmbio Automático' },
    ],
    description: 'Fluido para transmissão automática que garante trocas suaves e proteção do câmbio.',
    inStock: true,
  },
]

export const brands = ['Premium Lub', 'Premium Pneus', 'Mobil', 'Shell', 'Castrol', 'Bosch']
