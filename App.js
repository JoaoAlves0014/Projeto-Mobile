import { StyleSheet } from 'react-native';
import 'react-native-gesture-handler';

import { Ionicons } from '@expo/vector-icons';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createStackNavigator } from '@react-navigation/stack';

import { FavoritesProvider } from './app/context/FavoriteContext';

import DetalhesPontoTuristico from './app/screens/DetalhesPontosTuristicos';
import FavoritosScreen from './app/screens/FavoritosScreen';
import ListaPontosTuristicos from './app/screens/ListaPontosTuristicos';
import MapaScreen from './app/screens/MapaScreen';

const Stack = createStackNavigator();
const Tab = createBottomTabNavigator();

function ExplorarStack() {
  return (
    <Stack.Navigator
      screenOptions={{
        headerStyle: {
          backgroundColor: '#121212',
        },
        headerTintColor: '#fbef03',
        headerTitleStyle: {
          fontWeight: 'bold',
        },
      }}
    >
      <Stack.Screen
        name="ListaPontos"
        component={ListaPontosTuristicos}
        options={{
          title: 'CornPoppers Coming-Films!',
        }}
      />

      <Stack.Screen
        name="DetalhesPonto"
        component={DetalhesPontoTuristico}
        options={{
          title: 'Detalhes',
        }}
      />
    </Stack.Navigator>
  );
}

export default function App() {
  return (
    <FavoritesProvider>
      <Tab.Navigator
        screenOptions={({ route }) => ({
          tabBarIcon: ({ focused, color, size }) => {
            let iconName;

            if (route.name === 'Catálogo') {
              iconName = focused
                ? 'film'
                : 'film-outline';
            } else if (route.name === 'Favoritos') {
              iconName = focused
                ? 'heart'
                : 'heart-outline';
            } else if (route.name === 'Mapa') {
              iconName = focused
                ? 'map'
                : 'map-outline';
            }

            return (
              <Ionicons
                name={iconName}
                size={size}
                color={color}
              />
            );
          },

          headerShown: false,

          tabBarStyle: {
            backgroundColor: '#121212',
            borderTopColor: '#222',
          },

          tabBarActiveTintColor: '#E50914',

          tabBarInactiveTintColor: '#999',
        })}
      >
        <Tab.Screen
          name="Catálogo"
          component={ExplorarStack}
          options={{
            tabBarLabel: 'Catálogo',
          }}
        />

        <Tab.Screen
          name="Favoritos"
          component={FavoritosScreen}
          options={{
            tabBarLabel: 'Favoritos',
          }}
        />

        <Tab.Screen
          name="Mapa"
          component={MapaScreen}
          options={{
            tabBarLabel: 'Mapa',
          }}
        />
      </Tab.Navigator>
    </FavoritesProvider>
  );
}

const styles = StyleSheet.create({});