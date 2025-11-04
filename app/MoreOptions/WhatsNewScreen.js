import React, { useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  Image,
  StyleSheet,
  SafeAreaView,
  StatusBar,
  Dimensions,
  Platform,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { usePermissions } from '../GlobalVariables/PermissionsContext';

const { width } = Dimensions.get('window');

const WhatsNewPage = () => {
  const {nightMode, setNightMode} = usePermissions();

  // App features data for technician app
  const appFeaturesData = [
    {
      id: 1,
      title: "Smart Work Order Management",
      description: "New AI-powered work order system that automatically categorizes and prioritizes tasks based on urgency and location proximity.",
      image: "https://images.unsplash.com/photo-1581091226825-a6a2a5aee158?w=400&h=250&fit=crop",
      version: "v2.1.0",
      releaseDate: "2024-03-15",
      category: "Management",
      icon: "document-text",
      isNew: true,
      features: ["Auto-categorization", "Priority sorting", "Location-based routing"]
    },
    {
      id: 2,
      title: "Advanced Diagnostic Tools",
      description: "Enhanced diagnostic capabilities with AR overlay, real-time equipment monitoring, and predictive maintenance alerts.",
      image: "https://images.unsplash.com/photo-1581092160562-40aa08e78837?w=400&h=250&fit=crop",
      version: "v2.1.0",
      releaseDate: "2024-03-12",
      category: "Diagnostics",
      icon: "search",
      isNew: true,
      features: ["AR overlay", "Real-time monitoring", "Predictive alerts"]
    },
    {
      id: 3,
      title: "Digital Signature & Reports",
      description: "Streamlined digital signature collection with instant PDF report generation and automated client email delivery.",
      image: "https://images.unsplash.com/photo-1554224155-6726b3ff858f?w=400&h=250&fit=crop",
      version: "v2.0.5",
      releaseDate: "2024-03-10",
      category: "Documentation",
      icon: "create",
      isNew: false,
      features: ["Digital signatures", "PDF reports", "Auto email delivery"]
    },
    {
      id: 4,
      title: "Offline Mode & Sync",
      description: "Work seamlessly without internet connection. All data syncs automatically when connection is restored.",
      image: "https://images.unsplash.com/photo-1551650975-87deedd944c3?w=400&h=250&fit=crop",
      version: "v2.0.8",
      releaseDate: "2024-03-08",
      category: "Connectivity",
      icon: "cloud-offline",
      isNew: false,
      features: ["Offline functionality", "Auto-sync", "Data backup"]
    },
    {
      id: 5,
      title: "Equipment History Tracking",
      description: "Complete equipment service history with maintenance logs, part replacement tracking, and warranty information.",
      image: "https://images.unsplash.com/photo-1581092446317-ad9e20b7e93f?w=400&h=250&fit=crop",
      version: "v2.1.0",
      releaseDate: "2024-03-05",
      category: "Tracking",
      icon: "time",
      isNew: true,
      features: ["Service history", "Parts tracking", "Warranty info"]
    },
    {
      id: 6,
      title: "Team Communication Hub",
      description: "Built-in messaging system with file sharing, voice notes, and real-time location sharing for better team coordination.",
      image: "https://images.unsplash.com/photo-1552664730-d307ca884978?w=400&h=250&fit=crop",
      version: "v2.0.9",
      releaseDate: "2024-03-03",
      category: "Communication",
      icon: "chatbubbles",
      isNew: false,
      features: ["Team messaging", "File sharing", "Location sharing"]
    }
  ];

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffTime = Math.abs(now - date);
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    
    if (diffDays === 1) return '1 day ago';
    if (diffDays < 7) return `${diffDays} days ago`;
    if (diffDays < 30) return `${Math.ceil(diffDays / 7)} weeks ago`;
    return `${Math.ceil(diffDays / 30)} months ago`;
  };

  const getCategoryColor = (category) => {
    const colors = {
      'Management': '#1996D3',
      'Diagnostics': '#FF6B6B',
      'Documentation': '#4ECDC4',
      'Connectivity': '#45B7D1',
      'Tracking': '#96CEB4',
      'Communication': '#FFEAA7'
    };
    return colors[category] || '#1996D3';
  };

  const theme = {
    light: {
      background: '#FFFFFF',
      surface: '#F8FAFC',
      card: '#FFFFFF',
      text: {
        primary: '#1E293B',
        secondary: '#64748B',
        muted: '#94A3B8'
      },
      border: '#E2E8F0',
      accent: '#1996D3',
      shadow: '#000000'
    },
    dark: {
      background: '#0F172A',
      surface: '#1E293B',
      card: '#334155',
      text: {
        primary: '#F1F5F9',
        secondary: '#CBD5E1',
        muted: '#94A3B8'
      },
      border: '#475569',
      accent: '#1996D3',
      shadow: '#000000'
    }
  };

  const currentTheme = nightMode ? theme.dark : theme.light;

  const styles = StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: currentTheme.background,
    },
    header: {
      backgroundColor: currentTheme.background,
      paddingHorizontal: 20,
      paddingTop: Platform.OS === 'ios' ? 10 : 20,
      paddingBottom: 20,
    },
    headerContent: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
    },
    headerLeft: {
      flexDirection: 'row',
      alignItems: 'center',
    },
    logoContainer: {
      width: 48,
      height: 48,
      borderRadius: 24,
      backgroundColor: currentTheme.accent,
      justifyContent: 'center',
      alignItems: 'center',
      marginRight: 16,
    },
    headerTexts: {
      flex: 1,
    },
    headerTitle: {
      fontSize: 28,
      fontWeight: '800',
      color: currentTheme.text.primary,
      letterSpacing: -0.5,
    },
    headerSubtitle: {
      fontSize: 15,
      color: currentTheme.text.secondary,
      marginTop: 2,
      fontWeight: '500',
    },
    themeToggle: {
      width: 44,
      height: 44,
      borderRadius: 22,
      backgroundColor: currentTheme.surface,
      justifyContent: 'center',
      alignItems: 'center',
      shadowColor: currentTheme.shadow,
      shadowOffset: { width: 0, height: 2 },
      shadowOpacity: 0.1,
      shadowRadius: 8,
      elevation: 3,
    },
    content: {
      flex: 1,
      backgroundColor: currentTheme.surface,
    },
    description: {
      paddingHorizontal: 20,
      paddingVertical: 24,
      backgroundColor: currentTheme.background,
      marginBottom: 8,
    },
    descriptionTitle: {
      fontSize: 22,
      fontWeight: '700',
      color: currentTheme.text.primary,
      marginBottom: 8,
      letterSpacing: -0.3,
    },
    descriptionText: {
      fontSize: 16,
      lineHeight: 24,
      color: currentTheme.text.secondary,
      fontWeight: '400',
    },
    featureCard: {
      backgroundColor: currentTheme.card,
      marginHorizontal: 20,
      marginBottom: 20,
      borderRadius: 20,
      overflow: 'hidden',
      shadowColor: currentTheme.shadow,
      shadowOffset: { width: 0, height: 4 },
      shadowOpacity: nightMode ? 0.3 : 0.1,
      shadowRadius: 12,
      elevation: 8,
    },
    imageContainer: {
      position: 'relative',
      height: 200,
      backgroundColor: currentTheme.surface,
    },
    featureImage: {
      width: '100%',
      height: '100%',
      borderTopLeftRadius: 20,
      borderTopRightRadius: 20,
    },
    newBadge: {
      position: 'absolute',
      top: 12,
      right: 12,
      backgroundColor: '#FF4757',
      paddingHorizontal: 12,
      paddingVertical: 6,
      borderRadius: 16,
      shadowColor: '#000',
      shadowOffset: { width: 0, height: 2 },
      shadowOpacity: 0.3,
      shadowRadius: 4,
      elevation: 4,
    },
    newBadgeText: {
      color: '#FFFFFF',
      fontSize: 12,
      fontWeight: '700',
      textTransform: 'uppercase',
    },
    categoryIcon: {
      position: 'absolute',
      top: 12,
      left: 12,
      width: 40,
      height: 40,
      borderRadius: 20,
      justifyContent: 'center',
      alignItems: 'center',
      shadowColor: '#000',
      shadowOffset: { width: 0, height: 2 },
      shadowOpacity: 0.3,
      shadowRadius: 4,
      elevation: 4,
    },
    versionBadge: {
      position: 'absolute',
      bottom: 12,
      right: 12,
      backgroundColor: 'rgba(25, 150, 211, 0.9)',
      paddingHorizontal: 10,
      paddingVertical: 4,
      borderRadius: 12,
    },
    versionText: {
      color: '#FFFFFF',
      fontSize: 12,
      fontWeight: '600',
    },
    cardContent: {
      padding: 20,
    },
    cardTitle: {
      fontSize: 18,
      fontWeight: '700',
      color: currentTheme.text.primary,
      lineHeight: 24,
      marginBottom: 8,
      letterSpacing: -0.2,
    },
    cardDescription: {
      fontSize: 15,
      color: currentTheme.text.secondary,
      lineHeight: 22,
      marginBottom: 16,
      fontWeight: '400',
    },
    featuresContainer: {
      marginBottom: 16,
    },
    featuresTitle: {
      fontSize: 14,
      fontWeight: '600',
      color: currentTheme.text.primary,
      marginBottom: 8,
    },
    featuresList: {
      flexDirection: 'row',
      flexWrap: 'wrap',
    },
    featureItem: {
      flexDirection: 'row',
      alignItems: 'center',
      backgroundColor: currentTheme.accent + '10',
      paddingHorizontal: 10,
      paddingVertical: 4,
      borderRadius: 12,
      marginRight: 8,
      marginBottom: 6,
    },
    featureText: {
      fontSize: 12,
      color: currentTheme.accent,
      fontWeight: '600',
      marginLeft: 4,
    },
    cardFooter: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
    },
    metaInfo: {
      flexDirection: 'row',
      alignItems: 'center',
      flex: 1,
    },
    metaItem: {
      flexDirection: 'row',
      alignItems: 'center',
      marginRight: 20,
    },
    metaText: {
      fontSize: 13,
      color: currentTheme.text.muted,
      marginLeft: 6,
      fontWeight: '500',
    },
    categoryBadge: {
      paddingHorizontal: 12,
      paddingVertical: 6,
      borderRadius: 16,
      backgroundColor: currentTheme.accent + '15',
    },
    categoryText: {
      fontSize: 12,
      fontWeight: '700',
      color: currentTheme.accent,
      textTransform: 'uppercase',
      letterSpacing: 0.5,
    },
    statsContainer: {
      flexDirection: 'row',
      backgroundColor: currentTheme.surface,
      paddingHorizontal: 20,
      paddingVertical: 16,
      marginBottom: 8,
    },
    statItem: {
      flex: 1,
      alignItems: 'center',
    },
    statNumber: {
      fontSize: 20,
      fontWeight: '700',
      color: currentTheme.accent,
    },
    statLabel: {
      fontSize: 12,
      color: currentTheme.text.muted,
      marginTop: 4,
      fontWeight: '500',
    },
  });

  const renderFeatureCard = (item) => (
    <TouchableOpacity 
      key={item.id} 
      style={styles.featureCard} 
      activeOpacity={0.8}
    >
      <View style={styles.imageContainer}>
        <Image source={{ uri: item.image }} style={styles.featureImage} />
        
        {item.isNew && (
          <View style={styles.newBadge}>
            <Text style={styles.newBadgeText}>NEW</Text>
          </View>
        )}
        
        <View style={[styles.categoryIcon, { backgroundColor: getCategoryColor(item.category) }]}>
          <Ionicons name={item.icon} size={20} color="#FFFFFF" />
        </View>
        
        <View style={styles.versionBadge}>
          <Text style={styles.versionText}>{item.version}</Text>
        </View>
      </View>
      
      <View style={styles.cardContent}>
        <Text style={styles.cardTitle}>{item.title}</Text>
        <Text style={styles.cardDescription}>{item.description}</Text>
        
        <View style={styles.featuresContainer}>
          <Text style={styles.featuresTitle}>Key Features:</Text>
          <View style={styles.featuresList}>
            {item.features.map((feature, index) => (
              <View key={index} style={styles.featureItem}>
                <Ionicons name="checkmark-circle" size={12} color={currentTheme.accent} />
                <Text style={styles.featureText}>{feature}</Text>
              </View>
            ))}
          </View>
        </View>
        
        <View style={styles.cardFooter}>
          <View style={styles.metaInfo}>
            <View style={styles.metaItem}>
              <Ionicons name="calendar" size={14} color={currentTheme.text.muted} />
              <Text style={styles.metaText}>{formatDate(item.releaseDate)}</Text>
            </View>
            <View style={styles.metaItem}>
              <Ionicons name="code-working" size={14} color={currentTheme.text.muted} />
              <Text style={styles.metaText}>{item.version}</Text>
            </View>
          </View>
          <View style={[styles.categoryBadge, { backgroundColor: getCategoryColor(item.category) + '20' }]}>
            <Text style={[styles.categoryText, { color: getCategoryColor(item.category) }]}>
              {item.category}
            </Text>
          </View>
        </View>
      </View>
    </TouchableOpacity>
  );

  const newFeaturesCount = appFeaturesData.filter(item => item.isNew).length;
  const totalFeatures = appFeaturesData.length;
  const latestVersion = "v2.1.0";

  return (
    <SafeAreaView style={styles.container}>
     
      
      {/* Header */}
      <View style={styles.header}>
        <View style={styles.headerContent}>
          <View style={styles.headerLeft}>
            <View style={styles.logoContainer}>
              <Ionicons name="construct" size={24} color="#FFFFFF" />
            </View>
            <View style={styles.headerTexts}>
              <Text style={styles.headerTitle}>What's New</Text>
              <Text style={styles.headerSubtitle}>Latest App Features & Updates</Text>
            </View>
          </View>
          
        
        </View>
      </View>

      {/* Content */}
      <ScrollView 
        style={styles.content} 
        showsVerticalScrollIndicator={false}
        bounces={true}
      >
        {/* Description */}
        <View style={styles.description}>
          <Text style={styles.descriptionTitle}>Recent Updates & Features</Text>
          <Text style={styles.descriptionText}>
            Discover the latest features and improvements in your technician app. Stay updated with new tools and capabilities designed to enhance your workflow.
          </Text>
        </View>

        {/* Stats */}
        <View style={styles.statsContainer}>
          <View style={styles.statItem}>
            <Text style={styles.statNumber}>{newFeaturesCount}</Text>
            <Text style={styles.statLabel}>New Features</Text>
          </View>
          <View style={styles.statItem}>
            <Text style={styles.statNumber}>{totalFeatures}</Text>
            <Text style={styles.statLabel}>Total Updates</Text>
          </View>
          <View style={styles.statItem}>
            <Text style={styles.statNumber}>{latestVersion}</Text>
            <Text style={styles.statLabel}>Latest Version</Text>
          </View>
        </View>

        {/* Features List */}
        {appFeaturesData.map(renderFeatureCard)}
        
        {/* Bottom spacing */}
        <View style={{ height: 20 }} />
      </ScrollView>
    </SafeAreaView>
  );
};

export default WhatsNewPage;