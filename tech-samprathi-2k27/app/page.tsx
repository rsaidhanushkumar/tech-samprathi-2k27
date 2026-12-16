'use client';

import { FormEvent, useState } from "react";
import { createClient } from "@supabase/supabase-js";

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

export default function Home() {
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const [registrationId, setRegistrationId] = useState("");

  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setMessage("");
    const form = e.currentTarget;
    const data = new FormData(form);
    const required = ["leader_name", "leader_email", "leader_phone", "college_name", "paper_title", "utr"];
    for (const key of required) {
      if (!String(data.get(key) || "").trim()) {
        setMessage("Please fill in all required fields.");
        return;
      }
    }
    const file = data.get("payment_screenshot") as File;
    if (!file || !file.size) {
      setMessage("Please attach your payment screenshot.");
      return;
    }
    if (!supabaseUrl || !supabaseKey) {
      setMessage("Website setup is incomplete. Please configure the Supabase environment variables in Vercel.");
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      setMessage("Screenshot must be 5 MB or smaller.");
      return;
    }
    setBusy(true);
    try {
      const supabase = createClient(supabaseUrl, supabaseKey);
      const { data: row, error } = await supabase.from("registrations").insert({
        leader_name: String(data.get("leader_name")).trim(),
        leader_email: String(data.get("leader_email")).trim(),
        leader_phone: String(data.get("leader_phone")).trim(),
        college_name: String(data.get("college_name")).trim(),
        paper_title: String(data.get("paper_title")).trim(),
        member2_name: String(data.get("member2_name") || "").trim() || null,
        member2_email: String(data.get("member2_email") || "").trim() || null,
        member2_phone: String(data.get("member2_phone") || "").trim() || null,
        utr: String(data.get("utr")).trim(),
        payment_confirmation: true
      }).select("registration_id").single();
      if (error) throw error;
      const path = `${row.registration_id}/${Date.now()}-${file.name.replace(/[^a-zA-Z0-9._-]/g, "_")}`;
      const { error: uploadError } = await supabase.storage.from("payment-screenshots").upload(path, file, { contentType: file.type, upsert: false });
      if (uploadError) throw uploadError;
      const { error: updateError } = await supabase.from("registrations").update({ payment_screenshot_path: path }).eq("registration_id", row.registration_id);
      if (updateError) throw updateError;
      setRegistrationId(row.registration_id);
      setMessage("Registration submitted. Keep your registration ID safe; payment verification is pending.");
      form.reset();
    } catch (err: any) {
      setMessage(err?.message || "Something went wrong. Please try again.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <main>
      <nav className="nav wrap"><a className="brand" href="#"><span className="brand-mark">TS</span><span>TECH SAMPRATHI <small>2K27 · NNRG</small></span></a><a className="nav-link" href="#register">Register <span>↗</span></a></nav>
      <section className="hero wrap">
        <div className="eyebrow"><i /> NNRG · SCHOOL OF ENGINEERING · CSE</div>
        <p className="overline">PAPER PRESENTATION · 2027</p>
        <h1>Ideas that shape<br/><em>what comes next.</em></h1>
        <p className="intro">Present your research. Share your perspective. Put your ideas in front of a panel of experts at TECH SAMPRATHI 2K27.</p>
        <div className="hero-actions"><a className="primary" href="#register">Register your paper <span>↗</span></a><a className="text-link" href="#details">Explore event details ↓</a></div>
        <div className="hero-meta"><div><strong>29</strong><span>JANUARY 2027</span></div><div><strong>08<span className="small-plus">+ 02</span></strong><span>MIN PRESENTATION + Q&amp;A</span></div><div><strong>₹400</strong><span>PER TEAM · UP TO 2 MEMBERS</span></div></div>
        <div className="orb orb-one"/><div className="orb orb-two"/>
      </section>
      <section className="details wrap" id="details">
        <div className="section-head"><p className="overline">THE EVENT</p><h2>Make your research<br/><em>count.</em></h2></div>
        <div className="detail-grid">
          <article><span className="num">01 / FORMAT</span><h3>8 + 2 minutes</h3><p>Eight minutes to present, followed by a two-minute question-and-answer session.</p></article>
          <article><span className="num">02 / ELIGIBILITY</span><h3>Up to 2 authors</h3><p>Teams may include participants from different colleges. Papers must relate to CSE.</p></article>
          <article><span className="num">03 / SUBMISSION</span><h3>IEEE format</h3><p>Submit your abstract and full paper in .docx format. Maximum 250-word abstract and 15-page paper.</p></article>
          <article><span className="num">04 / VENUE</span><h3>NNRG Seminar Hall</h3><p>Nalla Narasimha Reddy Education Society’s Group of Institutions – Integrated Campus.</p></article>
        </div>
      </section>
      <section className="timeline">
        <div className="wrap timeline-inner"><div><p className="overline">IMPORTANT DATES</p><h2>Keep the<br/><em>momentum.</em></h2></div><div className="dates"><div><span>18 JAN 2027</span><strong>Full paper submission</strong></div><div><span>22 JAN 2027</span><strong>Registration payment deadline</strong></div><div><span>29 JAN 2027</span><strong>Presentation file &amp; event day</strong></div></div></div>
      </section>
      <section className="register wrap" id="register">
        <div className="register-copy"><p className="overline">TAKE THE NEXT STEP</p><h2>Bring your<br/><em>idea to life.</em></h2><p>Complete the form and upload your payment screenshot. Your registration will remain pending until the team verifies your payment.</p>
          <div className="fee"><span>TEAM REGISTRATION</span><strong>₹400</strong><small>For up to two participants</small></div>
          <div className="contact"><span>SUBMISSION &amp; QUERIES</span><a href="mailto:nnrgcsepaperpresentations@gmail.com">nnrgcsepaperpresentations@gmail.com</a></div>
        </div>
        <form className="form-card" onSubmit={submit}>
          <div className="form-title"><span>01 — REGISTRATION</span><h3>Team details</h3></div>
          <label>Team leader name *<input name="leader_name" required placeholder="Full name"/></label>
          <div className="two"><label>Email address *<input type="email" name="leader_email" required placeholder="you@example.com"/></label><label>Mobile number *<input name="leader_phone" required placeholder="10-digit number"/></label></div>
          <label>College / Institution *<input name="college_name" required placeholder="Your college name"/></label>
          <label>Paper title *<input name="paper_title" required placeholder="Title of your research paper"/></label>
          <div className="form-title second"><span>02 — OPTIONAL TEAM MEMBER</span><h3>Co-author details</h3></div>
          <label>Second participant name<input name="member2_name" placeholder="Full name (optional)"/></label>
          <div className="two"><label>Co-author email<input type="email" name="member2_email" placeholder="Email (optional)"/></label><label>Co-author mobile<input name="member2_phone" placeholder="Mobile (optional)"/></label></div>
          <div className="form-title second"><span>03 — PAYMENT</span><h3>Payment confirmation</h3></div>
          <div className="payment-note"><strong>UPI payment</strong><p>Pay ₹400 to the event account using the official QR shared by the organizers. Enter your UPI transaction reference below.</p><span>UPI ID: 6281345910@ptsbi</span></div>
          <label>UPI transaction ID / UTR *<input name="utr" required placeholder="Enter transaction reference"/></label>
          <label className="upload">Payment screenshot *<input type="file" name="payment_screenshot" accept="image/*,.pdf" required/><small>PNG, JPG or PDF · Maximum 5 MB</small></label>
          <label className="check"><input type="checkbox" required/> I confirm the details are accurate and understand that registration is subject to payment verification.</label>
          <button className="submit" type="submit" disabled={busy}>{busy ? "Submitting…" : "Submit registration"} <span>↗</span></button>
          {message && <p className="feedback" role="status">{message} {registrationId && <b>Registration ID: {registrationId}</b>}</p>}
          <p className="privacy">Your information is used only for event registration and coordination.</p>
        </form>
      </section>
      <footer className="footer"><div className="wrap footer-inner"><div><b>TECH SAMPRATHI <span>2K27</span></b><p>Nalla Narasimha Reddy Education Society’s Group of Institutions – Integrated Campus<br/>School of Engineering · Department of CSE</p></div><div className="footer-right">29 JANUARY 2027<br/>NNRG COLLEGE SEMINAR HALL</div></div></footer>
    </main>
  );
}
