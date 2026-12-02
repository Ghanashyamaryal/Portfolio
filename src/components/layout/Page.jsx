import { motion } from "framer-motion";
import Footer from "./Footer";

// Wraps every route: soft fade between pages, shared footer.
export default function Page({ children, footer = true, className = "" }) {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1, transition: { duration: 0.6, ease: [0.16, 1, 0.3, 1] } }}
      exit={{ opacity: 0, transition: { duration: 0.35, ease: [0.65, 0, 0.2, 1] } }}
    >
      <main className={className}>{children}</main>
      {footer && <Footer />}
    </motion.div>
  );
}
