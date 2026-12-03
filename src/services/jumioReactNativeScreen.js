// src/services/jumioReactNativeScreen.js (Código de ejemplo para React Native)
/*
  === Pantalla de Verificación de Identidad (Jumio SDK / Webview) en React Native ===
  Este código muestra cómo conectar tu app en React Native con tu backend Node.js
  para iniciar el flujo de verificación y reportar el estado al usuario.
*/

/*
import React, { useState } from 'react';
import { StyleSheet, Text, View, TouchableOpacity, ActivityIndicator, Alert } from 'react-native';

export default function JumioVerificationScreen({ navigation, route }) {
  const [loading, setLoading] = useState(false);
  const [status, setStatus] = useState('NOT_STARTED');
  const token = route.params?.token; // Token JWT del usuario autenticado

  const startVerification = async () => {
    setLoading(true);
    try {
      // 1. Solicitar a tu backend la creación de la transacción de Jumio (o SDK Token)
      const response = await fetch('https://tu-backend.com/api/verification/start-jumio', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        }
      });
      const data = await response.json();
      
      if (response.ok) {
        // 2. Aquí abrirías el SDK nativo de Jumio (ej. @jumio/react-native-sdk) 
        // usando el SDK Token devuelto por tu servidor.
        // Ejemplo: Jumio.init({ sdkToken: data.sdkToken, ... });
        // Jumio.start();
        
        setStatus('PENDING');
        Alert.alert('Verificación iniciada', 'Sigue las instrucciones en pantalla para fotografiar tu documento.');
      } else {
        Alert.alert('Error', data.error || 'No se pudo iniciar la verificación');
      }
    } catch (err) {
      Alert.alert('Error de red', err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Verifica tu Identidad 🛡️</Text>
      <Text style={styles.subtitle}>
        Obtén el check azul de perfil verificado en nuestra app estilo Tinder de forma gratuita.
      </Text>

      <View style={styles.statusBox}>
        <Text style={styles.statusLabel}>Estado actual:</Text>
        <Text style={[styles.statusValue, status === 'APPROVED' && styles.approved]}>
          {status}
        </Text>
      </View>

      {loading ? (
        <ActivityIndicator size="large" color="#FF5864" />
      ) : (
        <TouchableOpacity style={styles.button} onPress={startVerification}>
          <Text style={styles.buttonText}>Iniciar Verificación con Jumio</Text>
        </TouchableOpacity>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 20, justifyContent: 'center', alignItems: 'center', backgroundColor: '#fff' },
  title: { fontSize: 24, fontWeight: 'bold', marginBottom: 10, textAlign: 'center', color: '#333' },
  subtitle: { fontSize: 14, color: '#666', textAlign: 'center', marginBottom: 30 },
  statusBox: { padding: 15, backgroundColor: '#f5f5f5', borderRadius: 10, marginBottom: 30, width: '100%', alignItems: 'center' },
  statusLabel: { fontSize: 14, color: '#888' },
  statusValue: { fontSize: 18, fontWeight: 'bold', color: '#ff9800', marginTop: 5 },
  approved: { color: '#4caf50' },
  button: { backgroundColor: '#FF5864', paddingVertical: 15, paddingHorizontal: 30, borderRadius: 25, width: '100%', alignItems: 'center' },
  buttonText: { color: '#fff', fontSize: 16, fontWeight: 'bold' }
});
*/
