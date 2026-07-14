import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useHead } from '@unhead/react'
import { ArrowRight, Eye, EyeOff, Loader2, Lock, Mail } from 'lucide-react'

import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from '@/components/ui/sheet'

const brandSymbol = '/assets/brand/premium-lub-symbol-transparent.png'

function Login() {
  useHead({ title: 'Login - Premium Lub' })

  const navigate = useNavigate()
  const [sheetOpen, setSheetOpen] = useState(false)
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [loading, setLoading] = useState(false)

  const handleLogin = (event: React.FormEvent) => {
    event.preventDefault()
    setLoading(true)

    window.setTimeout(() => {
      navigate('/unidades')
    }, 700)
  }

  return (
    <main className="relative flex min-h-svh w-full items-center justify-center overflow-hidden bg-background px-4 py-8">
      <div className="pointer-events-none fixed inset-0 overflow-hidden">
        <div className="absolute -left-40 -top-40 h-96 w-96 rounded-full bg-primary/20 blur-[120px]" />
        <div className="absolute -right-40 top-1/3 h-96 w-96 rounded-full bg-violet-600/15 blur-[120px]" />
      </div>

      <section className="relative z-10 flex w-full max-w-[420px] flex-col items-center text-center">
        <div className="flex h-24 w-24 items-center justify-center rounded-3xl border border-border/40 bg-card/80 shadow-2xl shadow-black/25 backdrop-blur">
          <img
            src={brandSymbol}
            alt="Premium Lub"
            width={68}
            height={68}
            className="h-[68px] w-[68px] object-contain"
          />
        </div>

        <h1 className="mt-6 text-3xl font-semibold tracking-tight">Premium Lub</h1>
        <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
          Acesso web ao ambiente corporativo
        </p>

        <Button
          size="lg"
          className="mt-8 h-11 gap-2 rounded-full px-8 shadow-lg shadow-primary/15"
          onClick={() => setSheetOpen(true)}
        >
          Entrar
          <ArrowRight className="h-4 w-4" />
        </Button>

        <p className="mt-8 text-[11px] text-muted-foreground/70">Versão 1.0.0</p>
      </section>

      <Sheet open={sheetOpen} onOpenChange={setSheetOpen}>
        <SheetContent
          side="right"
          className="flex w-full flex-col justify-center overflow-y-auto border-border/40 bg-background/95 p-5 backdrop-blur sm:max-w-md sm:p-8"
        >
          <SheetHeader className="mb-8 text-left">
            <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl border border-border/40 bg-card/80">
              <img
                src={brandSymbol}
                alt="Premium Lub"
                width={40}
                height={40}
                className="h-10 w-10 object-contain"
              />
            </div>
            <SheetTitle className="text-2xl">Entrar no sistema</SheetTitle>
            <SheetDescription className="leading-relaxed">
              Use suas credenciais corporativas para continuar.
            </SheetDescription>
          </SheetHeader>

          <form onSubmit={handleLogin} className="space-y-4">
            <label htmlFor="login-email" className="block space-y-1.5">
              <span className="text-sm font-medium text-foreground">E-mail</span>
              <span className="relative block">
                <Mail className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                <Input
                  id="login-email"
                  type="email"
                  placeholder="seu@email.com"
                  value={email}
                  onChange={(event) => setEmail(event.target.value)}
                  className="h-11 rounded-lg bg-background/70 pl-9"
                  autoComplete="email"
                />
              </span>
            </label>

            <label htmlFor="login-password" className="block space-y-1.5">
              <span className="text-sm font-medium text-foreground">Senha</span>
              <span className="relative block">
                <Lock className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                <Input
                  id="login-password"
                  type={showPassword ? 'text' : 'password'}
                  placeholder="Digite sua senha"
                  value={password}
                  onChange={(event) => setPassword(event.target.value)}
                  className="h-11 rounded-lg bg-background/70 pl-9 pr-11"
                  autoComplete="current-password"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((current) => !current)}
                  className="absolute right-3 top-1/2 flex h-7 w-7 -translate-y-1/2 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-accent hover:text-foreground"
                  aria-label={showPassword ? 'Ocultar senha' : 'Mostrar senha'}
                >
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </span>
            </label>

            <div className="flex justify-end">
              <Button type="button" variant="link" className="h-auto px-0 text-xs text-muted-foreground hover:text-primary">
                Recuperar senha
              </Button>
            </div>

            <Button type="submit" className="h-11 w-full gap-2 rounded-lg shadow-lg shadow-primary/15" disabled={loading}>
              {loading ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Entrando
                </>
              ) : (
                <>
                  Acessar
                  <ArrowRight className="h-4 w-4" />
                </>
              )}
            </Button>
          </form>

          <p className="mt-8 text-center text-[11px] text-muted-foreground/70">Versão 1.0.0</p>
        </SheetContent>
      </Sheet>
    </main>
  )
}

export default Login
