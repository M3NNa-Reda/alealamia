import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { motion, useReducedMotion } from "motion/react";
import api from "../services/api";

const visualStyles = [
  {
    number: "01",
    accent: "text-orange-400",
    background: "bg-orange-400/10",
    shape: "from-orange-500/30 to-transparent",
  },
  {
    number: "02",
    accent: "text-cyan-400",
    background: "bg-cyan-400/10",
    shape: "from-cyan-500/30 to-transparent",
  },
  {
    number: "03",
    accent: "text-violet-400",
    background: "bg-violet-400/10",
    shape: "from-violet-500/30 to-transparent",
  },
  {
    number: "04",
    accent: "text-fuchsia-400",
    background: "bg-fuchsia-400/10",
    shape: "from-fuchsia-500/30 to-transparent",
  },
];

function Services() {
  const [services, setServices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  const reduceMotion = useReducedMotion();

  useEffect(() => {
    let active = true;

    async function fetchServices() {
      try {
        const response = await api.get("/services");

        if (active) {
          const data = Array.isArray(response.data) ? response.data : [];

          setServices(data.filter((service) => service.isActive));
        }
      } catch {
        if (active) {
          setError(true);
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    }

    fetchServices();

    return () => {
      active = false;
    };
  }, []);

  const reveal = {
    hidden: {
      opacity: 0,
      y: 45,
      filter: "blur(10px)",
    },
    visible: {
      opacity: 1,
      y: 0,
      filter: "blur(0px)",
      transition: {
        duration: reduceMotion ? 0 : 0.85,
        ease: [0.22, 1, 0.36, 1],
      },
    },
  };

  const cardReveal = {
    hidden: {
      opacity: 0,
      y: 70,
      scale: 0.94,
      rotateX: 8,
    },
    visible: {
      opacity: 1,
      y: 0,
      scale: 1,
      rotateX: 0,
      transition: {
        duration: reduceMotion ? 0 : 0.9,
        ease: [0.22, 1, 0.36, 1],
      },
    },
  };

  return (
    <section
      id="services"
      className="relative overflow-hidden bg-[#0A0A0A] px-5 py-28 text-white sm:px-8 lg:px-16"
    >
      <motion.div
        animate={
          reduceMotion
            ? {}
            : {
                x: [0, -45, 0],
                y: [0, 35, 0],
                scale: [1, 1.2, 1],
                opacity: [0.07, 0.15, 0.07],
              }
        }
        transition={{
          duration: 13,
          repeat: Infinity,
          ease: "easeInOut",
        }}
        className="pointer-events-none absolute -right-40 top-20 h-96 w-96 rounded-full bg-orange-500 blur-[130px]"
      />

      <div className="relative mx-auto max-w-7xl">
        {/* Section Heading */}
        <div className="mb-16 grid gap-8 lg:grid-cols-[1fr_350px] lg:items-end">
          <div>
            <motion.p
              variants={reveal}
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true, amount: 0.6 }}
              className="mb-6 flex items-center gap-3 text-xs font-semibold uppercase tracking-[0.3em] text-orange-400"
            >
              <motion.span
                initial={{ width: 0 }}
                whileInView={{ width: 32 }}
                viewport={{ once: true }}
                transition={{ duration: 1, ease: "easeOut" }}
                className="h-px bg-orange-400"
              />
              What We Bring Together
            </motion.p>

            <motion.h2
              variants={reveal}
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true, amount: 0.4 }}
              className="max-w-3xl text-5xl font-semibold leading-[1.15] tracking-tight sm:text-6xl lg:text-7xl"
            >
              The right expertise.
              <motion.span
                initial={{ opacity: 0, x: 35 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true }}
                transition={{
                  duration: 0.9,
                  delay: 0.2,
                  ease: [0.22, 1, 0.36, 1],
                }}
                className="block text-neutral-500"
              >
                For every big idea.
              </motion.span>
            </motion.h2>
          </div>

          <motion.p
            initial={{ opacity: 0, x: 45 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true, amount: 0.5 }}
            transition={{ duration: 0.9, delay: 0.3 }}
            className="max-w-sm text-sm leading-8 text-neutral-400 lg:pb-2"
          >
            Explore the services available through Al-Alamia and find the
            expertise that matches your project needs.
          </motion.p>
        </div>

        {/* Services */}
        {loading ? (
          <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
            {[1, 2, 3].map((item) => (
              <div
                key={item}
                className="h-64 animate-pulse rounded-3xl border border-white/10 bg-white/[0.03]"
              />
            ))}
          </div>
        ) : error ? (
          <motion.div
            variants={reveal}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
            className="rounded-3xl border border-white/10 bg-white/[0.03] p-10 text-center"
          >
            <p className="text-lg font-semibold">
              We couldn't load the services.
            </p>
            <p className="mt-3 text-sm text-neutral-400">
              Please try again later.
            </p>
          </motion.div>
        ) : services.length > 0 ? (
          <motion.div
            variants={{
              hidden: {},
              visible: {
                transition: {
                  staggerChildren: reduceMotion ? 0 : 0.18,
                },
              },
            }}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, amount: 0.12 }}
            style={{ perspective: 1000 }}
            className="grid gap-5 md:grid-cols-2 lg:grid-cols-3"
          >
            {services.map((service, index) => {
              const style = visualStyles[index % visualStyles.length];

              return (
                <motion.article
                  key={service.id}
                  variants={cardReveal}
                  whileHover={
                    reduceMotion
                      ? {}
                      : {
                          y: -12,
                          scale: 1.025,
                          rotateX: -2,
                          transition: {
                            duration: 0.35,
                            ease: "easeOut",
                          },
                        }
                  }
                  className={`group relative min-h-[290px] overflow-hidden rounded-3xl border border-white/10 bg-[#151515] p-7 transition-colors duration-500 hover:border-white/20 sm:p-9 ${
                    index === 0 ? "lg:col-span-2" : ""
                  }`}
                >
                  {/* Decorative background */}
                  <motion.div
                    animate={
                      reduceMotion
                        ? {}
                        : {
                            scale: [1, 1.12, 1],
                            rotate: [0, 12, 0],
                          }
                    }
                    transition={{
                      duration: 9,
                      repeat: Infinity,
                      ease: "easeInOut",
                      delay: index * 0.5,
                    }}
                    className={`pointer-events-none absolute -right-20 -top-20 h-64 w-64 rounded-full bg-gradient-to-br ${style.shape} opacity-60 blur-3xl transition duration-700 group-hover:scale-150 group-hover:opacity-100`}
                  />

                  <motion.div
                    initial={{ opacity: 0 }}
                    whileHover={{ opacity: 1 }}
                    transition={{ duration: 0.4 }}
                    className="pointer-events-none absolute inset-0 bg-gradient-to-br from-white/[0.045] via-transparent to-transparent"
                  />

                  <div className="relative flex h-full flex-col">
                    <div className="flex items-center justify-between">
                      <span
                        className={`text-xs font-semibold tracking-[0.2em] ${style.accent}`}
                      >
                        SERVICE / {String(index + 1).padStart(2, "0")}
                      </span>

                      <motion.span
                        whileHover={
                          reduceMotion
                            ? {}
                            : {
                                x: 5,
                                y: -5,
                                scale: 1.3,
                                rotate: 10,
                              }
                        }
                        className="text-2xl text-neutral-600 transition duration-300 group-hover:text-white"
                      >
                        ↗
                      </motion.span>
                    </div>

                    <div className="mt-auto pt-20">
                      <motion.div
                        initial={{ width: 40 }}
                        whileHover={{ width: 65 }}
                        className={`mb-5 h-1 rounded-full ${style.background}`}
                      />

                      <h3 className="max-w-xl text-2xl font-semibold tracking-tight text-white transition-transform duration-500 group-hover:translate-x-1 sm:text-3xl">
                        {service.name}
                      </h3>

                      <p className="mt-4 max-w-xl text-sm leading-7 text-neutral-400">
                        {service.description ||
                          "Discover how this service can support your project."}
                      </p>

                      <Link
                        to="/register"
                        className={`mt-7 inline-flex items-center gap-3 text-sm font-semibold transition ${style.accent}`}
                      >
                        Get Started
                        <motion.span
                          whileHover={reduceMotion ? {} : { x: 8 }}
                          className="inline-block"
                        >
                          →
                        </motion.span>
                      </Link>
                    </div>
                  </div>
                </motion.article>
              );
            })}
          </motion.div>
        ) : (
          <motion.div
            variants={reveal}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
            className="rounded-3xl border border-white/10 bg-white/[0.03] p-12 text-center"
          >
            <p className="text-xl font-semibold">Services are coming soon.</p>
            <p className="mt-3 text-sm text-neutral-400">
              There are currently no active services to display.
            </p>
          </motion.div>
        )}

        {/* Bottom Statement */}
        <motion.div
          initial={{ opacity: 0, y: 35 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.5 }}
          transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
          className="mt-16 flex flex-col justify-between gap-5 border-t border-white/10 pt-8 sm:flex-row sm:items-center"
        >
          <p className="text-sm text-neutral-500">
            One platform. Different expertise. One organized journey.
          </p>

          <Link
            to="/register"
            className="group inline-flex items-center gap-3 text-sm font-semibold text-white transition hover:text-orange-400"
          >
            Build your next project
            <motion.span
              animate={
                reduceMotion
                  ? {}
                  : {
                      x: [0, 5, 0],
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
      </div>
    </section>
  );
}

export default Services;
