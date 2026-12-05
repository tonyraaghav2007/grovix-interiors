import { useState } from "react";
import { Link } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import PageTransition from "../components/PageTransition.jsx";

const TYPOLOGIES = [
  "Private Residence",
  "Pavilion / Retreat",
  "Cultural / Civic",
  "Hospitality",
  "Adaptive Reuse",
];

const SITE_STATUSES = [
  "Land Acquired",
  "In Acquisition",
  "Existing Structure",
  "Feasibility Study",
];

const STUDIOS = [
  "Zermatt, Switzerland",
  "Kyoto, Japan",
  "Aspen, Colorado",
  "Nearest Available Studio",
];

const PROCESS_STEPS = [
  {
    step: "01",
    title: "Site & Brief Review",
    detail: "Topography, climate context, zoning envelope, and spatial program.",
  },
  {
    step: "02",
    title: "Feasibility & Concept",
    detail: "Preliminary massing, materiality study, and architectural scope.",
  },
  {
    step: "03",
    title: "Full Delivery",
    detail: "Schematic design, technical documentation, and site supervision.",
  },
];

const INITIAL_FORM = {
  fullName: "",
  email: "",
  phone: "",
  typology: TYPOLOGIES[0],
  location: "",
  siteStatus: SITE_STATUSES[0],
  area: "",
  budget: "",
  timeline: "",
  studio: STUDIOS[0],
  brief: "",
};

const fieldClass =
  "w-full rounded-xl border border-white/15 bg-white/[0.03] px-4 py-3 text-sm text-white placeholder:text-white/30 outline-none transition-colors focus:border-primary focus:bg-white/[0.06]";

const labelClass =
  "block text-[11px] font-medium uppercase tracking-[0.2em] text-white/60 mb-2";

/**
 * Architectural commission inquiry page collecting client, site, and spatial
 * brief parameters for new studio projects.
 */
export default function Commission() {
  const [form, setForm] = useState(INITIAL_FORM);
  const [submitted, setSubmitted] = useState(null);

  function updateField(name, value) {
    setForm((prev) => ({ ...prev, [name]: value }));
  }

  function handleSubmit(event) {
    event.preventDefault();
    setSubmitted({ ...form });
  }

  function handleReset() {
    setForm(INITIAL_FORM);
    setSubmitted(null);
  }

  return (
    <PageTransition>
      <div className="pt-[6.5rem] md:pt-[9rem] pb-[4.5rem] px-[1.25rem] md:px-[2.5rem] min-h-screen">
        <div className="max-w-[72rem] mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.9, ease: "easeOut" }}
            className="mb-[2.5rem] md:mb-[3.5rem] max-w-[48rem]"
          >
            <p className="text-[0.75rem] font-medium uppercase tracking-[0.25em] text-primary mb-[0.875rem]">
              New Commissions — 2026 / 2027
            </p>
            <h1 className="text-[clamp(2.5rem,6vw,4.5rem)] font-bold tracking-tighter text-white mb-[1.25rem]">
              Commission a{" "}
              <span className="font-serif italic text-primary font-light">
                Project
              </span>
            </h1>
            <p className="text-white/60 text-base md:text-lg leading-relaxed">
              Share your site context, spatial ambitions, and project parameters.
              Our principals personally review each architectural inquiry prior to
              scheduling an initial studio consultation.
            </p>
          </motion.div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
            <aside className="lg:col-span-4 space-y-6">
              <div className="glass rounded-3xl p-8 space-y-6">
                <h2 className="text-xs font-semibold uppercase tracking-[0.2em] text-white/80">
                  Commission Process
                </h2>
                <div className="space-y-5">
                  {PROCESS_STEPS.map((item) => (
                    <div
                      key={item.step}
                      className="border-t border-white/10 pt-4 first:border-t-0 first:pt-0"
                    >
                      <span className="text-xs font-mono text-primary">
                        {item.step}
                      </span>
                      <h3 className="text-sm font-semibold text-white mt-1">
                        {item.title}
                      </h3>
                      <p className="text-xs text-white/55 leading-relaxed mt-1">
                        {item.detail}
                      </p>
                    </div>
                  ))}
                </div>
              </div>

              <div className="glass rounded-3xl p-8 space-y-3 text-xs text-white/60">
                <p className="font-semibold uppercase tracking-[0.2em] text-white/80">
                  Direct Desk
                </p>
                <p>studio@grovixarchitecture.com</p>
                <p>+41 44 668 18 00</p>
                <p className="pt-2 text-white/40 leading-relaxed">
                  Studios in Zermatt, Kyoto, and Aspen. Currently accepting
                  selective residential, cultural, and pavilion commissions.
                </p>
              </div>
            </aside>

            <div className="lg:col-span-8">
              <AnimatePresence mode="wait">
                {submitted ? (
                  <motion.div
                    key="submitted"
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -20 }}
                    transition={{ duration: 0.5 }}
                    className="glass rounded-3xl p-8 md:p-12 space-y-8"
                  >
                    <div>
                      <p className="text-xs font-medium uppercase tracking-[0.25em] text-primary mb-3">
                        Brief Recorded
                      </p>
                      <h2 className="text-3xl md:text-4xl font-bold tracking-tight text-white">
                        Thank you, {submitted.fullName}.
                      </h2>
                      <p className="text-white/65 text-sm md:text-base mt-3 leading-relaxed">
                        Your commission brief for a{" "}
                        <span className="text-white font-medium">
                          {submitted.typology}
                        </span>{" "}
                        in{" "}
                        <span className="text-white font-medium">
                          {submitted.location}
                        </span>{" "}
                        has been prepared for our {submitted.studio} desk.
                      </p>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 border-y border-white/10 py-6 text-xs">
                      <div>
                        <span className="text-white/40 uppercase tracking-wider block">
                          Site Status
                        </span>
                        <span className="text-white mt-1 block font-medium">
                          {submitted.siteStatus}
                        </span>
                      </div>
                      <div>
                        <span className="text-white/40 uppercase tracking-wider block">
                          Target Area
                        </span>
                        <span className="text-white mt-1 block font-medium">
                          {submitted.area || "Not specified"}
                        </span>
                      </div>
                      <div>
                        <span className="text-white/40 uppercase tracking-wider block">
                          Construction Budget
                        </span>
                        <span className="text-white mt-1 block font-medium">
                          {submitted.budget || "Not specified"}
                        </span>
                      </div>
                      <div>
                        <span className="text-white/40 uppercase tracking-wider block">
                          Timeline
                        </span>
                        <span className="text-white mt-1 block font-medium">
                          {submitted.timeline || "Not specified"}
                        </span>
                      </div>
                    </div>

                    <div className="flex flex-wrap gap-4">
                      <button
                        type="button"
                        onClick={handleReset}
                        className="rounded-full bg-white px-7 py-3 text-xs font-semibold uppercase tracking-widest text-black transition-colors hover:bg-primary"
                      >
                        Submit Another Brief
                      </button>
                      <Link
                        to="/projects"
                        className="rounded-full border border-white/25 px-7 py-3 text-xs font-semibold uppercase tracking-widest text-white transition-colors hover:bg-white/10"
                      >
                        Explore Projects
                      </Link>
                    </div>
                  </motion.div>
                ) : (
                  <motion.form
                    key="form"
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -20 }}
                    transition={{ duration: 0.5 }}
                    onSubmit={handleSubmit}
                    className="glass rounded-3xl p-8 md:p-10 space-y-10"
                  >
                    <section className="space-y-5">
                      <h2 className="text-xs font-semibold uppercase tracking-[0.2em] text-primary">
                        01 / Client Information
                      </h2>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                        <div>
                          <label htmlFor="fullName" className={labelClass}>
                            Full Name *
                          </label>
                          <input
                            id="fullName"
                            name="fullName"
                            type="text"
                            required
                            value={form.fullName}
                            onChange={(e) =>
                              updateField("fullName", e.target.value)
                            }
                            placeholder="Elena Vance"
                            className={fieldClass}
                          />
                        </div>
                        <div>
                          <label htmlFor="email" className={labelClass}>
                            Email Address *
                          </label>
                          <input
                            id="email"
                            name="email"
                            type="email"
                            required
                            value={form.email}
                            onChange={(e) =>
                              updateField("email", e.target.value)
                            }
                            placeholder="elena@example.com"
                            className={fieldClass}
                          />
                        </div>
                        <div className="md:col-span-2">
                          <label htmlFor="phone" className={labelClass}>
                            Phone Number
                          </label>
                          <input
                            id="phone"
                            name="phone"
                            type="tel"
                            value={form.phone}
                            onChange={(e) =>
                              updateField("phone", e.target.value)
                            }
                            placeholder="+41 44 000 00 00"
                            className={fieldClass}
                          />
                        </div>
                      </div>
                    </section>

                    <section className="space-y-6 border-t border-white/10 pt-8">
                      <h2 className="text-xs font-semibold uppercase tracking-[0.2em] text-primary">
                        02 / Site & Architectural Scope
                      </h2>

                      <div>
                        <span className={labelClass}>Project Typology *</span>
                        <div className="flex flex-wrap gap-2.5">
                          {TYPOLOGIES.map((type) => (
                            <OptionPill
                              key={type}
                              label={type}
                              selected={form.typology === type}
                              onSelect={() => updateField("typology", type)}
                            />
                          ))}
                        </div>
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                        <div>
                          <label htmlFor="location" className={labelClass}>
                            Site Location *
                          </label>
                          <input
                            id="location"
                            name="location"
                            type="text"
                            required
                            value={form.location}
                            onChange={(e) =>
                              updateField("location", e.target.value)
                            }
                            placeholder="Engadin Valley, Switzerland"
                            className={fieldClass}
                          />
                        </div>
                        <div>
                          <label htmlFor="studio" className={labelClass}>
                            Preferred Studio
                          </label>
                          <select
                            id="studio"
                            name="studio"
                            value={form.studio}
                            onChange={(e) =>
                              updateField("studio", e.target.value)
                            }
                            className={fieldClass}
                          >
                            {STUDIOS.map((studio) => (
                              <option
                                key={studio}
                                value={studio}
                                className="bg-[#121212] text-white"
                              >
                                {studio}
                              </option>
                            ))}
                          </select>
                        </div>
                      </div>

                      <div>
                        <span className={labelClass}>Site Status</span>
                        <div className="flex flex-wrap gap-2.5">
                          {SITE_STATUSES.map((status) => (
                            <OptionPill
                              key={status}
                              label={status}
                              selected={form.siteStatus === status}
                              onSelect={() => updateField("siteStatus", status)}
                            />
                          ))}
                        </div>
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
                        <TextField
                          id="area"
                          label="Estimated Area"
                          value={form.area}
                          placeholder="e.g. 450 m²"
                          onChange={(value) => updateField("area", value)}
                        />
                        <TextField
                          id="budget"
                          label="Construction Budget"
                          value={form.budget}
                          placeholder="e.g. $2.5M"
                          onChange={(value) => updateField("budget", value)}
                        />
                        <TextField
                          id="timeline"
                          label="Target Timeline"
                          value={form.timeline}
                          placeholder="e.g. 6–12 months"
                          onChange={(value) => updateField("timeline", value)}
                        />
                      </div>
                    </section>

                    <section className="space-y-4 border-t border-white/10 pt-8">
                      <h2 className="text-xs font-semibold uppercase tracking-[0.2em] text-primary">
                        03 / Architectural Brief
                      </h2>
                      <div>
                        <label htmlFor="brief" className={labelClass}>
                          Site Context, Program & Vision *
                        </label>
                        <textarea
                          id="brief"
                          name="brief"
                          rows={5}
                          required
                          value={form.brief}
                          onChange={(e) => updateField("brief", e.target.value)}
                          placeholder="Describe the topography, key views, desired rooms or spatial program, material preferences, and sustainability goals..."
                          className={`${fieldClass} resize-y`}
                        />
                      </div>
                    </section>

                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-t border-white/10 pt-6">
                      <p className="text-xs text-white/40">
                        Fields marked * are required for studio review.
                      </p>
                      <button
                        type="submit"
                        className="inline-flex items-center justify-center gap-3 rounded-full bg-white px-8 py-3.5 text-xs font-semibold uppercase tracking-widest text-black transition-all hover:bg-primary hover:scale-[1.02]"
                      >
                        Submit Commission Brief
                        <svg
                          width="18"
                          height="18"
                          viewBox="0 0 24 24"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="1.5"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        >
                          <path d="M5 12h14M12 5l7 7-7 7" />
                        </svg>
                      </button>
                    </div>
                  </motion.form>
                )}
              </AnimatePresence>
            </div>
          </div>
        </div>
      </div>
    </PageTransition>
  );
}

function OptionPill({ label, selected, onSelect }) {
  return (
    <button
      type="button"
      aria-pressed={selected}
      onClick={onSelect}
      className={`rounded-full px-4 py-2 text-xs font-medium tracking-wider transition-all ${
        selected
          ? "bg-white text-black"
          : "border border-white/20 text-white/75 hover:border-white/40 hover:text-white"
      }`}
    >
      {label}
    </button>
  );
}

function TextField({ id, label, value, placeholder, onChange }) {
  return (
    <div>
      <label htmlFor={id} className={labelClass}>
        {label}
      </label>
      <input
        id={id}
        name={id}
        type="text"
        value={value}
        placeholder={placeholder}
        onChange={(e) => onChange(e.target.value)}
        className={fieldClass}
      />
    </div>
  );
}
