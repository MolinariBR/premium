import { useState } from "react";
import { motion } from "framer-motion";
import { CheckCircle2, Mail, MessageCircleMore, Phone, Send } from "lucide-react";
import toast from "react-hot-toast";
import { contactFlows } from "@/data/content";
import { cardHover, fadeUp, staggerContainer } from "@/lib/animations";

type FormState = {
  nome: string;
  email: string;
  telefone: string;
  mensagem: string;
};

type FormErrors = Partial<Record<keyof FormState, string>>;

const initialForm: FormState = {
  nome: "",
  email: "",
  telefone: "",
  mensagem: "",
};

const contactViewport = { once: true, amount: 0.25 };

function Contact() {
  const [form, setForm] = useState<FormState>(initialForm);
  const [errors, setErrors] = useState<FormErrors>({});
  const [sent, setSent] = useState(false);

  const validate = () => {
    const nextErrors: FormErrors = {};

    if (!form.nome.trim()) nextErrors.nome = "Informe seu nome.";
    if (!form.email.trim()) {
      nextErrors.email = "Informe seu e-mail.";
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) {
      nextErrors.email = "Use um e-mail válido.";
    }
    if (!form.mensagem.trim()) nextErrors.mensagem = "Conte brevemente como podemos ajudar.";

    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
    setErrors((prev) => ({ ...prev, [name]: undefined }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (!validate()) {
      toast.error("Revise os campos destacados.");
      return;
    }

    setSent(true);
    toast.success("Mensagem enviada! Entraremos em contato em breve.");
    setForm(initialForm);
    setErrors({});
    setTimeout(() => setSent(false), 4000);
  };

  const fieldClass = (field: keyof FormState) =>
    `w-full rounded-icon border bg-[#0a0a0a] px-4 py-3 text-white placeholder-white/40 outline-none transition-colors focus:border-[#f5c518] focus:ring-2 focus:ring-[#f5c518]/20 ${
      errors[field] ? "border-red-400/55" : "border-white/[0.08]"
    }`;

  return (
    <section id="contato" className="relative flex min-h-[100svh] flex-col overflow-hidden bg-[#0b0b0c]">
      <div className="mx-auto flex w-full max-w-7xl flex-1 flex-col justify-center px-5 py-20 lg:px-8 lg:py-28">
        <motion.div
          variants={staggerContainer}
          initial="hidden"
          whileInView="visible"
          viewport={contactViewport}
          className="grid items-stretch gap-10 lg:grid-cols-[0.92fr_1.08fr] lg:gap-14"
        >
          <div className="flex flex-col">
            <motion.span variants={fadeUp} className="text-sm font-semibold uppercase tracking-[0.22em] text-white/55">
              Atendimento comercial
            </motion.span>
            <motion.h2 variants={fadeUp} className="mt-4 max-w-2xl font-display text-4xl font-extrabold tracking-tight text-white sm:text-5xl">
              Abra uma conversa com a Premium Lub.
            </motion.h2>

            <motion.div variants={staggerContainer} className="mt-8 grid auto-rows-fr gap-3">
              {contactFlows.map((flow) => {
                const Icon = flow.icon;
                return (
                  <motion.a
                    key={flow.title}
                    href={`#contato?tipo=${flow.slug}`}
                    variants={fadeUp}
                    whileHover={cardHover}
                    className="group rounded-card bg-white/[0.035] p-5 shadow-[inset_0_1px_0_rgba(255,255,255,0.035)] outline-none transition-colors hover:bg-white/[0.06] focus-visible:ring-2 focus-visible:ring-[#f5c518] focus-visible:ring-offset-2 focus-visible:ring-offset-[#0a0a0a]"
                  >
                    <div className="flex items-start gap-4">
                      <span className="grid h-11 w-11 shrink-0 place-items-center rounded-icon bg-white/[0.07] text-white/76">
                        <Icon className="h-5 w-5" />
                      </span>
                      <div>
                        <h3 className="font-display text-lg font-bold text-white">{flow.title}</h3>
                        <p className="mt-1 text-sm leading-relaxed text-white/55">{flow.desc}</p>
                        <div className="mt-3 text-sm font-semibold text-white/76 transition-colors group-hover:text-[#f5c518]">
                          {flow.action}
                        </div>
                      </div>
                    </div>
                  </motion.a>
                );
              })}
            </motion.div>

            <motion.div variants={fadeUp} className="mt-auto grid gap-3 pt-6 sm:grid-cols-3">
              {[
                ["WhatsApp", "(99) 98855-7318", MessageCircleMore],
                ["Telefone", "(99) 98855-7318", Phone],
                ["E-mail", "premium.marketing@premiumlub.com.br", Mail],
              ].map(([label, value, Icon]) => (
                <div key={label as string} className="rounded-card bg-[#151517] p-4 shadow-[inset_0_1px_0_rgba(255,255,255,0.04)]">
                  <Icon className="h-5 w-5 text-white/58" />
                  <div className="mt-3 text-xs uppercase tracking-wider text-white/50">{label as string}</div>
                  <div className="mt-1 break-words text-sm font-semibold text-white">{value as string}</div>
                </div>
              ))}
            </motion.div>
          </div>

          <motion.form
            variants={fadeUp}
            onSubmit={handleSubmit}
            noValidate
            className="flex h-full flex-col rounded-panel bg-[#151517] p-6 shadow-[inset_0_1px_0_rgba(255,255,255,0.045),0_28px_80px_rgba(0,0,0,0.22)] sm:p-8"
          >
            <div className="mb-7">
              <h3 className="font-display text-3xl font-extrabold text-white">Seus dados</h3>
              <p className="mt-2 text-sm leading-relaxed text-white/52">
                Conte sua necessidade. O time direciona para comercial, unidade ou atendimento técnico.
              </p>
            </div>

            <div className="grid gap-5">
              <div>
                <label htmlFor="nome" className="mb-2 block text-sm font-medium text-white/72">
                  Nome completo
                </label>
                <input
                  id="nome"
                  name="nome"
                  value={form.nome}
                  onChange={handleChange}
                  placeholder="Seu nome"
                  aria-invalid={Boolean(errors.nome)}
                  aria-describedby={errors.nome ? "nome-error" : undefined}
                  className={fieldClass("nome")}
                />
                {errors.nome && <p id="nome-error" className="mt-2 text-xs text-red-300">{errors.nome}</p>}
              </div>

              <div className="grid gap-5 sm:grid-cols-2">
                <div>
                  <label htmlFor="email" className="mb-2 block text-sm font-medium text-white/72">
                    E-mail
                  </label>
                  <input
                    id="email"
                    name="email"
                    type="email"
                    value={form.email}
                    onChange={handleChange}
                    placeholder="voce@email.com"
                    aria-invalid={Boolean(errors.email)}
                    aria-describedby={errors.email ? "email-error" : undefined}
                    className={fieldClass("email")}
                  />
                  {errors.email && <p id="email-error" className="mt-2 text-xs text-red-300">{errors.email}</p>}
                </div>

                <div>
                  <label htmlFor="telefone" className="mb-2 block text-sm font-medium text-white/72">
                    Telefone
                  </label>
                  <input
                    id="telefone"
                    name="telefone"
                    value={form.telefone}
                    onChange={handleChange}
                    placeholder="(99) 90000-0000"
                    className={fieldClass("telefone")}
                  />
                </div>
              </div>

              <div>
                <label htmlFor="mensagem" className="mb-2 block text-sm font-medium text-white/72">
                  Mensagem
                </label>
                <textarea
                  id="mensagem"
                  name="mensagem"
                  value={form.mensagem}
                  onChange={handleChange}
                  rows={6}
                  placeholder="Conte brevemente o que você precisa."
                  aria-invalid={Boolean(errors.mensagem)}
                  aria-describedby={errors.mensagem ? "mensagem-error" : undefined}
                  className={`${fieldClass("mensagem")} resize-none`}
                />
                {errors.mensagem && <p id="mensagem-error" className="mt-2 text-xs text-red-300">{errors.mensagem}</p>}
              </div>
            </div>

            <div className="mt-auto pt-6 pb-16 sm:pb-0">
              <motion.button
                whileHover={{ y: -2 }}
                whileTap={{ scale: 0.98 }}
                type="submit"
                disabled={sent}
                className="inline-flex h-btn-lg w-full items-center justify-center gap-2 rounded-full bg-[#f5c518] px-7 font-bold text-[#0a0a0a] transition-colors hover:bg-[#ffd633] disabled:opacity-70 sm:w-auto"
              >
                {sent ? (
                  <>
                    <CheckCircle2 className="h-5 w-5" />
                    Enviado!
                  </>
                ) : (
                  <>
                    <Send className="h-5 w-5" />
                    Enviar mensagem
                  </>
                )}
              </motion.button>
            </div>
          </motion.form>
        </motion.div>
      </div>
    </section>
  );
}

export default Contact;
