import React, { useEffect, useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { CalendarDays, CheckCircle2, Clock3, Headphones, LoaderCircle, MessageCircle, Sparkles, UserRound, X } from "lucide-react";
import { useNavigate } from "react-router-dom";
import CoverKraftLogo from "../../Images/CKbig.png";
import { callBookingApi } from "../../ServiceModule/callBookingApi";
import { formatAppointmentDate, formatAppointmentTime, isFutureAppointment } from "../../utils/dateUtils";
import "./CSS/callBookingWidget.css";
import "./CSS/callBookingPosition.css";

export default function CallBookingWidget({ showFloatingButton = true, embedded = false }) {
  const navigate = useNavigate();
  const [open, setOpen] = useState(embedded);
  const [products, setProducts] = useState([]);
  const [languages, setLanguages] = useState([]);
  const [experts, setExperts] = useState([]);
  const [slots, setSlots] = useState([]);
  const [productId, setProductId] = useState("");
  const [languageId, setLanguageId] = useState("");
  const [offeringId, setOfferingId] = useState("");
  const [slot, setSlot] = useState(null);
  const [loading, setLoading] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(null);
  const [details, setDetails] = useState({ customerName: "", customerEmail: "", customerPhone: "", notes: "" });

  const isLoggedIn = () => sessionStorage.getItem("isLoggedIn") === "true";
  const openBooking = () => {
    if (embedded) {
      setDetails((current) => ({
        ...current,
        customerName: current.customerName || sessionStorage.getItem("userName") || "",
        customerEmail: current.customerEmail || sessionStorage.getItem("userEmail") || "",
      }));
      setOpen(true);
      return;
    }
    if (!isLoggedIn()) {
      sessionStorage.setItem("openCallBookingAfterLogin", "true");
      navigate("/login", { state: { from: window.location.pathname } });
      return;
    }
    setDetails((current) => ({
      ...current,
      customerName: current.customerName || sessionStorage.getItem("userName") || "",
      customerEmail: current.customerEmail || sessionStorage.getItem("userEmail") || "",
    }));
    setOpen(true);
  };

  useEffect(() => {
    if (sessionStorage.getItem("openCallBookingAfterLogin") === "true" && isLoggedIn()) {
      sessionStorage.removeItem("openCallBookingAfterLogin");
      openBooking();
    }
  // This runs once after the normal post-login return to the home page.
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    const handleOpen = () => openBooking();
    window.addEventListener("coverkraft:open-call-booking", handleOpen);
    return () => window.removeEventListener("coverkraft:open-call-booking", handleOpen);
  // `openBooking` intentionally reads the current session state when requested.
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Keep the document in place while the drawer scrolls. `overflow: hidden`
  // alone is not reliable on mobile Safari and can also let scroll gestures
  // escape from the panel to the page underneath.
  useEffect(() => {
    if (!open || embedded) return undefined;

    const { body, documentElement } = document;
    const scrollX = window.scrollX;
    const scrollY = window.scrollY;
    const previousBodyStyle = body.getAttribute("style");
    const previousHtmlOverflow = documentElement.style.overflow;
    const scrollbarWidth = window.innerWidth - documentElement.clientWidth;

    body.style.position = "fixed";
    body.style.top = `-${scrollY}px`;
    body.style.left = `-${scrollX}px`;
    body.style.right = "0";
    body.style.width = "100%";
    body.style.overflow = "hidden";
    if (scrollbarWidth > 0) body.style.paddingRight = `${scrollbarWidth}px`;
    documentElement.style.overflow = "hidden";

    return () => {
      if (previousBodyStyle === null) body.removeAttribute("style");
      else body.setAttribute("style", previousBodyStyle);
      documentElement.style.overflow = previousHtmlOverflow;
      window.scrollTo(scrollX, scrollY);
    };
  }, [open, embedded]);

  useEffect(() => {
    if (!open || products.length) return;
    setLoading("products");
    callBookingApi.getProducts().then(setProducts).catch((e) => setError(e.message)).finally(() => setLoading(""));
  }, [open, products.length]);

  useEffect(() => {
    if (!productId) return;
    setLanguageId(""); setOfferingId(""); setExperts([]); setSlots([]); setSlot(null); setError("");
    setLoading("languages");
    callBookingApi.getLanguages(productId).then(setLanguages).catch((e) => setError(e.message)).finally(() => setLoading(""));
  }, [productId]);

  useEffect(() => {
    if (!productId || !languageId) return;
    setOfferingId(""); setSlots([]); setSlot(null); setError("");
    setLoading("experts");
    callBookingApi.getExperts(productId, languageId).then(setExperts).catch((e) => setError(e.message)).finally(() => setLoading(""));
  }, [productId, languageId]);

  useEffect(() => {
    if (!productId || !languageId) return;
    setSlots([]); setSlot(null); setError("");
    setLoading("slots");
    const request = offeringId ? callBookingApi.getSlots(offeringId) : callBookingApi.getAvailability(productId, languageId);
    request.then((data) => setSlots(data || [])).catch((e) => setError(e.message)).finally(() => setLoading(""));
  }, [productId, languageId, offeringId]);

  const groupedSlots = useMemo(() => slots.filter((item) => item.active !== false && isFutureAppointment(item.startsAt)).reduce((groups, item) => {
    const key = new Date(item.startsAt).toDateString();
    (groups[key] ||= []).push(item); return groups;
  }, {}), [slots]);

  const close = () => { setOpen(false); setSuccess(null); setError(""); };
  const book = async (event) => {
    event.preventDefault();
    if (!isLoggedIn()) {
      sessionStorage.setItem("openCallBookingAfterLogin", "true");
      navigate("/login", { state: { from: window.location.pathname } });
      return;
    }
    if (!slot) return setError("Please choose a time that works for you.");
    setLoading("booking"); setError("");
    const payload = offeringId
      ? { slotId: slot.id, ...details }
      : { productId, languageId, startsAt: slot.startsAt, endsAt: slot.endsAt, ...details };
    try {
      setSuccess(await callBookingApi.createBooking(payload));
    } catch (e) { setError(e.message); } finally { setLoading(""); }
  };

  return <>
    {showFloatingButton && <button className="call-booking-fab" onClick={openBooking} aria-label="Book a free consultation"><span className="call-booking-fab-icon"><Headphones size={23} /></span><span className="call-booking-fab-copy"><small><Sparkles size={12} /> Free consultation</small><strong>Talk to an expert</strong></span><MessageCircle className="call-booking-fab-arrow" size={18} /></button>}
    <AnimatePresence>{open && <motion.div className={embedded ? "call-booking-embedded" : "call-booking-overlay"} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onMouseDown={embedded ? undefined : close}>
      <motion.aside className={embedded ? "call-booking-panel call-booking-panel-embedded" : "call-booking-panel"} initial={embedded ? { opacity: 0, y: 12 } : { x: 520 }} animate={embedded ? { opacity: 1, y: 0 } : { x: 0 }} exit={embedded ? { opacity: 0, y: 12 } : { x: 520 }} transition={{ type: "spring", damping: 28, stiffness: 260 }} onMouseDown={(e) => e.stopPropagation()} role={embedded ? undefined : "dialog"} aria-modal={embedded ? undefined : "true"} aria-label="Book a consultation">
        <header className="call-booking-header"><div>{!embedded && <img className="call-booking-logo" src={CoverKraftLogo} alt="CoverKraft" />}<span className="call-booking-eyebrow">{embedded ? "SCHEDULE A CALL" : "EXPERT CONSULTATION"}</span><h2>Book a quick call</h2><p>Get clear insurance guidance from our specialists.</p></div>{!embedded && <button onClick={close} aria-label="Close booking form"><X size={22} /></button>}</header>
        {success ? <div className="call-booking-success"><CheckCircle2 size={54} /><h3>Your call is confirmed</h3><p>{success.message || "Your meeting details are on their way to your inbox."}</p>{success.meetingUrl && <a href={success.meetingUrl} target="_blank" rel="noreferrer">Open Google Meet</a>}<button onClick={close}>Done</button></div> : <form className="call-booking-form" onSubmit={book}>
          <div className="call-booking-steps"><span className={productId ? "done" : "active"}>1</span><i /><span className={languageId ? "done" : ""}>2</span><i /><span className={slot ? "done" : ""}>3</span></div>
          <label>What would you like help with?<select value={productId} onChange={(e) => setProductId(e.target.value)} required disabled={loading === "products"}><option value="">Select an insurance type</option>{products.map((item) => <option key={item.id} value={item.id}>{item.name} insurance</option>)}</select></label>
          {productId && <label>Preferred language<select value={languageId} onChange={(e) => setLanguageId(e.target.value)} required disabled={loading === "languages"}><option value="">Select a language</option>{languages.map((item) => <option key={item.id} value={item.id}>{item.name}</option>)}</select></label>}
          {languageId && <><label>Choose an advisor <small>(optional)</small><select value={offeringId} onChange={(e) => setOfferingId(e.target.value)} disabled={loading === "experts"}><option value="">First available advisor</option>{experts.map((item) => <option key={item.id} value={item.id}>{item.expert?.displayName || "Insurance advisor"}</option>)}</select></label>
          <section className="call-booking-slots"><div className="call-booking-section-title"><CalendarDays size={18} /> <span>Select a time</span>{loading === "slots" && <LoaderCircle className="spin" size={17} />}</div>{Object.keys(groupedSlots).length ? Object.entries(groupedSlots).slice(0, 4).map(([day, daySlots]) => <div className="slot-day" key={day}><strong>{formatAppointmentDate(daySlots[0].startsAt)}</strong><div>{daySlots.map((item) => <button type="button" key={item.id || item.startsAt} className={slot?.id === item.id && slot?.startsAt === item.startsAt ? "selected" : ""} onClick={() => setSlot(item)}><Clock3 size={14} />{formatAppointmentTime(item.startsAt)}</button>)}</div></div>) : !loading && <p className="no-slots">No future times are currently available. Please choose another advisor or check back soon.</p>}</section></>}
          {slot && <section className="call-booking-details"><div className="call-booking-section-title"><UserRound size={18} /> Your details</div><div className="call-booking-grid"><input placeholder="Full name" value={details.customerName} onChange={(e) => setDetails({ ...details, customerName: e.target.value })} required /><input type="email" placeholder="Email address" value={details.customerEmail} onChange={(e) => setDetails({ ...details, customerEmail: e.target.value })} required /><input type="tel" placeholder="Phone number" value={details.customerPhone} onChange={(e) => setDetails({ ...details, customerPhone: e.target.value })} required /><input placeholder="Anything we should know? (optional)" value={details.notes} onChange={(e) => setDetails({ ...details, notes: e.target.value })} /></div></section>}
          {error && <p className="call-booking-error">{error}</p>}
          {slot && <button className="call-booking-submit" disabled={loading === "booking"}>{loading === "booking" ? <LoaderCircle className="spin" size={19} /> : <Headphones size={19} />} Confirm free consultation</button>}
        </form>}
      </motion.aside>
    </motion.div>}</AnimatePresence>
  </>;
}
