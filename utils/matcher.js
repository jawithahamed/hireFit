const SKILLS = [
  ["JavaScript", "javascript", "es6"],
  ["TypeScript", "typescript"],
  ["HTML", "html", "html5"],
  ["CSS", "css", "css3"],
  ["React", "react", "reactjs", "react.js"],
  ["Next.js", "next.js", "nextjs"],
  ["Redux", "redux"],
  ["Angular", "angular"],
  ["Vue", "vue", "vue.js", "vuejs"],
  ["Node.js", "node", "node.js", "nodejs"],
  ["Express", "express", "express.js", "expressjs"],
  ["MongoDB", "mongodb", "mongo"],
  ["Mongoose", "mongoose"],
  ["MySQL", "mysql"],
  ["PostgreSQL", "postgresql", "postgres"],
  ["SQL", "sql"],
  ["Redis", "redis"],
  ["Firebase", "firebase"],
  ["REST APIs", "rest", "restful", "rest api", "rest apis"],
  ["GraphQL", "graphql"],
  ["JWT", "jwt", "json web token"],
  ["WebSockets", "websocket", "websockets", "socket.io"],
  ["Git", "git"],
  ["GitHub", "github"],
  ["Docker", "docker"],
  ["Kubernetes", "kubernetes"],
  ["AWS", "aws"],
  ["Azure", "azure"],
  ["CI/CD", "ci/cd"],
  ["Linux", "linux"],
  ["Python", "python"],
  ["Java", "java"],
  ["C++", "c++"],
  ["C#", "c#"],
  ["PHP", "php"],
  ["Django", "django"],
  ["Flask", "flask"],
  ["Spring Boot", "spring boot", "springboot"],
  ["Tailwind", "tailwind", "tailwindcss"],
  ["Bootstrap", "bootstrap"],
  ["Sass", "sass", "scss"],
  ["Testing", "jest", "mocha", "unit testing", "unit tests", "testing"],
  ["Postman", "postman"],
  ["Agile", "agile", "scrum"],
  ["Vercel", "vercel"],
  ["Vite", "vite"],
  ["Webpack", "webpack"],
  ["Responsive Design", "responsive"],
  ["Authentication", "authentication", "oauth"],
  ["Data Structures", "data structures", "dsa", "algorithms"],
  ["OOP", "oop", "object-oriented", "object oriented"],
];

const VERBS = [
  "built", "developed", "designed", "implemented", "deployed", "created",
  "integrated", "optimized", "led", "automated", "secured", "prevented",
  "launched", "engineered", "improved", "reduced", "managed", "architected",
];

const esc = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

const has = (text, aliases) =>
  aliases.some((a) =>
    new RegExp(`(^|[^a-z0-9+#])${esc(a)}(?![a-z0-9+#])`).test(text)
  );

function analyze(resumeText, jdText, pages = 1) {
  const r = resumeText.toLowerCase();
  const j = jdText.toLowerCase();

  const required = SKILLS.filter(([, ...a]) => has(j, a)).map(([n]) => n);
  if (required.length < 3) {
    return { error: "Could not find enough skills in this job description. Paste the full text." };
  }

  const inResume = SKILLS.filter(([, ...a]) => has(r, a)).map(([n]) => n);
  const matched = required.filter((s) => inResume.includes(s));
  const missing = required.filter((s) => !inResume.includes(s));
  const extra = inResume.filter((s) => !required.includes(s));
  const keywordScore = Math.round((matched.length / required.length) * 100);

  const sections = {
    "Contact email": /[\w.+-]+@[\w-]+\.[\w.]+/.test(r),
    "Phone number": /\+?\d[\d\s-]{8,}\d/.test(r),
    "LinkedIn or GitHub": /linkedin|github/.test(r),
    "Summary or objective": /\b(summary|objective|profile)\b/.test(r),
    "Skills": /\bskills?\b/.test(r),
    "Projects": /\bprojects?\b/.test(r),
    "Education": /\beducation\b/.test(r),
    "Experience or internship": /\b(experience|internship|intern)\b/.test(r),
  };
  const sectionScore = Math.round(
    (Object.values(sections).filter(Boolean).length / Object.keys(sections).length) * 100
  );

  const verbs = VERBS.filter((v) => new RegExp(`\\b${v}\\b`).test(r));
  const metrics = (
    r.match(/\d+\s?%|\b\d+\+|\b\d+\s?(users|requests|records|projects|apis|endpoints|months?|weeks?|hours?)\b/g) || []
  ).length;
  const qualityScore = Math.round(
    (Math.min(verbs.length, 5) / 5) * 60 + (Math.min(metrics, 3) / 3) * 40
  );

  const score = Math.round(keywordScore * 0.6 + sectionScore * 0.2 + qualityScore * 0.2);
  const label =
    score >= 80 ? "Strong match" : score >= 60 ? "Good, with room to improve" : "Needs work";

  const suggestions = [];
  if (missing.length) {
    suggestions.push(
      `Add these skills if you genuinely have them: ${missing.join(", ")}. Mention them in Skills or in a project.`
    );
  }
  Object.entries(sections).forEach(([k, ok]) => {
    if (!ok) suggestions.push(`Add a "${k}" section or detail.`);
  });
  if (verbs.length < 5) suggestions.push("Start more bullet points with action verbs like Built, Implemented, Deployed.");
  if (metrics < 2) suggestions.push("Add numbers to your bullets, such as users, percentages or months.");
  if (pages > 1) suggestions.push("Keep your resume to one page as a fresher.");
  if (!suggestions.length) suggestions.push("Great resume. Tailor the summary to each job for the best results.");

  return {
    score, label, keywordScore, sectionScore, qualityScore,
    matched, missing, extra, sections,
    stats: { pages, actionVerbs: verbs.length, metrics },
    suggestions,
  };
}

module.exports = { analyze };