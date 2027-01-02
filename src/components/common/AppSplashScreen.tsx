import React, { useEffect, useState } from 'react';
import { Animated, StyleSheet } from 'react-native';

import { useAppTheme } from '../../theme';
import { MandaditoLogo } from './MandaditoLogo';

interface AppSplashScreenProps {
  visible: boolean;
}

/**
 * Pantalla inicial minimalista de Mandadito.
 * Muestra únicamente el logotipo oficial centrado sobre el fondo temático
 * Light/Dark y se desvanece suavemente al finalizar la carga inicial.
 */
export function AppSplashScreen({ visible }: AppSplashScreenProps) {
  const { colors } = useAppTheme();
  const [hidden, setHidden] = useState(!visible);
  const [opacity] = useState(() => new Animated.Value(visible ? 1 : 0));

  useEffect(() => {
    if (visible) {
      opacity.setValue(1);
      return;
    }

    const animation = Animated.timing(opacity, {
      toValue: 0,
      duration: 240,
      useNativeDriver: true,
    });

    animation.start(({ finished }) => {
      if (finished) {
        setHidden(true);
      }
    });

    return () => {
      animation.stop();
    };
  }, [opacity, visible]);

  if (!visible && hidden) {
    return null;
  }

  return (
    <Animated.View
      pointerEvents={visible ? 'auto' : 'none'}
      accessibilityLabel="Cargando Mandadito"
      style={[
        StyleSheet.absoluteFill,
        styles.container,
        {
          backgroundColor: colors.background,
          opacity,
        },
      ]}
    >
      <MandaditoLogo width={200} height={43} />
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 100,
  },
});
