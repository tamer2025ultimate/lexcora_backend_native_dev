import React from 'react';
import { View, FlatList, RefreshControl } from 'react-native';
import { FlashList, FlashListProps, ListRenderItem } from '@shopify/flash-list';
import { ActivityIndicator, Card, Divider, Text } from 'react-native-paper';
import { ApiResponse } from '../../api/nativeAxios';

type PaginationMeta = {
  total?: number;
  page?: number;
  perPage?: number;
  [key: string]: any;
};

type MobileDataTableProps<ItemT> = {
  response?: ApiResponse<ItemT[]>;
  renderItem: ListRenderItem<ItemT>;
  keyExtractor?: (item: ItemT, index: number) => string;
  isLoading?: boolean;
  onRefresh?: () => void;
  ListEmptyComponent?: React.ReactElement | (() => React.ReactElement) | null;
  estimatedItemSize?: number;
};

/**
 * Mobile-friendly data table powered by FlashList (falls back to FlatList).
 * Expects backend envelope: { success, data, meta } to stay aligned with web.
 */
export function MobileDataTable<ItemT>({
  response,
  renderItem,
  keyExtractor,
  isLoading = false,
  onRefresh,
  ListEmptyComponent,
  estimatedItemSize = 72,
}: MobileDataTableProps<ItemT>) {
  const data = response?.data || [];
  const meta = (response?.meta || {}) as PaginationMeta;

  const resolvedEmptyComponent = ListEmptyComponent
    ? typeof ListEmptyComponent === 'function'
      ? ListEmptyComponent
      : () => <>{ListEmptyComponent}</>
    : !isLoading
      ? () => (
          <Card mode="outlined" style={{ marginVertical: 8 }}>
            <Card.Content>
              <Text>No records found.</Text>
            </Card.Content>
          </Card>
        )
      : undefined;

  const listProps: FlashListProps<ItemT> & {
    estimatedItemSize?: number;
  } = {
    data,
    renderItem,
    keyExtractor:
      keyExtractor ||
      ((item: any, index: number) =>
        (item?.id || item?._id || index).toString()),
    ItemSeparatorComponent: () => <Divider />,
    refreshControl: (
      <RefreshControl refreshing={!!isLoading} onRefresh={onRefresh} />
    ),
    ListEmptyComponent: resolvedEmptyComponent,
    estimatedItemSize,
  };

  const MetaHeader = () => (
    <View style={{ padding: 12, gap: 4 }}>
      <Text variant="labelLarge">
        {meta.total ?? data.length} records
      </Text>
      {meta.page ? (
        <Text variant="bodySmall">
          Page {meta.page}
          {meta.perPage ? ` · ${meta.perPage} per page` : ''}
        </Text>
      ) : null}
    </View>
  );

  if (response && response.success === false) {
    return (
      <Card mode="outlined" style={{ marginVertical: 8 }}>
        <Card.Content>
          <Text variant="titleSmall" style={{ color: 'red' }}>
            {response.message || 'Request failed'}
          </Text>
          {response.errorCode ? (
            <Text variant="bodySmall">Code: {response.errorCode}</Text>
          ) : null}
        </Card.Content>
      </Card>
    );
  }

  return (
    <View style={{ flex: 1 }}>
      <MetaHeader />
      {isLoading ? (
        <ActivityIndicator animating style={{ marginVertical: 12 }} />
      ) : null}
      <FlashList
        {...listProps}
        ListFooterComponent={
          meta.page && meta.total && meta.perPage ? (
            <Text
              variant="bodySmall"
              style={{ textAlign: 'center', paddingVertical: 8 }}
            >
              Showing {data.length} of {meta.total}
            </Text>
          ) : null
        }
        renderItem={(info) => (
          <Card mode="contained" style={{ marginBottom: 8 }}>
            {renderItem(info)}
          </Card>
        )}
      />
    </View>
  );
}

// Helper fallback if FlashList is not desired in a given screen
export const FallbackDataTable = FlatList;
