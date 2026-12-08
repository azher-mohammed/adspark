import React from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { router } from 'expo-router';
import { THEME } from '../lib/types';

export type Tab = 'home' | 'projects' | 'library' | 'profile';

const TABS: { id: Tab; label: string; icon: string; route: string }[] = [
  { id: 'home', label: 'Home', icon: '⌂', route: '/' },
  { id: 'projects', label: 'Projects', icon: '▦', route: '/projects' },
  { id: 'library', label: 'Library', icon: '▤', route: '/library' },
  { id: 'profile', label: 'Profile', icon: '○', route: '/profile' },
];

export default function BottomNav({ active }: { active: Tab }) {
  return (
    <View style={styles.nav}>
      {TABS.map((t) => {
        const isActive = t.id === active;
        return (
          <TouchableOpacity
            key={t.id}
            style={styles.tab}
            onPress={() => {
              if (isActive) return;
              // Home is the stack root — dismiss back to it instead of
              // stacking a second Home on top of the first.
              if (t.route === '/') router.dismissAll();
              else router.replace(t.route as never);
            }}>
            <Text style={[styles.icon, isActive && styles.activeText]}>{t.icon}</Text>
            <Text style={[styles.label, isActive && styles.activeText]}>{t.label}</Text>
          </TouchableOpacity>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  nav: {
    flexDirection: 'row',
    backgroundColor: '#121218',
    borderTopWidth: 1,
    borderTopColor: THEME.cardBorder,
    paddingTop: 8,
    paddingBottom: 20,
  },
  tab: {
    flex: 1,
    alignItems: 'center',
    gap: 2,
  },
  icon: {
    fontSize: 20,
    color: THEME.muted,
  },
  label: {
    fontSize: 11,
    color: THEME.muted,
    fontWeight: '600',
  },
  activeText: {
    color: THEME.orange,
  },
});
