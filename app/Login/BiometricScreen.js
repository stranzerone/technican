// // BiometricLoginScreen.js
// import React, { useEffect, useState } from 'react';
// import { View, Text, Button, ActivityIndicator, Alert } from 'react-native';
// import ReactNativeBiometrics from 'react-native-biometrics';
// import * as Keychain from 'react-native-keychain';
// import { loginApi } from '../../service/UserLoginApis/LoginApi';

// const rnBiometrics = new ReactNativeBiometrics();

// const BiometricLoginScreen = ({ onLoginSuccess }) => {
//   const [loading, setLoading] = useState(true);

//   useEffect(() => {
//     authenticate();
//   }, []);

//   const authenticate = async () => {
//     try {
//       const { available, biometryType } = await rnBiometrics.isSensorAvailable();

//       if (!available) {
//         Alert.alert('Biometrics Not Available', 'Please login manually.');
//         setLoading(false);
//         return;
//       }

//       const result = await rnBiometrics.simplePrompt({
//         promptMessage: `Login with ${biometryType}`,
//         cancelButtonText: 'Cancel',
//       });

//       if (result.success) {
//         const credentials = await Keychain.getGenericPassword();
//         if (credentials) {
//           const { username, password } = credentials;
//           const data = {email:username,password:password}
//           const response = await loginApi(data); // call your login API
//           console.log(response,'this is login response')
//           if (response.success) {
//             onLoginSuccess(response.token); // pass token or navigate
//           } else {
//             Alert.alert('Login Failed', 'Saved credentials may be incorrect.');
//           }
//         } else {
//           Alert.alert('No saved credentials', 'Please login manually first.');
//         }
//       } else {
//         Alert.alert('Authentication Cancelled', 'Try again.');
//       }
//     } catch (e) {
//       console.error(e);
//       Alert.alert('Error', e.message);
//     }

//     setLoading(false);
//   };

//   return (
//     <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
//       {loading ? (
//         <ActivityIndicator size="large" />
//       ) : (
//         <Button title="Retry Biometric Login" onPress={authenticate} />
//       )}
//     </View>
//   );
// };

// export default BiometricLoginScreen;
