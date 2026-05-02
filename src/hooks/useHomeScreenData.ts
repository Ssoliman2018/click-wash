import { useEffect, useState } from 'react';

import { MOCK_HOME_SCREEN_DATA } from '../data/home.mock';
import type { HomeScreenData } from '../types/homeScreen';

/**
 * Temporary loader — simulates network; replace with `useQuery` + services later.
 */
export function useHomeScreenData() {
  const [isLoading, setIsLoading] = useState(true);
  const [data, setData] = useState<HomeScreenData | null>(null);

  useEffect(() => {
    const timer = setTimeout(() => {
      setData(MOCK_HOME_SCREEN_DATA);
      setIsLoading(false);
    }, 480);

    return () => clearTimeout(timer);
  }, []);

  return { isLoading, data };
}
