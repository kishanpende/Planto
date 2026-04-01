import React from 'react';
import { View, Text, Button } from 'react-native';

const NewScreen = ({ navigation }) => {
  return (
    <View>
      <Text>Welcome to the New Screen!</Text>
      <Button title="Go Back" onPress={() => navigation.goBack()} />
    </View>
  );
};

export default NewScreen;
