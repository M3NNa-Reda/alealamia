import { Link } from "react-router-dom";
import { motion, useReducedMotion } from "motion/react";

function CallToAction() {
  const shouldReduceMotion = useReducedMotion();

  const reveal = {
    hidden: {
      opacity: 0,
      y: shouldReduceMotion ? 0 : 40,
    },
    visible: {
      opacity: 1,
      y: 0,
      transition: {
        duration: 0.9,
        ease: [0.22, 1, 0.36, 1],
      },
    },
  };

  return (
    <section className="relative overflow-hidden bg-[#080808] px-5 py-28 text-white sm:px-8 lg:px-16">
      <motion.div
        initial={{ opacity: 0, scale: 0.92 }}
        whileInView={{ opacity: 1, scale: 1 }}
        viewport={{ once: true, amount: 0.2 }}
        transition={{ duration: 1.1, ease: [0.22, 1, 0.36, 1] }}
        className="relative mx-auto max-w-7xl overflow-hidden rounded-[2rem] border border-white/10 bg-[#111111] px-6 py-20 sm:px-12 lg:px-20"
      >
        {/* Ambient lighting */}
        <motion.div
          animate={
            shouldReduceMotion
              ? {}
              : {
                  x: [0, -45, 20, 0],
                  y: [0, 30, -20, 0],
                  scale: [1, 1.25, 0.9, 1],
                  opacity: [0.2, 0.35, 0.18, 0.2],
                }
          }
          transition={{
            duration: 10,
            repeat: Infinity,
            ease: "easeInOut",
          }}
          className="pointer-events-none absolute -right-32 -top-40 h-96 w-96 rounded-full bg-orange-500/20 blur-[120px]"
        />

        <motion.div
          animate={
            shouldReduceMotion
              ? {}
              : {
                  x: [0, 35, -25, 0],
                  y: [0, -25, 30, 0],
                  scale: [1, 1.2, 0.85, 1],
                }
          }
          transition={{
            duration: 12,
            repeat: Infinity,
            ease: "easeInOut",
          }}
          className="pointer-events-none absolute -bottom-40 -left-32 h-96 w-96 rounded-full bg-cyan-500/10 blur-[120px]"
        />

        {/* Decorative circles */}
        <motion.div
          animate={
            shouldReduceMotion
              ? {}
              : {
                  rotate: 360,
                }
          }
          transition={{
            duration: 45,
            repeat: Infinity,
            ease: "linear",
          }}
          className="pointer-events-none absolute -right-16 top-10 h-64 w-64 rounded-full border border-white/[0.06] sm:h-96 sm:w-96"
        />

        <motion.div
          animate={
            shouldReduceMotion
              ? {}
              : {
                  rotate: -360,
                }
          }
          transition={{
            duration: 55,
            repeat: Infinity,
            ease: "linear",
          }}
          className="pointer-events-none absolute -right-5 top-20 h-48 w-48 rounded-full border border-white/[0.06] sm:h-80 sm:w-80"
        />

        <div className="relative z-10 mx-auto max-w-4xl text-center">
          <motion.p
            variants={reveal}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
            className="mb-8 inline-flex items-center gap-3 text-xs font-semibold uppercase tracking-[0.3em] text-orange-400"
          >
            <motion.span
              initial={{ width: 0 }}
              whileInView={{ width: 32 }}
              viewport={{ once: true }}
              transition={{ duration: 0.8, delay: 0.3 }}
              className="h-px bg-orange-400"
            />
            Let's Make It Happen
            <motion.span
              initial={{ width: 0 }}
              whileInView={{ width: 32 }}
              viewport={{ once: true }}
              transition={{ duration: 0.8, delay: 0.3 }}
              className="h-px bg-orange-400"
            />
          </motion.p>

          <motion.h2
            variants={reveal}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
            transition={{ delay: 0.15 }}
            className="text-5xl font-semibold leading-[1.12] tracking-tight sm:text-6xl lg:text-8xl"
          >
            Have an idea?
            <motion.span
              initial={{
                opacity: 0,
                y: shouldReduceMotion ? 0 : 35,
                filter: shouldReduceMotion ? "blur(0px)" : "blur(12px)",
              }}
              whileInView={{
                opacity: 1,
                y: 0,
                filter: "blur(0px)",
              }}
              viewport={{ once: true }}
              transition={{
                duration: 1,
                delay: 0.35,
                ease: [0.22, 1, 0.36, 1],
              }}
              className="mt-3 block bg-gradient-to-r from-orange-300 via-orange-500 to-red-500 bg-clip-text text-transparent"
            >
              Let's build it.
            </motion.span>
          </motion.h2>

          <motion.p
            variants={reveal}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
            transition={{ delay: 0.3 }}
            className="mx-auto mt-8 max-w-xl text-base leading-8 text-neutral-400 sm:text-lg"
          >
            Every great project starts somewhere.
            Take the first step with Al-Alamia and turn
            your vision into an organized project journey.
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.8, delay: 0.45 }}
            className="mt-11 flex flex-col justify-center gap-4 sm:flex-row"
          >
            <motion.div
              whileHover={
                shouldReduceMotion
                  ? {}
                  : {
                      y: -7,
                      scale: 1.045,
                    }
              }
              whileTap={{ scale: 0.97 }}
              transition={{ duration: 0.25 }}
            >
              <Link
                to="/register"
                className="inline-flex items-center justify-center gap-3 rounded-xl bg-[#FF593D] px-9 py-4 text-sm font-semibold text-white shadow-[0_0_40px_rgba(255,89,61,0.18)] transition duration-300 hover:bg-[#ff7058] hover:shadow-[0_0_50px_rgba(255,89,61,0.3)]"
              >
                Start Your Project
                <motion.span
                  animate={
                    shouldReduceMotion
                      ? {}
                      : {
                          x: [0, 5, 0],
                          y: [0, -3, 0],
                        }
                  }
                  transition={{
                    duration: 1.5,
                    repeat: Infinity,
                    ease: "easeInOut",
                  }}
                  className="text-lg"
                >
                  ↗
                </motion.span>
              </Link>
            </motion.div>

            <motion.div
              whileHover={
                shouldReduceMotion
                  ? {}
                  : {
                      y: -5,
                      scale: 1.035,
                    }
              }
              whileTap={{ scale: 0.97 }}
              transition={{ duration: 0.25 }}
            >
              <Link
                to="/login"
                className="inline-flex items-center justify-center rounded-xl border border-white/15 px-9 py-4 text-sm font-medium text-white transition duration-300 hover:border-white/40 hover:bg-white/[0.05]"
              >
                Sign In
              </Link>
            </motion.div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 15 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.7, delay: 0.65 }}
            className="mt-12 flex items-center justify-center gap-3 text-xs text-neutral-500"
          >
            <motion.span
              animate={
                shouldReduceMotion
                  ? {}
                  : {
                      scale: [1, 1.7, 1],
                      opacity: [1, 0.5, 1],
                    }
              }
              transition={{
                duration: 2,
                repeat: Infinity,
                ease: "easeInOut",
              }}
              className="h-1.5 w-1.5 rounded-full bg-orange-400"
            />
            Your next project starts with one step.
          </motion.div>
        </div>
      </motion.div>
    </section>
  );
}

export default CallToAction;