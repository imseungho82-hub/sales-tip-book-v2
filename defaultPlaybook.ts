import { Competency, Mentor, Episode } from "../types";

export const defaultCompetencies: Competency[] = [
  {
    id: "comp-1",
    category: "Common",
    competency_name: "Relationship Building",
    description: "Establish authentic, long-term trust and strategic alignment with complex, multi-layered customer stakeholder groups.",
    episode_count: 2
  },
  {
    id: "comp-2",
    category: "Common",
    competency_name: "Communication",
    description: "Master high-impact storytelling, active listening, and mapping solutions directly to executive-level operational metrics.",
    episode_count: 2
  },
  {
    id: "comp-3",
    category: "Basic",
    competency_name: "Negotiation",
    description: "Reframe price resistance, bypass standard discounting pressures, and protect software margins during tight procurement loops.",
    episode_count: 2
  },
  {
    id: "comp-4",
    category: "Basic",
    competency_name: "Market Insight",
    description: "Understand specific macro-economic factors, regulatory hurdles, and industry-specific paradigms that drive user decisions.",
    episode_count: 1
  },
  {
    id: "comp-5",
    category: "Curator",
    competency_name: "Problem Solving",
    description: "De-risk custom integrations, bridge legacy architectural gaps, and architect co-designed pilot programs for enterprise deals.",
    episode_count: 1
  }
];

export const defaultMentors: Mentor[] = [
  {
    mentor_id: "mentor-1",
    name: "Ji-Hyun Park",
    title: "Principal Sales Director & APAC Lead",
    department: "Enterprise Cloud Solutions",
    career_years: "14",
    customer_type: "Fortune 500, Global Infrastructure",
    profile_image: "data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100'><rect width='100%' height='100%' fill='%23f2f4f6'/><circle cx='50' cy='40' r='18' fill='%23cbd5e1'/><path d='M50,62 C32,62 18,72 18,85 L82,85 C82,72 68,62 50,62 Z' fill='%23cbd5e1'/></svg>",
    philosophy: "True partnership begins only after the first 'No'. Lean sales teams focus on co-designing client resilience, not presenting feature checklists.",
    motto: "Seek deep alignment, never lazy concessions."
  },
  {
    mentor_id: "mentor-2",
    name: "Marcus Vance",
    title: "Senior Account Executive",
    department: "Commercial & High-Growth Sales",
    career_years: "8",
    customer_type: "Mid-Market Startups, SaaS Companies",
    profile_image: "data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100'><rect width='100%' height='100%' fill='%23f2f4f6'/><circle cx='50' cy='40' r='18' fill='%23cbd5e1'/><path d='M50,62 C32,62 18,72 18,85 L82,85 C82,72 68,62 50,62 Z' fill='%23cbd5e1'/></svg>",
    philosophy: "Empathy, bulletproof speed, and transparency. Modern mid-market customers are moving too fast for heavy political sales dances; they need a trusted copilot.",
    motto: "De-risk the client's decision, accelerate their business timeline."
  },
  {
    mentor_id: "mentor-3",
    name: "Sarah Jenkins",
    title: "VP of Strategic Accounts",
    department: "Global Public Sector & Security Teams",
    career_years: "11",
    customer_type: "Government Agencies, Large Conglomerates",
    profile_image: "data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100'><rect width='100%' height='100%' fill='%23f2f4f6'/><circle cx='50' cy='40' r='18' fill='%23cbd5e1'/><path d='M50,62 C32,62 18,72 18,85 L82,85 C82,72 68,62 50,62 Z' fill='%23cbd5e1'/></svg>",
    philosophy: "Never negotiate alone. Leverage your active product engineers, post-sales managers, and customer success leaders to wrap the client in absolute assurance.",
    motto: "Your customer champion's internal promotion is your ultimate quota."
  },
  {
    mentor_id: "mentor-4",
    name: "David Kim",
    title: "Head of Complex Deals",
    department: "Enterprise Procurement Advising",
    career_years: "16",
    customer_type: "Heavy Industry, Automotive Logistics",
    profile_image: "data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100'><rect width='100%' height='100%' fill='%23f2f4f6'/><circle cx='50' cy='40' r='18' fill='%23cbd5e1'/><path d='M50,62 C32,62 18,72 18,85 L82,85 C82,72 68,62 50,62 Z' fill='%23cbd5e1'/></svg>",
    philosophy: "Procurement is not the enemy; they is an auditor with a checkbook. Align your billing metrics to their accounting realities, and the defense turns into your sponsor.",
    motto: "Translate tech specs into immediate EBITDA, or lose to default inertia."
  }
];

export const defaultEpisodes: Episode[] = [
  {
    episode_id: "ep-1",
    competency_id: "comp-1",
    mentor_id: "mentor-1",
    title: "Navigating the Silent Technical Stakeholder",
    summary: "How to engage a critical technical decision-maker who is completely quiet or unresponsive in joint boardrooms.",
    situation: "During an APAC manufacturing ERP migration pitch, the VP of Infrastructure sat with arms crossed, ignored inquiries, and stayed silent for the first 30 minutes while other executives enthusiastically discussed dashboard mockups.",
    sales_tip: "Map their personal work anxiety. A quiet, defensive technical lead usually is not checking out—they are worried about operational chaos and downtime that could end their career.",
    star_situation: "A conservative Head of Infrastructure at a multi-billion dollar shipping client remained totally unengaged during a critical migration proposal.",
    star_task: "Dismantle the technical stakeholder's risk-driven silence without alienating the supportive business sponsors who were ready to sign.",
    star_action: "I paused the standard feature slides, pulled up our high-availability failover architecture diagram, and addressed him directly: 'If we move forward, what is the single largest worst-case disaster scenario your infrastructure team cannot afford to risk during midnight migration windows?'",
    star_result: "This shifted him from flat defensive silence into an active 20-minute planning conversation. By speaking directly to his team's real anxiety, we turned a major blocker into our lead design architect.",
    key_points: "Shift from feature-pitching to risk mitigation structure; Ask open-ended high-agency safety questions; Address the silent stakeholder's fear directly.",
    tags: "#RelationshipBuilding,#Communication,#ProblemSolving"
  },
  {
    episode_id: "ep-2",
    competency_id: "comp-1",
    mentor_id: "mentor-3",
    title: "Consenting with the Hidden Procurement Sponsor",
    summary: "Bypassing intermediate gatekeepers to secure an executive sponsor when purchasing authority is obscured.",
    situation: "An enterprise candidate was stuck at 'We love the tool but need to wait for next quarter budgets' because the mid-level procurement manager refused to pass the dossier up.",
    sales_tip: "Help your champion draft an internal board memo detailing the opportunity cost of delay. Executives don't buy code; they buy immediate time compression.",
    star_situation: "A strategic security software SaaS deal hovered in budget-freeze limbo for 3 months with a mid-market financial director.",
    star_task: "Help our mid-level champion obtain direct access or budget bypass support from the Chief Security Officer (CSO).",
    star_action: "We sat down with our champion to co-build a 3-page business case memo showing that waiting 3 months would cost them $140k in developer manual auditing audits, compared to our $40k software platform cost.",
    star_result: "The champion sent it to the CSO, who scheduled a direct meeting and approved an immediate budget extension, signing our contract under 7 days.",
    key_points: "Co-author business cases with your internal champions; Speak the language of operational delay costs; Make your champion look like an intellectual hero.",
    tags: "#RelationshipBuilding,#Negotiation,#MarketInsight"
  },
  {
    episode_id: "ep-3",
    competency_id: "comp-2",
    mentor_id: "mentor-2",
    title: "Framing the 10x Operational Speed Story",
    summary: "Translating engineering capability into executive business speed to close mid-market accounts rapidly.",
    situation: "A fast-scaling fintech company loved our real-time database tooling but couldn't justify the developer transition cost against their existing database stack.",
    sales_tip: "Do not debate database queries. Refocus the pitch entirely on developer velocity and speed-to-market. Faster releases mean beating competitors.",
    star_situation: "An automated fraud detection platform deal slowed down because the lead architect was attached to their custom open-source cluster.",
    star_task: "Refocus the conversation to target the CTO's core strategic pressure: launching their retail mobile app ahead of the peak shopping season.",
    star_action: "I presented a comparison showing that building a reliable security pipeline internally would consume 2 senior engineers for 5 months, delaying their principal app launch by a full quarter, compared to a 10-day API integration.",
    star_result: "The CTO immediately recognized the time-to-market advantage, bypassed the internal setup proposal, and finalized our contract.",
    key_points: "Map developer hours into strategic time-to-market; Focus on opportunity costs of building internally; Contrast technical pride with speed.",
    tags: "#Communication,#RelationshipBuilding"
  },
  {
    episode_id: "ep-4",
    competency_id: "comp-2",
    mentor_id: "mentor-1",
    title: "The Silent 'So What?' Executive Pitch",
    summary: "Structuring your presentations for high-altitude executives by answering the unasked business question.",
    situation: "The CEO of an retail giant joined a quarterly review, but after five slides showing API telemetry, they pulled out their phone and started answering emails.",
    sales_tip: "Every metric shown to an executive must carry a clear financial translation. If you show a 20% speed boost, immediately connect it to shopping cart drop-off reductions.",
    star_situation: "A critical customer retention contract renewal was at risk due to an unexpected C-suite executive rotation.",
    star_task: "Re-pitch our value matrix to the newly appointed, highly pragmatic CEO within a brief 10-minute slot.",
    star_action: "I skipped 15 pages of system telemetry and started with a single visual slide: 'In the last 12 months, our tools prevented 3 critical outages, saving your platform approximately $2.1M in cart dropouts'.",
    star_result: "The CEO instantly closed their phone, nodded, asked two security logistics questions, and authorized an immediate two-year extension.",
    key_points: "Never display developer telemetry without direct financial translations; Respect time with extreme structural efficiency; Start with the bottom line.",
    tags: "#Communication,#Negotiation"
  },
  {
    episode_id: "ep-5",
    competency_id: "comp-3",
    mentor_id: "mentor-4",
    title: "Answering the 'Your Competitor is 30% Cheaper' Threat",
    summary: "Maintaining premium pricing structures when purchasers try to weaponize bargain alternative tools.",
    situation: "A massive logistics conglomerate demanded a 30% discount on their renewal, presenting a competitive proposal from a cheaper local vendor.",
    sales_tip: "Never defend your pricing structure; define the risk profile of the cheap alternative. Cheap alternatives are cheap for a structural reason.",
    star_situation: "Our accounts team was threatened with full migration by a price-sensitive logistics customer.",
    star_task: "De-escalate the discount demand, retain the customer, and defend our premium contract margins.",
    star_action: "Instead of meeting their discount, I mapped out their high-frequency shipment routes and pointed out how the competitor's 98.5% uptime SLA (vs our 99.99%) meant an average of 14 hours of annual communications blackouts, risking $450k in shipping fines.",
    star_result: "The client recognized that saving $15k in licensing fees was a massive operational gamble. They signed the full renewal contract without any discounts.",
    key_points: "Translate small price discounts into high risk probabilities; Position price as insurance for stability; Stay calm and confident under discount pressure.",
    tags: "#Negotiation,#ProblemSolving,#MarketInsight"
  },
  {
    episode_id: "ep-6",
    competency_id: "comp-3",
    mentor_id: "mentor-2",
    title: "The Post-Procurement Tradeoff Formula",
    summary: "Negotiating with corporate purchasing departments by trading contract scope rather than dropping prices.",
    situation: "A prospective software client loved our tool, but a procurement buyer insisted that corporate mandates set a strict budget cap that was 15% below our proposal.",
    sales_tip: "If you give a discount without a reciprocal trade, you communicate that your original price was fake. Always require a value swap.",
    star_situation: "A high-growth SaaS platform purchasing director insisted on a rigid 15% discount before signing.",
    star_task: "Create a win-win contract revision without eroding the base unit economics or standard software pricing.",
    star_action: "I agreed to meet their strict budget cap, but modified the contract terms by reducing our standard support hours from 24/7 to business hours only, and extending the formal payment term from Net-30 to Net-60.",
    star_result: "The buyer immediately agreed, feeling they won a discount, while we maintaned our software margins and secured a longer cash-flow guarantee.",
    key_points: "Treat discounts as mutual exchanges; Use training, support, or terms as leverage; Protect software margin core pricing.",
    tags: "#Negotiation,#Communication"
  },
  {
    episode_id: "ep-7",
    competency_id: "comp-4",
    mentor_id: "mentor-4",
    title: "Leveraging Regulatory Shifts for Urgency",
    summary: "Using compliance changes to turn passive sales leads into immediate strategic priorities.",
    situation: "A major automotive manufacturer showed mild interest in our data-compliance tool, but kept postponing the pilot program because it was 'not a critical priority' for this year.",
    sales_tip: "Track regulatory enforcement dates. Nothing breaks enterprise budget inertia like a legally binding compliance penalty with an active countdown.",
    star_situation: "An automotive manufacturer delayed a database safety integration indefinitely due to focus constraints.",
    star_task: "Inject immediate strategic urgency into the deal using external market constraints.",
    star_action: "I sent a brief, personalized industry brief highlighting that the new regional privacy regulations would start penalizing mismatched datasets starting Dec 1st, meaning they needed an integrated solution ready by Oct 30th to avoid audit penalties.",
    star_result: "The client immediately escalated the deal, fast-tracked legal approvals, and signed the pilot contract in 12 days to remain fully compliant.",
    key_points: "Leverage regulatory enforcement dates for urgency; Educate clients on liability timelines; Frame software cost as a safety net.",
    tags: "#MarketInsight,#ProblemSolving"
  },
  {
    episode_id: "ep-8",
    competency_id: "comp-5",
    mentor_id: "mentor-3",
    title: "Bypassing the 'No Custom API' Legal blocker",
    summary: "Creating creative system architectures to win complex technical deals without custom software changes.",
    situation: "A government customer loved our workflow platform, but their strict database security standards forbade external API queries, threatening to cancel the entire initiative.",
    sales_tip: "When technical parameters block you, work with your engineering lead to find a secondary path. Create client trust by adapting.",
    star_situation: "A security audit threatened to block a high-value government implementation.",
    star_task: "Deliver system values while strictly adhering to their strict local-network data privacy mandate.",
    star_action: "I assembled an emergency workshop with our solution architect. We designed an offline data-export pipeline that exported raw CSV logs twice a day, avoiding any direct live API contact.",
    star_result: "The government audit team enthusiastically approved this offline workflow. We saved a $200k contract that was on the verge of collapsing.",
    key_points: "Collaborate early with specialized engineering; Design secure, compliant intermediate workarounds; Turn technical blocks into security solutions.",
    tags: "#ProblemSolving,#RelationshipBuilding"
  }
];
