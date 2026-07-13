import { motion } from "framer-motion";
import { MessageCircleMore } from "lucide-react";

function WhatsAppButton() {
  return (
    <motion.a
      href="https://wa.me/5599988557318"
      target="_blank"
      rel="noreferrer"
      aria-label="Fale conosco no WhatsApp"
      initial={{ scale: 0, opacity: 0 }}
      animate={{ scale: 1, opacity: 1 }}
      transition={{ delay: 1, type: "spring", stiffness: 200 }}
      whileHover={{ y: -3, scale: 1.05 }}
      whileTap={{ scale: 0.96 }}
      className="fixed bottom-6 right-5 z-50 grid h-14 w-14 place-items-center rounded-full bg-[#151517] text-[#25D366] shadow-2xl shadow-black/30 ring-1 ring-white/[0.12] transition-colors hover:bg-[#1b1d1f] sm:right-6 lg:bottom-8"
    >
      <MessageCircleMore className="h-7 w-7" strokeWidth={2.25} />
    </motion.a>
  );
}

export default WhatsAppButton;
