import { Link } from "react-router-dom";
import { motion, useReducedMotion } from "motion/react";
import { BrandMark, Wordmark } from "../../components/brand/BrandMark.jsx";

function Footer() {
  const shouldReduceMotion = useReducedMotion();

  const reveal = {
    hidden: {
      opacity: 0,
      y: shouldReduceMotion ? 0 : 35,
    },
    visible: {
      opacity: 1,
      y: 0,
      transition: {
        duration: 0.8,
        ease: [0.22, 1, 0.36, 1],
      },
    },
  };

  const linkVariants = {
    hidden: {
      opacity: 0,
      x: shouldReduceMotion ? 0 : -15,
    },
    visible: {
      opacity: 1,
      x: 0,
      transition: {
        duration: 0.5,
        ease: "easeOut",
      },
    },
  };

  return (
    <footer className="relative overflow-hidden border-t border-white/10 bg-[#080808] px-5 pb-8 pt-20 text-white sm:px-8 lg:px-16">
      <motion.div
        animate={
          shouldReduceMotion
            ? {}
            : {
                x: [0, -35, 20, 0],
                y: [0, -25, 15, 0],
                scale: [1, 1.2, 0.9, 1],
              }
        }
        transition={{
          duration: 12,
          repeat: Infinity,
          ease: "easeInOut",
        }}
        className="pointer-events-none absolute -bottom-40 end-0 h-80 w-80 rounded-full bg-orange-500/[0.07] blur-[120px]"
      />

      <div className="relative mx-auto max-w-7xl">
        {/* Main Footer */}
        <div className="grid gap-14 border-b border-white/10 pb-16 md:grid-cols-2 lg:grid-cols-[1.5fr_1fr_1fr]">

          {/* Brand */}
          <motion.div
            variants={reveal}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, amount: 0.3 }}
          >
            <Link to="/" className="inline-flex items-center gap-3">
              <motion.span
                whileHover={
                  shouldReduceMotion
                    ? {}
                    : {
                        rotate: 12,
                        scale: 1.1,
                      }
                }
                transition={{ duration: 0.3 }}
                className="flex h-11 w-11 items-center justify-center"
              >
                <BrandMark size={44} />
              </motion.span>

              <span className="text-2xl font-semibold tracking-tight">
                <Wordmark />
              </span>
            </Link>

            <p className="mt-7 max-w-sm text-sm leading-8 text-neutral-400">
              Bringing ideas and expertise together through
              organized project planning and execution.
              From the first request to the final delivery.
            </p>

            <p className="mt-7 text-sm font-medium text-neutral-300">
              Your vision. Our expertise.
            </p>
          </motion.div>

          {/* Explore */}
          <motion.div
            variants={reveal}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, amount: 0.3 }}
            transition={{ delay: 0.15 }}
          >
            <h3 className="mb-7 text-xs font-semibold uppercase tracking-[0.25em] text-neutral-500">
              Explore
            </h3>

            <motion.ul
              variants={{
                hidden: {},
                visible: {
                  transition: {
                    staggerChildren: 0.12,
                  },
                },
              }}
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true }}
              className="space-y-5 text-sm text-neutral-400"
            >
              <motion.li variants={linkVariants}>
                <Link to="/" className="transition hover:text-[#FF593D]">
                  Home
                </Link>
              </motion.li>

              <motion.li variants={linkVariants}>
                <a href="/#services" className="transition hover:text-[#FF593D]">
                  Services
                </a>
              </motion.li>

              <motion.li variants={linkVariants}>
                <a href="/#how-it-works" className="transition hover:text-[#FF593D]">
                  How It Works
                </a>
              </motion.li>

              <motion.li variants={linkVariants}>
                <Link to="/solutions" className="transition hover:text-[#FF593D]">
                  Solutions
                </Link>
              </motion.li>
            </motion.ul>
          </motion.div>

          {/* Account */}
          <motion.div
            variants={reveal}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, amount: 0.3 }}
            transition={{ delay: 0.3 }}
          >
            <h3 className="mb-7 text-xs font-semibold uppercase tracking-[0.25em] text-neutral-500">
              Get Started
            </h3>

            <motion.ul
              variants={{
                hidden: {},
                visible: {
                  transition: {
                    staggerChildren: 0.15,
                  },
                },
              }}
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true }}
              className="space-y-5 text-sm text-neutral-400"
            >
              <motion.li variants={linkVariants}>
                <Link to="/register" className="transition hover:text-[#FF593D]">
                  Create Account
                </Link>
              </motion.li>

              <motion.li variants={linkVariants}>
                <Link to="/login" className="transition hover:text-[#FF593D]">
                  Sign In
                </Link>
              </motion.li>
            </motion.ul>
          </motion.div>
        </div>

        {/* Bottom Footer */}
        <motion.div
          initial={{ opacity: 0, y: shouldReduceMotion ? 0 : 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.5 }}
          transition={{ duration: 0.8, delay: 0.2 }}
          className="flex flex-col items-start justify-between gap-5 pt-8 sm:flex-row sm:items-center"
        >
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:gap-6">
            <p className="text-xs text-neutral-500">
              © {new Date().getFullYear()} Al-Alamia. All rights reserved.
            </p>
            <Link to="/terms" className="text-xs text-neutral-500 transition hover:text-white">
              Terms
            </Link>
            <Link to="/privacy" className="text-xs text-neutral-500 transition hover:text-white">
              Privacy
            </Link>
          </div>

          <motion.a
            href="#"
            onClick={(event) => {
              event.preventDefault();
              window.scrollTo({ top: 0, behavior: "smooth" });
            }}
            whileHover={
              shouldReduceMotion
                ? {}
                : {
                    y: -4,
                  }
            }
            className="group inline-flex items-center gap-3 text-xs font-medium text-neutral-400 transition hover:text-white"
          >
            Back to top

            <motion.span
              animate={
                shouldReduceMotion
                  ? {}
                  : {
                      y: [0, -5, 0],
                    }
              }
              transition={{
                duration: 1.5,
                repeat: Infinity,
                ease: "easeInOut",
              }}
              className="text-lg text-[#FF593D] transition group-hover:-translate-y-1"
            >
              ↑
            </motion.span>
          </motion.a>
        </motion.div>
      </div>
    </footer>
  );
}

export default Footer;