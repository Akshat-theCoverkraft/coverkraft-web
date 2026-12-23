import React from "react";
import { Helmet } from "react-helmet-async";
import { BadgeCheck, Clock3, Headphones, ShieldCheck, UsersRound } from "lucide-react";
import Navbar from "../component/Navbar";
import Footer from "../Landing/component/Footer";
import "./BookACall.css";

const points = [
  { icon: ShieldCheck, title: "Clear, practical guidance", text: "Understand cover, exclusions and the details that matter before you decide." },
  { icon: UsersRound, title: "Advice for your situation", text: "Talk through health, motor, life, travel or business insurance with an expert." },
  { icon: Clock3, title: "A conversation on your time", text: "Choose an available time slot that works around your day." },
];

const leaders = [
  { name: "Vivek Lalan", role: "Founder and Principal Officer", image: "/images/leadership/VK.jpeg", experience: "20+ years", expertise: "Banking, insurance strategy & technology", companies: "ICICI Bank · HDFC ERGO · Bajaj Allianz" },
  { name: "Mr. Prasad B. Kulkarni", role: "Executive Director", image: "/images/leadership/PK.jpeg", experience: "22+ years", expertise: "Claims, underwriting & crop insurance", companies: "Generali Central GIC · HDFC ERGO · ICICI Lombard" },
  { name: "Satyendra Mishra", role: "Founder", image: "/images/leadership/U.jpeg", experience: "18+ years", expertise: "Sales, claims & government relations", companies: "ICICI Lombard · HDFC ERGO · Future Generali" },
  { name: "Umesh Soni", role: "Founder", image: "/images/leadership/SM.jpeg", experience: "18+ years", expertise: "Rural insurance, marketing & compliance", companies: "HDFC ERGO GIC · ICICI Lombard · Eicher Tractors" },
];

export default function BookACall() {
  return <div className="book-call-page">
    <Helmet><title>Book a Quick Call | CoverKraft</title><meta name="description" content="Learn how CoverKraft insurance experts can help you make confident choices." /></Helmet>
    <Navbar />
    <main>
      <section className="book-call-hero">
        <div className="book-call-orb book-call-orb-one" /><div className="book-call-orb book-call-orb-two" />
        <div className="book-call-hero-inner">
          <p className="book-call-kicker"><Headphones size={16} /> COVERKRAFT EXPERT DESK</p>
          <h1>Insurance feels simpler when you can talk it through.</h1>
          <p className="book-call-intro">CoverKraft Insurance Brokers helps people make confident insurance choices, keep policies organised in one secure Policy Vault, and stay prepared with timely renewal reminders.</p>
          <div className="book-call-trust"><span><strong>15 min</strong> focused consultation</span><span><strong>Free</strong> with no obligation</span><span><strong>Private</strong> and secure</span></div>
        </div>
      </section>

      <section className="book-call-about">
        <div className="book-call-about-heading"><p>ABOUT COVERKRAFT</p><h2>Insurance support built around people, not paperwork.</h2></div>
        <div className="book-call-about-copy"><p>We believe choosing insurance should feel clear and personal. Our team helps you compare options, understand your policy, and make a decision that fits your needs.</p><p>Whether you are insuring yourself, your family or something you have worked hard for, our experts are here to make the next step easier.</p></div>
      </section>

      <section className="book-call-reasons"><p className="book-call-section-label">WHAT EXPERT GUIDANCE CAN HELP WITH</p><div className="book-call-reason-grid">{points.map(({ icon: Icon, title, text }) => <article key={title}><span><Icon size={25} /></span><h3>{title}</h3><p>{text}</p></article>)}</div></section>

      <section className="book-call-leadership">
        <div className="book-call-leadership-heading"><p className="book-call-section-label">OUR LEADERSHIP</p><h2>Experience that shapes better insurance decisions.</h2><p>Meet the leaders guiding CoverKraft with decades of experience across insurance, banking, operations and technology.</p></div>
        <div className="book-call-leader-grid">{leaders.map((leader) => <article className="book-call-leader-card" key={leader.name}><img src={leader.image} alt={leader.name} /><div className="book-call-leader-copy"><span className="book-call-certified"><BadgeCheck size={16} /> CoverKraft leadership standard</span><h3>{leader.name}</h3><p>{leader.role}</p><dl className="book-call-leader-facts"><div><dt>Experience</dt><dd>{leader.experience}</dd></div><div><dt>Expertise</dt><dd>{leader.expertise}</dd></div></dl><small>{leader.companies}</small></div></article>)}</div>
      </section>
    </main>
    <Footer />
  </div>;
}
