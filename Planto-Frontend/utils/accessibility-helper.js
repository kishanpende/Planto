// Helper functions for accessibility
export const createAccessibilityProps = (label, hint, isButton = false) => {
  return {
    accessible: true,
    accessibilityLabel: label,
    accessibilityHint: hint,
    ...(isButton && { accessibilityRole: "button" }),
  }
}

export const createImageAccessibilityProps = (label) => {
  return {
    accessible: true,
    accessibilityLabel: label,
    accessibilityRole: "image",
  }
}

export default {
  createAccessibilityProps,
  createImageAccessibilityProps,
}
