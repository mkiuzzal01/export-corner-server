export const generateSlug = (name: string): string => {
  const raw = `h6564gvdewe433vbfdsf${name}h234h4cxxz67sdseddferffv`;
  return raw.replace(/[^a-z0-9]/gi, '').toLowerCase();
};
