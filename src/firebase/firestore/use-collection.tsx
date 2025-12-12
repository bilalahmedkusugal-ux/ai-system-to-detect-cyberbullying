'use client';
import { useEffect, useState, useRef } from 'react';
import {
  onSnapshot,
  queryEqual,
  type DocumentData,
  type Query,
  type QuerySnapshot,
  type SnapshotListenOptions,
} from 'firebase/firestore';

export type UseCollectionOptions = SnapshotListenOptions;

export function useCollection<T>(
  query: Query<T> | null,
  options?: UseCollectionOptions
) {
  const [data, setData] = useState<T[] | null>(null);
  const [error, setError] = useState<Error | null>(null);
  const [loading, setLoading] = useState(true);

  const queryRef = useRef<Query<T> | null>(null);

  useEffect(() => {
    // Only subscribe if the query has changed.
    if (query && (!queryRef.current || !queryEqual(queryRef.current, query))) {
      queryRef.current = query;
      setLoading(true);

      const processSnapshot = (snapshot: QuerySnapshot<DocumentData>) => {
        const documents = snapshot.docs.map((doc) => {
          return { id: doc.id, ...doc.data() } as T;
        });
        setData(documents);
        setLoading(false);
        setError(null);
      };

      const onError = (err: Error) => {
        console.error('Firestore listener error:', err);
        setError(err);
        setLoading(false);
      };

      const finalOptions = options || {};
      const unsubscribe = onSnapshot(query, finalOptions, {
        next: processSnapshot,
        error: onError,
      });

      return () => unsubscribe();
    } else if (!query) {
      setData([]);
      setLoading(false);
    }
  }, [query, options]);

  return { data, error, loading };
}
