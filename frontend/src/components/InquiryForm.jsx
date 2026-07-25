import { useState } from "react";
import { Send } from "lucide-react";
import { api } from "../api/client";
export default function InquiryForm({ defaultType = "general" }) {
  const [type, setType] = useState(defaultType);
  const [status, setStatus] = useState("");
  const [statusType, setStatusType] = useState("success");
  const [isSubmitting, setIsSubmitting] = useState(false);
  async function submit(event) {
    event.preventDefault();
    if (isSubmitting) return;
    const formEl = event.currentTarget;
    setIsSubmitting(true);
    try {
      const data = Object.fromEntries(new FormData(formEl));
      await api.post("/public/inquiries", data);
      formEl.reset();
      setType(defaultType);
      setStatusType("success");
      setStatus("Inquiry sent. We will contact you shortly.");
    } catch (error) {
      setStatusType("error");
      setStatus(error.message || "Unable to send inquiry. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  }
  return (
    <form onSubmit={submit} className="mt-7 space-y-4 border border-[#dce9e5] bg-white p-6 md:p-7">
      {status && (
        <p
          className={`border-l-2 p-3 text-sm font-semibold ${statusType === "success" ? "border-leaf bg-mint text-leaf" : "border-red-400 bg-red-50 text-red-700"}`}
        >
          {status}
        </p>
      )}
      <div>
        <label className="label">Inquiry type</label>
        <select
          name="type"
          value={type}
          onChange={(event) => setType(event.target.value)}
          className="field mt-1"
          disabled={isSubmitting}
        >
          <option value="general">General</option>
          <option value="distributor">Become a Distributor</option>
          <option value="doctor">Doctor Inquiry</option>
        </select>
      </div>
      <div className="grid gap-4 md:grid-cols-2">
        <input className="field" name="name" placeholder="Name" required disabled={isSubmitting} />
        <input
          className="field"
          name="phone"
          placeholder="Phone"
          required
          disabled={isSubmitting}
        />
        <input className="field" name="email" placeholder="Email" disabled={isSubmitting} />
        {type === "distributor" && (
          <input
            className="field"
            name="company"
            placeholder="Company name"
            disabled={isSubmitting}
          />
        )}
        {type === "distributor" && (
          <input className="field" name="city" placeholder="City" disabled={isSubmitting} />
        )}
        {type === "distributor" && (
          <input className="field" name="state" placeholder="State" disabled={isSubmitting} />
        )}
        {type === "distributor" && (
          <input className="field" name="gst" placeholder="GST number" disabled={isSubmitting} />
        )}
        {type === "doctor" && (
          <input
            className="field"
            name="hospital"
            placeholder="Hospital name"
            disabled={isSubmitting}
          />
        )}
        {type === "doctor" && (
          <input
            className="field"
            name="interestedProduct"
            placeholder="Product of interest"
            disabled={isSubmitting}
          />
        )}
      </div>
      <textarea
        className="field min-h-28"
        name="message"
        placeholder="Message"
        disabled={isSubmitting}
      />
      <button className="btn-primary" type="submit" disabled={isSubmitting}>
        <Send size={17} /> {isSubmitting ? "Submitting..." : "Submit inquiry"}
      </button>
    </form>
  );
}
