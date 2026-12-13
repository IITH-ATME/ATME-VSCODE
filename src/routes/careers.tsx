import { useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import {
  ArrowRight,
  Award,
  Briefcase,
  Building2,
  GraduationCap,
  Lightbulb,
  Mail,
  MapPin,
  Phone,
  Search,
  Target,
  TrendingUp,
  Users,
} from "lucide-react";
import { Layout, PageHero } from "@/components/site/Layout";
import { SECTION_BANNER } from "@/lib/sectionBanners";
import { seo } from "@/lib/seo";

type S = Record<string, { title?: string; markdown?: string }>;

type JobGroup = "Teaching" | "Non-Teaching" | "Administration";

interface Job {
  code: string;
  position: string;
  departments: string[];
  /** Path under /p/ of the detailed job description. */
  detail: string;
  group: JobGroup;
}

const CAREERS_EMAIL = "careers@atme.edu.in";
const FILTERS: ("All" | JobGroup)[] = ["All", "Teaching", "Non-Teaching", "Administration"];

const WHY_ATMECE = [
  { icon: Building2, text: "Cutting-Edge Infrastructure" },
  { icon: Lightbulb, text: "Support for Research & Innovation" },
  { icon: TrendingUp, text: "Opportunities for Professional Development" },
  { icon: Award, text: "Performance-Linked Incentives" },
  { icon: Users, text: "Collaborative and Inclusive Environment" },
  { icon: Target, text: "Opportunities for Impact and Contribution" },
];

function groupFor(code: string): JobGroup {
  if (code.startsWith("ADM")) return "Administration";
  return code.startsWith("NTS") ? "Non-Teaching" : "Teaching";
}

/** Reads the openings from the job table in the careers entry of
 *  scrapedAll.json, so a new row there appears here automatically. */
function parseJobs(markdown: string): Job[] {
  const rowRe = /^\| \*\*([A-Z]+\d+)\*\* \| (.*?) \| (.*?) \| .*?\]\(\/p\/([^)]+)\).*\|$/gm;
  const plain = (s: string) => s.replace(/\*\*/g, "").trim();
  return [...markdown.matchAll(rowRe)].map(([, code, position, departments, detail]) => ({
    code,
    position: plain(position),
    departments: departments
      .split("<br>")
      .map((d) => plain(d.replace(/^\s*-\s+/, "")))
      .filter(Boolean),
    detail,
    group: groupFor(code),
  }));
}

export const Route = createFileRoute("/careers")({
  loader: async () => {
    const { default: scrapedAll } = await import("@/data/scrapedAll.json");
    const page = (scrapedAll as S)["careers"];
    return { jobs: parseJobs(page?.markdown || "") };
  },
  component: CareersPage,
  head: () =>
    seo({
      title: "Careers — ATME",
      path: "/careers",
      description:
        "Employment notifications and career opportunities at ATME College of Engineering, Mysuru.",
    }),
});

function JobCard({ job }: { job: Job }) {
  return (
    <article className="group flex h-full flex-col rounded-2xl border border-border bg-card p-5 shadow-card transition-all hover:-translate-y-1 hover:shadow-soft">
      <div className="flex items-center justify-between gap-2">
        <span className="rounded-md bg-[#129199] px-2.5 py-1 text-xs font-bold tracking-wide text-white">
          {job.code}
        </span>
        <span className="text-xs font-medium text-muted-foreground">{job.group}</span>
      </div>
      <h3 className="mt-3 font-display text-lg font-bold leading-snug text-foreground">
        {job.position}
      </h3>
      {job.departments.length > 0 && (
        <ul
          className="no-bullets mt-3 flex flex-wrap gap-1.5"
          aria-label="Program / Discipline / Dept."
        >
          {job.departments.map((d, i) => (
            <li
              key={`${d}-${i}`}
              className="rounded-full bg-[#129199]/10 px-2.5 py-0.5 text-xs font-medium text-[#0b5a60]"
            >
              {d}
            </li>
          ))}
        </ul>
      )}
      <div className="mt-auto flex flex-wrap gap-2 pt-5">
        <Link
          to="/p/$"
          params={{ _splat: job.detail }}
          aria-label={`Job description for ${job.code} ${job.position}`}
          className="inline-flex items-center gap-1.5 rounded-lg bg-primary px-2.5 sm:px-3.5 py-2 text-sm font-semibold text-primary-foreground transition-opacity hover:opacity-90"
        >
          Job Description <ArrowRight className="h-4 w-4" />
        </Link>
        <a
          href={`mailto:${CAREERS_EMAIL}?subject=${encodeURIComponent(`Application for ${job.code} - ${job.position}`)}`}
          aria-label={`Apply by email for ${job.code} ${job.position}`}
          className="inline-flex items-center gap-1.5 rounded-lg border border-primary px-2.5 sm:px-3.5 py-2 text-sm font-semibold text-primary transition-colors hover:bg-primary/10"
        >
          <Mail className="h-4 w-4" /> Apply
        </a>
      </div>
    </article>
  );
}

function JobOpenings({ jobs }: { jobs: Job[] }) {
  const [filter, setFilter] = useState<(typeof FILTERS)[number]>("All");
  const [query, setQuery] = useState("");

  const q = query.trim().toLowerCase();
  const matches = jobs.filter((j) =>
    [j.code, j.position, ...j.departments].join(" ").toLowerCase().includes(q),
  );
  const countFor = (f: (typeof FILTERS)[number]) =>
    matches.filter((j) => f === "All" || j.group === f).length;
  const visible = matches.filter((j) => filter === "All" || j.group === filter);

  return (
    <section id="openings" aria-labelledby="openings-title" className="mt-12 scroll-mt-32">
      <h2 id="openings-title" className="font-display text-2xl font-bold text-[#129199]">
        Current Openings
      </h2>
      <p className="mt-2 font-semibold text-foreground">
        NOTE: Qualification and experience as per AICTE norms
      </p>

      <div className="mt-5 flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <div role="group" aria-label="Filter openings" className="flex flex-wrap gap-2">
          {FILTERS.map((f) => (
            <button
              key={f}
              type="button"
              aria-pressed={filter === f}
              onClick={() => setFilter(f)}
              className={`rounded-full border px-4 py-2 text-sm font-semibold transition-colors ${
                filter === f
                  ? "border-[#129199] bg-[#129199] text-white"
                  : "border-border bg-white text-foreground hover:border-[#129199] hover:text-[#129199]"
              }`}
            >
              {f} ({countFor(f)})
            </button>
          ))}
        </div>
        <label className="relative block w-full lg:w-96">
          <span className="sr-only">Search by position, job code or department</span>
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search position or department"
            className="w-full rounded-full border border-border bg-white py-2.5 pl-9 pr-4 text-sm outline-none focus:border-[#129199] focus:ring-2 focus:ring-[#129199]/25"
          />
        </label>
      </div>

      <div aria-live="polite" className="mt-6">
        {visible.length > 0 ? (
          <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
            {visible.map((job) => (
              <JobCard key={job.code} job={job} />
            ))}
          </div>
        ) : (
          <p className="rounded-2xl border border-dashed border-border py-10 text-center text-muted-foreground">
            No openings match your search.
          </p>
        )}
      </div>
    </section>
  );
}

function HowToApply() {
  return (
    <section
      aria-labelledby="how-to-apply"
      className="mt-12 grid overflow-hidden rounded-2xl border border-border shadow-card lg:grid-cols-[3fr_2fr]"
    >
      <div className="bg-card p-6 sm:p-8">
        <h2 id="how-to-apply" className="font-display text-2xl font-bold text-[#129199]">
          How to Apply
        </h2>
        <p className="mt-4 leading-relaxed">
          <strong>Pay Scale:</strong> AICTE 6th Pay Scale. However, Higher Salary will be considered
          for deserving candidates.
        </p>
        <p className="mt-3 leading-relaxed">
          <strong>Apply</strong> with handwritten Application, Resume, Experience Certificate, a
          recent Passport size photo and other relevant details in an envelope Superscribing the Job
          code.
        </p>
      </div>
      <address className="space-y-4 bg-[#0b5a60] p-6 not-italic text-white sm:p-8">
        <div className="flex gap-3">
          <MapPin className="mt-1 h-5 w-5 shrink-0 text-[#f5c518]" />
          <span>
            <strong>To The Chairman, ATME Trust,</strong> #2904 (Ch67), II Floor Kanthraj Urs Road,
            Next to Fire Brigade, Saraswathipuram, Mysore – 570 009
          </span>
        </div>
        <div className="flex gap-3">
          <Phone className="mt-1 h-5 w-5 shrink-0 text-[#f5c518]" />
          <span>
            Phone:{" "}
            <a href="tel:+918214191551" className="hover:underline">
              0821-419 1551
            </a>{" "}
            /{" "}
            <a href="tel:+919448285644" className="hover:underline">
              +91-94482 85644
            </a>
          </span>
        </div>
        <div className="flex gap-3">
          <Mail className="mt-1 h-5 w-5 shrink-0 text-[#f5c518]" />
          <span>
            Email id to Send the Resume:{" "}
            <a
              href={`mailto:${CAREERS_EMAIL}`}
              className="font-semibold underline underline-offset-2"
            >
              {CAREERS_EMAIL}
            </a>
          </span>
        </div>
      </address>
    </section>
  );
}

function CareersPage() {
  const { jobs } = Route.useLoaderData();
  return (
    <Layout>
      <PageHero bgImage={SECTION_BANNER.careers} eyebrow="Quick Links" title="Careers @ ATME" />
      <div className="container-page py-12">
        <section aria-labelledby="notification" className="grid gap-8 lg:grid-cols-[3fr_2fr]">
          <div className="space-y-4 leading-relaxed text-foreground/90">
            <h2
              id="notification"
              className="flex items-center gap-2 font-display text-2xl font-bold text-[#129199]"
            >
              <Briefcase className="h-6 w-6 text-[#f5c518]" /> EMPLOYMENT NOTIFICATION
            </h2>
            <p>
              Established in 2010, ATME College of Engineering is proud to be recognized as a
              leading institution in the field of engineering education with markable milestones,
              including accreditation from NBA, NAAC A+ grade, QS-iGuage Gold Ranking, and receiving
              grants to the tune of Rs.300 lakhs from various funding agencies.
            </p>
            <p>
              We are now seeking exceptional faculty members in the following Programs to join our
              prestigious institution and be a part of our success story.
            </p>
            <p>
              If you are an accomplished academician who is passionate about teaching, research, and
              innovation, and eager to be a part of a vibrant academic community, ATME College of
              Engineering is the place for you!
            </p>
            <p>
              To apply, please submit your CV along with a cover letter highlighting your
              qualifications and accomplishments to{" "}
              <a
                href={`mailto:${CAREERS_EMAIL}`}
                className="whitespace-nowrap font-bold text-[#129199] underline underline-offset-2"
              >
                {CAREERS_EMAIL}
              </a>
              . Join us in shaping the future of engineering education and research at ATME College
              of Engineering!
            </p>
            <div className="flex flex-wrap gap-3 pt-2">
              <a
                href={`mailto:${CAREERS_EMAIL}`}
                className="inline-flex items-center gap-2 rounded-lg bg-primary px-5 py-2.5 font-semibold text-primary-foreground transition-opacity hover:opacity-90"
              >
                <Mail className="h-4 w-4" /> Send us your Resume
              </a>
              <a
                href="#openings"
                className="inline-flex items-center gap-2 rounded-lg border border-primary px-5 py-2.5 font-semibold text-primary transition-colors hover:bg-primary/10"
              >
                View Openings
              </a>
            </div>
          </div>

          <div className="self-start rounded-2xl bg-[#0b5a60] p-6 text-white shadow-card sm:p-8">
            <h2 className="flex items-center gap-2 font-display text-xl font-bold">
              <GraduationCap className="h-6 w-6 text-[#f5c518]" /> Why ATMECE ?
            </h2>
            <ul className="mt-5 space-y-4">
              {WHY_ATMECE.map(({ icon: Icon, text }) => (
                <li key={text} className="flex items-center gap-3">
                  <span className="grid h-9 w-9 shrink-0 place-items-center rounded-lg bg-white/10">
                    <Icon className="h-5 w-5 text-[#f5c518]" />
                  </span>
                  {text}
                </li>
              ))}
            </ul>
          </div>
        </section>

        <JobOpenings jobs={jobs} />
        <HowToApply />
      </div>
    </Layout>
  );
}
