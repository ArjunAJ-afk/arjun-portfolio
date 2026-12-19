import { useEffect } from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import ScrollNavigator from "../components/ScrollNavigator";

/*
  HealthConnect project case study.
  Content is based on the uploaded repository source.
  Diagrams are explanatory representations, not runtime metrics.
*/

const fadeUp = {
  hidden: { opacity: 0, y: 22 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.6, ease: [0.22, 1, 0.36, 1] },
  },
};

const stack = [
  {
    layer: "Frontend",
    name: "React 19 + Vite",
    detail: "Component-based interface and client-side page navigation.",
    tools: ["React", "React Router", "Tailwind CSS", "Framer Motion"],
    color: "purple",
  },
  {
    layer: "Backend",
    name: "Python + Flask",
    detail: "Application routes, authentication, facility data and appointment workflows.",
    tools: ["Flask", "Flask-CORS", "Flask sessions", "Werkzeug"],
    color: "blue",
  },
  {
    layer: "Data access",
    name: "Flask-SQLAlchemy",
    detail: "ORM layer connecting Python application logic to relational database models.",
    tools: ["SQLAlchemy ORM"],
    color: "cyan",
  },
  {
    layer: "Database",
    name: "SQLite",
    detail: "Relational storage for users, institutions, doctors and appointment records.",
    tools: ["SQLite"],
    color: "violet",
  },
];

const features = [
  {
    n: "01",
    title: "Healthcare facility directory",
    text: "Browse institution records with facility type, city, contact number, working hours, OP ticket price and description.",
    tags: ["Facilities", "Government hospitals", "Private hospitals", "Laboratories", "Clinics"],
  },
  {
    n: "02",
    title: "Facility and doctor details",
    text: "View institution details and associated doctor information, including specialisation, department, experience and availability fields.",
    tags: ["Institution details", "Doctor profiles", "Specialisations"],
  },
  {
    n: "03",
    title: "Hospital appointments",
    text: "Submit hospital appointment requests with patient details, selected doctor, institution, date, time and relevant medical information.",
    tags: ["Booking form", "Patient details", "Appointment status"],
  },
  {
    n: "04",
    title: "Clinic appointments",
    text: "A separate clinic appointment flow records the patient, doctor, clinic, requested date and time, reason and status.",
    tags: ["Clinic booking", "Doctor selection", "Appointment records"],
  },
  {
    n: "05",
    title: "Patient account and dashboard",
    text: "Registration, login, logout, current-user session lookup and a patient dashboard for appointment-related information.",
    tags: ["Registration", "Login", "Session", "Dashboard"],
  },
  {
    n: "06",
    title: "Administrative management",
    text: "Administrative routes support facility updates, appointment listing and status changes, plus doctor creation, editing and deletion.",
    tags: ["Facility management", "Doctor management", "Status updates"],
  },
];

const routeGroups = [
  {
    base: "/api/auth",
    purpose: "Account and session operations",
    routes: [
      ["POST", "/register", "Create an account"],
      ["POST", "/login", "Authenticate a user"],
      ["POST", "/logout", "End the session"],
      ["GET", "/me", "Return current-user information"],
    ],
  },
  {
    base: "/api/facilities",
    purpose: "Healthcare institution discovery",
    routes: [
      ["GET", "/", "List institutions"],
      ["GET", "/:id", "Retrieve an institution"],
    ],
  },
  {
    base: "/api/appointments",
    purpose: "Hospital appointment operations",
    routes: [
      ["POST", "/", "Create an appointment"],
      ["GET", "/", "Retrieve appointment records"],
      ["PUT", "/:id/cancel", "Cancel an appointment"],
    ],
  },
  {
    base: "/api/clinic-appointments",
    purpose: "Clinic appointment operations",
    routes: [
      ["POST", "/", "Create a clinic appointment"],
      ["GET", "/", "Retrieve clinic appointments"],
    ],
  },
  {
    base: "/api/admin",
    purpose: "Administrative facility and appointment management",
    routes: [
      ["GET", "/facility", "Retrieve managed facility"],
      ["PUT", "/facility/update", "Update facility information"],
      ["GET", "/appointments", "List appointments"],
      ["PUT", "/appointments/update/:id", "Update appointment status"],
    ],
  },
  {
    base: "/api/admin/doctors",
    purpose: "Doctor record management",
    routes: [
      ["GET", "/", "List doctors"],
      ["POST", "/add", "Add a doctor"],
      ["PUT", "/update/:id", "Update a doctor"],
      ["DELETE", "/delete/:id", "Delete a doctor"],
    ],
  },
];

const models = [
  {
    name: "User",
    fields: ["id", "name", "email", "password", "role", "institution_id"],
    note: "Stores account details, role and optional institution association.",
  },
  {
    name: "Institution",
    fields: ["id", "name", "type", "city", "contact_number", "working_hours", "op_ticket_price", "description"],
    note: "Represents hospitals, laboratories and clinics in the directory.",
  },
  {
    name: "Doctor",
    fields: ["id", "name", "specialization", "department", "experience", "education", "languages", "availability_time", "institution_id"],
    note: "Stores professional details and links each doctor to an institution.",
  },
  {
    name: "Appointment",
    fields: ["id", "full_name", "dob", "gender", "phone", "email", "address", "symptoms", "date", "time", "status", "user_id", "doctor_id", "institution_id"],
    note: "Stores hospital appointment and patient-provided information.",
  },
  {
    name: "ClinicAppointment",
    fields: ["id", "full_name", "phone", "email", "reason", "date", "time", "status", "user_id", "doctor_id", "institution_id"],
    note: "Stores clinic appointment requests separately from hospital appointments.",
  },
];

const future = [
  "Explore an AI-assisted symptom guidance feature that can understand natural-language symptom descriptions, ask relevant follow-up questions and suggest suitable healthcare departments. This would be a future enhancement, not a feature implemented in the current project.",
  "Improve validation, error handling and automated test coverage across frontend and backend.",
  "Review authentication and authorisation rules, session configuration and secret management before deployment.",
  "Add verified facility data and a process for keeping contact details, prices and operating hours current.",
  "Evaluate whether a production database and deployment architecture are needed for a larger deployment.",
  "Consider notification and appointment reminder features if they are implemented and tested in a future version.",
];

function SectionHeading({ index, label, title, description }) {
  return (
    <div className="mb-10 md:mb-12">
      <div className="flex items-center gap-3 mb-5">
        <span className="text-purple-400 text-[10px] tracking-[0.25em]">
          {index} / {label}
        </span>
        <span className="h-px flex-1 bg-white/10" />
      </div>
      <h2 className="text-3xl md:text-5xl font-semibold tracking-tight">
        {title}
      </h2>
      {description && (
        <p className="text-gray-400 text-sm md:text-base leading-8 max-w-3xl mt-5">
          {description}
        </p>
      )}
    </div>
  );
}

function Panel({ children, className = "" }) {
  return (
    <div className={`rounded-2xl border border-white/10 bg-white/[0.025] ${className}`}>
      {children}
    </div>
  );
}

function FlowStep({ number, title, detail }) {
  return (
    <div className="rounded-xl border border-white/10 bg-white/[0.035] p-5 min-w-0">
      <span className="text-purple-400 text-xs tracking-widest">{number}</span>
      <h3 className="font-semibold mt-3">{title}</h3>
      <p className="text-gray-500 text-xs leading-6 mt-2">{detail}</p>
    </div>
  );
}

function ArrowDown({ label = "REQUEST / RESPONSE" }) {
  return (
    <div className="flex flex-col items-center py-2">
      <span className="text-[9px] tracking-[0.18em] text-gray-600">{label}</span>
      <span className="text-purple-400 text-lg leading-7">↓</span>
    </div>
  );
}

function HealthConnect() {


  useEffect(() => {
    const title =
      "HealthConnect | Healthcare Information & Appointment Portal | Arjun R";

    const description =
      "Explore HealthConnect, an academic full-stack healthcare web application by Arjun R, built with React, Flask, SQLAlchemy and SQLite. Discover its features, architecture and project report.";

    const url =
      "https://arjun-portfolio-rho-ashen.vercel.app/projects/healthconnect";

    const previous = {
      title: document.title,
      description: document.querySelector('meta[name="description"]')?.content,
      canonical: document.querySelector('link[rel="canonical"]')?.href,
      ogTitle: document.querySelector('meta[property="og:title"]')?.content,
      ogDescription: document.querySelector('meta[property="og:description"]')?.content,
      ogUrl: document.querySelector('meta[property="og:url"]')?.content,
    };

    document.title = title;

    document.querySelector('meta[name="description"]')
      ?.setAttribute("content", description);

    document.querySelector('link[rel="canonical"]')
      ?.setAttribute("href", url);

    document.querySelector('meta[property="og:title"]')
      ?.setAttribute("content", title);

    document.querySelector('meta[property="og:description"]')
      ?.setAttribute("content", description);

    document.querySelector('meta[property="og:url"]')
      ?.setAttribute("content", url);

    return () => {
      document.title = previous.title;

      if (previous.description !== undefined)
        document.querySelector('meta[name="description"]')
          ?.setAttribute("content", previous.description);

      if (previous.canonical !== undefined)
        document.querySelector('link[rel="canonical"]')
          ?.setAttribute("href", previous.canonical);

      if (previous.ogTitle !== undefined)
        document.querySelector('meta[property="og:title"]')
          ?.setAttribute("content", previous.ogTitle);

      if (previous.ogDescription !== undefined)
        document.querySelector('meta[property="og:description"]')
          ?.setAttribute("content", previous.ogDescription);

      if (previous.ogUrl !== undefined)
        document.querySelector('meta[property="og:url"]')
          ?.setAttribute("content", previous.ogUrl);
    };
  }, []);

  return (
    <>
      {/* Same fixed floating logo and exact dimensions as the homepage. */}
      <Link
        to="/"
        className="floating-brand"
        aria-label="Return to homepage"
        title="Home"
      >
        <svg viewBox="0 0 100 100" fill="none" className="w-11 h-11 md:w-12 md:h-12">
          <circle
            cx="50" cy="50" r="34"
            stroke="white" strokeWidth="2"
            strokeDasharray="150 65"
            transform="rotate(-45 50 50)"
          />
          <circle
            cx="50" cy="50" r="23"
            stroke="#a855f7" strokeWidth="3"
            strokeDasharray="90 55"
            transform="rotate(135 50 50)"
          />
          <path
            d="M50 27 L72 50 L50 73 L28 50 Z"
            stroke="white" strokeWidth="2"
          />
          <circle cx="72" cy="28" r="5" fill="#a855f7" />
        </svg>
      </Link>

      {/* Shared purple energy section navigator, outside the animated page wrapper. */}
      <ScrollNavigator
        sections={[
          { id: "project-hero", label: "Intro" },
          { id: "overview", label: "Overview" },
          { id: "problem", label: "Problem" },
          { id: "roles", label: "User Roles" },
          { id: "modules", label: "Modules" },
          { id: "workflow", label: "Workflow" },
          { id: "architecture", label: "Architecture" },
          { id: "database", label: "Database" },
          { id: "backend", label: "Backend" },
          { id: "admin", label: "Admin" },
          { id: "limitations", label: "Limitations" },
          { id: "future", label: "Future Scope" },
          { id: "repository", label: "Repository" },
          { id: "documentation", label: "Documentation" },
        ]}
      />

      {/* Keep the animated page content separate from the fixed logo. */}
      <motion.div
        className="portfolio-bg theme-dark min-h-screen text-white relative overflow-hidden"
        initial={{ opacity: 0, y: 18, filter: "blur(8px)" }}
        animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
        transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
      >
      <div className="absolute -top-20 right-[-150px] w-[520px] h-[520px] rounded-full bg-purple-700/[0.10] blur-[160px] pointer-events-none" />
      <div className="absolute top-[1500px] left-[-220px] w-[480px] h-[480px] rounded-full bg-indigo-700/[0.07] blur-[150px] pointer-events-none" />

      <header className="relative z-10 max-w-7xl mx-auto px-6 md:px-12 pt-8">
        <div className="flex flex-wrap justify-between items-center gap-4 mt-8 pb-5 border-b border-white/10">
          <span className="text-[10px] tracking-[0.3em] text-gray-500">AR / PROJECT ARCHIVE</span>
          <span className="text-[10px] tracking-[0.25em] text-purple-400">PROJECT 01 / HEALTHCONNECT</span>
        </div>
      </header>

      <main className="relative z-10 max-w-7xl mx-auto px-6 md:px-12">
        {/* HERO */}
        <motion.section id="project-hero"
          variants={fadeUp}
          initial="hidden"
          animate="visible"
          className="pt-20 md:pt-28 pb-20"
        >
          <div className="flex flex-wrap items-center gap-3 mb-8">
            <span className="px-3 py-1.5 border border-purple-500/30 bg-purple-500/10 text-purple-300 text-[10px] tracking-[0.2em]">
              ACADEMIC MINI PROJECT
            </span>
            <span className="text-gray-500 text-xs">Full-stack web application</span>
            <span className="text-gray-700">/</span>
            <span className="text-gray-500 text-xs">Healthcare technology</span>
          </div>

          <h1 className="text-5xl sm:text-6xl md:text-8xl font-bold tracking-[-0.065em] leading-[0.95]">
            Health<span className="text-purple-500">Connect.</span>
          </h1>

          <p className="text-gray-300 text-lg md:text-2xl leading-9 max-w-4xl mt-9">
            A centralised healthcare information and appointment portal.
          </p>
          <p className="text-gray-500 text-sm md:text-base leading-8 max-w-3xl mt-5">
            A web application that brings healthcare facility discovery,
            doctor information, hospital and clinic appointment workflows,
            patient accounts and administration into one platform.
          </p>

          <div className="flex flex-wrap gap-2 mt-9">
            {["React", "Vite", "Tailwind CSS", "Python", "Flask", "SQLAlchemy", "SQLite"].map((item) => (
              <span key={item} className="px-4 py-2 rounded-full border border-white/10 bg-white/[0.04] text-gray-300 text-xs">
                {item}
              </span>
            ))}
          </div>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-6 mt-16 pt-8 border-t border-white/10">
            {[
              ["PROJECT TYPE", "Academic mini project"],
              ["APPLICATION", "Full-stack web app"],
              ["DOMAIN", "Healthcare"],
              ["SOURCE", "React + Flask"],
            ].map(([label, value]) => (
              <div key={label}>
                <p className="text-[9px] tracking-[0.2em] text-gray-500 mb-2">{label}</p>
                <p className="text-sm text-gray-200">{value}</p>
              </div>
            ))}
          </div>

          <motion.a
            href="#overview"
            className="group inline-flex flex-col items-center gap-3 mt-16 text-gray-500 hover:text-purple-300 transition-colors"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.9, duration: 0.7 }}
            aria-label="Scroll down to explore the project"
          >
            <span className="text-[9px] tracking-[0.28em]">SCROLL TO EXPLORE</span>
            <motion.span
              className="text-xl text-purple-400"
              animate={{ y: [0, 7, 0] }}
              transition={{ duration: 1.6, repeat: Infinity, ease: "easeInOut" }}
            >
              ↓
            </motion.span>
            <span className="w-px h-8 bg-gradient-to-b from-purple-400/70 to-transparent" />
          </motion.a>
        </motion.section>

        {/* OVERVIEW */}
        <motion.section id="overview" className="py-16 border-t border-white/10" variants={fadeUp} initial="hidden" whileInView="visible" viewport={{ once: true, amount: 0.12 }}>
          <SectionHeading
            index="01"
            label="OVERVIEW"
            title="What is HealthConnect?"
            description="The project addresses the difficulty of finding consistent healthcare facility and service information across disconnected sources."
          />
          <div className="grid lg:grid-cols-12 gap-8">
            <div className="lg:col-span-7 space-y-5 text-gray-400 text-sm md:text-base leading-8">
              <p>
                HealthConnect is designed to provide a single place to explore
                healthcare institutions such as government hospitals, private
                hospitals, laboratories and clinics. Users can browse facility
                information and view associated doctor details.
              </p>
              <p>
                The application also includes separate hospital and clinic
                appointment flows, account registration and login, patient
                dashboard functionality and administrative tools for managing
                facility, doctor and appointment information.
              </p>
            </div>
            <Panel className="lg:col-span-5 p-7 md:p-8">
              <p className="text-[10px] tracking-[0.22em] text-purple-400">THE CORE IDEA</p>
              <h3 className="text-2xl font-semibold mt-6">Find. Understand. Book.</h3>
              <p className="text-gray-400 text-sm leading-7 mt-4">
                Bring facility information, professional details and
                appointment-related interactions together in one web
                application.
              </p>
              <div className="grid grid-cols-3 gap-2 mt-8">
                {["Discover", "Explore", "Request"].map((x) => (
                  <div key={x} className="rounded-lg bg-purple-500/[0.08] border border-purple-500/20 text-center py-3 text-xs text-purple-200">
                    {x}
                  </div>
                ))}
              </div>
            </Panel>
          </div>
        </motion.section>

        {/* PROBLEM */}
        <motion.section id="problem" className="py-16 border-t border-white/10" variants={fadeUp} initial="hidden" whileInView="visible" viewport={{ once: true, amount: 0.12 }}>
          <SectionHeading
            index="02"
            label="PROBLEM CONTEXT"
            title="The problem it addresses."
            description="Healthcare facility information can be fragmented across websites, brochures, phone calls and offline records."
          />
          <div className="grid md:grid-cols-2 xl:grid-cols-3 gap-4">
            {[
              ["Fragmented information", "Patients may need to search across multiple sources to find facility and service details."],
              ["Inconsistent records", "Contact details, service descriptions and operating hours may differ between sources."],
              ["Price uncertainty", "Consultation and diagnostic costs may not be easy to compare before contacting a facility."],
              ["Disconnected booking", "Appointment processes may rely on separate phone-based or paper-based workflows."],
              ["Limited online presence", "Smaller facilities may have fewer resources to publish complete digital information."],
              ["Administrative effort", "Providers may need to respond to repeated enquiries and maintain information in multiple places."],
            ].map(([title, text], i) => (
              <Panel key={title} className="p-6 md:p-7">
                <span className="text-purple-400 text-xs">0{i + 1} / CHALLENGE</span>
                <h3 className="text-lg font-semibold mt-6">{title}</h3>
                <p className="text-gray-500 text-sm leading-7 mt-3">{text}</p>
              </Panel>
            ))}
          </div>
        </motion.section>

        {/* USER ROLES */}
        <motion.section id="roles" className="py-16 border-t border-white/10" variants={fadeUp} initial="hidden" whileInView="visible" viewport={{ once: true, amount: 0.12 }}>
          <SectionHeading
            index="03"
            label="USER ROLES"
            title="Different users. Different workflows."
            description="The data model and application include patient, administrator and institution-associated user roles."
          />
          <div className="grid md:grid-cols-3 gap-4">
            {[
              ["01", "Patient", "Registers or logs in, explores facilities, submits appointment requests and views appointment-related information."],
              ["02", "Administrator", "Uses protected administrative functionality to manage facility information and appointment statuses."],
              ["03", "Institution-associated user", "The User model supports an optional institution association, allowing accounts to be linked with an institution."],
            ].map(([n, title, text]) => (
              <Panel key={n} className="p-7">
                <span className="text-purple-400 text-xs">{n}</span>
                <h3 className="text-xl font-semibold mt-6">{title}</h3>
                <p className="text-gray-400 text-sm leading-7 mt-4">{text}</p>
              </Panel>
            ))}
          </div>
          <p className="text-xs text-gray-600 mt-5 leading-6">
            Role descriptions are based on the source structure. Exact permissions should be confirmed against every route and frontend guard before describing a complete provider portal.
          </p>
        </motion.section>

        {/* MODULES */}
        <motion.section id="modules" className="py-16 border-t border-white/10" variants={fadeUp} initial="hidden" whileInView="visible" viewport={{ once: true, amount: 0.12 }}>
          <SectionHeading
            index="04"
            label="FUNCTIONAL MODULES"
            title="The application, module by module."
            description="These modules are visible in the frontend page structure and backend route organisation."
          />
          <div className="grid md:grid-cols-2 gap-4">
            {features.map((feature) => (
              <Panel key={feature.n} className="p-7 hover:border-purple-500/30 transition-colors">
                <span className="text-purple-400 text-xs tracking-widest">MODULE / {feature.n}</span>
                <h3 className="text-xl font-semibold mt-5">{feature.title}</h3>
                <p className="text-gray-400 text-sm leading-7 mt-3">{feature.text}</p>
                <div className="flex flex-wrap gap-2 mt-5">
                  {feature.tags.map((tag) => (
                    <span key={tag} className="text-[10px] px-3 py-2 rounded-full bg-white/[0.05] border border-white/[0.08] text-gray-400">
                      {tag}
                    </span>
                  ))}
                </div>
              </Panel>
            ))}
          </div>
        </motion.section>

        {/* WORKFLOW */}
        <motion.section id="workflow" className="py-16 border-t border-white/10" variants={fadeUp} initial="hidden" whileInView="visible" viewport={{ once: true, amount: 0.12 }}>
          <SectionHeading
            index="05"
            label="PATIENT WORKFLOW"
            title="From discovery to appointment request."
            description="A simplified view of the user journey supported by the facility and appointment pages."
          />
          <Panel className="p-6 md:p-8">
            <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-3">
              <FlowStep number="01" title="Create account" detail="Register or log in to access account-based features." />
              <FlowStep number="02" title="Find a facility" detail="Browse hospitals, clinics or laboratory listings." />
              <FlowStep number="03" title="Review details" detail="Open a facility page and explore its associated information." />
              <FlowStep number="04" title="Choose a doctor" detail="Select a doctor and continue to the relevant booking page." />
            </div>
            <ArrowDown label="APPOINTMENT SUBMISSION" />
            <div className="grid sm:grid-cols-2 gap-3">
              <FlowStep number="05A" title="Hospital booking" detail="Submit patient, medical, doctor, facility, date and time information." />
              <FlowStep number="05B" title="Clinic booking" detail="Submit contact, reason, doctor, clinic, date and time information." />
            </div>
            <p className="text-[10px] text-gray-600 tracking-widest mt-6">
              CONCEPTUAL FLOW BASED ON THE AVAILABLE FRONTEND ROUTES AND BACKEND MODELS
            </p>
          </Panel>
        </motion.section>

        {/* ARCHITECTURE */}
        <motion.section id="architecture" className="py-16 border-t border-white/10" variants={fadeUp} initial="hidden" whileInView="visible" viewport={{ once: true, amount: 0.12 }}>
          <SectionHeading
            index="06"
            label="SYSTEM ARCHITECTURE"
            title="How the technology layers connect."
            description="The source code separates the React interface, Flask application routes, SQLAlchemy models and SQLite database."
          />
          <Panel className="p-6 md:p-10">
            <div className="max-w-3xl mx-auto space-y-0">
              {stack.map((item, index) => (
                <div key={item.name}>
                  <div className={`rounded-xl border p-6 ${
                    item.color === "purple" ? "border-purple-500/35 bg-purple-500/[0.08]" :
                    item.color === "blue" ? "border-blue-500/35 bg-blue-500/[0.07]" :
                    item.color === "cyan" ? "border-cyan-500/35 bg-cyan-500/[0.07]" :
                    "border-violet-500/35 bg-violet-500/[0.07]"
                  }`}>
                    <div className="flex flex-wrap justify-between gap-3">
                      <span className="text-[10px] text-gray-500 tracking-widest">LAYER 0{index + 1} / {item.layer.toUpperCase()}</span>
                      <span className="text-[10px] text-purple-300">{item.layer}</span>
                    </div>
                    <h3 className="text-xl font-semibold mt-3">{item.name}</h3>
                    <p className="text-gray-400 text-sm leading-7 mt-3">{item.detail}</p>
                    <div className="flex flex-wrap gap-2 mt-4">
                      {item.tools.map((tool) => (
                        <span key={tool} className="text-[10px] px-3 py-1.5 rounded-full bg-black/20 border border-white/10 text-gray-300">{tool}</span>
                      ))}
                    </div>
                  </div>
                  {index < stack.length - 1 && <ArrowDown label={index === 0 ? "HTTP / API REQUESTS" : index === 1 ? "ORM OPERATIONS" : "DATABASE QUERIES"} />}
                </div>
              ))}
            </div>
            <p className="text-xs text-gray-600 leading-6 mt-8">
              Flask-CORS is configured to allow the local Vite frontend origins with credentials. The backend initialises the database and registers separate blueprints for the main functional areas.
            </p>
          </Panel>
        </motion.section>

        {/* DATABASE */}
        <motion.section id="database" className="py-16 border-t border-white/10" variants={fadeUp} initial="hidden" whileInView="visible" viewport={{ once: true, amount: 0.12 }}>
          <SectionHeading
            index="07"
            label="DATABASE DESIGN"
            title="A simple relational structure."
            description="HealthConnect uses SQLite with SQLAlchemy models to organise user, healthcare facility, doctor and appointment information."
          />
          <Panel className="p-6 md:p-8">
            <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
              {[
                ["User", "Patient accounts"],
                ["Institution", "Healthcare facilities"],
                ["Doctor", "Professional details"],
                ["Appointment", "Hospital bookings"],
                ["ClinicAppointment", "Clinic bookings"],
              ].map(([name, detail]) => (
                <div key={name} className="rounded-xl border border-purple-500/20 bg-purple-500/[0.06] p-4 text-center">
                  <span className="text-sm font-semibold text-gray-100">{name}</span>
                  <p className="text-[10px] text-gray-500 mt-2 leading-5">{detail}</p>
                </div>
              ))}
            </div>
            <p className="text-xs text-gray-500 leading-6 mt-6">
              The models connect users, doctors and institutions with their respective appointment records. SQLAlchemy handles the object-relational mapping between the Flask application and SQLite database.
            </p>
          </Panel>
        </motion.section>

        {/* API */}
        <motion.section id="backend" className="py-16 border-t border-white/10" variants={fadeUp} initial="hidden" whileInView="visible" viewport={{ once: true, amount: 0.12 }}>
          <SectionHeading
            index="08"
            label="BACKEND"
            title="A Flask backend organised by function."
            description="The backend uses separate route modules to handle the application's main operations and connect the frontend to stored data."
          />
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {[
              ["Authentication", "Registration, login, logout and user sessions."],
              ["Facilities", "Retrieve and display healthcare institution information."],
              ["Appointments", "Create, view and manage hospital and clinic appointment records."],
              ["Administration", "Manage facility details, doctor records and appointment statuses."],
            ].map(([title, detail], index) => (
              <Panel key={title} className="p-6">
                <span className="text-purple-400 text-xs">0{index + 1}</span>
                <h3 className="text-lg font-semibold mt-5">{title}</h3>
                <p className="text-gray-500 text-sm leading-7 mt-3">{detail}</p>
              </Panel>
            ))}
          </div>
          <p className="text-xs text-gray-600 mt-5 leading-6">
            The React frontend communicates with the Flask backend through HTTP requests. Flask route modules process requests and use SQLAlchemy to interact with the database.
          </p>
        </motion.section>

        {/* AUTH AND ADMIN */}
        <motion.section id="admin" className="py-16 border-t border-white/10" variants={fadeUp} initial="hidden" whileInView="visible" viewport={{ once: true, amount: 0.12 }}>
          <SectionHeading
            index="09"
            label="AUTHENTICATION & ADMINISTRATION"
            title="Accounts and management workflows."
            description="The backend includes registration, login, logout and current-user routes, along with administrative endpoints."
          />
          <div className="grid md:grid-cols-2 gap-4">
            <Panel className="p-7">
              <p className="text-[10px] tracking-widest text-purple-400">AUTHENTICATION</p>
              <h3 className="text-xl font-semibold mt-5">Account lifecycle</h3>
              <div className="space-y-3 mt-5">
                {["Register account", "Log in", "Maintain session", "Retrieve current user", "Log out"].map((x, i) => (
                  <div key={x} className="flex gap-3 text-sm text-gray-300">
                    <span className="text-purple-400 text-xs">0{i + 1}</span>{x}
                  </div>
                ))}
              </div>
              <p className="text-gray-500 text-xs leading-6 mt-6">
                The application configures Flask sessions and uses Werkzeug password hashing in the authentication implementation.
              </p>
            </Panel>
            <Panel className="p-7">
              <p className="text-[10px] tracking-widest text-purple-400">ADMINISTRATION</p>
              <h3 className="text-xl font-semibold mt-5">Management operations</h3>
              <div className="space-y-3 mt-5">
                {["View facility information", "Update facility information", "List and update appointments", "Add doctor records", "Edit and delete doctor records"].map((x, i) => (
                  <div key={x} className="flex gap-3 text-sm text-gray-300">
                    <span className="text-purple-400 text-xs">0{i + 1}</span>{x}
                  </div>
                ))}
              </div>
              <p className="text-gray-500 text-xs leading-6 mt-6">
                The admin dashboard is protected through an AdminRoute component in the frontend. Backend authorisation should also be reviewed for every administrative endpoint.
              </p>
            </Panel>
          </div>
        </motion.section>

        {/* TESTING / LIMITATIONS */}
        <motion.section id="limitations" className="py-16 border-t border-white/10" variants={fadeUp} initial="hidden" whileInView="visible" viewport={{ once: true, amount: 0.12 }}>
          <SectionHeading
            index="10"
            label="ENGINEERING CONSIDERATIONS"
            title="What matters beyond the interface."
            description="The source gives us a working application structure, while production readiness requires additional verification and testing."
          />
          <div className="grid md:grid-cols-2 gap-4">
            {[
              ["Data quality", "Facility and doctor records need accurate, maintained information. The current backend seeds sample institution and doctor records when the database is empty."],
              ["Security configuration", "The uploaded app.py contains a hard-coded secret key and local-development cookie/CORS settings that should be changed before deployment."],
              ["Authorisation", "Administrative actions should be protected on the server, not only hidden or guarded in the frontend."],
              ["Appointment validation", "Date, time, duplicate booking and availability rules should be tested against real scheduling requirements."],
              ["Automated testing", "Add tests for API responses, authentication, database operations and the main user journeys."],
            ].map(([title, text]) => (
              <Panel key={title} className="p-6">
                <h3 className="font-semibold">{title}</h3>
                <p className="text-gray-500 text-sm leading-7 mt-3">{text}</p>
              </Panel>
            ))}
          </div>
        </motion.section>

        {/* FUTURE SCOPE */}
        <motion.section id="future" className="py-16 border-t border-white/10" variants={fadeUp} initial="hidden" whileInView="visible" viewport={{ once: true, amount: 0.12 }}>
          <SectionHeading
            index="11"
            label="FUTURE SCOPE"
            title="Possible next improvements."
            description="These are opportunities for further development, not claims about features already present in the repository."
          />
          <Panel className="p-6 md:p-8">
            <div className="grid md:grid-cols-2 gap-x-10">
              {future.map((item, i) => (
                <div key={item} className="flex gap-4 py-5 border-b border-white/[0.07]">
                  <span className="text-purple-400 text-xs">{String(i + 1).padStart(2, "0")}</span>
                  <p className="text-gray-300 text-sm leading-7">{item}</p>
                </div>
              ))}
            </div>
          </Panel>
        </motion.section>

        {/* REPOSITORY */}
        <motion.section id="repository" className="py-16 border-t border-white/10" variants={fadeUp} initial="hidden" whileInView="visible" viewport={{ once: true, amount: 0.12 }}>
          <div className="rounded-3xl border border-purple-500/25 bg-gradient-to-br from-purple-500/[0.13] via-purple-500/[0.04] to-transparent p-8 md:p-14">
            <p className="text-[10px] tracking-[0.25em] text-purple-300">SOURCE CODE</p>
            <h2 className="text-3xl md:text-5xl font-semibold tracking-tight mt-6">Explore the project.</h2>
            <p className="text-gray-400 text-sm md:text-base leading-8 mt-5 max-w-2xl">
              The repository contains the React frontend and Flask backend, including page components, API route modules and database models.
            </p>
            <a
              href="https://github.com/ArjunAJ-afk/Health-Connect"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-4 mt-9 px-7 py-4 bg-purple-600 hover:bg-purple-500 text-white text-xs tracking-widest font-semibold transition-colors"
            >
              VIEW GITHUB REPOSITORY <span className="text-base">↗</span>
            </a>
          </div>
        </motion.section>

        {/* PROJECT REPORT */}
        <motion.section id="documentation" className="py-16 border-t border-white/10" variants={fadeUp} initial="hidden" whileInView="visible" viewport={{ once: true, amount: 0.08 }}>
          <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-6 mb-8">
            <div className="max-w-2xl">
              <p className="text-[10px] tracking-[0.25em] text-purple-400">DOCUMENTATION</p>
              <h2 className="text-3xl md:text-4xl font-semibold tracking-tight mt-5">The project report.</h2>
              <p className="text-gray-400 text-sm leading-7 mt-4">
                Browse the complete 72-page HEALTHCONNECT mini project report below. You can read it here or download a copy.
              </p>
            </div>
            <a
              href="/HealthConnect_Project_Report_Watermarked.pdf"
              download="HealthConnect_Project_Report_Watermarked.pdf"
              className="inline-flex shrink-0 items-center justify-center gap-3 rounded-xl bg-purple-600 hover:bg-purple-500 text-white text-xs tracking-widest font-semibold px-6 py-4 transition-colors"
            >
              DOWNLOAD REPORT <span aria-hidden="true">↓</span>
            </a>
          </div>

          <div className="overflow-hidden rounded-2xl border border-purple-500/25 bg-[#171421] shadow-2xl shadow-purple-950/20">
            <div className="flex flex-wrap items-center justify-between gap-3 px-5 py-4 border-b border-white/10">
              <div>
                <p className="text-sm font-medium text-gray-200">HEALTHCONNECT — Mini Project Report</p>
                <p className="text-xs text-gray-500 mt-1">72 pages</p>
              </div>
              <a
                href="/HealthConnect_Project_Report_Watermarked.pdf"
                target="_blank"
                rel="noopener noreferrer"
                className="text-xs text-purple-300 hover:text-purple-200 transition-colors"
              >
                OPEN IN NEW TAB ↗
              </a>
            </div>
            {/* Native PDF viewers are unreliable inside mobile iframes.
                Keep the embedded viewer on desktop and provide mobile-friendly actions. */}
            <div className="hidden md:block">
              <iframe
                title="HEALTHCONNECT mini project report PDF"
                src="/HealthConnect_Project_Report_Watermarked.pdf#toolbar=1&navpanes=0&view=FitH"
                className="block w-full bg-white"
                style={{ height: "min(85vh, 900px)", minHeight: "560px" }}
              />
            </div>
            <div className="md:hidden p-6 sm:p-8">
              <div className="rounded-xl border border-purple-500/20 bg-purple-500/[0.06] p-5">
                <div className="flex items-center gap-3">
                  <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg border border-purple-500/25 bg-purple-500/10 text-purple-300 text-xl">PDF</span>
                  <div className="min-w-0">
                    <p className="text-sm font-medium text-gray-100">HEALTHCONNECT Project Report</p>
                    <p className="text-xs text-gray-500 mt-1">Complete report · 72 pages</p>
                  </div>
                </div>
                <p className="text-sm leading-6 text-gray-400 mt-5">
                  For a clearer reading experience on your phone, open the report in your browser's PDF viewer.
                </p>
                <a
                  href="/HealthConnect_Project_Report_Watermarked.pdf"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-5 inline-flex w-full items-center justify-center gap-3 rounded-xl bg-purple-600 hover:bg-purple-500 text-white text-xs tracking-widest font-semibold px-5 py-4 transition-colors"
                >
                  OPEN REPORT <span aria-hidden="true">↗</span>
                </a>
                <a
                  href="/HealthConnect_Project_Report_Watermarked.pdf"
                  download="HealthConnect_Project_Report_Watermarked.pdf"
                  className="mt-3 inline-flex w-full items-center justify-center gap-3 rounded-xl border border-purple-500/30 bg-white/[0.03] text-purple-200 text-xs tracking-widest font-semibold px-5 py-4 transition-colors hover:bg-purple-500/10"
                >
                  DOWNLOAD REPORT <span aria-hidden="true">↓</span>
                </a>
              </div>
            </div>
          </div>
          <p className="text-xs text-gray-500 leading-6 mt-4">
            If the document does not display in your browser, use “Open in new tab” or download the report.
          </p>
        </motion.section>
      </main>

      <footer className="relative z-10 max-w-7xl mx-auto px-6 md:px-12 py-9 border-t border-white/10 flex flex-wrap justify-between items-center gap-5">
        <div>
          <span className="text-[10px] tracking-[0.2em] text-gray-500">PROJECT 01</span>
          <p className="text-xs text-gray-600 mt-2">HealthConnect — Academic Project</p>
        </div>
        <Link to="/" className="text-xs text-gray-400 hover:text-purple-300 transition">
          ← RETURN TO PORTFOLIO
        </Link>
      </footer>
      </motion.div>
    </>
  );
}

export default HealthConnect;
