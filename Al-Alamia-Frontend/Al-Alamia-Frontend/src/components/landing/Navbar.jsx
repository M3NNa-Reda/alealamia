import { useState } from "react";
import { Link } from "react-router-dom";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { BrandMark, Wordmark } from "../../components/brand/BrandMark.jsx";
import { LangSwitch } from "../../i18n/index.jsx";

function Navbar() {
  const [menuOpen, setMenuOpen] = useState(false);
  const shouldReduceMotion = useReducedMotion();

  const closeMenu = () => setMenuOpen(false);

  const navLinks = [
    { label: "Home", href: "/" },
    { label: "Services", href: "/#services" },
    { label: "Solutions", href: "/solutions" },
    { label: "How It Works", href: "/#how-it-works" },
  ];

  const navItemVariants = {
    hidden: {
      opacity: 0,
      y: shouldReduceMotion ? 0 : -12,
    },
    visible: {
      opacity: 1,
      y: 0,
      transition: {
        duration: 0.5,
        ease: [0.22, 1, 0.36, 1],
      },
    },
  };

  return (
    <motion.header
      initial={{
        opacity: 0,
        y: shouldReduceMotion ? 0 : -30,
      }}
      animate={{
        opacity: 1,
        y: 0,
      }}
      transition={{
        duration: 0.8,
        ease: [0.22, 1, 0.36, 1],
      }}
      className="sticky top-0 z-50 border-b border-white/[0.08] bg-[#080808]/90 text-white backdrop-blur-xl"
    >
      <nav className="mx-auto flex min-h-[82px] max-w-7xl items-center justify-between px-5 sm:px-8 lg:px-10">

        {/* Brand */}
        <Link
          to="/"
          onClick={closeMenu}
          className="group flex items-center gap-3"
        >
          <motion.span
            whileHover={shouldReduceMotion ? {} : { rotate: 12, scale: 1.1 }}
            transition={{ duration: 0.3 }}
            className="flex h-10 w-10 items-center justify-center"
          >
            <BrandMark size={40} />
          </motion.span>

          <span className="text-xl font-semibold tracking-tight sm:text-2xl">
            <Wordmark />
          </span>
        </Link>

        {/* Desktop Navigation */}
        <motion.div
          initial="hidden"
          animate="visible"
          variants={{
            hidden: {},
            visible: {
              transition: {
                staggerChildren: 0.12,
                delayChildren: 0.3,
              },
            },
          }}
          className="hidden items-center gap-10 md:flex"
        >
          {navLinks.map((link) => (
            <motion.a
              key={link.label}
              variants={navItemVariants}
              href={link.href}
              whileHover={
                shouldReduceMotion
                  ? {}
                  : {
                      y: -3,
                    }
              }
              className="text-sm font-medium text-neutral-400 transition duration-300 hover:text-white"
            >
              {link.label}
            </motion.a>
          ))}
        </motion.div>

        {/* Desktop Actions */}
        <motion.div
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.7, delay: 0.5 }}
          className="hidden items-center gap-5 md:flex"
        >
          <LangSwitch className="text-neutral-300" />

          <Link
            to="/login"
            className="text-sm font-medium text-neutral-300 transition hover:text-white"
          >
            Sign In
          </Link>

          <motion.div
            whileHover={
              shouldReduceMotion
                ? {}
                : {
                    y: -4,
                    scale: 1.04,
                  }
            }
            whileTap={{ scale: 0.96 }}
          >
            <Link
              to="/register"
              className="inline-flex items-center gap-2 rounded-lg bg-[#FF593D] px-5 py-3 text-sm font-semibold text-white transition duration-300 hover:bg-[#ff7058]"
            >
              Get Started
              <motion.span
                animate={
                  shouldReduceMotion
                    ? {}
                    : {
                        x: [0, 4, 0],
                      }
                }
                transition={{
                  duration: 1.5,
                  repeat: Infinity,
                  ease: "easeInOut",
                }}
              >
                ↗
              </motion.span>
            </Link>
          </motion.div>
        </motion.div>

        {/* Mobile Menu Button */}
        <motion.button
          type="button"
          onClick={() => setMenuOpen((previous) => !previous)}
          whileTap={{ scale: 0.9 }}
          aria-label={menuOpen ? "Close menu" : "Open menu"}
          aria-expanded={menuOpen}
          className="flex h-10 w-10 items-center justify-center rounded-lg border border-white/10 text-white transition hover:bg-white/10 md:hidden"
        >
          <AnimatePresence mode="wait" initial={false}>
            <motion.span
              key={menuOpen ? "close" : "open"}
              initial={{
                opacity: 0,
                rotate: -90,
                scale: 0.7,
              }}
              animate={{
                opacity: 1,
                rotate: 0,
                scale: 1,
              }}
              exit={{
                opacity: 0,
                rotate: 90,
                scale: 0.7,
              }}
              transition={{ duration: 0.2 }}
            >
              {menuOpen ? (
                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.8"
                  className="h-5 w-5"
                >
                  <path d="M18 6 6 18M6 6l12 12" />
                </svg>
              ) : (
                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.8"
                  className="h-5 w-5"
                >
                  <path d="M4 7h16M4 12h16M4 17h16" />
                </svg>
              )}
            </motion.span>
          </AnimatePresence>
        </motion.button>
      </nav>

      {/* Mobile Navigation */}
      <AnimatePresence>
        {menuOpen && (
          <motion.div
            initial={{
              opacity: 0,
              height: 0,
            }}
            animate={{
              opacity: 1,
              height: "auto",
            }}
            exit={{
              opacity: 0,
              height: 0,
            }}
            transition={{
              duration: 0.35,
              ease: [0.22, 1, 0.36, 1],
            }}
            className="overflow-hidden border-t border-white/10 bg-[#0D0D0D] md:hidden"
          >
            <motion.div
              initial="hidden"
              animate="visible"
              variants={{
                hidden: {},
                visible: {
                  transition: {
                    staggerChildren: 0.08,
                    delayChildren: 0.1,
                  },
                },
              }}
              className="flex flex-col gap-5 px-5 py-6"
            >
              {navLinks.map((link) => (
                <motion.a
                  key={link.label}
                  variants={navItemVariants}
                  href={link.href}
                  onClick={closeMenu}
                  className="text-sm font-medium text-neutral-300 transition hover:text-[#FF593D]"
                >
                  {link.label}
                </motion.a>
              ))}

              <motion.div
                variants={navItemVariants}
                className="my-1 border-t border-white/10"
              />

              <motion.div variants={navItemVariants}>
                <LangSwitch className="text-neutral-300" />
              </motion.div>

              <motion.div variants={navItemVariants}>
                <Link
                  to="/login"
                  onClick={closeMenu}
                  className="text-sm font-medium text-neutral-300"
                >
                  Sign In
                </Link>
              </motion.div>

              <motion.div variants={navItemVariants}>
                <Link
                  to="/register"
                  onClick={closeMenu}
                  className="flex items-center justify-center gap-2 rounded-lg bg-[#FF593D] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#ff7058]"
                >
                  Get Started
                  <span>↗</span>
                </Link>
              </motion.div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.header>
  );
}

export default Navbar;