import React, { useEffect, useState, useCallback } from 'react';
import { View, FlatList, StyleSheet, RefreshControl } from 'react-native';
import { Card, Text, ActivityIndicator, IconButton, Badge } from 'react-native-paper';
import { useFocusEffect } from '@react-navigation/native';
import { fetchNotifications, markNotificationAsRead, markAllNotificationsAsRead, AppNotification } from '../../src/api/notifications';

export default function NotificationsScreen() {
  const [notifications, setNotifications] = useState<AppNotification[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [unreadCount, setUnreadCount] = useState(0);

  const loadNotifications = async () => {
    try {
      setLoading(true);
      const result = await fetchNotifications({ limit: 50 });
      if (result.success && result.data) {
        setNotifications(result.data.notifications);
        setUnreadCount(result.data.unread_count);
      }
    } catch (error) {
      console.error('Failed to load notifications', error);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useFocusEffect(
    useCallback(() => {
      loadNotifications();
    }, [])
  );

  const handleMarkAsRead = async (id: number) => {
    try {
      await markNotificationAsRead(id);
      // Update local state
      setNotifications(prev => prev.map(n => n.id === id ? { ...n, is_read: true } : n));
      setUnreadCount(prev => Math.max(0, prev - 1));
    } catch (error) {
      console.error('Failed to mark as read', error);
    }
  };

  const handleMarkAllRead = async () => {
    try {
      await markAllNotificationsAsRead();
      setNotifications(prev => prev.map(n => ({ ...n, is_read: true })));
      setUnreadCount(0);
    } catch (error) {
      console.error('Failed to mark all read', error);
    }
  };

  const renderItem = ({ item }: { item: AppNotification }) => (
    <Card 
      style={[styles.card, !item.is_read && styles.unreadCard]}
      onPress={() => !item.is_read && handleMarkAsRead(item.id)}
    >
      <Card.Title 
        title={item.title} 
        subtitle={item.created_at ? new Date(item.created_at).toLocaleDateString() : ''}
        left={(props) => <IconButton {...props} icon={item.is_read ? "bell-outline" : "bell-ring"} iconColor={item.is_read ? "#666" : "#3E63DD"} />}
        right={(props) => !item.is_read && <IconButton {...props} icon="check" onPress={() => handleMarkAsRead(item.id)} />}
      />
      <Card.Content>
        <Text variant="bodyMedium">{item.message}</Text>
      </Card.Content>
    </Card>
  );

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text variant="headlineMedium" style={styles.title}>Notifications</Text>
        {unreadCount > 0 && (
          <IconButton icon="check-all" onPress={handleMarkAllRead} mode="contained" containerColor="#3E63DD" iconColor="#fff" size={20} />
        )}
      </View>

      {loading && !refreshing ? (
        <View style={styles.center}>
          <ActivityIndicator size="large" color="#3E63DD" />
        </View>
      ) : (
        <FlatList
          data={notifications}
          renderItem={renderItem}
          keyExtractor={(item) => item.id.toString()}
          contentContainerStyle={styles.list}
          refreshControl={
            <RefreshControl refreshing={refreshing} onRefresh={() => { setRefreshing(true); loadNotifications(); }} colors={['#3E63DD']} />
          }
          ListEmptyComponent={
             <View style={styles.center}>
              <Text>No notifications.</Text>
            </View>
          }
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f4f6f9',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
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
  },
  card: {
    marginBottom: 12,
    backgroundColor: '#fff',
  },
  unreadCard: {
    borderLeftWidth: 4,
    borderLeftColor: '#3E63DD',
    backgroundColor: '#f0f4ff',
  },
  center: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
});
