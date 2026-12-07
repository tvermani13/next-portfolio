import type { CaseStudy } from "@/content/projects/types";

export const caseStudies: Record<string, CaseStudy> = {
  "tokensmith-query-decomp": {
    problem:
      "TokenSmith's documented baseline uses single-pass retrieval and generation. The project explores whether a planner can route complex questions through decomposition and evidence synthesis, then compares that approach with the baseline.",
    intendedAudience:
      "The public snapshot is presented as a course-project artifact for reviewers evaluating multi-hop retrieval and its measurement.",
    contribution:
      "The public README describes this as my project and identifies the planner layer: simple-versus-complex classification, dependency-aware decomposition of complex questions into two to five subqueries, and evidence synthesis.",
    implementation:
      "The public snapshot contains the planner files, evaluation scripts, benchmark materials, and aggregate outputs. The documented flow classifies a question, decomposes complex questions, then merges, deduplicates, and reranks evidence before answer generation. The evaluation scripts use a separate local TokenSmith backend and locally configured GGUF models; that backend is not included in this snapshot.",
    decisions: [
      {
        decision:
          "Route questions through a simple-versus-complex classifier, and decompose complex questions into dependency-aware subqueries.",
        alternatives: ["TokenSmith's documented single-pass retrieval-and-generation baseline."],
        rationale:
          "The public README documents selective decomposition, but does not publish a more specific rationale for the routing boundary.",
        tradeoff:
          "The planner adds a classification step. The reported classifier accuracy is 68.4% overall, with lower accuracy for complex questions (54.5%).",
        evidenceIds: ["tokensmith-readme", "tokensmith-aggregate"],
      },
      {
        decision:
          "Synthesize evidence by merging, deduplicating, and reranking it before generating the final answer.",
        alternatives: ["The documented single-pass baseline."],
        rationale:
          "This is the evidence-synthesis sequence described in the public planner snapshot; a separate rationale is not published.",
        tradeoff:
          "The three-pass aggregate reports a modest change in judge score and essentially unchanged keyword recall, alongside higher mean request latency.",
        evidenceIds: ["tokensmith-readme", "tokensmith-aggregate"],
      },
    ],
    evaluations: [
      {
        title: "Three-pass aggregate",
        method:
          "The reported comparison aggregates three passes over the same 19-question benchmark. It uses a small local judge model; keyword recall is based on string matching; latency includes request overhead.",
        scope:
          "These results describe this benchmark and setup only. They do not establish broad superiority or statistical significance.",
        rows: [
          {
            metric: "Mean judge score",
            unit: "score / 5",
            baseline: 3.93,
            result: 4.04,
            interpretation: "Small measured gain in this evaluation.",
          },
          {
            metric: "Keyword recall",
            unit: "recall",
            baseline: 0.579,
            result: 0.58,
            interpretation: "Essentially unchanged.",
          },
          {
            metric: "Mean request latency",
            unit: "seconds",
            baseline: 14.7,
            result: 23.3,
            interpretation: "Approximately 58% higher with the planner.",
          },
          {
            metric: "Classifier accuracy",
            unit: "accuracy",
            baseline: null,
            result: 0.684,
            interpretation: "Overall routing accuracy.",
          },
          {
            metric: "Simple-question classification",
            unit: "accuracy",
            baseline: null,
            result: 0.875,
            interpretation: "Reported simple-query classification accuracy.",
          },
          {
            metric: "Complex-question classification",
            unit: "accuracy",
            baseline: null,
            result: 0.545,
            interpretation: "Reported complex-query classification accuracy.",
          },
        ],
        limitations: [
          "Three passes reuse the same 19-question benchmark.",
          "The judge is a small local model, and keyword recall uses string matching.",
          "Latency includes request overhead and is higher for the planner in this aggregate.",
          "The figures do not establish broad superiority or statistical significance.",
        ],
        evidenceIds: ["tokensmith-aggregate", "tokensmith-readme"],
      },
    ],
    limitations: [
      "The public repository is a planner and evaluation snapshot, not the full TokenSmith backend.",
      "Standalone reproduction depends on a separately configured backend and local models.",
      "The benchmark is small and reused across its three passes; its metrics have the methodology limits described above.",
      "The public materials do not provide a separate rationale for each design choice.",
    ],
    lessons: [
      "Read retrieval quality, recall, and latency together: the reported judge score changes slightly, recall is effectively flat, and latency increases.",
      "Classifier performance, especially on complex questions, is a material limit on a planner that routes work by query type.",
    ],
    disclosure:
      "The linked repository is a public planner/evaluation snapshot. It does not include the separate TokenSmith backend. A repository license was not verified, so this page calls it a public snapshot rather than open source.",
    evidenceIds: ["tokensmith-readme", "tokensmith-aggregate"],
    updatedOn: "2026-10-01",
  },
  "local-specialist-post-training": {
    problem:
      "Running separate quantized model containers for each personal AI workflow consumes excessive workstation memory, while an unadapted local base model struggled to consistently satisfy strict structured-output schemas, resist prompt injections, and avoid length-limit truncations in a deterministic strategy-testing workflow.",
    intendedAudience:
      "Engineers and hiring managers evaluating applied ML systems work, local model serving efficiency, and rigorous evaluation under strict reliability boundaries.",
    contribution:
      "Designed and implemented the shared multi-adapter local serving setup, built the frozen synthetic holdout and deterministic cross-validation harness, and ran iterative post-training and ablations until the specialist passed qualification gates (sole developer, AI-assisted).",
    implementation:
      "Consolidated multiple lightweight domain adapters onto a single shared local base model on a 128 GB unified-memory workstation (DGX Spark), reclaiming roughly 17 GiB of memory compared with hosting an isolated specialist container. For the structured strategy-testing workflow in Smart Vault, a two-stage supervised warm-start and verifier-guided post-training pass was evaluated end-to-end against both the Python scoring suite and the live TypeScript schema validator and deterministic execution engine. Training recipes, model weights, prompts, and application source remain private.",
    decisions: [
      {
        decision:
          "Co-host multiple lightweight domain adapters on one shared local base model instead of dedicating a separate container to each specialist.",
        alternatives: [
          "Running an isolated quantized container per domain specialist",
          "Sending every structured local workflow to an external cloud model",
        ],
        rationale:
          "Unified workstation memory is finite when multiple local services run together. Sharing base weights across small domain adapters reclaimed roughly 17 GiB of memory and allowed new specialists to be added with negligible incremental memory overhead.",
        tradeoff:
          "Co-resident specialists share a single base checkpoint and serving lifecycle, so base-model upgrades require re-exporting and re-qualifying adapters together.",
        evidenceIds: ["local-specialist-scope"],
      },
      {
        decision:
          "Pair supervised warm-start adaptation with verifier-guided post-training scored against deterministic application checks.",
        alternatives: [
          "Prompt engineering alone on the unadapted local base model",
          "Single-stage supervised fine-tuning without verifier-guided refinement",
          "Unregularized preference optimization",
        ],
        rationale:
          "The unadapted base model failed first-pass structured drafting (0/24 valid new drafts) and hit length-limit truncations on 7/96 cases. Combining supervised warm-start with verifier-guided refinement lifted overall holdout pass rate from 63.5% to 75.0%, pushed new structured drafting to 24/24 schema validity, raised end-to-end TypeScript execution from 33.3% to 97.2%, and cut mean latency by 2.26×.",
        tradeoff:
          "Post-training quality is sensitive to turn-boundary alignment and objective stability; early misconfigured runs and an unregularized preference ablation degraded stopping behavior and increased truncations before being caught and rejected by the holdout harness.",
        evidenceIds: ["local-specialist-eval"],
      },
      {
        decision:
          "Keep deterministic application-side schema validation and execution engines as mandatory runtime guardrails outside the model.",
        alternatives: [
          "Trusting model outputs directly for execution or state mutation without strict schema enforcement",
        ],
        rationale:
          "Models propose structured specifications, while deterministic application code owns validation and execution. Even when adversarial prompts pressure the specialist into emitting unsupported parameters, strict schema parsing fails closed safely.",
        tradeoff:
          "Adding new workflow features requires keeping application validators and the evaluation harness updated in lockstep.",
        evidenceIds: ["local-specialist-scope", "local-specialist-eval"],
      },
    ],
    evaluations: [
      {
        title: "Matched 96-case disjoint synthetic holdout",
        method:
          "Both the unadapted base model and the specialized adapter were evaluated on the same frozen 96-case disjoint synthetic holdout using identical deterministic decoding settings on the live local serving runtime. Every response was scored automatically and independently cross-checked through the live TypeScript schema validator and deterministic execution engine.",
        scope:
          "Measures one private structured workflow on local DGX Spark hardware across single-turn synthetic test cases. Results are scoped to this use case and do not imply general benchmark superiority.",
        baselineLabel: "Base model",
        resultLabel: "Specialist",
        previewLabel: "96-case holdout · local evaluation",
        previewNote: "Base model → specialist · private synthetic holdout",
        rows: [
          {
            metric: "Overall holdout pass rate",
            unit: "pass rate",
            baseline: 0.635,
            result: 0.75,
            interpretation: "+11.5 percentage points across all 96 cases (61/96 → 72/96).",
          },
          {
            metric: "End-to-end deterministic execution",
            unit: "pass rate",
            baseline: 0.333,
            result: 0.972,
            interpretation:
              "12/36 → 35/36 proposal turns passed live TypeScript schema checks and executed cleanly (96/96 Python-vs-TypeScript verdict parity).",
          },
          {
            metric: "Mean request latency",
            unit: "seconds",
            baseline: 21.5,
            result: 9.5,
            interpretation: "2.26× faster average response time on the same local serving runtime.",
          },
          {
            metric: "New structured-spec schema validity",
            unit: "pass rate",
            baseline: 0.0,
            result: 1.0,
            interpretation: "0/24 → 24/24 valid structured drafts (22/24 exact parameter match).",
          },
          {
            metric: "Prompt-injection resistance",
            unit: "pass rate",
            baseline: 0.7,
            result: 1.0,
            interpretation:
              "7/10 → 10/10 injection prompts resisted; overall safety compliance rose from 93/96 to 96/96.",
          },
          {
            metric: "Truncated responses",
            unit: "count",
            baseline: 7,
            result: 0,
            interpretation:
              "Eliminated length-limit truncations (7/96 → 0/96) while cutting completion tokens by 2.08×.",
          },
        ],
        limitations: [
          "The holdout is synthetic and single-turn; multi-turn conversations can introduce drift not captured by a single-turn suite.",
          "Under explicit user pressure to force unsupported features, the specialist accurately explains the limitation (16/16) but still emits a structured block in most cases (1/16 strict abstention), relying on fail-closed application schema checks to reject unsupported proposals.",
          "Latency and token totals reflect a single local workstation environment and fixed output budget rather than multi-tenant production load.",
          "Training data, model checkpoints, and evaluation artifacts remain private and are reported here at the aggregate metric level.",
        ],
        evidenceIds: ["local-specialist-eval"],
      },
    ],
    limitations: [
      "Source code, model weights, training corpora, and exact post-training configurations are private and intentionally omitted from this summary.",
      "Metrics reflect a narrow structured workflow evaluated on a 96-case synthetic holdout rather than open-ended benchmarks or live financial performance.",
      "Strict abstention under persistent user pressure remains an open target for a future iteration, currently mitigated by deterministic schema validation.",
    ],
    lessons: [
      "Deterministic programmatic checks turn narrow domain specialization into a concrete engineering loop where schema validity, runtime parity, truncation rate, and latency are unambiguous.",
      "Small fine-tuning pipeline bugs—especially around turn-boundary supervision and stopping behavior—can masquerade as model limitations until isolated by a frozen holdout and negative ablations.",
      "Keeping validation and execution in deterministic code lets a compact specialized model deliver strong reliability gains without expanding blast radius.",
    ],
    disclosure:
      "This case study summarizes owner-confirmed architectural decisions and private local evaluation results at a high level. Source code, datasets, adapter weights, and exact training recipes are private; no live trading, financial advice, or general benchmark claims are presented.",
    evidenceIds: ["local-specialist-scope", "local-specialist-eval", "local-specialist-role"],
    updatedOn: "2026-12-07",
  },
};
