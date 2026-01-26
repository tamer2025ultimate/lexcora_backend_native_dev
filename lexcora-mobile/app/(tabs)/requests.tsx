import React, { useEffect, useState, useCallback } from 'react';
import { View, FlatList, StyleSheet, RefreshControl, Alert, Modal } from 'react-native';
import { Card, Text, ActivityIndicator, Chip, Button, FAB, TextInput, Portal, Provider } from 'react-native-paper';
import { useFocusEffect } from '@react-navigation/native';
import { fetchClientRequests, updateClientRequestStatus, createClientRequest, ClientRequest } from '../../src/api/clientRequests';

export default function RequestsScreen() {
  const [requests, setRequests] = useState<ClientRequest[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [modalVisible, setModalVisible] = useState(false);
  const [newRequestType, setNewRequestType] = useState('');
  const [newRequestDetails, setNewRequestDetails] = useState('');

  const loadRequests = async () => {
    try {
      setLoading(true);
      const result = await fetchClientRequests();
      if (result.success && result.data) {
        setRequests(result.data);
      }
    } catch (error) {
      console.error('Failed to load requests', error);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useFocusEffect(
    useCallback(() => {
      loadRequests();
    }, [])
  );

  const handleCreateRequest = async () => {
    if (!newRequestType || !newRequestDetails) {
        Alert.alert('Error', 'Please fill all fields');
        return;
    }
    try {
        await createClientRequest({
            request_type: newRequestType,
            details: newRequestDetails,
            client_id: 1, // Mock current user
            client_name: 'Admin User'
        });
        setModalVisible(false);
        setNewRequestType('');
        setNewRequestDetails('');
        Alert.alert('Success', 'Request created');
        loadRequests();
    } catch (error) {
        Alert.alert('Error', 'Failed to create request');
    }
  };

  const handleStatusUpdate = async (id: number, newStatus: string) => {
    try {
      await updateClientRequestStatus(id, newStatus);
      Alert.alert('Success', `Request marked as ${newStatus}`);
      loadRequests(); // Reload to see changes
    } catch (error) {
      Alert.alert('Error', 'Failed to update status');
    }
  };

  const getStatusColor = (status: string) => {
    switch (status.toLowerCase()) {
      case 'pending': return '#f59e0b';
      case 'in progress': return '#3E63DD';
      case 'completed': return '#10b981';
      case 'rejected': return '#ef4444';
      default: return '#666';
    }
  };

  const renderItem = ({ item }: { item: ClientRequest }) => (
    <Card style={styles.card}>
      <Card.Title 
        title={item.request_type} 
        subtitle={item.client_name || `Client #${item.client_id}`}
        right={(props) => (
            <Chip {...props} style={{backgroundColor: getStatusColor(item.status), marginRight: 16}}>
                <Text style={{color: '#fff', fontSize: 12}}>{item.status}</Text>
            </Chip>
        )}
      />
      <Card.Content>
        <Text variant="bodyMedium" style={styles.details}>{item.details}</Text>
        <Text variant="caption" style={styles.date}>{new Date(item.created_at).toLocaleString()}</Text>
      </Card.Content>
      <Card.Actions>
        {item.status !== 'Completed' && (
             <Button onPress={() => handleStatusUpdate(item.id, 'Completed')}>Mark Done</Button>
        )}
        {item.status === 'Pending' && (
             <Button onPress={() => handleStatusUpdate(item.id, 'In Progress')}>Start</Button>
        )}
      </Card.Actions>
    </Card>
  );

  return (
    <Provider>
    <View style={styles.container}>
      <View style={styles.header}>
        <Text variant="headlineMedium" style={styles.title}>Client Requests</Text>
      </View>

      {loading && !refreshing ? (
        <View style={styles.center}>
          <ActivityIndicator size="large" color="#3E63DD" />
        </View>
      ) : (
        <FlatList
          data={requests}
          renderItem={renderItem}
          keyExtractor={(item) => item.id.toString()}
          contentContainerStyle={styles.list}
          refreshControl={
            <RefreshControl refreshing={refreshing} onRefresh={() => { setRefreshing(true); loadRequests(); }} colors={['#3E63DD']} />
          }
          ListEmptyComponent={
             <View style={styles.center}>
              <Text>No client requests found.</Text>
            </View>
          }
        />
      )}

      <FAB
        icon="plus"
        style={styles.fab}
        onPress={() => setModalVisible(true)}
        label="New Request"
      />

      <Portal>
        <Modal visible={modalVisible} onDismiss={() => setModalVisible(false)} animationType="slide" transparent>
            <View style={styles.modalContainer}>
                <Card style={styles.modalCard}>
                    <Card.Title title="New Request" />
                    <Card.Content>
                        <TextInput 
                            label="Subject" 
                            value={newRequestType} 
                            onChangeText={setNewRequestType} 
                            style={styles.input} 
                        />
                        <TextInput 
                            label="Details" 
                            value={newRequestDetails} 
                            onChangeText={setNewRequestDetails} 
                            multiline 
                            numberOfLines={3} 
                            style={styles.input} 
                        />
                    </Card.Content>
                    <Card.Actions>
                        <Button onPress={() => setModalVisible(false)}>Cancel</Button>
                        <Button mode="contained" onPress={handleCreateRequest}>Submit</Button>
                    </Card.Actions>
                </Card>
            </View>
        </Modal>
      </Portal>
    </View>
    </Provider>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f4f6f9',
  },
  header: {
    padding: 16,
    backgroundColor: '#fff',
    borderBottomWidth: 1,
    borderBottomColor: '#e0e0e0',
  },
  title: {
    fontWeight: 'bold',
    color: '#0b1224',
  },
  list: {
    padding: 16,
    paddingBottom: 80,
  },
  card: {
    marginBottom: 12,
    backgroundColor: '#fff',
  },
  details: {
    marginBottom: 8,
    color: '#333',
  },
  date: {
    color: '#888',
  },
  center: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  fab: {
    position: 'absolute',
    margin: 16,
    right: 0,
    bottom: 0,
    backgroundColor: '#3E63DD',
  },
  modalContainer: {
    flex: 1,
    justifyContent: 'center',
    padding: 20,
    backgroundColor: 'rgba(0,0,0,0.5)',
  },
  modalCard: {
    backgroundColor: 'white',
    padding: 10,
  },
  input: {
    marginBottom: 10,
    backgroundColor: '#fff',
  }
});
