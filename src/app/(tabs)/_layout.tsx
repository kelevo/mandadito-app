import { Tabs } from 'expo-router';
import React from 'react';

import { FloatingTabBar } from '../../components/navigation/FloatingTabBar';

export default function TabsLayout() {
  return (
    <Tabs
      tabBar={(props) => <FloatingTabBar {...props} />}
      screenOptions={{
        headerShown: false,
      }}
    >
      <Tabs.Screen name="semanas" options={{ title: 'Semanas' }} />
      <Tabs.Screen name="recetas" options={{ title: 'Recetas' }} />
      <Tabs.Screen name="ajustes" options={{ title: 'Ajustes' }} />
      <Tabs.Screen name="semana/[id]" options={{ href: null, title: 'Detalle de Semana' }} />
      <Tabs.Screen name="receta/[id]" options={{ href: null, title: 'Receta' }} />
      <Tabs.Screen name="receta/editar" options={{ href: null, title: 'Editar Receta' }} />
    </Tabs>
  );
}
