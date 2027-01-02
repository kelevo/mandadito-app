import MaterialIcons from '@expo/vector-icons/MaterialIcons';
import React, { useRef, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import ReanimatedSwipeable, {
  type SwipeableMethods,
} from 'react-native-gesture-handler/ReanimatedSwipeable';

import { FONT_FAMILY, PALETTE } from '../../theme';
import { ConfirmDeleteModal } from './ConfirmDeleteModal';

interface SwipeableDeleteRowProps {
  children: React.ReactNode;
  borderRadius?: number;
  actionWidth?: number;
  showLabel?: boolean;
  confirmTitle: string;
  confirmMessage: string;
  deleteAccessibilityLabel: string;
  onConfirmDelete: () => void;
}

/**
 * Contenedor transversal de swipe-to-delete (izquierda y derecha).
 * Solapa sutilmente la tarjeta frontal sobre el fondo `#BA1A1A` mediante margen negativo
 * equivalente al `borderRadius` para evitar huecos o cortes en las esquinas redondeadas,
 * y solicita confirmación con el modal temático `ConfirmDeleteModal`.
 */
export function SwipeableDeleteRow({
  children,
  borderRadius = 16,
  actionWidth = 84,
  showLabel = false,
  confirmTitle,
  confirmMessage,
  deleteAccessibilityLabel,
  onConfirmDelete,
}: SwipeableDeleteRowProps) {
  const swipeableRef = useRef<SwipeableMethods>(null);
  const [confirmVisible, setConfirmVisible] = useState(false);

  const openConfirm = () => {
    setConfirmVisible(true);
  };

  const handleCancel = () => {
    setConfirmVisible(false);
    swipeableRef.current?.close();
  };

  const handleConfirm = () => {
    setConfirmVisible(false);
    swipeableRef.current?.close();
    onConfirmDelete();
  };

  const renderDeleteAction = (side: 'left' | 'right') => (
    <Pressable
      onPress={openConfirm}
      accessibilityRole="button"
      accessibilityLabel={deleteAccessibilityLabel}
      style={[
        styles.deleteAction,
        {
          width: actionWidth + borderRadius,
          backgroundColor: PALETTE.error,
          borderRadius,
        },
        side === 'left'
          ? { marginRight: -borderRadius, paddingRight: borderRadius }
          : { marginLeft: -borderRadius, paddingLeft: borderRadius },
      ]}
    >
      <MaterialIcons name="delete" size={showLabel ? 22 : 20} color={PALETTE.white} />
      {showLabel && <Text style={styles.deleteText}>Eliminar</Text>}
    </Pressable>
  );

  return (
    <>
      <View style={[styles.outerContainer, { borderRadius }]}>
        <ReanimatedSwipeable
          ref={swipeableRef}
          friction={2}
          leftThreshold={48}
          rightThreshold={48}
          renderLeftActions={() => renderDeleteAction('left')}
          renderRightActions={() => renderDeleteAction('right')}
          onSwipeableOpen={openConfirm}
        >
          <View style={[styles.foregroundCard, { borderRadius }]}>{children}</View>
        </ReanimatedSwipeable>
      </View>

      <ConfirmDeleteModal
        visible={confirmVisible}
        title={confirmTitle}
        message={confirmMessage}
        onCancel={handleCancel}
        onConfirm={handleConfirm}
      />
    </>
  );
}

const styles = StyleSheet.create({
  outerContainer: {
    overflow: 'hidden',
  },
  foregroundCard: {
    zIndex: 2,
  },
  deleteAction: {
    alignItems: 'center',
    justifyContent: 'center',
    gap: 3,
    zIndex: 1,
  },
  deleteText: {
    fontFamily: FONT_FAMILY.medium,
    fontSize: 12,
    color: PALETTE.white,
  },
});
