import { motion, useReducedMotion } from "motion/react";

const steps = [
  {
    number: "01",
    label: "THE REQUEST",
    title: "It starts with an idea.",
    description:
      "Share your project requirements and tell us what you want to achieve.",
    detail: "Tell us what you have in mind.",
    color: "text-orange-400",
    dot: "bg-orange-400",
  },
  {
    number: "02",
    label: "THE PLANNING",
    title: "We give it a clear direction.",
    description:
      "Your request is reviewed and organized into a clear scope, pricing, and project plan.",
    detail: "Scope. Pricing. Timeline.",
    color: "text-cyan-400",
    dot: "bg-cyan-400",
  },
  {
    number: "03",
    label: "THE EXECUTION",
    title: "The work comes to life.",
    description:
      "The project is organized into tasks and assigned to professionals for execution.",
    detail: "Tasks move forward, step by step.",
    color: "text-violet-400",
    dot: "bg-violet-400",
  },
  {
    number: "04",
    label: "THE DELIVERY",
    title: "Your idea becomes reality.",
    description:
      "Review submitted work, follow the project progress, and move toward completion.",
    detail: "Review. Feedback. Delivery.",
    color: "text-emerald-400",
    dot: "bg-emerald-400",
  },
];

const headingReveal = {
  hidden: {
    opacity: 0,
    y: 45,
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

function HowItWorks() {
  const shouldReduceMotion = useReducedMotion();

  const getStepVariants = (index) => ({
    hidden: {
      opacity: 0,
      x: shouldReduceMotion ? 0 : index % 2 === 0 ? -90 : 90,
      y: shouldReduceMotion ? 0 : 35,
    },
    visible: {
      opacity: 1,
      x: 0,
      y: 0,
      transition: {
        duration: shouldReduceMotion ? 0.3 : 0.9,
        delay: shouldReduceMotion ? 0 : 0.1,
        ease: [0.22, 1, 0.36, 1],
      },
    },
  });

  return (
    <section
      id="how-it-works"
      className="relative overflow-hidden bg-[#080808] px-5 py-28 text-white sm:px-8 lg:px-16"
    >
      <motion.div
        className="pointer-events-none absolute -left-48 top-1/3 h-96 w-96 rounded-full bg-orange-500/[0.07] blur-[130px]"
        animate={
          shouldReduceMotion
            ? {}
            : {
                x: [0, 50, -20, 0],
                y: [0, -35, 25, 0],
                scale: [1, 1.2, 0.9, 1],
              }
        }
        transition={{
          duration: 12,
          repeat: Infinity,
          ease: "easeInOut",
        }}
      />

      <div className="relative mx-auto max-w-7xl">
        {/* Heading */}
        <div className="mb-24 grid gap-8 lg:grid-cols-2 lg:items-end">
          <div>
            <motion.p
              variants={headingReveal}
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true, amount: 0.8 }}
              className="mb-6 flex items-center gap-3 text-xs font-semibold uppercase tracking-[0.3em] text-orange-400"
            >
              <motion.span
                initial={{ width: 0 }}
                whileInView={{ width: 32 }}
                viewport={{ once: true }}
                transition={{ duration: 0.8, delay: 0.3 }}
                className="h-px bg-orange-400"
              />
              How It Works
            </motion.p>

            <motion.h2
              variants={headingReveal}
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true, amount: 0.6 }}
              transition={{ delay: 0.15 }}
              className="text-5xl font-semibold leading-[1.12] tracking-tight sm:text-6xl lg:text-7xl"
            >
              A better process.
              <span className="block text-neutral-500">
                A better outcome.
              </span>
            </motion.h2>
          </div>

          <motion.p
            variants={headingReveal}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, amount: 0.6 }}
            transition={{ delay: 0.3 }}
            className="max-w-md text-sm leading-8 text-neutral-400 lg:ml-auto"
          >
            Every successful project needs a clear journey.
            Al-Alamia brings the important steps together,
            so you can move from an initial request toward
            a completed project with clarity.
          </motion.p>
        </div>

        {/* Journey */}
        <div className="relative">
          {/* Connecting line */}
          <div className="absolute bottom-12 left-[19px] top-10 w-px bg-gradient-to-b from-orange-400 via-cyan-400 via-violet-400 to-emerald-400 opacity-20 md:left-1/2 md:-translate-x-1/2" />

          <motion.div
            initial={{ scaleY: 0 }}
            whileInView={{ scaleY: 1 }}
            viewport={{ once: true, amount: 0.1 }}
            transition={{
              duration: shouldReduceMotion ? 0.3 : 2.5,
              ease: [0.22, 1, 0.36, 1],
            }}
            style={{ transformOrigin: "top" }}
            className="absolute bottom-12 left-[19px] top-10 w-px bg-gradient-to-b from-orange-400 via-cyan-400 via-violet-400 to-emerald-400 md:left-1/2 md:-translate-x-1/2"
          />

          <div className="space-y-16 md:space-y-24">
            {steps.map((step, index) => (
              <motion.article
                key={step.number}
                variants={getStepVariants(index)}
                initial="hidden"
                whileInView="visible"
                viewport={{ once: true, amount: 0.25 }}
                className={`relative grid gap-7 md:grid-cols-2 md:items-center md:gap-16 ${
                  index % 2 === 1 ? "md:[&>div:first-child]:order-2" : ""
                }`}
              >
                {/* Step Information */}
                <div
                  className={`pl-14 md:pl-0 ${
                    index % 2 === 1 ? "md:text-right" : ""
                  }`}
                >
                  <motion.p
                    initial={{ opacity: 0, x: index % 2 === 0 ? -20 : 20 }}
                    whileInView={{ opacity: 1, x: 0 }}
                    viewport={{ once: true }}
                    transition={{ duration: 0.6, delay: 0.2 }}
                    className={`text-xs font-semibold tracking-[0.25em] ${step.color}`}
                  >
                    {step.label}
                  </motion.p>

                  <h3 className="mt-5 text-3xl font-semibold leading-tight tracking-tight sm:text-4xl">
                    {step.title}
                  </h3>

                  <p
                    className={`mt-5 max-w-md text-sm leading-8 text-neutral-400 ${
                      index % 2 === 1 ? "md:ml-auto" : ""
                    }`}
                  >
                    {step.description}
                  </p>
                </div>

                {/* Center Marker */}
                <motion.div
                  initial={{ opacity: 0, scale: 0.3 }}
                  whileInView={{ opacity: 1, scale: 1 }}
                  viewport={{ once: true }}
                  transition={{
                    type: "spring",
                    stiffness: 180,
                    damping: 12,
                    delay: 0.25,
                  }}
                  className="absolute left-[19px] top-0 flex h-10 w-10 -translate-x-1/2 items-center justify-center rounded-full border border-white/15 bg-[#111111] md:left-1/2"
                >
                  <motion.span
                    animate={
                      shouldReduceMotion
                        ? {}
                        : {
                            scale: [1, 1.6, 1],
                            opacity: [1, 0.5, 1],
                          }
                    }
                    transition={{
                      duration: 2,
                      repeat: Infinity,
                      ease: "easeInOut",
                    }}
                    className={`h-2.5 w-2.5 rounded-full ${step.dot} shadow-[0_0_15px_currentColor]`}
                  />
                </motion.div>

                {/* Visual Number */}
                <div
                  className={`flex min-h-36 items-center pl-14 md:pl-0 ${
                    index % 2 === 1 ? "md:justify-start" : "md:justify-end"
                  }`}
                >
                  <motion.div
                    initial={{
                      opacity: 0,
                      scale: 0.8,
                      rotateY: index % 2 === 0 ? -15 : 15,
                    }}
                    whileInView={{
                      opacity: 1,
                      scale: 1,
                      rotateY: 0,
                    }}
                    viewport={{ once: true, amount: 0.4 }}
                    transition={{
                      duration: 0.9,
                      delay: 0.2,
                      ease: [0.22, 1, 0.36, 1],
                    }}
                    whileHover={
                      shouldReduceMotion
                        ? {}
                        : {
                            y: -9,
                            scale: 1.035,
                            rotateX: 3,
                            transition: { duration: 0.3 },
                          }
                    }
                    style={{ transformPerspective: 1000 }}
                    className="group relative flex w-full max-w-sm items-center justify-between overflow-hidden rounded-2xl border border-white/10 bg-[#141414] px-7 py-8 transition duration-500 hover:border-white/20"
                  >
                    <motion.div
                      animate={
                        shouldReduceMotion
                          ? {}
                          : {
                              scale: [1, 1.35, 1],
                              opacity: [0.1, 0.2, 0.1],
                            }
                      }
                      transition={{
                        duration: 5,
                        repeat: Infinity,
                        ease: "easeInOut",
                        delay: index * 0.4,
                      }}
                      className={`absolute -right-10 -top-16 h-40 w-40 rounded-full opacity-10 blur-3xl ${step.dot}`}
                    />

                    <motion.span
                      initial={{ opacity: 0, scale: 0.5 }}
                      whileInView={{ opacity: 0.8, scale: 1 }}
                      viewport={{ once: true }}
                      transition={{
                        duration: 0.8,
                        delay: 0.4,
                        type: "spring",
                        stiffness: 100,
                      }}
                      className={`relative text-6xl font-semibold tracking-tighter sm:text-7xl ${step.color}`}
                    >
                      {step.number}
                    </motion.span>

                    <div className="relative max-w-36 text-right">
                      <p className="text-xs leading-6 text-neutral-400">
                        {step.detail}
                      </p>

                      <motion.span
                        whileHover={{ x: 6, y: -4 }}
                        className={`mt-3 block text-lg ${step.color}`}
                      >
                        ↗
                      </motion.span>
                    </div>
                  </motion.div>
                </div>
              </motion.article>
            ))}
          </div>
        </div>

        {/* Closing Statement */}
        <motion.div
          initial={{ opacity: 0, y: 35 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.7 }}
          transition={{ duration: 0.8 }}
          className="mt-24 border-t border-white/10 pt-8"
        >
          <p className="text-center text-sm text-neutral-500">
            Every step has a purpose. Every project has a journey.
          </p>
        </motion.div>
      </div>
    </section>
  );
}

export default HowItWorks;