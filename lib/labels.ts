/** The labels written with commas between them, without empty or repeated ones */
export const splitLabels = (text = "") => [...new Set(text.split(",").map((label) => label.trim()).filter(Boolean))];
