import { useState } from "react";
import { Send } from "lucide-react";
import { api } from "../api/client";

export default function InquiryForm({ defaultType = "general" }) {
  const [type, setType] = useState(defaultType);
  const [status, setStatus] = useState("");

  async function submit(event) {
    event.preventDefault();
    try {
      const data = Object.fromEntries(new FormData(event.currentTarget));
      await api.post("/public/inquiries", data);
      event.currentTarget.reset();
      setType(defaultType);
      setStatus("Inquiry sent. We will contact you shortly.");
    } catch (error) { setStatus(error.message || "Unable to send inquiry. Please try again."); }
  }

  return (
    <form onSubmit={submit} className="mt-7 space-y-4 border border-[#dce9e5] bg-white p-6 md:p-7">
      <div>
        <label className="label">Inquiry type</label>
        <select name="type" value={type} onChange={(event) => setType(event.target.value)} className="field mt-1">
          <option value="general">General</option>
          <option value="distributor">Become a Distributor</option>
          <option value="doctor">Doctor Inquiry</option>
        </select>
      </div>
      <div className="grid gap-4 md:grid-cols-2">
        <input className="field" name="name" placeholder="Name" required />
        <input className="field" name="phone" placeholder="Phone" required />
        <input className="field" name="email" placeholder="Email" />
        {type === "distributor" && <input className="field" name="company" placeholder="Company name" />}
        {type === "distributor" && <input className="field" name="city" placeholder="City" />}
        {type === "distributor" && <input className="field" name="state" placeholder="State" />}
        {type === "distributor" && <input className="field" name="gst" placeholder="GST number" />}
        {type === "doctor" && <input className="field" name="hospital" placeholder="Hospital name" />}
        {type === "doctor" && <input className="field" name="interestedProduct" placeholder="Product of interest" />}
      </div>
      <textarea className="field min-h-28" name="message" placeholder="Message" />
      <button className="btn-primary" type="submit"><Send size={17} /> Submit inquiry</button>
      {status && <p className="text-sm font-medium text-leaf">{status}</p>}
    </form>
  );
}
