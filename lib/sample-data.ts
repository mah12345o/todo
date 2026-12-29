import { addDays, today } from "./dates";
import type { NotebookData } from "./types";

/**
 * What the app shows the first time it is opened.
 * To start with an empty notebook, return { technologies: [], topics: [] }.
 */
export function sampleData(): NotebookData {
  const now = today();
  const yesterday = addDays(now, -1);
  const dayBefore = addDays(now, -2);

  return {
    technologies: [
      { id: "react", name: "React", goal: "Master hooks and build a full app", level: "Know a little", color: "#7DB4FF" },
      { id: "node", name: "Node.js", goal: "Build and run my first backend", level: "Beginner", color: "#6FD49B" },
      { id: "typescript", name: "TypeScript", goal: "Write proper types in every project", level: "Beginner", color: "#C79BFF" },
    ],
    topics: [
      { id: "1", text: "Express routes", technologyId: "node", day: now, status: "learning", link: "https://expressjs.com" },
      { id: "2", text: "Context API", technologyId: "react", day: now, status: "to-learn" },
      { id: "3", text: "Generics", technologyId: "typescript", day: now, status: "to-learn" },
      { id: "4", text: "useEffect cleanup", technologyId: "react", day: now, status: "learned", learnedOn: now, link: "https://react.dev/learn" },
      { id: "5", text: "Custom hooks", technologyId: "react", day: addDays(now, 1), status: "to-learn", note: "Start from the old form code" },
      { id: "6", text: "Express middleware", technologyId: "node", day: addDays(now, 2), status: "to-learn" },
      { id: "7", text: "React Router", technologyId: "react", day: yesterday, status: "learned", learnedOn: yesterday },
      { id: "8", text: "Interface and type", technologyId: "typescript", day: yesterday, status: "learned", learnedOn: yesterday },
      { id: "9", text: "npm commands", technologyId: "node", day: dayBefore, status: "learned", learnedOn: dayBefore },
    ],
  };
}
