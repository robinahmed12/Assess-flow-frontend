import { ROUTES } from "@/src/config/routes";

export const blogCategories = {
  "assessment-design": "Assessment design",
  "candidate-experience": "Candidate experience",
  evaluation: "Evaluation",
} as const;

export type BlogCategory = keyof typeof blogCategories;

type ArticleSection = {
  id: string;
  title: string;
  paragraphs: readonly string[];
  points?: readonly string[];
};

export type BlogArticle = {
  slug: string;
  title: string;
  description: string;
  category: BlogCategory;
  publishedAt: string;
  cover: string;
  introduction: string;
  sections: readonly ArticleSection[];
  related: readonly string[];
};

export const blogAuthor = "AssessFlow Editorial";

export const blogArticles: readonly BlogArticle[] = [
  {
    slug: "design-a-role-relevant-technical-assessment",
    title: "How to design a role-relevant technical assessment",
    description: "Turn the work a role actually involves into a focused assessment, with prompts and review criteria your hiring team can agree on.",
    category: "assessment-design",
    publishedAt: "2026-12-14",
    cover: "/capabilities/assessment-builder.svg",
    introduction: "A technical assessment starts with a decision your hiring team needs to make. Before you pick a question format or set a time limit, decide which part of the job you want the candidate to demonstrate and what evidence would help you evaluate it.",
    sections: [
      {
        id: "start-with-the-work",
        title: "Start with a task from the role",
        paragraphs: [
          "Ask the hiring manager for an example of work a new hire would do in their first few months. For a backend developer, that might mean reading an API contract and handling invalid input. For a support engineer, it might mean diagnosing a failed request and explaining the next step.",
          "Turn that example into a self-contained prompt. Provide the context, inputs, expected deliverable, and any assumptions the candidate may make. Use synthetic data and strip away internal tooling or terminology that only your team would know.",
        ],
      },
      {
        id: "choose-question-formats",
        title: "Choose a format for each skill",
        paragraphs: ["AssessFlow supports multiple-choice, written, and coding questions. Pick the format based on the evidence you want to review."],
        points: [
          "Use multiple choice for a question with a clear correct answer, such as identifying which input violates a stated contract.",
          "Use a written response when you want the candidate to explain a trade-off or describe how they would investigate a problem.",
          "Use a coding question when you need to see the implementation. Specify the expected inputs and outputs and give a worked example.",
        ],
      },
      {
        id: "define-review-criteria",
        title: "Agree on review criteria before inviting candidates",
        paragraphs: [
          "Write a short rubric alongside the prompt. For an input-validation exercise, you could score whether the solution handles the specified cases, whether errors are understandable, and whether the implementation is easy to follow. Describe what partial credit looks like for each criterion.",
          "Have a teammate work through the task and score the response using the rubric. If they make assumptions the prompt never stated or interpret the scoring differently, revise the prompt or rubric before you share the assessment.",
        ],
      },
    ],
    related: ["build-a-reusable-question-bank", "score-technical-submissions-consistently"],
  },
  {
    slug: "build-a-reusable-question-bank",
    title: "Build a question bank your team can reuse",
    description: "Keep prompts, expected answers, and review notes easy to find when you assemble your next assessment.",
    category: "assessment-design",
    publishedAt: "2026-12-14",
    cover: "/capabilities/question-bank.svg",
    introduction: "A question bank is most valuable when a teammate can take a question they did not write, understand the skill it measures, and decide whether it belongs in an assessment.",
    sections: [
      {
        id: "write-for-reuse",
        title: "Make the question stand on its own",
        paragraphs: [
          "Give each question a descriptive title tied to a skill or task. Include the context a candidate needs in the prompt itself, especially when it was first written for an assessment that provides background elsewhere.",
          "Keep an expected answer or scoring notes alongside the question in your team's review materials. For a coding exercise, include boundary cases. For an open-ended response, document acceptable approaches and what would earn partial credit.",
        ],
      },
      {
        id: "assemble-an-assessment",
        title: "Assemble assessments around the hiring decision",
        paragraphs: [
          "Use the AssessFlow question library to bring existing questions into a new assessment. Read the selected prompts together before publishing. Two useful questions may still measure the same skill or assume different experience levels.",
          "Remove overlap and check that the total effort fits the time allowed. Give candidates consistent instructions about response format, permitted resources, and any assumptions they can make.",
        ],
      },
      {
        id: "maintain-the-library",
        title: "Use review notes to maintain the library",
        paragraphs: [
          "After a hiring round, ask reviewers which prompts produced ambiguous answers or required repeated clarification. Flag those questions for revision and keep a record of what changed so the next reviewer understands the reasoning.",
          "Revisit questions when the role changes. Retire a prompt if it no longer reflects the work or if your team cannot agree on what a strong response should show.",
        ],
      },
    ],
    related: ["design-a-role-relevant-technical-assessment", "score-technical-submissions-consistently"],
  },
  {
    slug: "prepare-candidates-for-a-timed-assessment",
    title: "Help candidates prepare for a timed assessment",
    description: "Set clear expectations before the timer starts, from invitation instructions to what happens after submission.",
    category: "candidate-experience",
    publishedAt: "2026-12-14",
    cover: "/capabilities/assessment-workspace.svg",
    introduction: "A good invitation tells candidates what they will do, how much time they should set aside, and who to contact if they have questions before starting.",
    sections: [
      {
        id: "write-a-clear-invitation",
        title: "Write an invitation candidates can act on",
        paragraphs: ["Place practical details near the assessment link, either in the invitation or in a separate message the candidate can refer back to."],
        points: [
          "Name the role, list the types of questions, and explain what the assessment is meant to evaluate.",
          "State the time limit and any completion deadline, including the time zone if you give a specific time.",
          "Explain which resources candidates may use and give them a contact for access issues or accommodation requests.",
        ],
      },
      {
        id: "check-the-candidate-view",
        title: "Walk through the candidate experience",
        paragraphs: [
          "Use a test invitation to read the instructions, open the timed assessment, and submit a response. Check that the question wording, estimated effort, and timer match what you communicated.",
          "If the assessment includes coding or written questions, be explicit about the expected deliverable. Tell candidates whether they should provide only the solution or also explain their reasoning, and how to handle a question they cannot finish.",
        ],
      },
      {
        id: "explain-what-follows",
        title: "Explain what happens after submission",
        paragraphs: [
          "Tell candidates who will follow up and what kind of update to expect. If you provide a review window, use one your team can meet and let candidates know if it changes.",
          "Give the recruiting team a clear way to record candidate questions. Feedback about unclear instructions or timing can inform the next version of the assessment.",
        ],
      },
    ],
    related: ["design-a-role-relevant-technical-assessment", "score-technical-submissions-consistently"],
  },
  {
    slug: "score-technical-submissions-consistently",
    title: "Score technical submissions with a shared rubric",
    description: "Give reviewers a common method for evaluating written and coding answers alongside multiple-choice scores.",
    category: "evaluation",
    publishedAt: "2026-12-14",
    cover: "/capabilities/evaluation-scoring.svg",
    introduction: "Two reviewers can read the same answer and focus on different details. A shared rubric defines what to look for, how to award partial credit, and what to record when their scores differ.",
    sections: [
      {
        id: "write-observable-criteria",
        title: "Write criteria reviewers can observe",
        paragraphs: [
          "Tie each criterion to the prompt. If the exercise asks for a function that processes a list of records, assess whether the solution produces the stated result, handles the specified edge cases, and explains any requested trade-offs.",
          "Describe what full, partial, and no credit look like. Keep the examples flexible enough to recognize a valid solution that differs from your reference answer.",
        ],
      },
      {
        id: "calibrate-reviewers",
        title: "Calibrate on a sample response",
        paragraphs: [
          "Ask reviewers to score a synthetic example independently. Compare how they applied each criterion and discuss where the rubric left room for different readings. Update the rubric before reviewing candidate submissions.",
          "AssessFlow automatically scores multiple-choice answers. For written and coding responses, reviewers can assign scores and leave feedback. Keep notes tied to something the candidate submitted so the team can revisit the reasoning later.",
        ],
      },
      {
        id: "finalize-results",
        title: "Check feedback before finalizing results",
        paragraphs: [
          "Confirm every response has been reviewed, reconcile any scoring differences, and read candidate-facing feedback for clarity. Describe what the response achieved and where it fell short of the task requirements.",
          "Finalize scores and release results when the review is complete. Keep the assessment outcome in context when you discuss the hiring decision with the rest of the team.",
        ],
      },
    ],
    related: ["design-a-role-relevant-technical-assessment", "build-a-reusable-question-bank"],
  },
];

export const featuredArticle = blogArticles[0];

export function getBlogArticle(slug: string) {
  return blogArticles.find((article) => article.slug === slug);
}

export function blogArticleHref(slug: string) {
  return `${ROUTES.blog}/${slug}`;
}

export function formatBlogDate(date: string) {
  return new Intl.DateTimeFormat("en", { dateStyle: "long", timeZone: "UTC" }).format(new Date(date));
}
