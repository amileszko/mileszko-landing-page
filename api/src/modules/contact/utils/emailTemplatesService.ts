const getSubjectFromTemplate = (template: string): string => {
  const match = /<title>([\s\S]*?)<\/title>/i.exec(template);

  return match ?
    match[1]
      .replaceAll(/\s+/g, " ")
      .trim() :
    "";
};

export const emailTemplatesService = {
  getSubjectFromTemplate,
};
