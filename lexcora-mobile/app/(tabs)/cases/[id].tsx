import React, { useEffect, useState } from 'react';
import { View, ScrollView, StyleSheet, Platform, Alert } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { Text, ActivityIndicator, Divider, Button, Card, IconButton, List } from 'react-native-paper';
import * as FileSystem from 'expo-file-system';
import * as Sharing from 'expo-sharing';
import * as IntentLauncher from 'expo-intent-launcher';
import { fetchCaseDetails, fetchCaseSessions, fetchCaseDocuments, CaseDetails, CaseDocument } from '../../src/api/cases';

export default function CaseDetailsScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const [caseDetails, setCaseDetails] = useState<CaseDetails | null>(null);
  const [loading, setLoading] = useState(true);
  const [sessions, setSessions] = useState<any[]>([]);
  const [documents, setDocuments] = useState<CaseDocument[]>([]);
  const [downloadingId, setDownloadingId] = useState<number | null>(null);

  useEffect(() => {
    if (id) {
      loadData();
    }
  }, [id]);

  const loadData = async () => {
    try {
      setLoading(true);
      const [detailsRes, sessionsRes, docsRes] = await Promise.all([
        fetchCaseDetails(id!),
        fetchCaseSessions(id!),
        fetchCaseDocuments(id!)
      ]);

      if (detailsRes.success && detailsRes.data) {
        setCaseDetails(detailsRes.data);
      }
      if (sessionsRes.success && sessionsRes.data) {
        setSessions(sessionsRes.data);
      }
      if (docsRes.success && docsRes.data) {
        setDocuments(docsRes.data);
      }
    } catch (error) {
      console.error('Error loading case details', error);
    } finally {
      setLoading(false);
    }
  };

  const handleDownload = async (doc: CaseDocument) => {
    if (!doc.file_url) {
      Alert.alert('Error', 'No file URL provided for this document.');
      return;
    }

    try {
      setDownloadingId(doc.id);
      const fileName = doc.document_name || `doc-${doc.id}.pdf`;
      // Ensure valid filename
      const validFileName = fileName.replace(/[^a-z0-9.]/gi, '_');
      const fileUri = FileSystem.documentDirectory + validFileName;

      // For local dev, replace localhost with machine IP if needed, but assuming file_url is accessible or relative
      // If file_url is relative (e.g. /uploads/...), prepend base URL
      let downloadUrl = doc.file_url;
      if (downloadUrl.startsWith('/')) {
        const baseURL = process.env.EXPO_PUBLIC_API_BASE_URL || 'http://10.0.2.2:8080/api';
        // Remove /api if present in base url to get root, or just append to root
        // Assuming file_url is served from static folder
        // For this project, let's assume complete URL or handle logic
        downloadUrl = downloadUrl; 
      }

      console.log('Downloading from:', downloadUrl);
      
      const downloadRes = await FileSystem.downloadAsync(downloadUrl, fileUri);

      if (downloadRes.status !== 200) {
        throw new Error('Download failed');
      }

      const contentUri = await FileSystem.getContentUriAsync(downloadRes.uri);
      
      if (Platform.OS === 'android') {
        await IntentLauncher.startActivityAsync('android.intent.action.VIEW', {
          data: contentUri,
          flags: 1, // FLAG_GRANT_READ_URI_PERMISSION
          type: 'application/pdf', // Or auto-detect based on extension
        });
      } else {
        await Sharing.shareAsync(downloadRes.uri);
      }

    } catch (error) {
      console.error('Download error:', error);
      Alert.alert('Error', 'Failed to open document.');
    } finally {
      setDownloadingId(null);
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

      {/* Documents Section */}
      <Text variant="titleMedium" style={styles.sectionTitle}>Documents ({documents.length})</Text>
      {documents.length === 0 ? (
        <Card style={styles.card}>
           <Card.Content><Text>No documents attached.</Text></Card.Content>
        </Card>
      ) : (
        documents.map((doc) => (
          <Card key={doc.id} style={styles.docCard} onPress={() => handleDownload(doc)}>
            <List.Item
              title={doc.document_name}
              description={new Date(doc.created_at).toLocaleDateString()}
              left={props => <List.Icon {...props} icon="file-document-outline" color="#3E63DD" />}
              right={props => (
                downloadingId === doc.id 
                  ? <ActivityIndicator {...props} animating={true} color="#3E63DD" />
                  : <IconButton {...props} icon="download" iconColor="#666" />
              )}
            />
          </Card>
        ))
      )}

      {/* Sessions Section */}
      <Text variant="titleMedium" style={styles.sectionTitle}>Sessions</Text>
      {sessions.map((session, index) => (
        <Card key={index} style={styles.sessionCard}>
          <Card.Content>
            <Text style={{fontWeight: 'bold'}}>{session.session_date}</Text>
            <Text>{session.details || 'No details'}</Text>
          </Card.Content>
        </Card>
      ))}
      <View style={{height: 40}} />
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
  docCard: {
    marginBottom: 8,
    backgroundColor: '#fff',
    elevation: 1,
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

