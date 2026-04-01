import { View, Text, StyleSheet } from "react-native";

const PropertyBadge = ({ label, colors, size = "medium" }) => {
  const sizeStyles = {
    small: {
      paddingHorizontal: 8,
      paddingVertical: 4,
      fontSize: 10,
    },
    medium: {
      paddingHorizontal: 10,
      paddingVertical: 5,
      fontSize: 12,
    },
    large: {
      paddingHorizontal: 12,
      paddingVertical: 6,
      fontSize: 14,
    },
  };

  return (
    <View
      style={[
        styles.badge,
        { backgroundColor: colors.primary + "15" },
        {
          paddingHorizontal: sizeStyles[size].paddingHorizontal,
          paddingVertical: sizeStyles[size].paddingVertical,
        },
      ]}
    >
      <Text style={[styles.text, { color: colors.primary, fontSize: sizeStyles[size].fontSize }]}>{label}</Text>
    </View>
  );
};

const styles = StyleSheet.create({
  badge: {
    borderRadius: 12,
    marginRight: 8,
    marginBottom: 8,
  },
  text: {
    fontWeight: "500",
  },
});

export default PropertyBadge;