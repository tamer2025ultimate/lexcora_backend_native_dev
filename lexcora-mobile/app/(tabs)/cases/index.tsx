import React, { useEffect, useState, useCallback } from 'react';
import { View, FlatList, RefreshControl, StyleSheet } from 'react-native';
import { useRouter } from 'expo-router';
import { Card, Text, Searchbar, ActivityIndicator, FAB } from 'react-native-paper';
import { fetchCases, Case } from '../../src/api/cases';
import { useFocusEffect } from '@react-navigation/native';

export default function CasesListScreen() {
  const router = useRouter();
  const [cases, setCases] = useState<Case[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  const loadCases = async () => {
    try {
      setLoading(true);
      const result = await fetchCases({ 
        limit: 20, 
        // search: searchQuery // Enable if backend supports general search param
      });
      if (result.success && result.data) {
        setCases(result.data);
      }
    } catch (error) {
      console.error('Failed to load cases', error);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useFocusEffect(
    useCallback(() => {
      loadCases();
    }, [])
  );

  const onRefresh = () => {
    setRefreshing(true);
    loadCases();
  };

  const renderItem = ({ item }: { item: Case }) => (
    <Card 
      style={styles.card} 
      onPress={() => router.push(`/(tabs)/cases/${item.id}`)}
      mode="elevated"
    >
      <Card.Title 
        title={item.subject || `Case #${item.id}`} 
        subtitle={item.case_number || 'No Case Number'} 
        left={(props) => <ActivityIndicator {...props} icon="folder" animating={false} color="#3E63DD" />}
      />
      <Card.Content>
        <Text variant="bodySmall" style={{ color: '#666' }}>File: {item.file_number}</Text>
        <Text variant="labelSmall" style={{ marginTop: 4, color: item.status === 'Active' ? 'green' : 'orange' }}>
          {item.status}
        </Text>
      </Card.Content>
    </Card>
  );

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text variant="headlineMedium" style={styles.title}>My Cases</Text>
        <Searchbar
          placeholder="Search cases..."
          onChangeText={setSearchQuery}
          value={searchQuery}
          style={styles.searchbar}
          elevation={1}
        />
      </View>
      
      {loading && !refreshing ? (
        <View style={styles.center}>
          <ActivityIndicator size="large" color="#3E63DD" />
        </View>
      ) : (
        <FlatList
          data={cases}
          renderItem={renderItem}
          keyExtractor={(item) => item.id.toString()}
          contentContainerStyle={styles.list}
          refreshControl={
            <RefreshControl refreshing={refreshing} onRefresh={onRefresh} colors={['#3E63DD']} />
          }
          ListEmptyComponent={
            <View style={styles.center}>
              <Text>No cases found.</Text>
            </View>
          }
        />
      )}
      
      <FAB
        icon="plus"
        style={styles.fab}
        onPress={() => console.log('Add case')}
        label="New Case"
      />
    </View>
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
    marginBottom: 12,
    color: '#0b1224',
  },
  searchbar: {
    backgroundColor: '#f0f2f5',
    borderRadius: 10,
  },
  list: {
    padding: 16,
    paddingBottom: 80,
  },
  card: {
    marginBottom: 12,
    backgroundColor: '#fff',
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
});
