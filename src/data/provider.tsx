import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import { Text, View } from 'react-native';

import { migrate, Repository } from '@/data/repository';
import type { DebriefDraft, Duckytin, Memory, Profile, Quest, Starter } from '@/data/types';
import { openDatabaseAsync } from '@/db/database';

export type Snapshot = {
  profile: Profile;
  people: Duckytin[];
  quests: Quest[];
  memories: Memory[];
  starters: Starter[];
  draft: DebriefDraft | null;
};

type DataValue = {
  repo: Repository;
  snapshot: Snapshot;
  tick: number;
  refresh: () => void;
};

async function readSnapshot(repo: Repository): Promise<Snapshot> {
  const [profile, people, quests, memories, starters, draft] = await Promise.all([
    repo.getProfile(),
    repo.listPeople(),
    repo.listQuests(),
    repo.listAllMemories(),
    repo.listAllStarters(),
    repo.getDraft(),
  ]);
  return { profile, people, quests, memories, starters, draft };
}

const DataContext = createContext<DataValue | null>(null);

export function DataProvider({ children }: { children: ReactNode }) {
  const [repo, setRepo] = useState<Repository | null>(null);
  const [snapshot, setSnapshot] = useState<Snapshot | null>(null);
  const [tick, setTick] = useState(0);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    queueMicrotask(() => {
      void (async () => {
        try {
          const db = await openDatabaseAsync();
          await migrate(db);
          const next = new Repository(db);
          const snap = await readSnapshot(next);
          if (!cancelled) {
            setRepo(next);
            setSnapshot(snap);
          }
        } catch (caught) {
          if (!cancelled) {
            setError(caught instanceof Error ? caught.message : 'The local database did not open.');
          }
        }
      })();
    });
    return () => {
      cancelled = true;
    };
  }, []);

  const value = useMemo<DataValue | null>(() => {
    if (!repo || !snapshot) {
      return null;
    }
    return {
      repo,
      snapshot,
      tick,
      refresh: () => {
        void readSnapshot(repo).then((next) => {
          setSnapshot(next);
          setTick((current) => current + 1);
        });
      },
    };
  }, [repo, snapshot, tick]);

  if (error) {
    return (
      <View style={{ flex: 1, padding: 24, justifyContent: 'center' }}>
        <Text>{error}</Text>
      </View>
    );
  }
  if (!value) {
    return null;
  }
  return <DataContext.Provider value={value}>{children}</DataContext.Provider>;
}

export function useData(): DataValue {
  const value = useContext(DataContext);
  if (!value) {
    throw new Error('Data is not ready');
  }
  return value;
}

export function useRepo(): Repository {
  const { repo, tick } = useData();
  void tick;
  return repo;
}

export function useQuery<T>(load: (repo: Repository) => Promise<T>): T | null {
  const { repo, tick } = useData();
  const [value, setValue] = useState<T | null>(null);
  useEffect(() => {
    let cancelled = false;
    void load(repo).then((next) => {
      if (!cancelled) {
        setValue(next);
      }
    });
    return () => {
      cancelled = true;
    };
  }, [repo, tick, load]);
  return value;
}
