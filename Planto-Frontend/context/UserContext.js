import React, { createContext, useState, useContext, useEffect } from 'react';
import apiService from '../services/apiService';
import { useAuth } from './AuthContext';
import { useToast } from '../components/ui/toast';

const UserContext = createContext();

export const useUser = () => useContext(UserContext);

export const UserProvider = ({ children }) => {
  const { isAuthenticated } = useAuth();
  const [userProfile, setUserProfile] = useState(null);
  const [userStats, setUserStats] = useState(null);
  const [userAchievements, setUserAchievements] = useState([]);
  const [userCards, setUserCards] = useState([]);
  const [loading, setLoading] = useState(false);
  const { toast } = useToast();

  // Fetch user profile data when authenticated
  useEffect(() => {
    if (isAuthenticated) {
      fetchUserProfile();
      fetchUserStats();
      fetchUserAchievements();
    } else {
      // Reset state when logged out
      setUserProfile(null);
      setUserStats(null);
      setUserAchievements([]);
      setUserCards([]);
    }
  }, [isAuthenticated]);

  // Fetch user profile
  const fetchUserProfile = async () => {
    setLoading(true);
    try {
      const response = await apiService.get('/auth/me');
      if (response.data.success) {
        setUserProfile(response.data.data);
      }
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to load profile data",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  // Fetch user stats
  const fetchUserStats = async () => {
    setLoading(true);
    try {
      const response = await apiService.get('/users/stats');
      if (response.data.success) {
        setUserStats(response.data.data);
        
        // If cards are included in stats, update them
        if (response.data.data.cards) {
          setUserCards(response.data.data.cards);
        }
      }
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to load user stats",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  // Fetch user achievements
  const fetchUserAchievements = async () => {
    setLoading(true);
    try {
      const response = await apiService.get('/achievements/user');
      if (response.data.success) {
        setUserAchievements(response.data.data);
      }
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to load achievements",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  // Update user XP
  const updateXP = async (xpAmount) => {
    try {
      const response = await apiService.put('/users/xp', { xp: xpAmount });
      if (response.data.success) {
        // Refresh user stats after XP update
        fetchUserStats();
        return true;
      }
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to update XP",
        variant: "destructive",
      });
      return false;
    }
  };

  // Update user profile
  const updateProfile = async (profileData) => {
    try {
      const response = await apiService.put('/users/profile', profileData);
      if (response.data.success) {
        setUserProfile(response.data.data);
        toast({
          title: "Success",
          description: "Profile updated successfully",
          variant: "success",
        });
        return true;
      }
    } catch (error) {
      toast({
        title: "Error",
        description: error.response?.data?.message || "Failed to update profile",
        variant: "destructive",
      });
      return false;
    }
  };

  // Add a new plant card
  const addCard = async (cardId) => {
    // This would typically be handled by the backend
    // For now, we'll just refresh the user stats which should include updated cards
    await fetchUserStats();
  };

  // New function to update userStats state
  const updateUserStats = (newStats) => {
    setUserStats((prevStats) => ({
      ...prevStats,
      ...newStats,
    }));
  };

  const value = {
    userProfile,
    userStats,
    userAchievements,
    userCards,
    loading,
    fetchUserProfile,
    fetchUserStats,
    fetchUserAchievements,
    updateXP,
    updateProfile,
    addCard,
    updateUserStats,  // Added here
  };

  return <UserContext.Provider value={value}>{children}</UserContext.Provider>;
};
