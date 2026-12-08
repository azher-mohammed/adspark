import React from 'react';
import { StyleSheet, View } from 'react-native';
import { THEME } from '../lib/types';

/** Centers content in a phone-width column (480px) on web/desktop. */
export default function Screen({ children }: { children: React.ReactNode }) {
  return (
    <View style={styles.outer}>
      <View style={styles.inner}>{children}</View>
    </View>
  );
}

const styles = StyleSheet.create({
  outer: {
    flex: 1,
    backgroundColor: THEME.bg,
    alignItems: 'center',
  },
  inner: {
    flex: 1,
    width: '100%',
    maxWidth: 480,
    backgroundColor: THEME.bg,
  },
});
