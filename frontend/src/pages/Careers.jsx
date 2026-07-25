import { useEffect, useState } from "react";
import { Briefcase, MapPin, Upload } from "lucide-react";
import { api } from "../api/client";
import { draftContent } from "../data/draftContent";
import { usePageContent } from "../hooks/usePageContent";
export default function Careers() {
  const [jobs, setJobs] = useState(draftContent.jobs);
  const [loaded, setLoaded] = useState(false);
  const [messages, setMessages] = useState({});
  const copy = usePageContent("careers");
  useEffect(() => {
    api
      .get("/public/jobs")
      .then(setJobs)
      .catch(() => {})
      .finally(() => setLoaded(true));
  }, []);
  async function apply(event, jobId) {
    event.preventDefault();
    const formEl = event.currentTarget;
    try {
      const form = new FormData(formEl);
      form.set("job", jobId);
      await api.post("/public/applications", form);
      formEl.reset();
      setMessages((prev) => ({
        ...prev,
        [jobId]: { type: "success", text: "Application submitted. We will be in touch shortly." }
      }));
    } catch (error) {
      setMessages((prev) => ({
        ...prev,
        [jobId]: {
          type: "error",
          text: error.message || "Unable to submit application. Please try again."
        }
      }));
    }
  }
  return (
    <>
      <section className="page-hero">
        <div className="container-shell">
          <p className="eyebrow">{copy.eyebrow}</p>
          <h1>{copy.heading}</h1>
          <p>{copy.intro}</p>
        </div>
      </section>
      <div className="container-shell py-14">
        {loaded && !jobs.length ? (
          <p className="text-slate-600">There are no open positions right now.</p>
        ) : (
          <div className="grid gap-6">
            {jobs.map((job) => (
              <section
                key={job._id}
                className="grid gap-8 border border-[#dce9e5] bg-white p-6 md:grid-cols-[1fr_360px] md:p-8"
              >
                <div>
                  <Briefcase className="text-gold" />
                  <h2 className="mt-5 text-2xl font-bold text-ink">{job.title}</h2>
                  <div className="mt-3 flex flex-wrap gap-4 text-sm text-slate-600">
                    <span className="flex items-center gap-1.5">
                      <MapPin size={16} className="text-leaf" />
                      {job.location}
                    </span>
                    <span>{job.experience}</span>
                  </div>
                  <p className="mt-5 max-w-xl whitespace-pre-line leading-relaxed text-slate-600">
                    {job.description}
                  </p>
                </div>
                <form
                  onSubmit={(event) => apply(event, job._id)}
                  className="border-t border-[#dce9e5] pt-6 md:border-l md:border-t-0 md:pl-6 md:pt-0"
                >
                  <p className="mb-4 text-sm font-bold text-ink">Apply for this role</p>
                  {messages[job._id] && (
                    <p
                      className={`mb-4 border-l-2 p-3 text-sm font-semibold ${messages[job._id].type === "success" ? "border-leaf bg-mint text-leaf" : "border-red-400 bg-red-50 text-red-700"}`}
                    >
                      {messages[job._id].text}
                    </p>
                  )}
                  <div className="space-y-3">
                    <input className="field" name="name" placeholder="Your name" required />
                    <input className="field" name="phone" placeholder="Phone number" required />
                    <label className="btn-secondary w-full cursor-pointer">
                      <Upload size={17} /> Upload resume
                      <input
                        type="file"
                        name="resume"
                        className="hidden"
                        accept=".pdf,.doc,.docx"
                        required
                      />
                    </label>
                    <button className="btn-primary w-full" type="submit">
                      Submit application
                    </button>
                  </div>
                </form>
              </section>
            ))}
          </div>
        )}
      </div>
    </>
  );
}
