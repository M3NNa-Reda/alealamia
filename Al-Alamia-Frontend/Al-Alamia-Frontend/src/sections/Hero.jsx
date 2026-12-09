import { Link } from "react-router-dom";
import { motion, useReducedMotion } from "motion/react";

function Hero() {
  const reduceMotion = useReducedMotion();

  const reveal = {
    hidden: { opacity: 0, y: 30, filter: "blur(8px)" },
    visible: {
      opacity: 1,
      y: 0,
      filter: "blur(0px)",
      transition: {
        duration: reduceMotion ? 0 : 0.8,
        ease: [0.22, 1, 0.36, 1],
      },
    },
  };

  const cardTransition = {
    hidden: { opacity: 0, y: 35, scale: 0.96 },
    visible: {
      opacity: 1,
      y: 0,
      scale: 1,
      transition: {
        duration: reduceMotion ? 0 : 0.7,
        ease: [0.22, 1, 0.36, 1],
      },
    },
  };

  const floatingAnimation = (duration, reverse = false) =>
    reduceMotion
      ? {}
      : {
          y: reverse ? [0, 12, 0] : [0, -12, 0],
          rotate: reverse ? [2, -1, 2] : [-3, 1, -3],
          transition: {
            duration,
            repeat: Infinity,
            ease: "easeInOut",
          },
        };

  return (
    <section className="relative isolate min-h-[850px] overflow-hidden bg-[#080808] px-5 pb-28 pt-24 text-white sm:px-8 lg:px-16">

      {/* Colorful background glow */}
      <div className="pointer-events-none absolute -inset-x-20 top-0 -z-10 h-[520px] bg-[radial-gradient(ellipse_at_top,_rgba(255,92,45,0.2),_transparent_55%)]" />

      <motion.div
        animate={
          reduceMotion
            ? {}
            : {
                x: [0, 35, 0],
                y: [0, 25, 0],
                opacity: [0.15, 0.3, 0.15],
              }
        }
        transition={{ duration: 12, repeat: Infinity, ease: "easeInOut" }}
        className="pointer-events-none absolute -left-40 top-20 -z-10 h-[500px] w-[500px] rounded-full bg-cyan-500/20 blur-[130px]"
      />

      <motion.div
        animate={
          reduceMotion
            ? {}
            : {
                x: [0, -35, 0],
                y: [0, -20, 0],
                opacity: [0.15, 0.3, 0.15],
              }
        }
        transition={{ duration: 10, repeat: Infinity, ease: "easeInOut" }}
        className="pointer-events-none absolute -right-40 top-10 -z-10 h-[500px] w-[500px] rounded-full bg-orange-500/20 blur-[130px]"
      />

      {/* Hero Content */}
      <div className="mx-auto max-w-5xl text-center">

        <motion.div
          variants={reveal}
          initial="hidden"
          animate="visible"
          className="mb-8 inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.05] px-5 py-2 text-xs tracking-widest text-slate-300"
        >
          <motion.span
            animate={reduceMotion ? {} : { opacity: [1, 0.3, 1], scale: [1, 1.4, 1] }}
            transition={{ duration: 2, repeat: Infinity }}
            className="h-2 w-2 rounded-full bg-orange-400"
          />
          YOUR PROJECT JOURNEY STARTS HERE
        </motion.div>

        <h1 className="text-5xl font-semibold leading-[1.13] tracking-tight sm:text-6xl lg:text-[82px]">
          <motion.span
            initial={{ opacity: 0, y: 45, filter: "blur(12px)" }}
            animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
            transition={{ duration: 0.9, delay: 0.15 }}
            className="inline-block"
          >
            Great Ideas.
          </motion.span>

          <br />

          <motion.span
            initial={{ opacity: 0, y: 45, filter: "blur(12px)" }}
            animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
            transition={{ duration: 1, delay: 0.4 }}
            className="inline-block bg-gradient-to-r from-white via-slate-300 to-slate-500 bg-clip-text text-transparent"
          >
            Exceptional Execution.
          </motion.span>
        </h1>

        <motion.p
          variants={reveal}
          initial="hidden"
          animate="visible"
          transition={{ delay: 0.65 }}
          className="mx-auto mt-7 max-w-2xl text-base leading-8 text-slate-400 sm:text-lg"
        >
          From your first idea to the final delivery,
          Al-Alamia brings project planning, professional
          talent, and organized execution together in one place.
        </motion.p>

        <motion.div
          initial={{ opacity: 0, y: 25 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.85, duration: 0.8 }}
          className="mt-9 flex flex-wrap justify-center gap-4"
        >
          <motion.div
            whileHover={reduceMotion ? {} : { y: -5, scale: 1.04 }}
            whileTap={{ scale: 0.97 }}
          >
            <Link
              to="/register"
              className="inline-block rounded-xl bg-[#FF593D] px-8 py-4 text-sm font-semibold text-white shadow-[0_0_35px_rgba(255,89,61,0.25)] transition duration-300 hover:bg-[#ff7058] hover:shadow-[0_0_45px_rgba(255,89,61,0.45)]"
            >
              Start Your Project <span className="ml-2">↗</span>
            </Link>
          </motion.div>

          <motion.a
            href="#how-it-works"
            whileHover={reduceMotion ? {} : { y: -4, scale: 1.03 }}
            whileTap={{ scale: 0.97 }}
            className="rounded-xl border border-white/15 bg-white/[0.04] px-8 py-4 text-sm font-medium text-white transition hover:border-white/40 hover:bg-white/10"
          >
            Discover How It Works
          </motion.a>
        </motion.div>
      </div>

      {/* Visual Project Experience */}
      <motion.div
        initial={{ opacity: 0, y: 65, scale: 0.96 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{
          duration: reduceMotion ? 0 : 1.1,
          delay: 0.7,
          ease: [0.22, 1, 0.36, 1],
        }}
        className="relative mx-auto mt-24 max-w-5xl"
      >

        <motion.div
          animate={
            reduceMotion
              ? {}
              : {
                  opacity: [0.45, 0.8, 0.45],
                  scale: [0.95, 1.05, 0.95],
                }
          }
          transition={{ duration: 7, repeat: Infinity, ease: "easeInOut" }}
          className="absolute -inset-x-20 -inset-y-10 -z-10 rounded-full bg-gradient-to-r from-cyan-500/20 via-orange-500/20 to-fuchsia-500/20 blur-[90px]"
        />

        <div className="relative mx-auto max-w-3xl">

          {/* Main Project Panel */}
          <motion.div
            whileHover={reduceMotion ? {} : { y: -4 }}
            transition={{ duration: 0.4 }}
            className="rounded-3xl border border-white/10 bg-[#171717]/95 p-5 shadow-2xl shadow-black/60 backdrop-blur-xl sm:p-8"
          >

            <div className="flex items-center justify-between border-b border-white/10 pb-5">
              <div>
                <p className="text-sm font-semibold">Project Workspace</p>
                <p className="mt-1 text-xs text-slate-500">
                  A clearer way to move projects forward
                </p>
              </div>

              <motion.span
                animate={
                  reduceMotion
                    ? {}
                    : {
                        boxShadow: [
                          "0 0 0px rgba(52,211,153,0)",
                          "0 0 15px rgba(52,211,153,0.15)",
                          "0 0 0px rgba(52,211,153,0)",
                        ],
                      }
                }
                transition={{ duration: 3, repeat: Infinity }}
                className="rounded-full border border-emerald-400/20 bg-emerald-400/10 px-3 py-1.5 text-xs text-emerald-400"
              >
                Project flow
              </motion.span>
            </div>

            <motion.div
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true, amount: 0.3 }}
              variants={{
                hidden: {},
                visible: {
                  transition: {
                    staggerChildren: reduceMotion ? 0 : 0.2,
                  },
                },
              }}
              className="mt-7 grid gap-4 sm:grid-cols-3"
            >

              <motion.div
                variants={cardTransition}
                whileHover={reduceMotion ? {} : { y: -9, scale: 1.025 }}
                className="rounded-2xl border border-white/10 bg-white/[0.035] p-5 transition-colors duration-300 hover:border-orange-400/40 hover:bg-orange-500/[0.06]"
              >
                <span className="text-xs text-orange-400">01 / REQUEST</span>
                <motion.div
                  animate={reduceMotion ? {} : { rotate: [0, 8, -8, 0] }}
                  transition={{ duration: 5, repeat: Infinity }}
                  className="mt-5 flex h-11 w-11 items-center justify-center rounded-xl bg-orange-500/10 text-xl text-orange-400"
                >
                  ✳
                </motion.div>
                <h3 className="mt-5 text-sm font-semibold">Your Idea</h3>
                <p className="mt-2 text-xs leading-6 text-slate-500">
                  Share your vision and project requirements.
                </p>
              </motion.div>

              <motion.div
                variants={cardTransition}
                whileHover={reduceMotion ? {} : { y: -9, scale: 1.025 }}
                className="rounded-2xl border border-white/10 bg-white/[0.035] p-5 transition-colors duration-300 hover:border-cyan-400/40 hover:bg-cyan-500/[0.06]"
              >
                <span className="text-xs text-cyan-400">02 / PLANNING</span>
                <motion.div
                  animate={reduceMotion ? {} : { rotate: [0, -8, 8, 0] }}
                  transition={{ duration: 5, repeat: Infinity }}
                  className="mt-5 flex h-11 w-11 items-center justify-center rounded-xl bg-cyan-500/10 text-xl text-cyan-400"
                >
                  ◈
                </motion.div>
                <h3 className="mt-5 text-sm font-semibold">The Plan</h3>
                <p className="mt-2 text-xs leading-6 text-slate-500">
                  Organize the scope, cost, and project tasks.
                </p>
              </motion.div>

              <motion.div
                variants={cardTransition}
                whileHover={reduceMotion ? {} : { y: -9, scale: 1.025 }}
                className="rounded-2xl border border-white/10 bg-white/[0.035] p-5 transition-colors duration-300 hover:border-fuchsia-400/40 hover:bg-fuchsia-500/[0.06]"
              >
                <span className="text-xs text-fuchsia-400">03 / DELIVERY</span>
                <motion.div
                  animate={reduceMotion ? {} : { rotate: [0, 8, -8, 0] }}
                  transition={{ duration: 5, repeat: Infinity }}
                  className="mt-5 flex h-11 w-11 items-center justify-center rounded-xl bg-fuchsia-500/10 text-xl text-fuchsia-400"
                >
                  ↗
                </motion.div>
                <h3 className="mt-5 text-sm font-semibold">The Result</h3>
                <p className="mt-2 text-xs leading-6 text-slate-500">
                  Follow the work through to final delivery.
                </p>
              </motion.div>

            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 15 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: 0.3, duration: 0.7 }}
              className="mt-6 flex items-center justify-between rounded-xl border border-white/10 bg-white/[0.025] px-5 py-4"
            >
              <div>
                <p className="text-xs text-slate-500">One connected experience</p>
                <p className="mt-1 text-sm font-medium text-slate-200">
                  From concept to completion
                </p>
              </div>
              <motion.span
                animate={reduceMotion ? {} : { rotate: 360 }}
                transition={{ duration: 12, repeat: Infinity, ease: "linear" }}
                className="text-2xl text-orange-400"
              >
                ✳
              </motion.span>
            </motion.div>

          </motion.div>

          {/* Floating label */}
          <motion.div
            animate={floatingAnimation(5)}
            className="absolute -right-3 top-10 hidden -rotate-3 rounded-xl border border-white/10 bg-[#202020] px-5 py-3 shadow-xl sm:block lg:-right-16"
          >
            <p className="text-xs text-slate-400">Your vision</p>
            <p className="mt-1 text-sm font-semibold text-white">
              Made actionable.
            </p>
          </motion.div>

          <motion.div
            animate={floatingAnimation(6, true)}
            className="absolute -bottom-7 -left-3 hidden rotate-2 rounded-xl border border-white/10 bg-[#202020] px-5 py-3 shadow-xl sm:block lg:-left-16"
          >
            <p className="text-xs text-slate-400">The journey</p>
            <p className="mt-1 text-sm font-semibold text-white">
              Organized. Connected.
            </p>
          </motion.div>

        </div>
      </motion.div>
    </section>
  );
}

export default Hero;