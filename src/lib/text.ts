// For a sentence-case string from facts.ts set in the middle of a sentence: "Submitted to ..." reads "submitted to ...".
export const lowerFirst = (text: string) => `${text.charAt(0).toLowerCase()}${text.slice(1)}`;
