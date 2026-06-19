// screens/MapaScreen.js

import { StyleSheet, Text, View } from 'react-native';

const MapaScreen = () => {
  return (
    <View style={styles.container}>
      <Text style={styles.text}>
        Map is currently out of service.{"\n"}
        Why? Well, this is an site for coming movies and series.{"\n"}
        This section is of possiblle future update for theaters locations
        where the movies may be available,{"\n"}
        but thats unpredictable and currently this is still in its first versions,
        and we dont have access to world or country wide access of theaters to display,
        so this page shall remain empty as of now.
        {"\n"}
        {"\n"}
        Do enjoy the rest of our website.
      </Text>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#000000', // Black background
    padding: 20,
  },

  text: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#FFD700', // Gold/yellow text
    textAlign: 'center',
    lineHeight: 30,
  },
});

export default MapaScreen;