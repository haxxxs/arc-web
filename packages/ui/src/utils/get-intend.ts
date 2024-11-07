export const getIndent = (length: number) => {
  if (length < 10) {
    return "sm";
  }
  if (length < 100) {
    return "md";
  }
  return "lg";
};
