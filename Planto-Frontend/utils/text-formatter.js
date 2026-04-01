// Safe text rendering utility
export const safeRenderText = (content, fallbackText = "") => {
  if (content === null || content === undefined) {
    return fallbackText;
  }

  if (typeof content === "object") {
    try {
      return JSON.stringify(content);
    } catch (e) {
      return fallbackText || "Object data (cannot display)";
    }
  }

  return content.toString();
};

export default {
  safeRenderText
};
