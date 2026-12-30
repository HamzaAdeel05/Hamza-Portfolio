import type { SceneId } from "./journey";

/**
 * Everything the page says about Hamza's work. Facts come from the CV, the
 * projects' own documentation, or Hamza directly. Wording may be improved
 * freely; dates, titles, features and results may not be added without a source.
 */

export const about = {
  heading: "Beyond the Surface.",
  lead: "I'm Hamza Adeel, a full-stack web developer and AI automation engineer in Lahore. I build web applications, AI tools and automation for work that is still slower than it needs to be.",
  paragraphs: [
    "One of my first jobs was data entry: two weeks in 2023, processing records and checking them for mistakes. Three years later I was building software that takes that kind of typing off people's desks.",
    "Between the two came a lot of building. I studied computer science, wrote C++, and then moved to the web. At Maple 54 I spent eight months on both sides of an application, from React and Next.js interfaces to the NestJS APIs behind them. Python and language models came next, first in projects of my own and then in tools made for businesses.",
    "Today I co-run ONEXA, where we build custom software and AI automation, and I look after technology at Momentum International. I'm also finishing a degree in computer science.",
    "I like the point where an idea stops being a description and becomes something a person can click, question and rely on. If you have a slow manual process, a product that needs building, or data nobody can easily use, that's a conversation I'd enjoy.",
  ],
  principlesTitle: "How I work",
  principles: [
    { title: "The process comes first", detail: "Before choosing tools, I look at how the work is done today: who does it, what they type twice and where mistakes creep in." },
    { title: "Exact things stay in code", detail: "Totals, scores and rules are calculated by ordinary code. AI gets the parts that need reading, wording or judgement." },
    { title: "AI has to show its evidence", detail: "I ask models for structured answers, check them before anyone sees them, and prefer a blank field to a confident guess." },
    { title: "People keep the final say", detail: "Records can be corrected and emails can be edited. Nothing important is saved or sent without someone deciding it should be." },
    { title: "One person across the stack", detail: "Interface, API, database and AI are easier to get right when they're designed together, so I work on all four." },
  ],
};

export type Service = {
  scene: SceneId;
  title: string;
  description: string;
  /** The problem it answers, in the client's terms. */
  problem: string;
  /** Short paragraphs behind "How I approach it". */
  approach: string[];
  capabilities: string[];
};

export const services = {
  web: {
    scene: "web",
    title: "Web Development",
    description:
      "Websites and web applications that look considered, respond quickly and make sense on any screen.",
    problem:
      "For most people, your website is the first version of your business they meet. I build company sites, dashboards and complete web apps so that what visitors came for is easy to find, and what you need to change later is easy to change.",
    approach: [
      "I start with what someone needs to do on each page and design outward from there. The interface is built from reusable components, so a new page or feature extends what exists.",
      "The small-screen version is part of the design from the beginning. When data is involved, I build or connect the API too, which keeps the front and back from drifting apart.",
    ],
    capabilities: ["React", "Next.js", "TypeScript", "JavaScript", "Tailwind CSS", "Responsive interfaces", "REST API integration"],
  },
  ai: {
    scene: "ai",
    title: "AI Engineering & Integrations",
    description:
      "AI that does a defined job inside your software: reading documents, answering from your own files, drafting and sorting.",
    problem:
      "A chat window on its own rarely changes how a business works. The value comes when a model is connected to your data and your process, and when you can tell where its answer came from.",
    approach: [
      "First I separate what needs AI from what doesn't. Calculations and rules stay in code. The model reads, summarises or writes, and returns its answer in a structure the software can check.",
      "For questions about your own documents I use retrieval, so answers are drawn from those files and can point back to them. Where a mistake would matter, a person reviews the result.",
    ],
    capabilities: ["Python", "FastAPI", "OpenAI and Gemini APIs", "LangChain", "RAG with FAISS", "AI agents", "Document reading", "Streamlit"],
  },
  automation: {
    scene: "automation",
    title: "Workflow Automation",
    description:
      "The copying, checking, chasing and re-typing in your week, handled by a system that does it the same way every time.",
    problem:
      "Repetitive work costs more than the minutes it takes. It gets postponed, done differently by each person, and forgotten when things are busy. Automating it gives your team that attention back.",
    approach: [
      "I follow one real item, such as a lead, a form or an email, from beginning to end and write down every step it passes through. That usually shows which steps can run alone and which need a person.",
      "Then I connect the tools you already use, with n8n or Python. Anything that reaches the outside world gets safeguards: test runs, limits and an approval step.",
    ],
    capabilities: ["n8n", "Python automation", "AI-assisted lead generation", "Email automation", "CRM workflows", "API integrations", "Data cleaning and validation"],
  },
  software: {
    scene: "software",
    title: "Software Development",
    description:
      "Custom software for the job your team is currently doing with paper, spreadsheets and workarounds.",
    problem:
      "Off-the-shelf tools ask you to work their way. When a process is particular to your business, a smaller system built around it can be quicker to learn, harder to misuse and easier to report from.",
    approach: [
      "I build in working pieces: the main record first, then the screens to add, find and correct it, then reports. You can try each piece and change your mind while changes are still cheap.",
      "Accounts, validation and export are planned from the start, because records are only useful if they're protected, consistent and possible to get out again.",
    ],
    capabilities: ["Full-stack applications", "NestJS and FastAPI", "MongoDB, PostgreSQL and SQLite", "JWT authentication", "Record management", "Excel and Word reports"],
  },
} satisfies Record<string, Service>;

type Passage = { label: string; text: string };

export type Project = {
  id: "visionary" | "insight" | "finwise" | "mediguide" | "cuibex" | "momentum" | "alaya"
    | "netflix" | "blogs" | "maple54" | "face-recognition" | "onegpt";
  title: string;
  category: string;
  /** What it is, in a sentence or two. */
  solution: string;
  /** The story up to the exhibit. */
  before: Passage[];
  /** What it is worth in practice, after the exhibit. */
  value: string;
  /** Opened on request: how it was made, and Hamza's part in it. */
  detail: { title: string; passages: Passage[] };
  built: string;
  capabilities: string[];
  links: { label: string; href: string }[];
};

export const projects: Record<Project["id"], Project> = {
  visionary: {
    id: "visionary",
    title: "ONEXA Visionary",
    category: "Multimodal Intelligent Personal Assistant",
    solution:
      "A desktop assistant you can talk to. It brings real-time voice, conversation, memory of what was said and visual help into one place.",
    before: [
      {
        label: "The gap",
        text: "Most assistants handle one request at a time. They answer, forget, and leave you to connect the voice in one window with the picture or document in another.",
      },
    ],
    value:
      "Speaking is often faster than searching for the right window. Visionary explores what a computer feels like when you can simply ask, follow up, and be shown the answer as well as told it.",
    detail: {
      title: "How it fits together",
      passages: [
        { label: "Approach", text: "Voice, language, memory and visuals are treated as parts of one conversation. What you said a moment ago stays available as context for what you ask next." },
        { label: "Under the surface", text: "It's a Python desktop application. PyQt6 provides the interface, and the Google Gemini Live API handles speech in real time." },
      ],
    },
    built: "Python, PyQt6, the Google Gemini Live API and real-time voice processing",
    capabilities: ["Real-time voice processing", "Conversational intelligence", "Contextual memory", "Visual assistance"],
    links: [],
  },
  insight: {
    id: "insight",
    title: "Insight",
    category: "Business Intelligence & CRM Workflow Platform",
    solution:
      "Insight finds businesses, reads what their websites say, works out which are worth a conversation, and prepares the emails that start one.",
    before: [
      {
        label: "The problem",
        text: "Prospecting is mostly searching, opening tabs, copying details and writing nearly the same email again. The knowledge ends up spread between a spreadsheet, a browser and someone's memory.",
      },
    ],
    value:
      "Every business has one record, from the search that found it to the email it was sent. Nobody has to remember where a fact came from.",
    detail: {
      title: "What the machine may and may not do",
      passages: [
        { label: "Finding", text: "Searches by trade and place gather businesses from several sources, then merge what refers to the same one." },
        { label: "Reading", text: "Google Gemini reads a company's website and returns its findings in a fixed structure. Quotes are kept with the page they came from, and what the site doesn't say is recorded as unknown." },
        { label: "Sending", text: "Drafts wait for a person. Approved emails join a campaign queue that sends them one at a time, with daily limits and a dry-run mode that sends nothing." },
      ],
    },
    built: "Python, FastAPI, Next.js, SQLite, Google Gemini and SMTP",
    capabilities: ["Business discovery by trade and place", "Website research with evidence", "Enrichment and qualification", "CRM records and history", "Reviewed, automated email campaigns"],
    links: [],
  },
  netflix: {
    id: "netflix",
    title: "Netflix Clone",
    category: "Full-Stack Web Application",
    solution:
      "A streaming app I rebuilt to learn what sits behind the poster wall: accounts, film data, a payment and a player.",
    before: [],
    value:
      "Cloning something familiar leaves no room to hide. Everyone knows how it should behave, so the work goes into the parts nobody sees.",
    detail: {
      title: "What's live, and what's staged",
      passages: [
        { label: "Live", text: "Sign-in creates or finds an account in MongoDB through a NestJS API, which answers with a JWT. Films, posters, descriptions and casts are requested from an external film API. Payment opens a real Stripe Checkout session in test mode." },
        { label: "Staged", text: "The landing page's trending row, the viewer profiles, the plans and the Top 10 labels are written into the front end. Checkout charges one fixed sample amount whichever plan is chosen, and every title plays the same open film." },
      ],
    },
    built: "Next.js, React, TypeScript, NestJS, MongoDB, JWT and Stripe",
    capabilities: ["Email sign-in with JWT", "Film data from an external API", "Stripe Checkout in test mode", "Film details with cast", "Custom video controls"],
    links: [{ label: "Front-end source", href: "https://github.com/HamzaAdeel05/Netflix-Frontend" }],
  },
  blogs: {
    id: "blogs",
    title: "Blogging Platforms",
    category: "Two Websites for Writing",
    solution:
      "Two blogs built a week apart. The first is about how reading should look. The second is about what happens when somebody presses submit.",
    before: [],
    value:
      "One project taught layout, the other taught data. Together they cover the whole path of an article, from an empty form to a page worth reading.",
    detail: {
      title: "How the second one stores a post",
      passages: [
        { label: "Writing", text: "The form sends its pictures to Cloudinary and keeps the addresses it gets back. The post itself is checked on the server, then saved in MongoDB with its author and category." },
        { label: "Reading", text: "The front page asks the API for every post, and each article is fetched by its own id. An id that doesn't exist gets a proper 404." },
      ],
    },
    built: "Next.js, React, TypeScript, Tailwind CSS, MongoDB and Cloudinary",
    capabilities: ["Creating and publishing posts", "Image uploads", "Article, category and feature pages", "REST endpoints with validation"],
    links: [
      { label: "Magazine source", href: "https://github.com/HamzaAdeel05/Blog-Website" },
      { label: "Publishing source", href: "https://github.com/HamzaAdeel05/Fullstack-blog" },
    ],
  },
  maple54: {
    id: "maple54",
    title: "Maple 54",
    category: "Business Website, Front Page",
    solution:
      "A long front page for a digital services company, with a lot to say and one job: help each visitor find the service they came for.",
    before: [],
    value:
      "The company offers dozens of services. Selectors keep them one click apart, so the page can hold everything without showing everything at once.",
    detail: {
      title: "What I built, and when",
      passages: [
        { label: "My part", text: "I built this version of the page in Next.js in November and December 2025, during my internship at Maple 54. The words, figures and branding on it are the company's." },
        { label: "Structure", text: "Twenty sections, each its own component. Service lists are kept as data, so changing an offer means editing a line and not the layout. It's a front end: the forms and buttons aren't connected to a server." },
      ],
    },
    built: "Next.js, React, TypeScript and Tailwind CSS",
    capabilities: ["Interactive service selectors", "Expandable questions", "Responsive layouts", "Reusable, data-driven sections"],
    links: [{ label: "Source", href: "https://github.com/HamzaAdeel05/Maple54-clone" }],
  },
  finwise: {
    id: "finwise",
    title: "FinWise AI",
    category: "AI-Powered Financial Analysis",
    solution:
      "Enter a month of income and spending, and FinWise shows where the money goes, then explains it in plain language.",
    before: [
      {
        label: "The question",
        text: "A list of expenses doesn't say much by itself. What people want to know is whether the balance is healthy, what stands out, and what to look at next month.",
      },
    ],
    value:
      "The figures can be checked and the explanation can be read by anyone. FinWise is an educational prototype, so it informs a decision without pretending to be a financial adviser.",
    detail: {
      title: "Why the AI never does the maths",
      passages: [
        { label: "The decision", text: "Language models are good at explaining numbers and unreliable at producing them. I split the job in two: Python calculates totals, ratios and a preliminary score, and only then does the model see the results." },
        { label: "What the model adds", text: "It describes spending patterns, suggests priorities and drafts a plan for the next month. Its answer arrives as structured data, which the app checks before displaying." },
        { label: "What I built", text: "The calculator, the prompts and chains, live streaming of the written advice, two kinds of caching so repeated questions don't call the model again, and the dashboard." },
      ],
    },
    built: "Python, Streamlit, LangChain and OpenAI",
    capabilities: ["Nine expense categories", "Savings, expense and debt ratios", "Educational preliminary score", "AI-written observations and next steps"],
    links: [
      { label: "Open the app", href: "https://finwiseai-had.streamlit.app/" },
      { label: "Source", href: "https://github.com/HamzaAdeel05/Finwise_Ai" },
    ],
  },
  mediguide: {
    id: "mediguide",
    title: "MediGuide AI",
    category: "AI Healthcare Assistant",
    solution:
      "Describe how you feel, and MediGuide organises it into clear preliminary guidance: how urgent it sounds, what to do next and what to ask a doctor.",
    before: [
      {
        label: "The problem",
        text: "Searching for symptoms tends to return everything at once, from harmless to frightening. It's hard to know what applies, how soon to act, or how to explain it at an appointment.",
      },
    ],
    value:
      "Someone can arrive at an appointment with their symptoms in order and better questions to ask. It's an educational prototype: it doesn't diagnose, and it says so on every screen.",
    detail: {
      title: "Designing for a careful answer",
      passages: [
        { label: "Approach", text: "In health, tone and limits matter as much as content. The assistant works under fixed safety rules, sorts what it hears into four levels of urgency and always points back to a professional." },
        { label: "From form to guidance", text: "The form collects age, symptoms, duration, severity, conditions and medication. The model must reply in a set structure, and the app validates that reply before turning it into a page." },
        { label: "What I built", text: "The whole path from form to dashboard, including prompts, validation, caching, answers in several languages and recovery when the AI service fails." },
      ],
    },
    built: "Python, Streamlit, LangChain and OpenAI",
    capabilities: ["Structured symptom assessment", "Four urgency levels", "Guidance that streams as it's written", "Several languages, including Urdu and Arabic"],
    links: [
      { label: "Open the app", href: "https://mediguide-ai-s7jxactvrtm5uon8rejkar.streamlit.app/" },
      { label: "Source", href: "https://github.com/HamzaAdeel05/MediGuide-Ai" },
    ],
  },
  "face-recognition": {
    id: "face-recognition",
    title: "Face Recognition",
    category: "Computer Vision Attendance",
    solution:
      "Attendance taken through a camera. It recognises the people enrolled in a class, then waits for each of them to blink before marking them present.",
    before: [
      {
        label: "The problem",
        text: "A register is called one name at a time, at the start of every class. A camera could do it at a glance, but a camera can also be shown a photograph.",
      },
    ],
    value:
      "A class can be marked while people take their seats. The teacher sees who is in front of the camera, who is still being checked and how many are present.",
    detail: {
      title: "Why it waits for a blink",
      passages: [
        { label: "Recognising", text: "Students are enrolled by face once. After that, each face in the picture is compared with everyone enrolled, and gets a score and the margin by which it won." },
        { label: "Checking", text: "The software measures how open each eye is, in every frame, and counts blinks. A match without a blink is never marked." },
        { label: "Keeping the register", text: "A session starts with the number of minutes after which someone counts as late. Earlier sessions stay on record." },
        { label: "Its limits", text: "A blink makes a printed photo far less useful. It isn't proof against every trick, such as a video. Faces are also sensitive data, so real use needs consent, and rules for storing and deleting them." },
      ],
    },
    built: "Python, computer vision and facial recognition, with a web interface",
    capabilities: ["Enrolment by face", "Several people in one picture", "A blink before anyone is marked", "Late arrivals told apart", "A record of earlier sessions"],
    links: [],
  },
  onegpt: {
    id: "onegpt",
    title: "OneGPT",
    category: "Conversational AI Web Application",
    solution:
      "A chat assistant that can work the page it lives on. Ask it something and it answers. Ask it to do something and it does it.",
    before: [
      {
        label: "The idea",
        text: "Most chatbots can only talk. This one explores what it takes for a sentence to press a button.",
      },
    ],
    value:
      "It's a small version of a large idea: people say what they want in their own words, and software they already use carries it out.",
    detail: {
      title: "How a sentence presses a button",
      passages: [
        { label: "Two kinds of answer", text: "The model is told which actions exist, and to answer a request for one of them with JSON and nothing else. Any other message gets an ordinary reply." },
        { label: "Telling them apart", text: "A NestJS server tries to read every reply as JSON. If it holds an action, the page receives the action. If not, it receives the words." },
        { label: "Staying in control", text: "The page only knows two actions, changing the theme and adding a to-do. Anything else the model might come up with is ignored." },
        { label: "Which model", text: "It runs on gpt-oss-120b, OpenAI's open model, served by Groq. Ask for its name and it says ChatGPT, which is a good reminder not to take a model's word for things." },
        { label: "Its limits", text: "The conversation and the to-dos last as long as the page is open. Nothing is stored." },
      ],
    },
    built: "Next.js, React, TypeScript, Tailwind CSS, NestJS and the Groq API",
    capabilities: ["Conversation that keeps its context", "Theme changed by asking", "To-dos added by asking", "Light and dark themes"],
    links: [],
  },
  cuibex: {
    id: "cuibex",
    title: "CUIBEX CRM",
    category: "AI-Assisted Lead Generation & CRM Automation",
    solution:
      "One system that finds businesses, reads their websites, works out which are worth contacting and helps write to each of them.",
    before: [
      {
        label: "The problem",
        text: "Finding new clients meant searching for companies, opening their websites, hunting for an email address, deciding whether they were a fit and writing to them. Then starting again with the next one.",
      },
    ],
    value:
      "The research is done before anyone sits down to write, and every lead is kept in one place. The people doing outreach spend their time on the companies that fit.",
    detail: {
      title: "Automation with a brake",
      passages: [
        { label: "Finding and checking", text: "A search by trade and place uses the Foursquare API to discover businesses. The system removes duplicates, collects details from each website, checks email addresses and scores the lead." },
        { label: "Where AI helps", text: "Google Gemini judges whether a company is relevant and drafts an email around what it does. Quotes it takes from a website are checked against the page itself." },
        { label: "Where people decide", text: "Drafts can be edited, rewritten or removed. Nothing goes out without confirmation, and dry runs, daily limits and a do-not-email list guard the rest." },
        { label: "What I built", text: "As AI Automation Engineer at CUIBEX, I developed the lead and outreach workflows in Python and the CRM around them. It began as a Streamlit prototype on SQLite; I then worked on moving it to a Next.js interface with a FastAPI backend." },
      ],
    },
    built: "Python, Streamlit, SQLite, Google Gemini, the Foursquare API and SMTP, moving to Next.js and FastAPI",
    capabilities: ["Business discovery by trade and place", "Email extraction and validation", "Lead scoring and qualification", "AI-drafted emails with human approval", "Excel export"],
    links: [],
  },
  momentum: {
    id: "momentum",
    title: "Momentum International",
    category: "Survey Data Management & AI-Assisted Software",
    solution:
      "Staff now photograph a completed form. The software reads it, fills in the record and leaves them to check it.",
    before: [
      {
        label: "Before",
        text: "Survey answers were written on paper and then typed into Excel, one value at a time. Every correction and every report meant going back over the same work.",
      },
    ],
    value:
      "People check information where they used to copy it. Records can be found, corrected and exported to Excel, the format the company already reports in.",
    detail: {
      title: "Reading handwriting without guessing",
      passages: [
        { label: "Approach", text: "Paper wasn't going to disappear, so the software starts with paper. The front and back of a form are uploaded as photos or PDFs and stay together as one document." },
        { label: "Where AI helps", text: "Google Gemini looks for the answer to each heading. It's instructed to leave a field blank if the writing isn't clear, because an empty field gets noticed and a wrong one may not." },
        { label: "What I built", text: "I developed the system for Momentum: document upload, extraction, the editable table where staff add, change and remove records, data storage and the Excel reports." },
      ],
    },
    built: "Python, FastAPI, Google Gemini, SQLite, Next.js and Excel export",
    capabilities: ["Reads photos and PDFs of paper forms", "Editable records", "Review before saving", "Automated Excel reports"],
    links: [],
  },
  alaya: {
    id: "alaya",
    title: "Alaya Eye Care",
    category: "Clinical Patient Reporting Software",
    solution:
      "A reporting tool for an eye clinic: fill in the examination once, then print a consistent report or download it as a Word document.",
    before: [
      {
        label: "The problem",
        text: "Writing patient reports by hand means drawing up the same tables, repeating the same headings and hoping the result is legible to whoever reads it next.",
      },
    ],
    value:
      "Reports come out in the same clear layout each time, so the effort goes into the examination and very little into formatting.",
    detail: {
      title: "Built around the examination",
      passages: [
        { label: "Approach", text: "The form moves from patient details to the examination, complaint, diagnosis, plan and medication. The left and right eye sit side by side in one table." },
        { label: "Paper still matters", text: "The report has its own print layout. The same application also generates a Word version, so a report can still be edited afterwards." },
        { label: "What I built", text: "The form, the live report, Word export, print layout, and light and dark modes. It runs in the browser, so there's nothing to install." },
      ],
    },
    built: "Next.js, React and Word document generation",
    capabilities: ["Left-eye and right-eye findings", "Nine examinations in one table", "Diagnosis, plan and medication", "Word export and printing"],
    links: [
      { label: "Open the app", href: "https://alaya-eye-care.vercel.app" },
      { label: "Source", href: "https://github.com/HamzaAdeel05/Alaya-Eye-Care" },
    ],
  },
};

export type Chapter = {
  place: string;
  role: string;
  when: string;
  story: string[];
  tools?: string;
  project?: { label: string; href: string };
};

/** In the order it happened. Titles and dates are the CV's. */
export const experience: Chapter[] = [
  {
    place: "Bellway Marketing",
    role: "Data Entry Intern",
    when: "2023, two weeks",
    story: [
      "A short internship spent processing records, validating them and checking their quality. It's a useful thing to have done before building software for people who work with data every day.",
    ],
  },
  {
    place: "Maple 54",
    role: "Full-Stack Web Development Intern",
    when: "July 2025 – February 2026",
    story: [
      "Eight months on both halves of the web. On the front end I built responsive pages, navigation and components that could be reused across a project.",
      "Behind them I wrote REST APIs in NestJS, with authentication, pagination and the everyday work of creating, reading, updating and deleting data, then connected the two halves into working applications.",
    ],
    tools: "React, Next.js, NestJS, MongoDB, Cloudinary, JWT",
    project: { label: "See the front page I built there", href: "/projects/maple54" },
  },
  {
    place: "Momentum International",
    role: "IT Head, Data & Automation Specialist",
    when: "2025 – present",
    story: [
      "I look after the company's technology independently: day-to-day IT, internal software, company data and reporting, and the odd design job when one is needed.",
      "The largest piece of work was replacing manual entry of paper forms with software that reads them, lets staff correct the result and produces the Excel reports.",
    ],
    tools: "FastAPI, Google Gemini, SQLite, Excel",
    project: { label: "Read the case study", href: "/projects/momentum" },
  },
  {
    place: "Mind4Paws",
    role: "Media Team Intern",
    when: "August 2026, one week",
    story: [
      "A week with Mind4Youth Lahore and the Animalia Shelter Project, planning and producing social media content to help rescued animals find homes.",
    ],
  },
  {
    place: "CUIBEX",
    role: "AI Automation Engineer",
    when: "September – October 2026",
    story: [
      "I built a lead-generation and CRM system for a client's business development: finding companies, collecting and validating their details, deciding who was worth contacting and preparing the emails.",
      "Much of the care went into what automation should not do alone, so sending has test modes and safeguards.",
    ],
    tools: "Python, Streamlit, SQLite, Google Gemini, Foursquare API, SMTP",
    project: { label: "Read the case study", href: "/projects/cuibex" },
  },
  {
    place: "ONEXA",
    role: "Co-Founder, Full-Stack & AI Solutions Developer",
    when: "November 2026 – present",
    story: [
      "ONEXA is the technology startup I co-founded to build AI-powered software, business automation and custom systems for clients.",
      "I work with the team across the whole life of a product, from deciding its architecture to building the interface, backend, database and AI, and maintaining it afterwards.",
    ],
  },
];

export const education = [
  { place: "Roots International College", study: "Intermediate in Computer Science (ICS)", when: "2022 – 2024" },
  { place: "Virtual University of Pakistan", study: "BS Computer Science", when: "2025 – present, expected 2028", note: "Begun at Bahria University, Lahore, 2024 – 2025." },
  {
    place: "Certificates and courses",
    study: "Continuous learning",
    items: ["Microsoft Azure Fundamentals, Microsoft", "AI/ML & Deep Learning, NAVTTC", "Digital Literacy, DigiSkills.pk"],
  },
];
