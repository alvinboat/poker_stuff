/** Straight quotes and apostrophes to printed ones, so authors can type plainly. */
export const curly = (text: string) =>
  text.replace(/(?<![\w.,?!%)])"(?=[\w$])/g, "“").replace(/"/g, "”").replace(/'/g, "’");
