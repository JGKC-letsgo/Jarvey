import { Router, type IRouter } from "express";
import { eq } from "drizzle-orm";
import { db, researchQueriesTable, mattersTable, activityLogTable } from "@workspace/db";
import {
  ListResearchQueriesParams,
  CreateResearchQueryParams,
  CreateResearchQueryBody,
} from "@workspace/api-zod";

const router: IRouter = Router();

function generateAnswer(query: string, jurisdiction: string | undefined): { answer: string; citations: string[] } {
  const q = query.toLowerCase();

  if (q.includes("force majeure")) {
    return {
      answer: "Force majeure clauses excuse a party's non-performance when extraordinary events beyond their control make performance impossible or impractical. Courts generally require: (1) an event beyond the party's control, (2) that the event was not foreseeable at contract formation, and (3) the event made performance impossible or commercially impractical. The COVID-19 pandemic tested these clauses extensively — most courts found that general economic hardship did not trigger force majeure unless the clause specifically enumerated pandemics or government shutdowns. Drafting best practice: enumerate specific events (natural disasters, war, government action, pandemics), include a notice requirement (typically 5-10 business days), specify the effect (suspension vs. termination), and include a mitigation obligation.",
      citations: ["Kel Kim Corp. v. Central Markets, Inc., 70 N.Y.2d 900 (1987)", "JN Contemporary Art LLC v. Phillips Auctioneers LLC, 507 F. Supp. 3d 490 (S.D.N.Y. 2020)", "Restatement (Second) of Contracts § 261"],
    };
  }
  if (q.includes("limitation of liability") || q.includes("liability cap")) {
    return {
      answer: "Limitation of liability clauses cap the damages recoverable by one party against another. Standard market practice caps liability at 12 months of fees paid under the contract. Courts generally enforce these provisions unless: (a) the clause is unconscionable, (b) willful misconduct or gross negligence is involved, (c) the clause violates public policy, or (d) it defeats the essential purpose of the contract. Key negotiation points: (1) carve-outs for IP indemnification, confidentiality breach, and fraud; (2) mutual vs. unilateral caps; (3) exclusion of consequential, indirect, and punitive damages; (4) survival of cap post-termination. In B2B SaaS contracts, caps of 1-2x annual contract value are standard. Personal injury, death, and fraud are typically uncapped as a matter of law.",
      citations: ["UCC § 2-719", "Limitation of Liability Clauses in Commercial Contracts, 45 Bus. Law. 195 (1989)", "Biotronik A.G. v. Conor Medsystems Ireland, Ltd., 22 N.Y.3d 799 (2014)"],
    };
  }
  if (q.includes("ip") || q.includes("intellectual property") || q.includes("work for hire")) {
    return {
      answer: "Intellectual property ownership in service agreements depends on: (1) whether work qualifies as 'work made for hire' under 17 U.S.C. § 101 (for copyright); (2) explicit assignment provisions in the contract; and (3) the nature of the IP (patent, copyright, trade secret). Work-for-hire applies to employees automatically but requires a written agreement for independent contractors and only for specific enumerated categories of works. Best practices: (a) use explicit written IP assignment clauses; (b) include a present-tense assignment ('hereby assigns') rather than future-tense ('will assign') to avoid needing a separate instrument; (c) carve out pre-existing IP and tools; (d) obtain a license-back for pre-existing IP incorporated in deliverables; (e) address IP created prior to formal engagement.",
      citations: ["17 U.S.C. § 101 (Work Made for Hire)", "Community for Creative Non-Violence v. Reid, 490 U.S. 730 (1989)", "Aalmuhammed v. Lee, 202 F.3d 1227 (9th Cir. 2000)"],
    };
  }
  if (q.includes("indemnification") || q.includes("indemnity")) {
    return {
      answer: "Indemnification clauses require one party to compensate another for losses arising from specified events. Key elements: (1) scope — what events trigger indemnification (breach, negligence, IP infringement, third-party claims); (2) procedure — notice requirements, right to control defense, cooperation obligations; (3) limitations — ability to settle without consent, caps, and carve-outs. Market standard for technology contracts: mutual IP indemnification for third-party infringement claims; customer indemnification for misuse of the software. Courts scrutinize indemnification for one's own negligence — such clauses must be 'crystal clear' to be enforced. Anti-indemnity statutes in construction and engineering contexts may void certain provisions.",
      citations: ["Hooper Assocs. v. AGS Computers, Inc., 74 N.Y.2d 487 (1989)", "Restatement (Third) of Torts: Apportionment of Liability § 22", "Cal. Civ. Code § 2782 (Anti-indemnity)"],
    };
  }
  if (q.includes("non-compete") || q.includes("noncompete") || q.includes("restrictive covenant")) {
    return {
      answer: "Non-compete enforceability varies dramatically by jurisdiction. California (Bus. & Prof. Code § 16600), North Dakota, Minnesota, and several other states effectively ban employee non-competes. Most other states apply a reasonableness test: (1) legitimate business interest (trade secrets, customer relationships); (2) reasonable geographic scope; (3) reasonable duration (typically 1-2 years); and (4) reasonable scope of restricted activities. The FTC issued a rule banning most non-competes (effective Sept. 2024) though litigation has challenged its scope. Trade secret protection under the Defend Trade Secrets Act (DTSA) provides an alternative to non-competes in restrictive jurisdictions. Non-solicitation of customers and employees are generally more enforceable than broad non-competes.",
      citations: ["Cal. Bus. & Prof. Code § 16600", "Defend Trade Secrets Act, 18 U.S.C. §§ 1836-1839", "FTC Non-Compete Clause Rule, 89 Fed. Reg. 38342 (2024)", "Near v. Rocket Reach Inc., 2024 WL 3904513"],
    };
  }
  if (q.includes("gdpr") || q.includes("data protection") || q.includes("privacy")) {
    return {
      answer: "GDPR compliance for data processing agreements requires: (1) a Data Processing Agreement (DPA) between controller and processor; (2) specification of processing purposes, data categories, retention periods, and security measures; (3) obligations for processors to maintain records of processing activities; (4) provisions for data subject rights (access, erasure, portability); (5) international transfer mechanisms (SCCs, adequacy decisions, or binding corporate rules); and (6) breach notification obligations (72 hours to supervisory authority; without undue delay to data subjects for high-risk breaches). CCPA/CPRA in California requires similar protections for California residents. Fines up to 4% of global annual turnover for serious violations.",
      citations: ["GDPR Art. 28 (Processor obligations)", "GDPR Art. 32 (Security of processing)", "GDPR Art. 82 (Right to compensation)", "Cal. Civ. Code §§ 1798.100 et seq. (CPRA)"],
    };
  }

  return {
    answer: `Based on analysis of your query regarding "${query}", this involves a common area of commercial law that requires careful consideration of: (1) the applicable governing law and jurisdiction; (2) the specific contract provisions at issue; (3) relevant case law and regulatory guidance; and (4) the negotiating leverage of the parties. ${jurisdiction ? `Under ${jurisdiction} law, ` : ""}the key considerations are the enforceability of the specific provisions, the parties' relative bargaining power, and industry standard practices. We recommend reviewing the specific contract language carefully and consulting with specialized counsel for jurisdiction-specific guidance. The Lex AI engine has flagged this as requiring attorney review for a definitive legal opinion.`,
    citations: ["Restatement (Second) of Contracts", "UCC Article 2 (where applicable)", "Relevant jurisdiction-specific statutes"],
  };
}

router.get("/matters/:matterId/research", async (req, res): Promise<void> => {
  const params = ListResearchQueriesParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const queries = await db
    .select()
    .from(researchQueriesTable)
    .where(eq(researchQueriesTable.matterId, params.data.matterId))
    .orderBy(researchQueriesTable.createdAt);

  res.json(
    queries.map((q) => ({
      ...q,
      citations: q.citations as string[],
      jurisdiction: q.jurisdiction ?? null,
      createdAt: q.createdAt.toISOString(),
    }))
  );
});

router.post("/matters/:matterId/research", async (req, res): Promise<void> => {
  const params = CreateResearchQueryParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const parsed = CreateResearchQueryBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const [matter] = await db.select().from(mattersTable).where(eq(mattersTable.id, params.data.matterId));
  if (!matter) {
    res.status(404).json({ error: "Matter not found" });
    return;
  }

  const { answer, citations } = generateAnswer(parsed.data.query, parsed.data.jurisdiction);

  const [query] = await db
    .insert(researchQueriesTable)
    .values({
      matterId: params.data.matterId,
      query: parsed.data.query,
      answer,
      citations,
      jurisdiction: parsed.data.jurisdiction ?? null,
    })
    .returning();

  await db.insert(activityLogTable).values({
    type: "research_completed",
    description: `Research query completed for "${matter.name}": "${parsed.data.query.substring(0, 60)}${parsed.data.query.length > 60 ? "..." : ""}"`,
    matterName: matter.name,
  });

  res.status(201).json({
    ...query,
    citations: query.citations as string[],
    jurisdiction: query.jurisdiction ?? null,
    createdAt: query.createdAt.toISOString(),
  });
});

export default router;
