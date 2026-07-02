import { useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useSelector } from "react-redux";
import api from "@/Config/Api";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import {
  Search,
  Mail,
  Clock,
  ChevronDown,
  CheckCircle2,
  Wallet,
  ShieldCheck,
  KeyRound,
  User,
  LineChart,
  ArrowLeft,
} from "lucide-react";

const CATEGORIES = [
  { key: "all", label: "All" },
  { key: "wallet", label: "Wallet & Payments", icon: Wallet },
  { key: "kyc", label: "KYC & Verification", icon: ShieldCheck },
  { key: "orders", label: "Orders & Trading", icon: LineChart },
  { key: "security", label: "Security", icon: KeyRound },
  { key: "account", label: "Account", icon: User },
];

const FAQS = [
  {
    category: "wallet",
    q: "How long does a deposit take to reflect in my wallet?",
    a: "Most deposits reflect within a few minutes of payment confirmation. If it's been longer than 30 minutes, check your transaction history before contacting support — the transaction ID there speeds things up.",
  },
  {
    category: "wallet",
    q: "Why did my withdrawal fail?",
    a: "Withdrawals usually fail due to insufficient balance after pending orders are accounted for or incorrect account details. Double check your wallet balance and destination details, then retry.",
  },
  {
    category: "kyc",
    q: "What counts as a verified account?",
    a: "Your account is marked verified once your PAN number and full profile details (address, date of birth, mobile, country) are filled in under your profile.",
  },
  {
    category: "kyc",
    q: "Why do I need to complete KYC?",
    a: "KYC verification is required to enable withdrawals and higher trading limits and helps keep the platform secure for everyone.",
  },
  {
    category: "orders",
    q: "Why wasn't my order executed at the price I saw?",
    a: "Crypto prices move continuously and there can be a small gap between when you view a price and when your order executes. This is normal market behavior, not a platform error.",
  },
  {
    category: "security",
    q: "How do I enable two-factor authentication?",
    a: "Go to your Profile page and turn on 2-Step Verification. You'll be able to receive OTPs by email or mobile for extra login security.",
  },
  {
    category: "security",
    q: "I think someone accessed my account without permission.",
    a: "Change your password immediately from the account menu, then enable two-factor authentication. If you're still concerned, message us below and we'll help you lock things down.",
  },
  {
    category: "account",
    q: "Can I recover my account after deleting it?",
    a: "Yes — for 10 days after requesting deletion, simply logging back in restores your account fully. After 10 days, deletion is permanent.",
  },
  {
    category: "account",
    q: "How do I change my registered email?",
    a: "Email changes currently require verification through support to prevent account takeover — send us a message below with your request.",
  },
];

const FaqItem = ({ faq }) => {
  const [open, setOpen] = useState(false);
  return (
    <div className="border-b last:border-b-0">
      <button
        onClick={() => setOpen((prev) => !prev)}
        className="w-full flex items-center justify-between gap-4 py-4 text-left"
      >
        <span className="text-sm font-medium">{faq.q}</span>
        <ChevronDown
          className={`h-4 w-4 shrink-0 text-muted-foreground transition-transform duration-200 ${
            open ? "rotate-180" : ""
          }`}
        />
      </button>
      <div
        className={`overflow-hidden transition-all duration-200 ${
          open ? "max-h-40 pb-4" : "max-h-0"
        }`}
      >
        <p className="text-sm text-muted-foreground leading-relaxed">{faq.a}</p>
      </div>
    </div>
  );
};

const Help = () => {
  const { auth } = useSelector((store) => store);
  const navigate = useNavigate();
  const [activeCategory, setActiveCategory] = useState("all");
  const [search, setSearch] = useState("");

  const [name, setName] = useState(auth.user?.fullName || "");
  const [email, setEmail] = useState(auth.user?.email || "");
  const [subject, setSubject] = useState("");
  const [message, setMessage] = useState("");
  const [sending, setSending] = useState(false);
  const [sent, setSent] = useState(false);

  const filteredFaqs = useMemo(() => {
    return FAQS.filter((faq) => {
      const matchesCategory =
        activeCategory === "all" || faq.category === activeCategory;
      const matchesSearch =
        search.trim() === "" ||
        faq.q.toLowerCase().includes(search.toLowerCase()) ||
        faq.a.toLowerCase().includes(search.toLowerCase());
      return matchesCategory && matchesSearch;
    });
  }, [activeCategory, search]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!name || !email || !subject || !message) {
      toast.error("Please fill in every field before sending.");
      return;
    }
    setSending(true);
    try {
      await api.post("/api/contact", { name, email, subject, message });
      setSent(true);
      setSubject("");
      setMessage("");
    } catch (error) {
      toast.error("Could not send your message. Please try again.");
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="p-4 sm:p-5 mt-5">
      <Button variant="outline" size="icon" onClick={() => navigate(-1)}>
        <ArrowLeft className="h-4 w-4" />
      </Button>

      <div className="max-w-5xl mx-auto px-2 sm:px-4 py-6 sm:py-10">
        {/* Hero */}
        <div className="mb-10">
          <p className="text-xs uppercase tracking-widest text-muted-foreground mb-3">
            Support desk
          </p>
          <h1 className="text-2xl sm:text-3xl md:text-4xl font-bold tracking-tight mb-3">
            <span className="bg-gradient-to-r from-primary to-blue-400 bg-clip-text text-transparent">
              How can we help?
            </span>
          </h1>
          <div className="flex flex-wrap items-center gap-4 text-sm text-muted-foreground">
            <span className="inline-flex items-center gap-2">
              <span className="relative flex h-2.5 w-2.5">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-500 opacity-60" />
                <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-green-500" />
              </span>
              Support online
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Clock className="h-3.5 w-3.5" />
              Typical reply within 24 hours
            </span>
          </div>
        </div>

        {/* Search */}
        <div className="relative mb-5">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search for an answer..."
            className="pl-9 py-5"
          />
        </div>

        {/* Category chips */}
        <div className="flex flex-wrap gap-2 mb-8">
          {CATEGORIES.map((cat) => (
            <button
              key={cat.key}
              onClick={() => setActiveCategory(cat.key)}
              className={`flex items-center gap-1.5 text-xs px-3 py-1.5 rounded-full border transition-colors ${
                activeCategory === cat.key
                  ? "bg-primary text-primary-foreground border-primary"
                  : "border-border text-muted-foreground hover:bg-accent"
              }`}
            >
              {cat.icon && <cat.icon className="h-3 w-3" />}
              {cat.label}
            </button>
          ))}
        </div>

        {/* FAQ list */}
        <div className="border rounded-xl px-5 mb-12">
          {filteredFaqs.length > 0 ? (
            filteredFaqs.map((faq, i) => <FaqItem key={i} faq={faq} />)
          ) : (
            <p className="py-8 text-sm text-muted-foreground text-center">
              No results for that search. Try a different term or message us
              below.
            </p>
          )}
        </div>

        {/* Contact section */}
        <div className="grid md:grid-cols-[1fr_1.2fr] gap-10">
          <div>
            <h2 className="text-lg font-semibold mb-3">Still stuck?</h2>
            <p className="text-sm text-muted-foreground leading-relaxed mb-6">
              Send us a message and our team will get back to you directly at
              the email address you provide.
            </p>
            <div className="flex items-center gap-2 text-sm">
              <Mail className="h-4 w-4 text-muted-foreground" />
              <span className="text-muted-foreground">
                support@stockpilot.com
              </span>
            </div>

            <div className="flex items-center gap-2 text-sm mt-2">
              <Mail className="h-4 w-4 text-muted-foreground" />
              <span className="text-muted-foreground">
                kaushikambaliya2004.com
              </span>
            </div>
          </div>

          <div className="border rounded-xl p-6">
            {sent ? (
              <div className="flex flex-col items-center justify-center text-center py-8">
                <CheckCircle2 className="h-10 w-10 text-green-500 mb-4" />
                <p className="font-medium mb-1">Message sent</p>
                <p className="text-sm text-muted-foreground mb-4">
                  We'll get back to you within 24 hours.
                </p>
                <Button variant="outline" onClick={() => setSent(false)}>
                  Send another message
                </Button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <Input
                    placeholder="Your name"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                  />
                  <Input
                    type="email"
                    placeholder="Your email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                  />
                </div>
                <Input
                  placeholder="Subject"
                  value={subject}
                  onChange={(e) => setSubject(e.target.value)}
                />
                <Textarea
                  placeholder="Describe your issue..."
                  rows={5}
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                />
                <Button
                  type="submit"
                  className="w-full py-5"
                  disabled={sending}
                >
                  {sending ? "Sending..." : "Send message"}
                </Button>
              </form>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Help;