import { useRef, useState } from "react";
import { Link } from "react-router-dom";
import {
  ArrowDownRight,
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  ChartPie,
  Download,
  MessagesSquare,
  Search,
  SearchX,
  ShieldCheck,
  Wallet,
  X,
} from "lucide-react";
import { HelpIllustration } from "@/components/HelpIllustration";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { openInstallGuide } from "@/hooks/usePwa";
import "./help-center.css";

const topics = [
  {
    id: "start",
    label: "Getting started",
    description: "Setup, installation and offline use",
    icon: Wallet,
    color: "bg-flux-orange",
  },
  {
    id: "money",
    label: "Budgets & goals",
    description: "Transactions, limits and savings",
    icon: ChartPie,
    color: "bg-[oklch(0.8_0.12_295)]",
  },
  {
    id: "account",
    label: "Account & data",
    description: "Sign-in, privacy and backups",
    icon: ShieldCheck,
    color: "bg-flux-lime",
  },
] as const;

type Topic = (typeof topics)[number];

const faqs: { topic: Topic["id"]; question: string; answer: string; install?: boolean }[] = [
  {
    topic: "start",
    question: "How do I install Samriddhi on my phone or desktop?",
    install: true,
    answer:
      "On iPhone or iPad, open Samriddhi in Safari and choose Share → Add to Home Screen. In Chrome or Edge, look for the install option in the address bar or browser menu.",
  },
  {
    topic: "money",
    question: "How do I record my first transaction?",
    answer:
      "In Transactions, select Add Transaction and choose Expense or Income. Enter the merchant or description and amount, check the date, then select Add Transaction to save. You can also choose a category and add notes.",
  },
  {
    topic: "account",
    question: "How do I back up my financial records?",
    answer:
      "Open Profile Settings → Export Data → Download My Data. Save the Excel (.xlsx) backup somewhere safe. It includes transactions, budgets, categories, savings goals and recurring expenses for the current workspace.",
  },
  {
    topic: "money",
    question: "How do I set a spending limit?",
    answer:
      "Go to Budgets → New Budget. Name the budget, enter the limit and pick a weekly, monthly or yearly period. Choose a category if you want to track one kind of spending, then select Create Budget.",
  },
  {
    topic: "money",
    question: "How can I track progress toward a savings goal?",
    answer:
      "In Savings Goals, select New Goal. Enter a name, a target amount and any money you’ve already saved. Select Create Goal, then use Add Funds to record each new contribution.",
  },
  {
    topic: "start",
    question: "Do I need an account or a bank connection?",
    answer:
      "You can continue as a guest, choose a display name and avatar, and enter records manually. Samriddhi doesn’t connect to your bank. You can edit your name and avatar in Profile Settings.",
  },
  {
    topic: "start",
    question: "Can I use Samriddhi offline?",
    answer:
      "Open the app online first and wait for the offline-ready message. You can then view and record entries in this browser without internet. Signing in and resetting a password require a connection.",
  },
  {
    topic: "account",
    question: "Where is my data stored? Can I use multiple devices?",
    answer:
      "Financial records stay in this browser’s local storage. Firebase handles optional sign-in. Each account and the guest workspace have separate records. You can use Samriddhi on another device, but signing in won’t sync your entries. On a shared device, use separate browser profiles for privacy.",
  },
  {
    topic: "account",
    question: "Can I bring my guest records into my account?",
    answer:
      "Sign in using the same browser and select Import My Data. You can also open Profile Settings and select Import guest data later. This copies new transactions, budgets, savings goals, recurring expenses and categories. Your guest originals stay in this browser. Later edits in one workspace don’t change the other.",
  },
  {
    topic: "account",
    question: "What happens if I clear the browser cache?",
    answer:
      "Cached app files and saved records are separate. Clearing site data or local storage deletes financial records in this browser. Download a backup from each workspace before removing site data.",
  },
  {
    topic: "account",
    question: "How do I reset my password?",
    answer:
      "On the sign-in screen, select Forgot password? Enter your email and choose Send reset link. If you signed up with Google, use Continue with Google instead.",
  },
];

export default function HelpCenter() {
  const [query, setQuery] = useState("");
  const [topic, setTopic] = useState<Topic | null>(null);
  const search = useRef<HTMLInputElement>(null);
  const heading = useRef<HTMLHeadingElement>(null);
  const term = query.trim().toLowerCase();
  const words = term.split(/\s+/);
  const answers = faqs.filter((faq) => {
    if (topic) return faq.topic === topic.id;
    const text = (faq.question + " " + faq.answer).toLowerCase();
    return words.every((word) => text.includes(word));
  });

  function showAnswers() {
    heading.current?.focus({ preventScroll: true });
    heading.current?.scrollIntoView({
      behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches
        ? "instant"
        : "smooth",
      block: "start",
    });
  }

  function reset() {
    setTopic(null);
    setQuery("");
    search.current?.focus();
  }

  return (
    <main className="help-center mx-auto page-height max-w-6xl px-5 pb-12 text-foreground selection:bg-flux-orange/30 sm:px-8 lg:pb-20">
      <nav
        aria-label="Help Center navigation"
        className="flex items-center justify-between gap-3 border-b border-white/10 py-5"
      >
        <Link
          to="/"
          className="flex items-center gap-2 font-display text-lg font-bold tracking-tight sm:text-xl"
        >
          <img src="/logo.png" alt="" className="size-9 object-contain sm:size-10" />
          Samriddhi
        </Link>
        <Link
          to="/"
          className="group inline-flex min-h-11 items-center gap-2 text-sm text-white/75 transition-colors hover:text-flux-orange"
        >
          <ArrowLeft
            size={16}
            className="transition-transform motion-safe:group-hover:-translate-x-1"
          />
          <span>
            Back<span className="hidden sm:inline"> to home</span>
          </span>
        </Link>
      </nav>

      <header className="help-hero relative isolate grid grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)] items-center gap-y-6 py-10 sm:grid-cols-[1.65fr_1fr] sm:gap-x-6 sm:py-12">
        <div className="self-end">
          <p className="mb-4 flex items-center gap-3 text-xs font-semibold uppercase tracking-[.2em] text-flux-orange">
            <span className="h-px w-7 bg-current" />
            Help Center
          </p>
          <h1 className="font-display text-[clamp(2rem,6vw,4.3rem)] font-semibold leading-[1.04] tracking-[-.055em]">
            How can we <span className="text-flux-orange">help?</span>
          </h1>
        </div>
        <HelpIllustration />
        <form
          role="search"
          onSubmit={(event) => {
            event.preventDefault();
            showAnswers();
          }}
          className="col-span-2 flex min-h-14 items-center gap-3 self-start rounded-2xl bg-flux-sand px-3 text-black transition-shadow focus-within:ring-4 focus-within:ring-flux-orange/60 sm:col-span-1 sm:min-h-16 sm:px-4"
        >
          <Search aria-hidden="true" size={21} className="shrink-0" />
          <input
            ref={search}
            aria-label="Search help"
            aria-controls="help-answers"
            type="search"
            value={query}
            onChange={(event) => {
              setQuery(event.target.value);
              setTopic(null);
            }}
            className="min-w-0 flex-1 bg-transparent py-3 text-base outline-none placeholder:text-black/55 [&::-webkit-search-cancel-button]:hidden"
            placeholder="Search help, e.g. backup"
          />
          {query && (
            <button
              type="button"
              aria-label="Clear search"
              onClick={reset}
              className="grid size-11 shrink-0 place-items-center rounded-full transition-colors hover:bg-black/10"
            >
              <X size={18} />
            </button>
          )}
        </form>
      </header>

      {!term && (
        <section aria-labelledby="topics-title">
          <h2 id="topics-title" className="mb-5 font-display text-2xl font-medium tracking-tight">
            Browse by topic
          </h2>
          <div className="grid gap-3 md:grid-cols-3 md:gap-4">
            {topics.map((item) => (
              <button
                key={item.id}
                type="button"
                aria-controls="help-answers"
                aria-pressed={topic?.id === item.id}
                onClick={() => {
                  setTopic(topic?.id === item.id ? null : item);
                  showAnswers();
                }}
                className={`help-topic group grid grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-x-3 rounded-3xl p-4 text-left text-black md:grid-cols-[1fr_auto] md:gap-y-6 md:p-6 ${item.color}`}
              >
                <item.icon
                  className="size-7 transition-transform duration-300 motion-safe:group-hover:-rotate-12 md:size-9"
                  strokeWidth={1.8}
                  aria-hidden="true"
                />
                <span className="md:col-span-2 md:row-start-2">
                  <span className="block font-display text-lg font-semibold tracking-tight md:text-2xl">
                    {item.label}
                  </span>
                  <span className="mt-1 block text-sm text-black/75">{item.description}</span>
                </span>
                <span className="grid size-9 place-items-center rounded-full border border-black/30 transition-colors group-hover:bg-black group-hover:text-white group-aria-pressed:bg-black group-aria-pressed:text-white">
                  <ArrowDownRight
                    size={19}
                    className="transition-transform motion-safe:group-hover:rotate-45"
                    aria-hidden="true"
                  />
                </span>
              </button>
            ))}
          </div>
        </section>
      )}
      <section
        id="help-answers"
        aria-labelledby="answers-title"
        className={`help-reveal grid gap-6 border-t border-white/15 pt-9 lg:grid-cols-[1fr_2fr] lg:gap-12 lg:pt-12 ${term ? "" : "mt-12 lg:mt-16"}`}
      >
        <div>
          <h2
            ref={heading}
            id="answers-title"
            tabIndex={-1}
            className="scroll-mt-8 font-display text-3xl font-medium leading-tight tracking-tight outline-none sm:text-4xl"
          >
            {term ? "Search results" : (topic?.label ?? "Frequently asked questions")}
          </h2>
          <p role="status" className="mt-2 text-sm text-white/60">
            {answers.length} {answers.length === 1 ? "answer" : "answers"}
          </p>
          {(term || topic) && (
            <button
              type="button"
              onClick={reset}
              className="inline-flex min-h-11 items-center gap-2 text-sm text-flux-orange hover:underline"
            >
              <ArrowLeft size={15} />
              All topics
            </button>
          )}
        </div>
        {answers.length ? (
          <Accordion type="single" collapsible key={topic?.id ?? term}>
            {answers.map(({ question, answer, install }) => (
              <AccordionItem key={question} value={question} className="border-white/15">
                <AccordionTrigger className="gap-5 py-5 text-base leading-snug transition-colors hover:text-flux-orange hover:no-underline data-[state=open]:text-flux-orange sm:text-lg">
                  {question}
                </AccordionTrigger>
                <AccordionContent className="max-w-prose pb-6 text-base leading-relaxed text-white/70">
                  {answer}
                  {install && (
                    <button
                      type="button"
                      onClick={openInstallGuide}
                      className="mt-2 flex min-h-11 items-center gap-2 font-medium text-flux-orange hover:underline"
                    >
                      <Download size={16} aria-hidden="true" /> Open install guide
                    </button>
                  )}
                </AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
        ) : (
          <div className="flex items-start gap-4 rounded-2xl border border-dashed border-white/20 p-6">
            <SearchX className="shrink-0 text-flux-orange" aria-hidden="true" />
            <div>
              <h3 className="text-lg font-semibold">No matching questions</h3>
              <p className="mt-1 text-white/70">Try a shorter search like “budget” or “install”.</p>
            </div>
          </div>
        )}
      </section>
      <footer className="help-reveal mt-14 grid gap-4 md:grid-cols-[1fr_1.4fr]">
        <button
          type="button"
          onClick={openInstallGuide}
          className="group flex items-center justify-between gap-4 rounded-3xl border border-white/20 bg-white/5 p-6 text-left transition-colors hover:border-flux-lime/70"
        >
          <span>
            <Download
              aria-hidden="true"
              className="mb-5 text-flux-lime transition-transform motion-safe:group-hover:translate-y-1"
            />
            <span className="block font-display text-xl font-semibold">Open install guide</span>
            <span className="mt-1 block text-sm text-white/70">Add Samriddhi to your device.</span>
          </span>
          <ArrowRight
            aria-hidden="true"
            className="shrink-0 transition-transform motion-safe:group-hover:translate-x-1"
          />
        </button>
        <Link
          to="/contact-us"
          className="group flex flex-wrap items-center justify-between gap-5 rounded-3xl bg-flux-sand p-6 text-black sm:p-8"
        >
          <div>
            <MessagesSquare
              aria-hidden="true"
              className="mb-5 transition-transform motion-safe:group-hover:-rotate-12"
            />
            <h2 className="font-display text-2xl font-semibold tracking-tight">Still need help?</h2>
          </div>
          <span className="inline-flex min-h-12 items-center gap-2 rounded-full bg-black px-5 text-sm font-medium text-white transition-colors group-hover:bg-flux-orange group-hover:text-black">
            Contact support
            <ArrowUpRight
              size={17}
              className="transition-transform motion-safe:group-hover:rotate-45"
            />
          </span>
        </Link>
      </footer>
    </main>
  );
}
