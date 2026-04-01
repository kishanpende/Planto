import { TouchableOpacity, Text, StyleSheet, ActivityIndicator, View } from "react-native"
import { Feather } from "@expo/vector-icons"

const Button = ({
  title,
  onPress,
  variant = "default",
  size = "medium",
  disabled = false,
  loading = false,
  icon,
  iconPosition = "left",
  style,
  textStyle,
  ...props
}) => {
  // Determine button style based on variant
  const getButtonStyle = () => {
    switch (variant) {
      case "outline":
        return styles.outlineButton
      case "ghost":
        return styles.ghostButton
      case "link":
        return styles.linkButton
      default:
        return styles.defaultButton
    }
  }

  // Determine text style based on variant
  const getTextStyle = () => {
    switch (variant) {
      case "outline":
        return styles.outlineButtonText
      case "ghost":
        return styles.ghostButtonText
      case "link":
        return styles.linkButtonText
      default:
        return styles.defaultButtonText
    }
  }

  // Determine size style
  const getSizeStyle = () => {
    switch (size) {
      case "small":
        return styles.smallButton
      case "large":
        return styles.largeButton
      default:
        return styles.mediumButton
    }
  }

  // Determine text size style
  const getTextSizeStyle = () => {
    switch (size) {
      case "small":
        return styles.smallButtonText
      case "large":
        return styles.largeButtonText
      default:
        return styles.mediumButtonText
    }
  }

  // Render icon if provided
  const renderIcon = () => {
    if (!icon) return null

    return (
      <Feather
        name={icon}
        size={size === "small" ? 14 : size === "large" ? 20 : 16}
        color={variant === "default" ? "#FFFFFF" : "#4A6572"}
        style={iconPosition === "left" ? styles.leftIcon : styles.rightIcon}
      />
    )
  }

  return (
    <TouchableOpacity
      style={[styles.button, getButtonStyle(), getSizeStyle(), disabled && styles.disabledButton, style]}
      onPress={onPress}
      disabled={disabled || loading}
      activeOpacity={0.7}
      {...props}
    >
      {loading ? (
        <ActivityIndicator size="small" color={variant === "default" ? "#FFFFFF" : "#4A6572"} />
      ) : (
        <View style={styles.buttonContent}>
          {icon && iconPosition === "left" && renderIcon()}
          <Text style={[getTextStyle(), getTextSizeStyle(), disabled && styles.disabledButtonText, textStyle]}>
            {title}
          </Text>
          {icon && iconPosition === "right" && renderIcon()}
        </View>
      )}
    </TouchableOpacity>
  )
}

const styles = StyleSheet.create({
  button: {
    borderRadius: 8,
    justifyContent: "center",
    alignItems: "center",
  },
  buttonContent: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
  },
  defaultButton: {
    backgroundColor: "#4A6572",
  },
  outlineButton: {
    backgroundColor: "transparent",
    borderWidth: 1,
    borderColor: "#4A6572",
  },
  ghostButton: {
    backgroundColor: "transparent",
  },
  linkButton: {
    backgroundColor: "transparent",
    paddingHorizontal: 0,
    paddingVertical: 0,
  },
  smallButton: {
    paddingVertical: 8,
    paddingHorizontal: 12,
  },
  mediumButton: {
    paddingVertical: 12,
    paddingHorizontal: 16,
  },
  largeButton: {
    paddingVertical: 16,
    paddingHorizontal: 24,
  },
  disabledButton: {
    backgroundColor: "#E0E0E0",
    borderColor: "#E0E0E0",
  },
  defaultButtonText: {
    color: "#FFFFFF",
    fontWeight: "500",
  },
  outlineButtonText: {
    color: "#4A6572",
    fontWeight: "500",
  },
  ghostButtonText: {
    color: "#4A6572",
    fontWeight: "500",
  },
  linkButtonText: {
    color: "#4A6572",
    fontWeight: "500",
    textDecorationLine: "underline",
  },
  smallButtonText: {
    fontSize: 12,
  },
  mediumButtonText: {
    fontSize: 14,
  },
  largeButtonText: {
    fontSize: 16,
  },
  disabledButtonText: {
    color: "#9E9E9E",
  },
  leftIcon: {
    marginRight: 8,
  },
  rightIcon: {
    marginLeft: 8,
  },
})

export default Button
