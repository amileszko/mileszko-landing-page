const getSubjectFromTemplate = (template: string): string => {
  const match = /<title>(.*?)<\/title>/i.exec(template);

  return match ? match[1] : "";
};

export const emailTemplatesService = {
  getSubjectFromTemplate,
};
