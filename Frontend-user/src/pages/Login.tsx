import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useHead } from '@unhead/react'
import { Droplets, ArrowRight, Mail, Lock, Eye, EyeOff, Loader2 } from 'lucide-react'

import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from '@/components/ui/sheet'

function Login() {
  useHead({ title: 'Login — Premium Lub' })

  const navigate = useNavigate()
  const [sheetOpen, setSheetOpen] = useState(false)
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [loading, setLoading] = useState(false)

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    // Simula transição — sem autenticação real
    setTimeout(() => {
      navigate('/')
    }, 800)
  }

  return (
    <div className="relative flex min-h-svh w-full flex-col items-center justify-center overflow-hidden bg-background">

      {/* Orbs de fundo — iguais ao restante do app */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        <div className="absolute -top-40 -left-40 h-[28rem] w-[28rem] rounded-full bg-primary/20 blur-[120px]" />
        <div className="absolute top-1/3 -right-40 h-[28rem] w-[28rem] rounded-full bg-violet-600/15 blur-[120px]" />
        <div className="absolute -bottom-32 left-1/3 h-72 w-72 rounded-full bg-sky-600/10 blur-[100px]" />
      </div>

      {/* Grid de pontos sutil */}
      <div
        className="pointer-events-none absolute inset-0 opacity-[0.03]"
        style={{
          backgroundImage:
            'radial-gradient(circle, hsl(var(--foreground)) 1px, transparent 1px)',
          backgroundSize: '32px 32px',
        }}
      />

      {/* Card central */}
      <div className="relative z-10 flex flex-col items-center gap-8 px-4 text-center">

        {/* Logo */}
        <div className="relative">
          {/* Halo */}
          <div className="absolute inset-0 scale-150 rounded-full bg-primary/10 blur-2xl" />
          <div className="relative flex h-24 w-24 items-center justify-center rounded-3xl border border-border/40 bg-card/80 shadow-2xl backdrop-blur">
            <Droplets className="h-12 w-12 text-primary drop-shadow-[0_0_12px_hsl(var(--primary)/0.6)]" />
          </div>
          {/* Brilho inferior */}
          <div className="absolute -bottom-2 left-1/2 h-4 w-16 -translate-x-1/2 rounded-full bg-primary/30 blur-md" />
        </div>

        {/* Nome */}
        <div className="space-y-1">
          <h1 className="text-3xl font-bold tracking-tight text-foreground">
            Premium Lub
          </h1>
          <p className="text-sm text-muted-foreground">
            Gestão inteligente de lubrificantes
          </p>
        </div>

        {/* Botão de entrar */}
        <Button
          size="lg"
          className="gap-2 rounded-full px-8 shadow-lg shadow-primary/20 transition-all hover:shadow-primary/40 hover:scale-105 active:scale-95"
          onClick={() => setSheetOpen(true)}
        >
          Entrar
          <ArrowRight className="h-4 w-4" />
        </Button>

        {/* Versão */}
        <p className="text-[11px] text-muted-foreground/40">v1.0 · Grupo Empresarial</p>
      </div>

      {/* Sheet lateral de login */}
      <Sheet open={sheetOpen} onOpenChange={setSheetOpen}>
        <SheetContent
          side="right"
          className="flex w-full flex-col justify-center gap-0 border-l border-border/40 bg-background/95 backdrop-blur sm:max-w-md"
        >
          <SheetHeader className="mb-8">
            <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-2xl border border-border/40 bg-card/80">
              <Droplets className="h-6 w-6 text-primary" />
            </div>
            <SheetTitle className="text-2xl">Bem-vindo de volta</SheetTitle>
            <SheetDescription>
              Acesse sua conta Premium Lub para continuar
            </SheetDescription>
          </SheetHeader>

          <form onSubmit={handleLogin} className="space-y-4">
            {/* E-mail */}
            <div className="space-y-1.5">
              <label htmlFor="login-email" className="text-sm font-medium text-foreground">
                E-mail
              </label>
              <div className="relative">
                <Mail className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                <Input
                  id="login-email"
                  type="email"
                  placeholder="seu@email.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="pl-9"
                  autoComplete="email"
                />
              </div>
            </div>

            {/* Senha */}
            <div className="space-y-1.5">
              <label htmlFor="login-password" className="text-sm font-medium text-foreground">
                Senha
              </label>
              <div className="relative">
                <Lock className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                <Input
                  id="login-password"
                  type={showPassword ? 'text' : 'password'}
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="pl-9 pr-10"
                  autoComplete="current-password"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((v) => !v)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground transition-colors hover:text-foreground"
                  aria-label={showPassword ? 'Ocultar senha' : 'Mostrar senha'}
                >
                  {showPassword
                    ? <EyeOff className="h-4 w-4" />
                    : <Eye className="h-4 w-4" />
                  }
                </button>
              </div>
            </div>

            {/* Botão submit */}
            <Button
              type="submit"
              className="mt-2 w-full gap-2 shadow-lg shadow-primary/20"
              disabled={loading}
            >
              {loading
                ? <><Loader2 className="h-4 w-4 animate-spin" /> Entrando...</>
                : <><ArrowRight className="h-4 w-4" /> Acessar sistema</>
              }
            </Button>
          </form>

          {/* Separador decorativo */}
          <div className="mt-8 flex items-center gap-3 text-xs text-muted-foreground/40">
            <div className="h-px flex-1 bg-border/40" />
            Acesso seguro
            <div className="h-px flex-1 bg-border/40" />
          </div>
        </SheetContent>
      </Sheet>
    </div>
  )
}

export default Login
