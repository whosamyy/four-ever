import { Text, View, StyleSheet } from 'react-native';

export default function PhotoBooth() {
  return (
    <View style={styles.container}>
      <Text>Open Four Ever on an iPhone in Expo Go to test the photo booth.</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: 24 },
});
