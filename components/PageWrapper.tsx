import React from 'react';
import { StyleSheet, ViewProps } from 'react-native';
import Animated, { 
  FadeInRight, 
  FadeOutLeft, 
  LinearTransition 
} from 'react-native-reanimated';

interface PageWrapperProps extends ViewProps {
  children: React.ReactNode;
}

export function PageWrapper({ children, style, ...props }: PageWrapperProps) {
  return (
    <Animated.View
      entering={FadeInRight.duration(400).springify().damping(20)}
      layout={LinearTransition}
      style={[styles.container, style]}
      {...props}
    >
      {children}
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
});
