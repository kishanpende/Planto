"use client"

import { createStackNavigator } from "@react-navigation/stack"
import { createBottomTabNavigator } from "@react-navigation/bottom-tabs"
import { useAuth } from "../context/AuthContext"
import { useTheme } from "../context/ThemeContext"
import { Feather } from "@expo/vector-icons"
import { View, Text, StyleSheet, Animated, TouchableOpacity, Dimensions } from "react-native"
import { useSafeAreaInsets } from "react-native-safe-area-context"
import { useRef, useEffect } from "react"

// Auth Screens
import LoginScreen from "../screens/auth/LoginScreen"
import SignupScreen from "../screens/auth/SignupScreen"
import SelectRoleScreen from "../screens/auth/SelectRoleScreen"

import HomeScreen from "../screens/main/HomeScreen"
import PlantsScreen from "../screens/plants/PlantsScreen"
import DoctorsScreen from "../screens/doctors/DoctorsScreen"
import MarketplaceScreen from "../screens/marketplace/MarketplaceScreen"
import ProfileScreen from "../screens/main/ProfileScreen"
import AssistantScreen from "../screens/main/AssistantScreen"
import AddPlantScreen from "../screens/main/AddPlantScreen"
import DebugScreen from "../screens/main/DebugScreen"
import CardsScreen from "../screens/main/CardsScreen"
import AchievementsScreen from "../screens/main/AchievementsScreen"

// Payment & Orders Screens
import CheckoutScreen from "../screens/orders/CheckoutScreen"
import ReceiptScreen from "../screens/orders/ReceiptScreen"
import MyOrdersScreen from "../screens/orders/MyOrdersScreen"
import OrderConfirmationScreen from "../screens/orders/OrderConfirmationScreen"

// Other Screens
import PlantDetailScreen from "../screens/plants/PlantDetailScreen"
import ProductDetailScreen from "../screens/marketplace/ProductDetailScreen"
import CartScreen from "../screens/marketplace/CartScreen"

// Seller Screens
import SellerDashboardScreen from "../screens/seller/SellerDashboardScreen"
import NewScreen from "../screens/NewScreen"
import MyProductsScreen from "../screens/seller/MyProductsScreen"
import AddEditProductScreen from "../screens/seller/AddEditProductScreen"
import SellerOrdersScreen from "../screens/seller/SellerOrdersScreen"
import OrderDetailsScreen from "../screens/seller/OrderDetailsScreen"
import NotificationsScreen from "../screens/notification/NotificationsScreen"
import BookConsultation from "../screens/doctors/BookConsultation"
import AddAddress from "../screens/orders/AddAddress"

// Add these imports to your existing AppNavigator.js
import QuizScreen from "../screens/quiz/QuizScreen"
import QuizResultScreen from "../screens/quiz/QuizResultScreen"
import LeaderboardScreen from "../screens/leaderboard/LeaderboardScreen"

// Add these imports to your existing imports in AppNavigator.js
import FeaturedPlantsScreen from "../screens/plants/FeaturedPlantsScreen"
import FeaturedPlantDetailScreen from "../screens/plants/FeaturedPlantDetailScreen"

// Newly added imports
import AccountSettingsScreen from "../screens/account/AccountSettingsScreen"
import HelpSupportScreen from "../screens/support/HelpSupportScreen"
import AboutArvedaScreen from "../screens/about/AboutArvedaScreen"

import NotificationScreen from "../screens/notification/NotificationsScreen" // Add this import
import NotificationDetailScreen from "../screens/notification/NotificationsScreen" // Newly added import

import { useNavigation } from '@react-navigation/native'; // Import for NotificationButton

const Stack = createStackNavigator()
const Tab = createBottomTabNavigator()

// Custom Tab Bar Component
function CustomTabBar({ state, descriptors, navigation }) {
  const { colors } = useTheme()
  const insets = useSafeAreaInsets()
  const { width } = Dimensions.get("window")
  const tabWidth = width / state.routes.length

  // Animation for the active indicator
  const translateX = useRef(new Animated.Value(0)).current

  useEffect(() => {
    Animated.spring(translateX, {
      toValue: state.index * tabWidth,
      useNativeDriver: true,
      friction: 8,
      tension: 70,
    }).start()
  }, [state.index])

  return (
    <View
      style={[
        styles.tabBarContainer,
        {
          backgroundColor: colors.card,
          borderTopColor: colors.border,
          paddingBottom: insets.bottom || 8,
        },
      ]}
    >
      {/* Animated indicator */}
      <Animated.View
        style={[
          styles.indicator,
          {
            backgroundColor: colors.primary + "20",
            width: tabWidth - 20,
            transform: [{ translateX }],
          },
        ]}
      />

      {state.routes.map((route, index) => {
        const { options } = descriptors[route.key]
        const label = options.tabBarLabel || options.title || route.name
        const isFocused = state.index === index

        const onPress = () => {
          const event = navigation.emit({
            type: "tabPress",
            target: route.key,
            canPreventDefault: true,
          })

          if (!isFocused && !event.defaultPrevented) {
            if (route.name === "Marketplace") {
              // Reset the Marketplace stack to root screen when switching to Marketplace tab
              navigation.navigate("Marketplace", { screen: "MarketplaceHome" })
            } else {
              navigation.navigate(route.name)
            }
          }
        }

        // Get icon based on route name
        let iconName
        switch (route.name) {
          case "Home":
            iconName = "home"
            break
          case "Marketplace":
            iconName = "shopping-bag"
            break
          case "Doctors":
            iconName = "user-plus"
            break
          case "Quiz":
            iconName = "box"
            break
          case "Profile":
            iconName = "user"
            break
          case "HelpSupport":
            iconName = "help-circle"
            break
          default:
            iconName = "circle"
        }

        return (
          <TouchableOpacity
            key={index}
            accessibilityRole="button"
            accessibilityState={isFocused ? { selected: true } : {}}
            accessibilityLabel={options.tabBarAccessibilityLabel}
            testID={options.tabBarTestID}
            onPress={onPress}
            style={styles.tabButton}
            activeOpacity={0.7}
          >
            <View style={styles.tabContent}>
              <Animated.View style={[styles.iconContainer, isFocused && { transform: [{ translateY: -4 }] }]}>
                <Feather name={iconName} size={22} color={isFocused ? colors.primary : colors.textSecondary} />
              </Animated.View>

              {isFocused && <Text style={[styles.tabLabel, { color: colors.primary }]}>{label}</Text>}
            </View>
          </TouchableOpacity>
        )
      })}
    </View>
  )
}

const MarketplaceStack = () => {
  return (
    <Stack.Navigator
      screenOptions={{
        headerShown: false,
      }}
    >
      <Stack.Screen name="MarketplaceHome" component={MarketplaceScreen} />
      <Stack.Screen name="ProductDetail" component={ProductDetailScreen} />
      <Stack.Screen name="Cart" component={CartScreen} />
      <Stack.Screen name="Checkout" component={CheckoutScreen} />
      <Stack.Screen name="OrderConfirmation" component={OrderConfirmationScreen} />
      <Stack.Screen name="MyOrders" component={MyOrdersScreen} />
      <Stack.Screen name="Settings" component={AccountSettingsScreen} />
      <Stack.Screen name="HelpSupport" component={HelpSupportScreen} />
      <Stack.Screen name="AboutPlanto" component={AboutArvedaScreen} />
    </Stack.Navigator>
  )
}

// Bottom Tab Navigator
const MainTabNavigator = () => {
  const { colors } = useTheme()

  return (
    <Tab.Navigator
      tabBar={(props) => <CustomTabBar {...props} />}
      screenOptions={{
        headerShown: false,
      }}
    >
      <Tab.Screen name="Home" component={HomeScreen} />
      <Tab.Screen name="Marketplace" component={MarketplaceStack} />
      <Tab.Screen name="Doctors" component={DoctorsScreen} />
      <Tab.Screen name="Quiz" component={QuizScreen} />
      <Tab.Screen name="Profile" component={ProfileScreen} />
    </Tab.Navigator>
  )
}

// Create separate stacks for Auth and Main flows
const AuthStack = () => {
  const { colors } = useTheme()
  
  return (
    <Stack.Navigator
      screenOptions={{
        headerShown: false,
        cardStyle: { backgroundColor: colors.background }
      }}
    >
      <Stack.Screen name="LoginScreen" component={LoginScreen} />
      <Stack.Screen name="SignupScreen" component={SignupScreen} />
      <Stack.Screen name="SelectRole" component={SelectRoleScreen} />
    </Stack.Navigator>
  )
}

// Create a stack navigator for the main app screens
const MainStack = () => {
  return (
    <Stack.Navigator
      screenOptions={{
        headerShown: false,
      }}
    >
      <Stack.Screen name="MainTabs" component={MainTabNavigator} />
      <Stack.Screen 
        name="Notifications" 
        component={NotificationsScreen}
        options={{
          headerShown: false,
        }}
      />
      <Stack.Screen 
        name="NotificationDetail" 
        component={NotificationDetailScreen}
        options={{
          headerShown: false,
        }}
      />
      <Stack.Screen 
        name="SellerDashboard" 
        component={SellerDashboardScreen}
        options={{
          headerShown: false,
        }}
      />
      <Stack.Screen 
        name="Leaderboard" 
        component={LeaderboardScreen}
        options={{
          headerShown: false,
        }}
      />
      <Stack.Screen 
        name="QuizResult" 
        component={QuizResultScreen}
        options={{
          headerShown: false,
        }}
      />
      <Stack.Screen 
        name="PlantDetail" 
        component={PlantDetailScreen}
        options={{
          headerShown: false,
        }}
      />
      <Stack.Screen 
        name="FeaturedPlants" 
        component={FeaturedPlantsScreen}
        options={{
          headerShown: false,
        }}
      />
      <Stack.Screen 
        name="FeaturedPlantDetail" 
        component={FeaturedPlantDetailScreen}
        options={{
          headerShown: false,
        }}
      />
      <Stack.Screen 
        name="AccountSettings" 
        component={AccountSettingsScreen}
        options={{
          headerShown: false,
        }}
      />
      <Stack.Screen 
        name="HelpSupport" 
        component={HelpSupportScreen}
        options={{
          headerShown: false,
        }}
      />
      <Stack.Screen 
        name="AboutPlanto" 
        component={AboutArvedaScreen}
        options={{
          headerShown: false,
        }}
      />
      <Stack.Screen 
        name="BookConsultation" 
        component={BookConsultation}
        options={{
          headerShown: false,
        }}
      />
      <Stack.Screen 
        name="AddAddress" 
        component={AddAddress}
        options={{
          headerShown: false,
        }}
      />
      <Stack.Screen 
        name="MyProducts" 
        component={MyProductsScreen}
        options={{
          headerShown: false,
        }}
      />
      <Stack.Screen 
        name="AddEditProduct" 
        component={AddEditProductScreen}
        options={{
          headerShown: false,
        }}
      />
      <Stack.Screen 
        name="SellerOrders" 
        component={SellerOrdersScreen}
        options={{
          headerShown: false,
        }}
      />
      <Stack.Screen 
        name="OrderDetails" 
        component={OrderDetailsScreen}
        options={{
          headerShown: false,
        }}
      />
      <Stack.Screen 
        name="Cards" 
        component={CardsScreen}
        options={{
          headerShown: false,
        }}
      />
      <Stack.Screen 
        name="Settings" 
        component={AccountSettingsScreen}
        options={{
          headerShown: false,
        }}
      />
      <Stack.Screen 
        name="Achievements" 
        component={AchievementsScreen}
        options={{
          headerShown: false,
        }}
      />
    </Stack.Navigator>
  )
}

// Main Navigator
function AppNavigator() {
  const { isAuthenticated } = useAuth()
  const { colors } = useTheme()

  return (
    <Stack.Navigator
      screenOptions={{
        headerShown: false,
        cardStyle: { backgroundColor: colors.background }
      }}
    >
      {!isAuthenticated ? (
        <Stack.Screen name="Auth" component={AuthStack} />
      ) : (
        <Stack.Screen name="Main" component={MainStack} />
      )}
    </Stack.Navigator>
  )
}

// Example usage in a component
const NotificationButton = () => {
  const navigation = useNavigation();
  
  return (
    <TouchableOpacity 
      onPress={() => navigation.navigate('Notifications')}
      style={styles.iconButton}
    >
      <Feather name="bell" size={24} color={colors.text} />
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  tabBarContainer: {
    flexDirection: "row",
    height: 60,
    borderTopWidth: 1,
    position: "relative",
  },
  indicator: {
    height: 40,
    position: "absolute",
    top: 10,
    left: 10,
    borderRadius: 20,
    zIndex: 0,
  },
  tabButton: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  tabContent: {
    alignItems: "center",
    justifyContent: "center",
    height: "100%",
  },
  iconContainer: {
    justifyContent: "center",
    alignItems: "center",
    zIndex: 1,
  },
  tabLabel: {
    fontSize: 11,
    fontWeight: "400",
    marginTop: 2,
  },
  iconButton: {
    padding: 10,
  },
})

export default AppNavigator
