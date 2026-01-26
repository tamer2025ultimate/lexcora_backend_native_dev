import React, { useEffect, useState } from 'react';
import { View, ScrollView, StyleSheet } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { Text, ActivityIndicator, Divider, Button, Card } from 'react-native-paper';
import { fetchCaseDetails, fetchCaseSessions, CaseDetails } from '../../src/api/cases';

export default function CaseDetailsScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const [caseDetails, setCaseDetails] = useState<CaseDetails | null>(null);
  const [loading, setLoading] = useState(true);
  const [sessions, setSessions] = useState<any[]>([]);

  useEffect(() => {
    if (id) {
      loadData();
    }
  }, [id]);

  const loadData = async () => {
    try {
      setLoading(true);
      const [detailsRes, sessionsRes] = await Promise.all([
        fetchCaseDetails(id!),
        fetchCaseSessions(id!)
      ]);

      if (detailsRes.success && detailsRes.data) {
        setCaseDetails(detailsRes.data);
      }
      if (sessionsRes.success && sessionsRes.data) {
        setSessions(sessionsRes.data);
      }
    } catch (error) {
      console.error('Error loading case details', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color="#3E63DD" />
      </View>
    );
  }

  if (!caseDetails) {
    return (
      <View style={styles.center}>
        <Text>Case not found.</Text>
        <Button onPress={() => router.back()}>Go Back</Button>
      </View>
    );
  }

  return (
    <ScrollView style={styles.container}>
      <Card style={styles.card}>
        <Card.Title title={caseDetails.subject} subtitle={`Case No: ${caseDetails.case_number}`} />
        <Card.Content>
           <Text style={styles.label}>File Number:</Text>
           <Text style={styles.value}>{caseDetails.file_number}</Text>
           
           <Divider style={styles.divider} />
           
           <Text style={styles.label}>Court:</Text>
           <Text style={styles.value}>{caseDetails.court || 'N/A'}</Text>
           
           <Text style={styles.label}>Status:</Text>
           <Text style={styles.value}>{caseDetails.status}</Text>
        </Card.Content>
      </Card>

      <Text variant="titleMedium" style={styles.sectionTitle}>Sessions</Text>
      {sessions.map((session, index) => (
        <Card key={index} style={styles.sessionCard}>
          <Card.Content>
            <Text style={{fontWeight: 'bold'}}>{session.session_date}</Text>
            <Text>{session.details || 'No details'}</Text>
          </Card.Content>
        </Card>
      ))}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f4f6f9',
    padding: 16,
  },
  center: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  card: {
    marginBottom: 20,
    backgroundColor: '#fff',
  },
  sessionCard: {
    marginBottom: 10,
    backgroundColor: '#fff',
    borderLeftWidth: 4,
    borderLeftColor: '#3E63DD',
  },
  label: {
    fontSize: 12,
    color: '#666',
    marginTop: 8,
  },
  value: {
    fontSize: 16,
    color: '#333',
    fontWeight: '500',
  },
  divider: {
    marginVertical: 12,
  },
  sectionTitle: {
    marginBottom: 10,
    marginLeft: 4,
    color: '#0b1224',
    fontWeight: 'bold',
  },
});
